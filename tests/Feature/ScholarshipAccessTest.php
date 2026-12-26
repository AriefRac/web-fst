<?php

namespace Tests\Feature;

use App\Models\Scholarship;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ScholarshipAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Http::fake([
            'translate.googleapis.com/*' => fn ($request) => Http::response([
                [['EN: '.($request->data()['q'] ?? '')]],
            ], 200),
        ]);
    }

    public function test_admin_humas_and_super_admin_can_manage_scholarships_while_admin_prodi_is_forbidden(): void
    {
        Storage::fake('public');

        $humas = User::factory()->adminHumas()->create();
        $superAdmin = User::factory()->superAdmin()->create();
        $informatika = StudyProgram::query()->where('slug', 'informatika')->firstOrFail();
        $adminProdi = User::factory()->adminProdi($informatika)->create();

        // Guest dialihkan ke login
        $this->post('/beasiswa', [
            'title' => 'Beasiswa Tamu',
        ])->assertRedirect('/login');

        // Admin Prodi ditolak (403)
        $this->actingAs($adminProdi)
            ->post('/beasiswa', [
                'title' => 'Beasiswa Prodi',
                'short_description' => 'Deskripsi',
                'poster_path' => 'https://example.com/poster.jpg',
                'registration_start' => now()->subDay()->toDateString(),
                'registration_end' => now()->addDays(10)->toDateString(),
                'registration_url' => 'https://beasiswa.uinbanten.ac.id',
            ])
            ->assertForbidden();

        // Admin Humas dapat membuat beasiswa dengan unggah pamflet (PNG valid 1x1)
        $poster = UploadedFile::fake()->createWithContent(
            'beasiswa-prestasi.png',
            (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='),
        );

        $this->actingAs($humas)
            ->post('/beasiswa', [
                'title' => 'Beasiswa Prestasi FST 2026',
                'provider' => 'UIN SMH Banten',
                'short_description' => 'Bantuan biaya pendidikan mahasiswa berprestasi.',
                'poster_file' => $poster,
                'registration_start' => now()->subDay()->toDateString(),
                'registration_end' => now()->addDays(15)->toDateString(),
                'registration_url' => 'https://beasiswa.uinbanten.ac.id/prestasi',
            ])
            ->assertRedirect();

        $scholarship = Scholarship::query()
            ->where('title', 'Beasiswa Prestasi FST 2026')
            ->firstOrFail();

        // Tolak URL berbahaya (javascript:)
        $this->actingAs($humas)
            ->put("/beasiswa/{$scholarship->id}", [
                'registration_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('registration_url');

        // Tampil di halaman publik /beasiswa
        $this->get('/beasiswa')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/beasiswa')
                ->has('scholarships', 1)
                ->where('scholarships.0.title', 'Beasiswa Prestasi FST 2026'));

        // Super Admin dapat mengubah dan menghapus
        $this->actingAs($superAdmin)
            ->put("/beasiswa/{$scholarship->id}", [
                'title' => 'Beasiswa Prestasi Unggulan FST 2026',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('beasiswa', [
            'id' => $scholarship->id,
            'title' => 'Beasiswa Prestasi Unggulan FST 2026',
        ]);

        $this->actingAs($humas)
            ->delete("/beasiswa/{$scholarship->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('beasiswa', ['id' => $scholarship->id]);
    }
}
