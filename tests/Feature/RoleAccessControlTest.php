<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Banner;
use App\Models\Journal;
use App\Models\Publication;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessControlTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_is_disabled(): void
    {
        $this->get('/register')->assertNotFound();
        $this->post('/register', [
            'name' => 'Penyusup',
            'email' => 'penyusup@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertNotFound();
    }

    public function test_inactive_admin_cannot_login_or_access_dashboard(): void
    {
        $inactive = User::factory()->superAdmin()->inactive()->create();

        $this->post('/login', [
            'username' => $inactive->username,
            'password' => 'password',
        ]);

        $this->assertGuest();

        $this->actingAs($inactive)
            ->get('/dashboard')
            ->assertForbidden();
    }

    public function test_all_three_active_roles_can_access_dashboard_but_only_super_admin_can_access_faculty_cms_and_user_management(): void
    {
        $informatika = StudyProgram::query()->where('slug', 'informatika')->firstOrFail();
        $banner = Banner::query()->firstOrFail();

        $superAdmin = User::factory()->superAdmin()->create();
        $humas = User::factory()->adminHumas()->create();
        $prodi = User::factory()->adminProdi($informatika)->create();

        foreach ([$superAdmin, $humas, $prodi] as $user) {
            $this->actingAs($user)->get('/dashboard')->assertOk();
            $this->actingAs($user)->get('/cms/berita')->assertOk();
        }

        // Halaman CMS Manajemen Akun, Banner, Akreditasi, Panduan/Kalender, Layanan, ZI & Kritik/Saran khusus Super Admin
        $this->actingAs($superAdmin)->get('/cms/pengguna')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/banner')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/akreditasi')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/panduan-kalender')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/layanan-administrasi')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/zona-integritas')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/kritik-saran')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/agenda')->assertOk();
        $this->actingAs($humas)->get('/cms/agenda')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/beasiswa')->assertOk();
        $this->actingAs($humas)->get('/cms/beasiswa')->assertOk();

        // Program Studi & Penelitian untuk Super Admin + Admin Prodi
        $this->actingAs($superAdmin)->get('/cms/program-studi')->assertOk();
        $this->actingAs($prodi)->get('/cms/program-studi')->assertOk();
        $this->actingAs($superAdmin)->get('/cms/penelitian')->assertOk();
        $this->actingAs($prodi)->get('/cms/penelitian')->assertOk();

        $this->actingAs($humas)->get('/cms/program-studi')->assertForbidden();
        $this->actingAs($humas)->get('/cms/penelitian')->assertForbidden();
        $this->actingAs($prodi)->get('/cms/agenda')->assertForbidden();
        $this->actingAs($prodi)->get('/cms/beasiswa')->assertForbidden();

        // Admin Humas & Admin Prodi ditolak di endpoint khusus Super Admin
        foreach ([$humas, $prodi] as $restrictedUser) {
            $this->actingAs($restrictedUser)->get('/cms/pengguna')->assertForbidden();
            $this->actingAs($restrictedUser)->get('/cms/banner')->assertForbidden();
            $this->actingAs($restrictedUser)->get('/cms/akreditasi')->assertForbidden();
            $this->actingAs($restrictedUser)->get('/cms/panduan-kalender')->assertForbidden();
            $this->actingAs($restrictedUser)->get('/cms/layanan-administrasi')->assertForbidden();
            $this->actingAs($restrictedUser)->get('/cms/zona-integritas')->assertForbidden();
            $this->actingAs($restrictedUser)->get('/cms/kritik-saran')->assertForbidden();
            $this->actingAs($restrictedUser)
                ->put("/banners/{$banner->id}", ['title' => 'Ubah Banner'])
                ->assertForbidden();

            $this->actingAs($restrictedUser)
                ->post('/admin/pengguna', [
                    'name' => 'Akun Baru',
                    'username' => 'akunbaru',
                    'password' => 'Password123!',
                    'role' => UserRole::AdminHumas->value,
                ])
                ->assertForbidden();
        }
    }

    public function test_admin_prodi_can_only_update_allowed_fields_of_own_study_program_and_cannot_touch_other_programs(): void
    {
        $informatika = StudyProgram::query()->where('slug', 'informatika')->firstOrFail();
        $fisika = StudyProgram::query()->where('slug', 'fisika')->firstOrFail();
        $adminInformatika = User::factory()->adminProdi($informatika)->create();

        // Boleh update deskripsi & href valid pada prodi sendiri; field sensitif (accreditation/name) diabaikan
        $this->actingAs($adminInformatika)
            ->put("/program-studi/{$informatika->id}", [
                'name' => 'Nama Diubah Paksa',
                'accreditation' => 'Unggul Palsu',
                'description' => 'Deskripsi baru Informatika.',
                'href' => 'https://informatika.fsainsuinbanten.my.id/baru',
            ])
            ->assertRedirect();

        $informatika->refresh();
        $this->assertSame('Informatika', $informatika->name);
        $this->assertSame('Baik', $informatika->accreditation);
        $this->assertSame('Deskripsi baru Informatika.', $informatika->description);
        $this->assertSame('https://informatika.fsainsuinbanten.my.id/baru', $informatika->href);

        // Tolak tautan berbahaya (javascript:)
        $this->actingAs($adminInformatika)
            ->put("/program-studi/{$informatika->id}", [
                'href' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('href');

        // Anti-IDOR: tidak boleh mengubah kartu prodi lain (Fisika)
        $this->actingAs($adminInformatika)
            ->put("/program-studi/{$fisika->id}", [
                'description' => 'Coba ubah Fisika',
            ])
            ->assertForbidden();
    }

    public function test_admin_prodi_journal_and_publication_isolation_prevents_idor(): void
    {
        $informatika = StudyProgram::query()->where('slug', 'informatika')->firstOrFail();
        $fisika = StudyProgram::query()->where('slug', 'fisika')->firstOrFail();
        $adminInformatika = User::factory()->adminProdi($informatika)->create();
        $adminFisika = User::factory()->adminProdi($fisika)->create();

        // Meskipun Admin Informatika mencoba menyisipkan study_program_id milik Fisika, backend memaksa ID Informatika
        $this->actingAs($adminInformatika)
            ->post('/jurnal', [
                'study_program_id' => $fisika->id,
                'name' => 'Jurnal Informatika FST',
                'ojs_url' => 'https://jurnal.uinbanten.ac.id/informatika',
            ])
            ->assertRedirect();

        $journal = Journal::query()->where('name', 'Jurnal Informatika FST')->firstOrFail();
        $this->assertSame($informatika->id, $journal->study_program_id);

        // Admin Fisika tidak boleh mengedit atau menghapus jurnal milik Informatika
        $this->actingAs($adminFisika)
            ->put("/jurnal/{$journal->id}", ['name' => 'Dibajak Fisika'])
            ->assertForbidden();

        $this->actingAs($adminFisika)
            ->delete("/jurnal/{$journal->id}")
            ->assertForbidden();

        // Publikasi artikel: perilaku isolasi yang sama
        $this->actingAs($adminInformatika)
            ->post('/publikasi', [
                'study_program_id' => $fisika->id,
                'title' => 'Deteksi Anomali Jaringan Berbasis AI',
                'authors' => ['Dr. Budi Santoso'],
                'journal_name' => 'Jurnal Informatika FST',
                'year' => 2026,
                'doi_url' => 'https://doi.org/10.1234/fst.2026.01',
            ])
            ->assertRedirect();

        $publication = Publication::query()
            ->where('title', 'Deteksi Anomali Jaringan Berbasis AI')
            ->firstOrFail();

        $this->assertSame($informatika->id, $publication->study_program_id);

        $this->actingAs($adminFisika)
            ->delete("/publikasi/{$publication->id}")
            ->assertForbidden();

        // Admin Prodi tanpa program_studi_id harus ditolak (403)
        $orphanProdiAdmin = User::factory()->adminProdi(null)->create();
        $this->actingAs($orphanProdiAdmin)
            ->post('/jurnal', ['name' => 'Jurnal Tanpa Prodi'])
            ->assertForbidden();
    }

    public function test_super_admin_can_manage_users_and_cannot_lock_out_last_super_admin(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        $kimia = StudyProgram::query()->where('slug', 'kimia')->firstOrFail();

        // Admin Prodi wajib memilih program_studi_id
        $this->actingAs($superAdmin)
            ->post('/admin/pengguna', [
                'name' => 'Admin Kimia',
                'username' => 'prodi.kimia',
                'password' => 'Password123!',
                'role' => UserRole::AdminProdi->value,
            ])
            ->assertSessionHasErrors('program_studi_id');

        // Berhasil membuat akun Admin Prodi Kimia hanya dengan username (tanpa email)
        $this->actingAs($superAdmin)
            ->post('/admin/pengguna', [
                'name' => 'Admin Kimia',
                'username' => 'prodi.kimia',
                'password' => 'Password123!',
                'role' => UserRole::AdminProdi->value,
                'program_studi_id' => $kimia->id,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'username' => 'prodi.kimia',
            'email' => null,
            'role' => UserRole::AdminProdi->value,
            'program_studi_id' => $kimia->id,
        ]);

        // Tidak boleh menurunkan peran atau menonaktifkan satu-satunya Super Admin aktif
        $this->actingAs($superAdmin)
            ->put("/admin/pengguna/{$superAdmin->id}", [
                'role' => UserRole::AdminHumas->value,
            ])
            ->assertSessionHasErrors('role');

        $this->actingAs($superAdmin)
            ->put("/admin/pengguna/{$superAdmin->id}", [
                'is_active' => false,
            ])
            ->assertSessionHasErrors('role');

        // Tidak boleh menghapus diri sendiri
        $this->actingAs($superAdmin)
            ->delete("/admin/pengguna/{$superAdmin->id}")
            ->assertForbidden();
    }
}
