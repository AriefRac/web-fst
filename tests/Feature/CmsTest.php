<?php

namespace Tests\Feature;

use App\Models\Partner;
use App\Models\SiteSetting;
use App\Models\StudyProgram;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CmsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
        config(['services.libretranslate.url' => null]);
    }

    public function test_content_seeder_populates_cms_tables(): void
    {
        $this->seed(ContentSeeder::class);

        $this->assertGreaterThanOrEqual(20, SiteSetting::count());
        $this->assertSame(5, StudyProgram::count());
        $this->assertNull(StudyProgram::first()?->cover_image);
        $this->assertSame(5, Partner::count());
    }

    public function test_guests_cannot_access_cms_routes(): void
    {
        $this->get('/cms/settings')->assertRedirect('/login');
        $this->get('/cms/partners')->assertRedirect('/login');
    }

    public function test_authenticated_user_can_view_cms_dashboard_and_update_settings(): void
    {
        $this->seed(ContentSeeder::class);
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('dashboard'));

        $this->actingAs($user)
            ->get('/cms/settings')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('cms/settings'));

        $this->actingAs($user)
            ->put('/cms/settings', [
                'values' => [
                    'faculty_name' => 'Fakultas Sains & Teknologi FST',
                ],
            ])
            ->assertRedirect();

        $this->assertSame(
            'Fakultas Sains & Teknologi FST',
            SiteSetting::where('key', 'faculty_name')->value('value'),
        );
    }

    public function test_authenticated_user_can_crud_cms_resource(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/cms/partners', [
                'name' => 'Mitra Uji Coba',
                'logo' => '/images/partners/brin.webp',
                'sort_order' => 1,
                'is_active' => true,
            ])
            ->assertRedirect();

        $partner = Partner::where('name', 'Mitra Uji Coba')->firstOrFail();

        $this->actingAs($user)
            ->put("/cms/partners/{$partner->id}", [
                'name' => 'Mitra Uji Coba Diperbarui',
                'logo' => '/images/partners/bpom.webp',
                'sort_order' => 2,
                'is_active' => false,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('partners', [
            'id' => $partner->id,
            'name' => 'Mitra Uji Coba Diperbarui',
        ]);

        $this->actingAs($user)
            ->delete("/cms/partners/{$partner->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('partners', ['id' => $partner->id]);
    }
}

