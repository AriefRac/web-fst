<?php

namespace Tests\Feature;

use App\Models\IntegrityZonePillar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class IntegrityZoneTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitor_sees_seeded_charter_without_document_and_six_pillars(): void
    {
        $this->get('/zona-integritas')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/zona-integritas')
                ->where('charter.documentUrl', null)
                ->has('pillars', 6)
                ->where('pillars.0.number', '01'));
    }

    public function test_guest_cannot_modify_integrity_zone_data(): void
    {
        $this->put('/zona-integritas/maklumat', [
            'title' => 'Maklumat Baru',
            'content' => 'Isi baru',
            'signatory' => 'Dekan',
        ])->assertRedirect('/login');

        $this->post('/zona-integritas/pilar', [
            'number' => '07',
            'title' => 'Pilar Baru',
            'description' => 'Deskripsi',
        ])->assertRedirect('/login');
    }

    public function test_authenticated_admin_can_upload_and_remove_charter_document(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create();

        $file = UploadedFile::fake()->create('maklumat-dekan.pdf', 120, 'application/pdf');

        $this->actingAs($admin)
            ->put('/zona-integritas/maklumat', [
                'title' => 'Maklumat Pelayanan FST',
                'content' => 'Isi maklumat resmi.',
                'signatory' => 'Dekan FST UIN Banten',
                'document_file' => $file,
            ])
            ->assertRedirect();

        $this->get('/zona-integritas')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('charter.title', 'Maklumat Pelayanan FST')
                ->where('charter.documentUrl', fn ($url) => is_string($url) && str_contains($url, 'integrity-zone/')));

        $this->actingAs($admin)
            ->put('/zona-integritas/maklumat', [
                'title' => 'Maklumat Pelayanan FST',
                'content' => 'Isi maklumat resmi.',
                'signatory' => 'Dekan FST UIN Banten',
                'remove_document' => true,
            ])
            ->assertRedirect();

        $this->get('/zona-integritas')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('charter.documentUrl', null));
    }

    public function test_authenticated_admin_can_manage_pillars(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->post('/zona-integritas/pilar', [
                'number' => '07',
                'title' => 'Inovasi Layanan Digital',
                'description' => 'Penguatan layanan berbasis digital.',
                'sort_order' => 7,
                'is_active' => true,
            ])
            ->assertRedirect();

        $pillar = IntegrityZonePillar::query()->where('number', '07')->firstOrFail();

        $this->actingAs($admin)
            ->put("/zona-integritas/pilar/{$pillar->id}", [
                'title' => 'Inovasi Layanan Digital Terpadu',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('integrity_zone_pillars', [
            'id' => $pillar->id,
            'title' => 'Inovasi Layanan Digital Terpadu',
        ]);

        $this->actingAs($admin)
            ->delete("/zona-integritas/pilar/{$pillar->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('integrity_zone_pillars', ['id' => $pillar->id]);
    }
}
