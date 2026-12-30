<?php

namespace Tests\Feature;

use App\Models\AdministrativeService;
use App\Models\QualityStandard;
use App\Models\ServiceFlow;
use App\Models\ServicePortal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdministrativeServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitor_loads_administrative_services_and_spmi_from_database(): void
    {
        $this->get('/layanan-administrasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/layanan-administrasi')
                ->where('initialTab', 'layanan')
                ->has('flows', 4)
                ->has('services', 6)
                ->where('spmiProfile.achievementValue', '98.2%')
                ->has('qualityStandards', 4)
                ->where('qualityStandards.0.downloadUrl', null));

        $this->get('/portal-akademik')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/portal-akademik')
                ->has('portals', 3));

        $this->get('/layanan-administrasi?tab=mutu')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('initialTab', 'mutu'));
    }

    public function test_guest_cannot_modify_administrative_service_resources(): void
    {
        $this->post('/layanan-administrasi/portal', [
            'name' => 'Portal Baru',
            'description' => 'Deskripsi',
            'url' => 'https://example.com',
        ])->assertRedirect('/login');

        $this->post('/layanan-administrasi/alur', [
            'step' => 5,
            'title' => 'Langkah 5',
            'description' => 'Deskripsi',
        ])->assertRedirect('/login');

        $this->post('/layanan-administrasi/layanan', [
            'title' => 'Layanan Baru',
            'description' => 'Deskripsi',
            'requirements' => ['Syarat 1'],
        ])->assertRedirect('/login');

        $this->put('/layanan-administrasi/spmi', [
            'title' => 'SPMI Baru',
            'description' => 'Deskripsi',
            'cycle_label' => 'PPEPP',
            'audit_label' => 'AMI',
            'achievement_value' => '99%',
            'achievement_label' => 'Capaian',
            'achievement_period' => '2026/2027',
        ])->assertRedirect('/login');

        $this->post('/layanan-administrasi/standar-mutu', [
            'title' => 'Standar Baru',
            'description' => 'Deskripsi',
        ])->assertRedirect('/login');
    }

    public function test_authenticated_admin_can_crud_portals_flows_and_services(): void
    {
        $admin = User::factory()->create();

        // Portal CRUD
        $this->actingAs($admin)
            ->post('/layanan-administrasi/portal', [
                'name' => 'E-Learning FST',
                'description' => 'Portal pembelajaran daring.',
                'url' => 'https://elearning.uinbanten.ac.id',
                'sort_order' => 4,
            ])
            ->assertRedirect();

        $portal = ServicePortal::query()->where('name', 'E-Learning FST')->firstOrFail();

        $this->actingAs($admin)
            ->put("/layanan-administrasi/portal/{$portal->id}", [
                'name' => 'E-Learning FST Terpadu',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('portal_layanan', [
            'id' => $portal->id,
            'name' => 'E-Learning FST Terpadu',
        ]);

        $this->actingAs($admin)
            ->delete("/layanan-administrasi/portal/{$portal->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('portal_layanan', ['id' => $portal->id]);

        // Flow CRUD
        $this->actingAs($admin)
            ->post('/layanan-administrasi/alur', [
                'step' => 5,
                'title' => 'Survei Kepuasan',
                'description' => 'Pemohon mengisi survei layanan.',
                'sort_order' => 5,
            ])
            ->assertRedirect();

        $flow = ServiceFlow::query()->where('step', 5)->firstOrFail();

        $this->actingAs($admin)
            ->delete("/layanan-administrasi/alur/{$flow->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('alur_layanan', ['id' => $flow->id]);

        // Service CRUD
        $this->actingAs($admin)
            ->post('/layanan-administrasi/layanan', [
                'title' => 'Surat Keterangan Lulus Sementara',
                'description' => 'Penerbitan SKL sementara bagi mahasiswa yudisium.',
                'requirements' => ['Berita acara yudisium', 'Bukti bebas pustaka'],
                'target_url' => 'https://forms.gle/skl-fst',
                'sort_order' => 7,
            ])
            ->assertRedirect();

        $service = AdministrativeService::query()
            ->where('slug', 'surat-keterangan-lulus-sementara')
            ->firstOrFail();

        $this->actingAs($admin)
            ->put("/layanan-administrasi/layanan/{$service->id}", [
                'title' => 'Surat Keterangan Lulus (SKL)',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('layanan_administrasi', [
            'id' => $service->id,
            'title' => 'Surat Keterangan Lulus (SKL)',
        ]);

        $this->actingAs($admin)
            ->delete("/layanan-administrasi/layanan/{$service->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('layanan_administrasi', ['id' => $service->id]);
    }

    public function test_authenticated_admin_can_manage_spmi_and_download_quality_standards(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create();

        // Update SPMI profile
        $this->actingAs($admin)
            ->put('/layanan-administrasi/spmi', [
                'title' => 'Sistem Penjaminan Mutu Internal (SPMI)',
                'description' => 'Deskripsi terbaru SPMI FST.',
                'cycle_label' => 'Siklus PPEPP Aktif',
                'audit_label' => 'Audit Mutu Internal (AMI) Tahunan',
                'achievement_value' => '99.1%',
                'achievement_label' => 'Ketercapaian Standar SPMI',
                'achievement_period' => 'Berdasarkan hasil AMI Periode 2026/2027',
            ])
            ->assertRedirect();

        // Seeded standard without file returns 404 on download endpoint
        $emptyStandard = QualityStandard::query()->firstOrFail();
        $this->get("/layanan-administrasi/standar-mutu/{$emptyStandard->id}/unduh")
            ->assertNotFound();

        // Upload PDF document for Quality Standard
        $file = UploadedFile::fake()->create('standar-mutu-kurikulum.pdf', 200, 'application/pdf');

        $this->actingAs($admin)
            ->post('/layanan-administrasi/standar-mutu', [
                'title' => 'Manual Mutu Akademik 2026',
                'description' => 'Dokumen resmi manual mutu akademik FST.',
                'document_file' => $file,
                'sort_order' => 5,
            ])
            ->assertRedirect();

        $uploadedStandard = QualityStandard::query()
            ->where('title', 'Manual Mutu Akademik 2026')
            ->firstOrFail();

        $this->get('/layanan-administrasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('spmiProfile.achievementValue', '99.1%')
                ->where('qualityStandards.4.title', 'Manual Mutu Akademik 2026')
                ->where('qualityStandards.4.downloadUrl', "/layanan-administrasi/standar-mutu/{$uploadedStandard->id}/unduh"));

        $this->get("/layanan-administrasi/standar-mutu/{$uploadedStandard->id}/unduh")
            ->assertOk()
            ->assertDownload('manual-mutu-akademik-2026.pdf');

        // Switch to Google Drive link and verify redirect download
        $this->actingAs($admin)
            ->put("/layanan-administrasi/standar-mutu/{$uploadedStandard->id}", [
                'document_url' => 'https://drive.google.com/file/d/1TestDriveFileId123/view',
            ])
            ->assertRedirect();

        $this->get("/layanan-administrasi/standar-mutu/{$uploadedStandard->id}/unduh")
            ->assertRedirect('https://drive.google.com/uc?export=download&id=1TestDriveFileId123');

        // Remove document and delete record
        $this->actingAs($admin)
            ->put("/layanan-administrasi/standar-mutu/{$uploadedStandard->id}", [
                'remove_document' => true,
            ])
            ->assertRedirect();

        $this->get("/layanan-administrasi/standar-mutu/{$uploadedStandard->id}/unduh")
            ->assertNotFound();

        $this->actingAs($admin)
            ->delete("/layanan-administrasi/standar-mutu/{$uploadedStandard->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('standar_mutu', ['id' => $uploadedStandard->id]);
    }
}
