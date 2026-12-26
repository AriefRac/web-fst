<?php

namespace Tests\Feature;

use App\Models\AcademicGuide;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcademicGuideTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitor_can_view_default_academic_guide(): void
    {
        $this->get('/panduan-akademik')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/panduan-akademik')
                ->where(
                    'guide.gdriveUrl',
                    'https://drive.google.com/file/d/1mk-ThAU92hxXJdrcBSbiWbB0HfOmDvIU/view',
                ));
    }

    public function test_guest_cannot_update_or_delete_academic_guide(): void
    {
        $this->put('/panduan-akademik', [
            'title' => 'Pedoman Baru',
            'gdrive_url' => 'https://drive.google.com/file/d/abc123456789/view',
        ])->assertRedirect('/login');

        $this->delete('/panduan-akademik')->assertRedirect('/login');
    }

    public function test_authenticated_admin_can_upsert_and_delete_single_academic_guide(): void
    {
        $admin = User::factory()->create();

        // Update dokumen yang sudah ada (tetap hanya 1 baris di database)
        $this->actingAs($admin)
            ->put('/panduan-akademik', [
                'title' => 'Pedoman Akademik 2027',
                'description' => 'Edisi terbaru pedoman akademik.',
                'gdrive_url' => 'https://drive.google.com/file/d/NewFileId12345/view',
            ])
            ->assertRedirect();

        $this->assertSame(1, AcademicGuide::count());
        $this->assertDatabaseHas('panduan_akademik', [
            'title' => 'Pedoman Akademik 2027',
            'gdrive_url' => 'https://drive.google.com/file/d/NewFileId12345/view',
        ]);

        // Tolak link non-Google Drive
        $this->actingAs($admin)
            ->put('/panduan-akademik', [
                'title' => 'Link Salah',
                'gdrive_url' => 'https://example.com/file.pdf',
            ])
            ->assertSessionHasErrors('gdrive_url');

        // Hapus dokumen
        $this->actingAs($admin)
            ->delete('/panduan-akademik')
            ->assertRedirect();

        $this->assertSame(0, AcademicGuide::count());

        // Tambah kembali (create ketika kosong)
        $this->actingAs($admin)
            ->put('/panduan-akademik', [
                'title' => 'Pedoman Akademik Baru',
                'description' => null,
                'gdrive_url' => 'https://drive.google.com/file/d/1mk-ThAU92hxXJdrcBSbiWbB0HfOmDvIU/view',
            ])
            ->assertRedirect();

        $this->assertSame(1, AcademicGuide::count());
    }
}
