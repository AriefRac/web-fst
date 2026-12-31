<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Announcement;
use App\Models\Banner;
use App\Models\ProgramAccreditation;
use App\Models\User;
use App\Support\HtmlSanitizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_html_sanitizer_removes_dangerous_elements_and_keeps_safe_markup(): void
    {
        $dirty = '<h2>Judul Aman</h2><p>Paragraf <strong>tebal</strong> dan <a href="https://uinbanten.ac.id" target="_blank">tautan</a>.</p>'
            .'<script>alert(1)</script><svg onload="alert(2)"></svg>'
            .'<img src="/images/test.webp" onerror="alert(3)" alt="Foto">'
            .'<a href="javascript:alert(4)">Klik</a>';

        $clean = HtmlSanitizer::sanitize($dirty);

        $this->assertStringContainsString('<h2>Judul Aman</h2>', $clean);
        $this->assertStringContainsString('<strong>tebal</strong>', $clean);
        $this->assertStringContainsString('rel="noopener noreferrer"', $clean);
        $this->assertStringContainsString('src="/images/test.webp"', $clean);
        $this->assertStringNotContainsString('<script', $clean);
        $this->assertStringNotContainsString('<svg', $clean);
        $this->assertStringNotContainsString('onerror', $clean);
        $this->assertStringNotContainsString('onload', $clean);
        $this->assertStringNotContainsString('javascript:', $clean);
    }

    public function test_announcement_content_is_sanitized_on_store(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', true);

        $this->actingAs($admin)
            ->post('/pengumuman', [
                'title' => 'Pengumuman Uji Sanitasi',
                'category' => 'Akademik',
                'priority' => 'normal',
                'content' => '<p>Isi aman</p><script>alert(1)</script><svg onload="alert(2)"></svg>',
                'issuer' => 'Dekanat FST',
                'thumbnail_file' => UploadedFile::fake()->createWithContent('thumb.png', $tinyPng),
                'is_active' => true,
            ])
            ->assertRedirect();

        $announcement = Announcement::query()->where('title', 'Pengumuman Uji Sanitasi')->firstOrFail();

        $this->assertStringContainsString('<p>Isi aman</p>', $announcement->content);
        $this->assertStringNotContainsString('<script', $announcement->content);
        $this->assertStringNotContainsString('<svg', $announcement->content);
    }

    public function test_partner_logo_rejects_svg_upload(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        $this->actingAs($admin)
            ->post('/profil-fakultas/mitra', [
                'name' => 'Mitra SVG Uji',
                'logo_file' => UploadedFile::fake()->createWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
                'is_active' => true,
            ])
            ->assertSessionHasErrors('logo_file');
    }

    public function test_portal_service_and_banner_reject_javascript_urls(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        $this->actingAs($admin)
            ->post('/layanan-administrasi/portal', [
                'name' => 'Portal Uji',
                'description' => 'Deskripsi portal',
                'url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('url');

        $this->actingAs($admin)
            ->post('/layanan-administrasi/layanan', [
                'title' => 'Layanan Uji',
                'description' => 'Deskripsi layanan',
                'requirements' => ['KTM'],
                'target_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('target_url');

        $banner = Banner::query()->create([
            'title' => 'Banner Uji',
            'subtitle' => 'Subjudul',
            'image_desktop' => '/images/hero/gedung-fst.webp',
            'cta_label' => 'Lihat',
            'cta_url' => '/program-studi',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->put("/banners/{$banner->id}", [
                'title' => 'Banner Uji',
                'cta_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('cta_url');

        $this->actingAs($admin)
            ->put("/banners/{$banner->id}", [
                'title' => 'Banner Uji',
                'cta_url' => '/akreditasi',
            ])
            ->assertRedirect();
    }

    public function test_security_headers_and_appearance_cookie_allowlist(): void
    {
        $response = $this->withUnencryptedCookie('appearance', "dark'\\;alert(1)//")
            ->get('/');

        $response->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
            ->assertHeader('Content-Security-Policy', "frame-ancestors 'self'; object-src 'none'; base-uri 'self'");

        $this->assertStringContainsString("const appearance = 'system';", $response->getContent());
    }

    public function test_deactivated_user_is_blocked_from_settings_routes(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::AdminHumas,
            'is_active' => false,
        ]);

        $this->actingAs($user)
            ->get('/settings/profile')
            ->assertForbidden();

        $this->assertGuest();
    }

    public function test_translate_batch_rejects_cross_site_and_oversized_payload(): void
    {
        $this->postJson('/api/translate-batch', [
            'target' => 'en',
            'items' => [
                ['key' => 'k1', 'text' => 'Halo dunia'],
            ],
        ], ['Sec-Fetch-Site' => 'cross-site'])
            ->assertForbidden();

        $items = [];
        for ($i = 0; $i < 10; $i++) {
            $items[] = [
                'key' => "k{$i}",
                'text' => str_repeat('a', 4500),
            ];
        }

        $this->postJson('/api/translate-batch', [
            'target' => 'en',
            'items' => $items,
        ], ['Sec-Fetch-Site' => 'same-origin'])->assertStatus(422);
    }

    public function test_integrity_zone_and_accreditation_reject_unsafe_urls(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);

        $this->actingAs($admin)
            ->put('/zona-integritas/maklumat', [
                'title' => 'Maklumat Uji',
                'content' => 'Isi maklumat',
                'signatory' => 'Dekan FST',
                'document_url' => 'javascript:alert(1)//.pdf',
            ])
            ->assertSessionHasErrors('document_url');

        $accreditation = ProgramAccreditation::query()->firstOrFail();

        $this->actingAs($admin)
            ->put("/akreditasi/{$accreditation->id}", [
                'study_program' => $accreditation->study_program,
                'accreditation' => 'Baik',
                'valid_until' => '2031',
                'certificate_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('certificate_url');
    }

    public function test_visitor_heartbeat_blocks_cross_site_and_prevents_cookieless_inflation(): void
    {
        $this->postJson('/api/visitors/heartbeat', [], ['Sec-Fetch-Site' => 'cross-site'])
            ->assertForbidden();

        // Dua panggilan tanpa cookie dari IP & User-Agent sama harus tetap dihitung 1 pengunjung.
        $this->postJson('/api/visitors/heartbeat')->assertOk()->assertJson(['online' => 1]);
        $this->flushSession();
        $this->postJson('/api/visitors/heartbeat')->assertOk()->assertJson(['online' => 1]);
    }

    public function test_image_optimizer_rejects_spoofed_non_image_payloads(): void
    {
        Storage::fake('public');
        $fakePng = UploadedFile::fake()->createWithContent('shell.png', '<?php echo "pwn"; ?>');

        $this->expectException(\Illuminate\Validation\ValidationException::class);
        \App\Support\ImageOptimizer::storePublic($fakePng, 'berita-thumbnails');
    }
}
