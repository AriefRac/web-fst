<?php

namespace Tests\Feature;

use App\Models\Banner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeHeroTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_loads_hero_banners_from_database(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/home')
                ->has('banners', 3)
                ->where('banners.0.title', 'Sains Unggul, Teknologi Inovatif, Berkarakter Islami')
                ->where('banners.1.title', 'Seluruh Program Studi Terakreditasi Resmi Nasional'));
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
        $admin = User::factory()->create();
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
