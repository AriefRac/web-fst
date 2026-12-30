<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\AlumniTestimonial;
use App\Models\ContentCategory;
use App\Models\Lecturer;
use App\Models\OrgDivision;
use App\Models\OrgPositionSlot;
use App\Models\SiteSetting;
use App\Models\StaffMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Batch4CmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_super_admin_cannot_access_batch4_cms(): void
    {
        $humas = User::factory()->create(['role' => UserRole::AdminHumas]);
        $prodi = User::factory()->create(['role' => UserRole::AdminProdi]);

        // Halaman kategori terpusat sudah dihapus; pengelolaannya tersebar di tiap modul.
        $this->actingAs(User::factory()->create(['role' => UserRole::SuperAdmin]))
            ->get('/cms/kategori')
            ->assertNotFound();

        foreach ([$humas, $prodi] as $user) {
            $this->actingAs($user)->get('/cms/alumni')->assertForbidden();
            $this->actingAs($user)->get('/cms/struktur-organisasi')->assertForbidden();
        }

        // Admin Prodi tidak boleh mengelola kategori sama sekali.
        $this->actingAs($prodi)
            ->post('/kategori', [
                'group' => 'berita',
                'name' => 'Kategori Prodi',
                'is_active' => true,
            ])
            ->assertForbidden();

        // Admin Humas dapat mengelola kategori berita/agenda/pengumuman/dokumen, tetapi tidak fasilitas.
        $this->actingAs($humas)
            ->post('/kategori', [
                'group' => 'berita',
                'name' => 'Rilis Humas',
                'sort_order' => 2,
                'is_active' => true,
            ])
            ->assertRedirect();

        $humasCategory = ContentCategory::query()
            ->where('group', 'berita')
            ->where('name', 'Rilis Humas')
            ->firstOrFail();

        $this->actingAs($humas)
            ->put("/kategori/{$humasCategory->id}", [
                'name' => 'Siaran Pers Humas',
                'sort_order' => 3,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->actingAs($humas)
            ->delete("/kategori/{$humasCategory->id}")
            ->assertRedirect();

        $this->actingAs($humas)
            ->post('/kategori', [
                'group' => 'fasilitas',
                'name' => 'Lab Khusus Humas',
                'is_active' => true,
            ])
            ->assertForbidden();
    }

    public function test_super_admin_can_manage_categories_alumni_and_org_structure(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        $this->actingAs($admin)->get('/cms/berita')->assertOk();
        $this->actingAs($admin)->get('/cms/agenda')->assertOk();
        $this->actingAs($admin)->get('/cms/pengumuman')->assertOk();
        $this->actingAs($admin)->get('/cms/dokumen')->assertOk();
        $this->actingAs($admin)->get('/cms/profil-fakultas')->assertOk();
        $this->actingAs($admin)->get('/cms/alumni')->assertOk();
        $this->actingAs($admin)->get('/cms/struktur-organisasi')->assertOk();

        // Kategori dinamis
        $this->actingAs($admin)
            ->post('/kategori', [
                'group' => 'berita',
                'name' => 'Kolaborasi Internasional',
                'sort_order' => 10,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('kategori_konten', [
            'group' => 'berita',
            'name' => 'Kolaborasi Internasional',
            'slug' => 'kolaborasi-internasional',
        ]);

        $this->assertContains(
            'Kolaborasi Internasional',
            ContentCategory::namesFor('berita', []),
        );

        // Alumni
        $this->actingAs($admin)
            ->post('/alumni', [
                'name' => 'Rina Kartika, S.Si.',
                'graduation_year' => '2025',
                'study_program' => 'Biologi',
                'message' => 'Laboratorium Biologi FST sangat menunjang riset saya.',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('alumni', [
            'name' => 'Rina Kartika, S.Si.',
            'study_program' => 'Biologi',
        ]);

        // Struktur Organisasi (Divisi & Jabatan)
        $this->actingAs($admin)
            ->post('/struktur-organisasi/divisi', [
                'name' => 'Gugus Penjaminan Mutu',
                'task_description' => 'Mengawal mutu akademik fakultas.',
                'tier_level' => 2,
                'theme_color' => 'teal',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('divisi_organisasi', [
            'code' => 'gugus-penjaminan-mutu',
            'name' => 'Gugus Penjaminan Mutu',
        ]);

        $lecturer = Lecturer::query()->create([
            'name' => 'Dr. Penjamin Mutu, M.Si.',
            'slug' => 'penjamin-mutu',
            'photo_path' => '/storage/sdm/dosen/penjamin-mutu.webp',
            'study_program' => 'Kimia',
            'functional_position' => 'Lektor Kepala',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post('/struktur-organisasi/jabatan', [
                'title' => 'Ketua Gugus Penjaminan Mutu',
                'short_title' => 'Ketua GPM',
                'tier_level' => 2,
                'division_code' => 'gugus-penjaminan-mutu',
                'branch' => 'fungsional',
                'parent_slot_code' => 'dekan',
                'holder_key' => "dosen:{$lecturer->id}",
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('jabatan_organisasi', [
            'title' => 'Ketua Gugus Penjaminan Mutu',
            'holder_type' => 'dosen',
            'holder_id' => $lecturer->id,
            'holder_name' => 'Dr. Penjamin Mutu, M.Si.',
        ]);

        $gpmSlot = OrgPositionSlot::query()
            ->with(['lecturer', 'staffMember'])
            ->where('title', 'Ketua Gugus Penjaminan Mutu')
            ->firstOrFail();

        $resolvedHolder = $gpmSlot->resolvedHolder();
        $this->assertNotNull($resolvedHolder);
        $this->assertSame('Dr. Penjamin Mutu, M.Si.', $resolvedHolder['name']);
        $this->assertSame('/storage/sdm/dosen/penjamin-mutu.webp', $resolvedHolder['photo']);

        // Perubahan nama & foto pada SDM otomatis tercermin pada Struktur Organisasi
        $lecturer->update([
            'name' => 'Prof. Dr. Penjamin Mutu, M.Si.',
            'photo_path' => '/storage/sdm/dosen/penjamin-mutu-baru.webp',
        ]);

        $gpmSlot->refresh()->load(['lecturer', 'staffMember']);
        $updatedHolder = $gpmSlot->resolvedHolder();
        $this->assertNotNull($updatedHolder);
        $this->assertSame('Prof. Dr. Penjamin Mutu, M.Si.', $updatedHolder['name']);
        $this->assertSame('/storage/sdm/dosen/penjamin-mutu-baru.webp', $updatedHolder['photo']);

        // Pilihan pejabat SDM yang tidak ada ditolak validasi
        $this->actingAs($admin)
            ->post('/struktur-organisasi/jabatan', [
                'title' => 'Sekretaris GPM',
                'tier_level' => 3,
                'division_code' => 'gugus-penjaminan-mutu',
                'branch' => 'fungsional',
                'holder_key' => 'dosen:999999',
                'is_active' => true,
            ])
            ->assertSessionHasErrors('holder_key');

        // Juga mendukung pemilihan Tenaga Kependidikan
        $staff = StaffMember::query()->create([
            'name' => 'Rina Operator, S.Kom.',
            'position' => 'Pranata Komputer',
            'unit' => 'Subbagian Tata Usaha',
            'is_active' => true,
        ]);
        $this->actingAs($admin)
            ->put("/struktur-organisasi/jabatan/{$gpmSlot->id}", [
                'title' => 'Ketua Gugus Penjaminan Mutu',
                'short_title' => 'Ketua GPM',
                'tier_level' => 2,
                'division_code' => 'gugus-penjaminan-mutu',
                'branch' => 'fungsional',
                'parent_slot_code' => 'dekan',
                'holder_key' => "tendik:{$staff->id}",
                'sort_order' => $gpmSlot->sort_order,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('jabatan_organisasi', [
            'id' => $gpmSlot->id,
            'holder_type' => 'tendik',
            'holder_id' => $staff->id,
            'holder_name' => $staff->name,
        ]);

        // Halaman SDM mengirim daftar jabatan yang sedang dipegang untuk peringatan hapus
        $this->actingAs($admin)
            ->get('/cms/sdm')
            ->assertInertia(fn ($page) => $page
                ->where('staffMembers.0.heldPositions', ['Ketua Gugus Penjaminan Mutu']));

        // Menghapus SDM otomatis mengosongkan pejabat pada slot terkait
        $this->actingAs($admin)
            ->delete("/sdm/tendik/{$staff->id}")
            ->assertRedirect();

        $this->assertDatabaseHas('jabatan_organisasi', [
            'id' => $gpmSlot->id,
            'holder_type' => null,
            'holder_id' => null,
            'holder_name' => null,
        ]);

        // Halaman publik merespons 200
        $this->get('/alumni')->assertOk();
        $this->get('/struktur-organisasi')->assertOk();

        $this->assertTrue(AlumniTestimonial::query()->exists());
        $this->assertTrue(OrgDivision::query()->exists());
        $this->assertTrue(OrgPositionSlot::query()->exists());

        // Gambar bagan struktur organisasi dikelola admin & mengganti file lama otomatis
        Storage::fake('public');
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');

        $this->actingAs($admin)
            ->post('/struktur-organisasi/bagan-gambar', [
                'chart_image' => UploadedFile::fake()->createWithContent('bagan-v1.png', $tinyPng),
            ])
            ->assertRedirect();

        $chartPath1 = ltrim(str_replace('/storage/', '', (string) SiteSetting::current()?->org_chart_image_path), '/');
        Storage::disk('public')->assertExists($chartPath1);

        $this->actingAs($admin)
            ->post('/struktur-organisasi/bagan-gambar', [
                'chart_image' => UploadedFile::fake()->createWithContent('bagan-v2.png', $tinyPng),
            ])
            ->assertRedirect();

        $chartPath2 = ltrim(str_replace('/storage/', '', (string) SiteSetting::current()?->org_chart_image_path), '/');
        Storage::disk('public')->assertMissing($chartPath1);
        Storage::disk('public')->assertExists($chartPath2);

        $this->actingAs($admin)
            ->post('/struktur-organisasi/bagan-gambar', [
                'remove_chart_image' => true,
            ])
            ->assertRedirect();

        Storage::disk('public')->assertMissing($chartPath2);
        $this->assertNull(SiteSetting::current()?->org_chart_image_path);
    }

    public function test_sort_order_auto_shifts_when_colliding_in_categories_and_org_structure(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        // Kategori berita bawaan memiliki sort_order 1..6; sisipkan kategori baru di urutan 2
        $this->actingAs($admin)
            ->post('/kategori', [
                'group' => 'berita',
                'name' => 'Opini Dekanat',
                'sort_order' => 2,
                'is_active' => true,
            ])
            ->assertRedirect();

        $beritaOrders = ContentCategory::query()
            ->where('group', 'berita')
            ->orderBy('sort_order')
            ->pluck('sort_order', 'name')
            ->all();

        $this->assertSame(1, $beritaOrders['Akademik']);
        $this->assertSame(2, $beritaOrders['Opini Dekanat']);
        $this->assertSame(3, $beritaOrders['Prestasi']);
        $this->assertSame(7, $beritaOrders['Kemahasiswaan']);

        // Divisi organisasi bawaan memiliki sort_order 1..5; pindahkan divisi urutan 5 ke urutan 2
        $fungsional = OrgDivision::query()->where('code', 'jabatan-fungsional')->firstOrFail();

        $this->actingAs($admin)
            ->put("/struktur-organisasi/divisi/{$fungsional->id}", [
                'name' => $fungsional->name,
                'task_description' => $fungsional->task_description,
                'tier_level' => 2,
                'parent_division_code' => 'dekanat',
                'theme_color' => 'amber',
                'sort_order' => 2,
                'is_active' => true,
            ])
            ->assertRedirect();

        $divisionOrders = OrgDivision::query()
            ->pluck('sort_order', 'code')
            ->all();

        $this->assertSame(1, $divisionOrders['dekanat']);
        $this->assertSame(2, $divisionOrders['jabatan-fungsional']);
        $this->assertSame(3, $divisionOrders['program-studi']);
        $this->assertSame(4, $divisionOrders['laboratorium']);
        $this->assertSame(5, $divisionOrders['tata-usaha']);

        // Jabatan baru di urutan 2 juga menggeser slot lama
        $this->actingAs($admin)
            ->post('/struktur-organisasi/jabatan', [
                'title' => 'Koordinator Riset',
                'tier_level' => 2,
                'division_code' => 'dekanat',
                'branch' => 'fungsional',
                'parent_slot_code' => 'dekan',
                'sort_order' => 2,
                'is_active' => true,
            ])
            ->assertRedirect();

        $slotOrders = OrgPositionSlot::query()
            ->pluck('sort_order', 'slot_code')
            ->all();

        $this->assertSame(1, $slotOrders['dekan']);
        $this->assertSame(2, $slotOrders['koordinator-riset']);
        $this->assertSame(3, $slotOrders['wd-1']);

        // Pindah item ke urutan lebih besar & hapus item tengah tetap rapat 1..N tanpa celah
        $prestasi = ContentCategory::query()
            ->where('group', 'berita')
            ->where('name', 'Prestasi')
            ->firstOrFail();

        $this->actingAs($admin)
            ->put("/kategori/{$prestasi->id}", [
                'name' => 'Prestasi',
                'sort_order' => 6,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->actingAs($admin)
            ->delete("/kategori/{$prestasi->id}")
            ->assertRedirect();

        $compactedValues = ContentCategory::query()
            ->where('group', 'berita')
            ->orderBy('sort_order')
            ->pluck('sort_order')
            ->all();

        $this->assertSame([1, 2, 3, 4, 5, 6], $compactedValues);
    }

    public function test_profil_redirects_and_new_study_program_syncs_across_modules(): void
    {
        $this->get('/profil')->assertRedirect('/profil/sekilas-fst');

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        $this->actingAs($admin)
            ->post('/program-studi', [
                'name' => 'Statistika',
                'degree' => 'S1',
                'description' => 'Program studi statistika dan sains data.',
                'href' => 'https://statistika.uinbanten.ac.id/',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('navStudyPrograms', fn ($items) => collect($items)->contains(
                    fn (array $item): bool => ($item['slug'] ?? '') === 'statistika' && ($item['name'] ?? '') === 'Statistika',
                )));

        $this->actingAs($admin)
            ->post('/sdm/dosen', [
                'name' => 'Dr. Statistika Baru, M.Stat.',
                'study_program' => 'Statistika',
                'functional_position' => 'Lektor',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('dosen', [
            'name' => 'Dr. Statistika Baru, M.Stat.',
            'study_program' => 'Statistika',
        ]);

        $this->actingAs($admin)
            ->post('/alumni', [
                'name' => 'Nadia Alumni Statistika',
                'graduation_year' => '2026',
                'study_program' => 'Statistika',
                'message' => 'Pembelajaran statistika terapan sangat membantu karier saya.',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('alumni', [
            'name' => 'Nadia Alumni Statistika',
            'study_program' => 'Statistika',
        ]);

        $this->get('/penelitian/statistika')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/penelitian')
                ->where('prodiKey', 'statistika')
                ->where('studyPrograms', fn ($items) => collect($items)->contains(
                    fn (array $item): bool => ($item['key'] ?? '') === 'statistika',
                )));

        // Kategori SDM publik & dropdown CMS SDM mengikuti data Program Studi tanpa "Tenaga Pengajar"
        $this->get('/sumber-daya-manusia')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('studyPrograms', fn ($items) => collect($items)->contains('Statistika')
                    && ! collect($items)->contains('Tenaga Pengajar')));

        $this->actingAs($admin)
            ->get('/cms/sdm')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('studyPrograms', fn ($items) => collect($items)->contains('Statistika')
                    && ! collect($items)->contains('Tenaga Pengajar')));

        // Hapus prodi -> kategori SDM publik & CMS SDM otomatis berkurang
        $statistika = \App\Models\StudyProgram::query()->where('slug', 'statistika')->firstOrFail();
        $this->actingAs($admin)
            ->delete("/program-studi/{$statistika->id}")
            ->assertRedirect();

        $this->get('/sumber-daya-manusia')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('studyPrograms', fn ($items) => ! collect($items)->contains('Statistika')));

        $this->actingAs($admin)
            ->get('/cms/sdm')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('studyPrograms', fn ($items) => ! collect($items)->contains('Statistika')));
    }
}
