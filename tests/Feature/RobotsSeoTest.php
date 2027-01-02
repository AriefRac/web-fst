<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RobotsSeoTest extends TestCase
{
    use RefreshDatabase;

    public function test_robots_txt_blocks_private_paths_and_declares_absolute_sitemap_url(): void
    {
        $base = rtrim(url('/'), '/');

        $response = $this->get('/robots.txt')
            ->assertOk()
            ->assertHeader('Content-Type', 'text/plain; charset=UTF-8');

        $cacheControl = (string) $response->headers->get('Cache-Control');
        $this->assertStringContainsString('public', $cacheControl);
        $this->assertStringContainsString('max-age=86400', $cacheControl);

        $body = (string) $response->getContent();
        $this->assertStringContainsString('User-agent: *', $body);
        $this->assertStringContainsString('Disallow: /login', $body);
        $this->assertStringContainsString('Disallow: /dashboard', $body);
        $this->assertStringContainsString('Disallow: /cms', $body);
        $this->assertStringContainsString('Disallow: /settings', $body);
        $this->assertStringContainsString('Disallow: /api/', $body);
        $this->assertStringContainsString("Sitemap: {$base}/sitemap.xml", $body);
    }

    public function test_private_and_auth_routes_send_noindex_header_and_meta_tag(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
            ->assertSee('<meta name="robots" content="noindex, nofollow, noarchive">', false);

        $admin = User::factory()->create([
            'role' => UserRole::SuperAdmin,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->get('/dashboard')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
            ->assertSee('<meta name="robots" content="noindex, nofollow, noarchive">', false);

        $this->actingAs($admin)
            ->get('/cms/berita')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
            ->assertSee('<meta name="robots" content="noindex, nofollow, noarchive">', false);

        $this->actingAs($admin)
            ->get('/settings/profile')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
            ->assertSee('<meta name="robots" content="noindex, nofollow, noarchive">', false);
    }

    public function test_public_pages_remain_indexable_without_noindex_header_or_meta(): void
    {
        foreach (['/', '/berita', '/akreditasi', '/program-studi'] as $path) {
            $response = $this->get($path)->assertOk();
            $this->assertNull($response->headers->get('X-Robots-Tag'));
            $response->assertDontSee('<meta name="robots" content="noindex', false);
        }
    }
}
