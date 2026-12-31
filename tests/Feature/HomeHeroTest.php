<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Banner;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeHeroTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_loads_two_hero_banners_when_no_upcoming_agenda_exists(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/home')
                ->has('banners', 2)
                ->where('banners.0.title', 'Sains Unggul, Teknologi Inovatif, Berkarakter Islami')
                ->where('banners.1.title', 'Seluruh Program Studi Terakreditasi Resmi Nasional'));
    }

    public function test_slide_3_activates_automatically_from_nearest_upcoming_agenda_and_deactivates_when_removed(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        // Agenda yang lebih jauh
        $this->actingAs($admin)
            ->post('/agenda', [
                'title' => 'Seminar Nasional Sains Masa Depan',
                'starts_at' => now()->addDays(20)->setTime(9, 0)->toIso8601String(),
                'ends_at' => now()->addDays(20)->setTime(15, 0)->toIso8601String(),
                'location_type' => 'offline',
                'venue' => 'Auditorium Utama FST',
            ])
            ->assertRedirect();

        // Agenda yang paling dekat
        $nearestStart = now()->addDays(5)->setTime(8, 30);
        $this->actingAs($admin)
            ->post('/agenda', [
                'title' => 'Kuliah Umum Kecerdasan Buatan',
                'starts_at' => $nearestStart->toIso8601String(),
                'ends_at' => $nearestStart->copy()->addHours(3)->toIso8601String(),
                'location_type' => 'hybrid',
                'venue' => 'Aula Lantai 3 FST',
                'description' => 'Membahas penerapan AI dalam riset sains dan teknologi modern.',
            ])
            ->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/home')
                ->has('banners', 3)
                ->where('banners.2.title', 'Kuliah Umum Kecerdasan Buatan')
                ->where('banners.2.subtitle', fn ($val) => is_string($val) && str_contains($val, 'Membahas penerapan AI dalam riset sains dan teknologi modern.'))
                ->where('banners.2.ctaUrl', '/agenda')
                ->where('banners.2.imageDesktop', '')
                ->where('banners.2.calendarDate', fn ($val) => is_string($val) && $val !== ''));

        // Hapus semua agenda mendatang -> Slide 3 otomatis nonaktif kembali
        foreach (Event::query()->get() as $event) {
            $this->actingAs($admin)
                ->delete("/agenda/{$event->id}")
                ->assertRedirect();
        }

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/home')
                ->has('banners', 2));
    }

    public function test_past_or_cancelled_agenda_does_not_activate_slide_3(): void
    {
        Event::query()->create([
            'title' => 'Agenda Sudah Berlalu',
            'slug' => 'agenda-sudah-berlalu',
            'category' => 'Seminar',
            'starts_at' => now()->subDays(5),
            'ends_at' => now()->subDays(4),
            'location_type' => 'offline',
            'venue' => 'Aula FST',
            'execution_status' => 'scheduled',
            'organizer' => 'FST',
            'description' => 'Selesai',
            'is_active' => true,
        ]);

        Event::query()->create([
            'title' => 'Agenda Sudah Mulai Sebelumnya',
            'slug' => 'agenda-sudah-mulai',
            'category' => 'Akademik',
            'starts_at' => now()->subDays(6),
            'ends_at' => now()->addDays(20),
            'location_type' => 'offline',
            'venue' => 'Kampus FST',
            'execution_status' => 'scheduled',
            'organizer' => 'FST',
            'description' => 'Sedang berjalan',
            'is_active' => true,
        ]);

        Event::query()->create([
            'title' => 'Agenda Dibatalkan',
            'slug' => 'agenda-dibatalkan',
            'category' => 'Seminar',
            'starts_at' => now()->addDays(3),
            'ends_at' => now()->addDays(3)->addHours(2),
            'location_type' => 'offline',
            'venue' => 'Aula FST',
            'execution_status' => 'cancelled',
            'organizer' => 'FST',
            'description' => 'Dibatalkan',
            'is_active' => true,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/home')
                ->has('banners', 2)
                ->has('upcomingEvents', 1)
                ->where('upcomingEvents.0.title', 'Agenda Sudah Mulai Sebelumnya'));
    }

    public function test_admin_humas_can_manage_agenda_while_admin_prodi_cannot(): void
    {
        $humas = User::factory()->create(['role' => UserRole::AdminHumas]);
        $prodi = User::factory()->create(['role' => UserRole::AdminProdi]);

        $this->actingAs($humas)
            ->post('/agenda', [
                'title' => 'Agenda Humas',
                'starts_at' => now()->addDays(2)->toIso8601String(),
                'ends_at' => now()->addDays(2)->addHours(2)->toIso8601String(),
                'location_type' => 'offline',
            ])
            ->assertRedirect();

        $this->actingAs($prodi)
            ->post('/agenda', [
                'title' => 'Agenda Tidak Sah',
                'starts_at' => now()->addDays(2)->toIso8601String(),
                'ends_at' => now()->addDays(2)->addHours(2)->toIso8601String(),
                'location_type' => 'offline',
            ])
            ->assertForbidden();
    }

    public function test_guest_cannot_update_home_banner(): void
    {
        $banner = Banner::query()->firstOrFail();

        $this->put("/banners/{$banner->id}", [
            'title' => 'Judul Ubah Tamu',
        ])->assertRedirect('/login');
    }

    public function test_authenticated_admin_can_customize_slide_1_and_slide_2_from_database(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
        $slide1 = Banner::query()->where('sort_order', 1)->firstOrFail();
        $slide2 = Banner::query()->where('sort_order', 2)->firstOrFail();

        $this->actingAs($admin)
            ->put("/banners/{$slide1->id}", [
                'title' => 'Judul Slide 1 Custom CMS',
                'subtitle' => 'Keterangan Slide 1 Custom CMS',
            ])
            ->assertRedirect();

        $this->actingAs($admin)
            ->put("/banners/{$slide2->id}", [
                'title' => 'Judul Slide 2 Custom CMS',
                'subtitle' => 'Keterangan Slide 2 Custom CMS',
            ])
            ->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('banners.0.title', 'Judul Slide 1 Custom CMS')
                ->where('banners.0.subtitle', 'Keterangan Slide 1 Custom CMS')
                ->where('banners.1.title', 'Judul Slide 2 Custom CMS')
                ->where('banners.1.subtitle', 'Keterangan Slide 2 Custom CMS'));
    }
}
