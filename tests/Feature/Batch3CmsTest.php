<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Announcement;
use App\Models\Document;
use App\Models\Facility;
use App\Models\Lecturer;
use App\Models\Partner;
use App\Models\SiteSetting;
use App\Models\StaffMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Batch3CmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_humas_can_manage_announcements_and_documents(): void
    {
        $humas = User::factory()->create(['role' => UserRole::AdminHumas]);

        $this->actingAs($humas)
            ->get('/cms/pengumuman')
            ->assertOk();

        Storage::fake('public');
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');

        $this->actingAs($humas)
            ->post('/pengumuman', [
                'title' => 'Pengumuman Libur Nasional',
                'category' => 'Umum',
                'priority' => 'important',
                'is_pinned' => true,
                'content' => '<p>Isi lengkap pengumuman libur fakultas.</p>',
                'issuer' => 'Dekanat FST',
                'thumbnail_file' => UploadedFile::fake()->createWithContent('thumb-libur.png', $tinyPng),
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('pengumuman', [
            'title' => 'Pengumuman Libur Nasional',
            'is_pinned' => true,
        ]);

        $createdAnnouncement = Announcement::query()
            ->where('title', 'Pengumuman Libur Nasional')
            ->firstOrFail();

        $oldThumb = ltrim(str_replace('/storage/', '', (string) $createdAnnouncement->thumbnail_path), '/');
        Storage::disk('public')->assertExists($oldThumb);

        $this->get("/pengumuman/{$createdAnnouncement->slug}")->assertOk();
        $this->get('/agenda/kuliah-umum-ai-2026')->assertOk();

        $this->actingAs($humas)
            ->get('/cms/dokumen')
            ->assertOk();

        $this->actingAs($humas)
            ->post('/dokumen', [
                'title' => 'Formulir Cuti Akademik',
                'category' => 'Formulir',
                'file_type' => 'PDF',
                'external_url' => 'https://drive.google.com/file/d/abc/view',
                'description' => 'Formulir resmi cuti kuliah.',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('dokumen', [
            'title' => 'Formulir Cuti Akademik',
        ]);

        // Admin Humas tidak boleh mengakses CMS SDM atau Profil Fakultas
        $this->actingAs($humas)->get('/cms/sdm')->assertForbidden();
        $this->actingAs($humas)->get('/cms/profil-fakultas')->assertForbidden();
    }

    public function test_admin_prodi_cannot_access_batch3_cms(): void
    {
        $prodi = User::factory()->create(['role' => UserRole::AdminProdi]);

        $this->actingAs($prodi)->get('/cms/pengumuman')->assertForbidden();
        $this->actingAs($prodi)->get('/cms/dokumen')->assertForbidden();
        $this->actingAs($prodi)->get('/cms/sdm')->assertForbidden();
        $this->actingAs($prodi)->get('/cms/profil-fakultas')->assertForbidden();
    }

    public function test_super_admin_can_manage_hr_footer_partners_and_facilities(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        $this->actingAs($admin)->get('/cms/sdm')->assertOk();
        $this->actingAs($admin)->get('/cms/profil-fakultas')->assertOk();

        $this->actingAs($admin)
            ->post('/sdm/dosen', [
                'name' => 'Dr. Contoh Dosen, M.Kom.',
                'study_program' => 'Informatika',
                'functional_position' => 'Lektor',
                'expertise_text' => 'AI, Keamanan Siber',
                'sinta_url' => 'https://sinta.kemdikbud.go.id/authors/profile/123',
                'scholar_url' => 'https://scholar.google.com/citations?user=abc',
                'scopus_url' => 'https://www.scopus.com/authid/detail.uri?authorId=123',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('dosen', [
            'name' => 'Dr. Contoh Dosen, M.Kom.',
            'sinta_url' => 'https://sinta.kemdikbud.go.id/authors/profile/123',
        ]);

        Storage::fake('public');
        $lecturer = Lecturer::query()->where('name', 'Dr. Contoh Dosen, M.Kom.')->firstOrFail();
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');

        $this->actingAs($admin)
            ->put("/sdm/dosen/{$lecturer->id}", [
                'name' => $lecturer->name,
                'study_program' => $lecturer->study_program,
                'functional_position' => $lecturer->functional_position,
                'photo_file' => UploadedFile::fake()->createWithContent('dosen-lama.png', $tinyPng),
                'is_active' => true,
            ])
            ->assertRedirect();

        $oldPhoto = ltrim(str_replace('/storage/', '', (string) $lecturer->fresh()->photo_path), '/');
        Storage::disk('public')->assertExists($oldPhoto);

        $this->actingAs($admin)
            ->put("/sdm/dosen/{$lecturer->id}", [
                'name' => $lecturer->name,
                'study_program' => $lecturer->study_program,
                'functional_position' => $lecturer->functional_position,
                'photo_file' => UploadedFile::fake()->createWithContent('dosen-baru.png', $tinyPng),
                'is_active' => true,
            ])
            ->assertRedirect();

        $newPhoto = ltrim(str_replace('/storage/', '', (string) $lecturer->fresh()->photo_path), '/');
        Storage::disk('public')->assertMissing($oldPhoto);
        Storage::disk('public')->assertExists($newPhoto);

        $this->actingAs($admin)
            ->post('/sdm/tendik', [
                'name' => 'Budi Santoso, S.Kom.',
                'position' => 'Teknisi Laboratorium',
                'unit' => 'Laboratorium Informatika',
                'email' => 'budi@uinbanten.ac.id',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('tenaga_kependidikan', [
            'name' => 'Budi Santoso, S.Kom.',
        ]);

        $this->actingAs($admin)
            ->put('/profil-fakultas/pengaturan', [
                'address' => 'Jl. Syech Nawawi Al-Bantani, Serang, Banten',
                'phone' => '(0254) 200323',
                'email' => 'fsains@uinbanten.ac.id',
                'maps_query' => 'FST UIN SMH Banten',
                'maps_url' => 'https://maps.google.com/?q=FST+UIN+Banten',
                'instagram_url' => 'https://instagram.com/fstuinbanten',
                'pmb_url' => 'https://pmb.uinbanten.ac.id/',
                'portal_akademik_url' => 'https://neosiakad.uinbanten.ac.id',
                'ppid_url' => 'https://fsaintek-ppid.uinbanten.ac.id/',
                'student_count' => 1450,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('pengaturan_situs', [
            'student_count' => 1450,
            'instagram_url' => 'https://instagram.com/fstuinbanten',
        ]);

        $this->actingAs($admin)
            ->post('/profil-fakultas/mitra', [
                'name' => 'BMKG Provinsi Banten',
                'logo_path' => '/images/partners/brin.webp',
                'website_url' => 'https://bmkg.go.id',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('mitra_kerjasama', [
            'name' => 'BMKG Provinsi Banten',
        ]);

        $this->actingAs($admin)
            ->post('/profil-fakultas/fasilitas', [
                'name' => 'Lab Jaringan Komputer',
                'description' => 'Praktikum jaringan dan keamanan.',
                'category' => 'laboratorium',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('fasilitas', [
            'name' => 'Lab Jaringan Komputer',
        ]);

        // Pastikan seluruh halaman publik terkait merespons 200
        $this->get('/')->assertOk();
        $this->get('/pengumuman')->assertOk();
        $this->get('/dokumen')->assertOk();
        $this->get('/sumber-daya-manusia')->assertOk();
        $this->get('/sumber-daya-manusia/tenaga-kependidikan')->assertOk();
        $this->get('/profil/sambutan-dekan')->assertOk();
        $this->get('/profil/sekilas-fst')->assertOk();
        $this->get('/fasilitas')->assertOk();

        $this->assertTrue(Announcement::query()->exists());
        $this->assertTrue(Document::query()->exists());
        $this->assertTrue(Lecturer::query()->exists());
        $this->assertTrue(StaffMember::query()->exists());
        $this->assertTrue(Partner::query()->exists());
        $this->assertTrue(Facility::query()->exists());
        $this->assertTrue(SiteSetting::query()->exists());

        // Unggah dokumen dan pastikan unduhan memakai nama file asli
        $this->actingAs($admin)
            ->post('/dokumen', [
                'title' => 'Template Proposal Magang BRIN',
                'category' => 'Panduan & Pedoman',
                'file_type' => 'DOCX',
                'document_file' => UploadedFile::fake()->create('Template Proposal Magang BRIN.docx', 120, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
                'is_active' => true,
            ])
            ->assertRedirect();

        $uploadedDoc = Document::query()->where('title', 'Template Proposal Magang BRIN')->firstOrFail();
        $this->assertSame('Template Proposal Magang BRIN.docx', $uploadedDoc->file_name);

        $downloadResponse = $this->get(route('dokumen.download', $uploadedDoc));
        $downloadResponse->assertOk();
        $this->assertStringContainsString(
            'Template Proposal Magang BRIN.docx',
            (string) $downloadResponse->headers->get('content-disposition'),
        );

        // Mengganti ke Tautan Google Drive via remove_file menghapus berkas lama
        $docRelative = ltrim(str_replace('/storage/', '', (string) $uploadedDoc->file_path), '/');
        Storage::disk('public')->assertExists($docRelative);

        $this->actingAs($admin)
            ->put("/dokumen/{$uploadedDoc->id}", [
                'title' => $uploadedDoc->title,
                'category' => $uploadedDoc->category,
                'external_url' => 'https://drive.google.com/file/d/1DocTest/view',
                'remove_file' => true,
                'is_active' => true,
            ])
            ->assertRedirect();

        Storage::disk('public')->assertMissing($docRelative);
        $this->assertNull($uploadedDoc->fresh()->file_path);
        $this->assertSame('LINK', $uploadedDoc->fresh()->file_type);
        $this->assertSame('https://drive.google.com/file/d/1DocTest/view', $uploadedDoc->fresh()->external_url);
    }
}
