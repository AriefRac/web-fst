<?php

namespace Tests\Feature;

use App\Enums\NewsStatus;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Post;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoMetaTest extends TestCase
{
    use RefreshDatabase;

    public function test_static_public_pages_render_dynamic_meta_description_and_canonical_urls(): void
    {
        $base = rtrim(url('/'), '/');

        $this->get('/berita?kategori=Kegiatan&q=ai')
            ->assertOk()
            ->assertSee('<meta name="description" content="Kumpulan berita terbaru, prestasi, kegiatan akademik, dan liputan Fakultas Sains dan Teknologi UIN SMH Banten.">', false)
            ->assertSee("<link rel=\"canonical\" href=\"{$base}/berita\">", false)
            ->assertSee("<meta property=\"og:url\" content=\"{$base}/berita\">", false)
            ->assertSee('<meta property="og:type" content="website">', false);

        // Duplicate route /sumber-daya-manusia/dosen must canonicalize to /sumber-daya-manusia
        $this->get('/sumber-daya-manusia/dosen')
            ->assertOk()
            ->assertSee("<link rel=\"canonical\" href=\"{$base}/sumber-daya-manusia\">", false);

        // Duplicate route /matematika must canonicalize to /penelitian/matematika
        $this->get('/matematika')
            ->assertOk()
            ->assertSee("<link rel=\"canonical\" href=\"{$base}/penelitian/matematika\">", false);
    }

    public function test_news_detail_renders_article_open_graph_and_twitter_large_card_from_server(): void
    {
        $base = rtrim(url('/'), '/');

        $post = Post::create([
            'title' => 'Seminar Nasional AI FST UIN Banten',
            'slug' => 'seminar-nasional-ai-fst',
            'excerpt' => 'Mahasiswa dan dosen membahas inovasi kecerdasan buatan untuk sains terapan.',
            'content' => '<p>Isi lengkap seminar nasional.</p>',
            'thumbnail' => 'https://awatwbscoohfwjlsnfuu.supabase.co/storage/v1/object/public/web-fst/berita-thumbnails/seminar.webp',
            'category' => 'Kegiatan',
            'author_name' => 'Admin Humas',
            'reading_time' => 3,
            'status' => NewsStatus::Terbit,
            'published_at' => now()->subHour(),
        ]);

        $this->get("/berita/{$post->slug}")
            ->assertOk()
            ->assertSee("<link rel=\"canonical\" href=\"{$base}/berita/seminar-nasional-ai-fst\">", false)
            ->assertSee('<meta name="description" content="Mahasiswa dan dosen membahas inovasi kecerdasan buatan untuk sains terapan.">', false)
            ->assertSee('<meta property="og:type" content="article">', false)
            ->assertSee('<meta property="og:image" content="https://awatwbscoohfwjlsnfuu.supabase.co/storage/v1/object/public/web-fst/berita-thumbnails/seminar.webp">', false)
            ->assertSee('<meta property="article:section" content="Kegiatan">', false)
            ->assertSee('<meta name="twitter:card" content="summary_large_image">', false);
    }

    public function test_announcement_and_event_detail_routes_render_item_specific_seo_meta(): void
    {
        $base = rtrim(url('/'), '/');

        $announcement = Announcement::create([
            'title' => 'Jadwal KRS Semester Genap 2027',
            'slug' => 'jadwal-krs-genap-2027',
            'category' => 'Akademik',
            'priority' => 'important',
            'issuer' => 'Bagian Akademik FST',
            'summary' => 'Pengisian KRS dibuka mulai tanggal 10 Januari 2027 melalui SIAKAD.',
            'content' => '<p>Detail jadwal pengisian KRS.</p>',
            'is_active' => true,
            'is_pinned' => true,
            'published_at' => now(),
        ]);

        $this->get("/pengumuman/{$announcement->slug}")
            ->assertOk()
            ->assertSee("<link rel=\"canonical\" href=\"{$base}/pengumuman/jadwal-krs-genap-2027\">", false)
            ->assertSee('<meta name="description" content="Pengisian KRS dibuka mulai tanggal 10 Januari 2027 melalui SIAKAD.">', false)
            ->assertSee('<meta property="og:type" content="article">', false);

        $event = Event::create([
            'title' => 'Workshop Keamanan Siber FST',
            'slug' => 'workshop-keamanan-siber-fst',
            'category' => 'Workshop',
            'starts_at' => now()->addDays(5),
            'ends_at' => now()->addDays(5)->addHours(3),
            'location_type' => 'offline',
            'venue' => 'Aula FST UIN SMH Banten',
            'organizer' => 'Prodi Informatika',
            'description' => 'Pelatihan praktik keamanan aplikasi web bersama praktisi industri.',
            'is_active' => true,
        ]);

        $this->get("/agenda/{$event->slug}")
            ->assertOk()
            ->assertSee("<link rel=\"canonical\" href=\"{$base}/agenda/workshop-keamanan-siber-fst\">", false)
            ->assertSee('<meta name="description" content="Pelatihan praktik keamanan aplikasi web bersama praktisi industri.">', false);
    }

    public function test_seo_meta_sanitizes_html_injection_and_blocks_unsafe_image_schemes(): void
    {
        $base = rtrim(url('/'), '/');

        $post = Post::create([
            'title' => 'Berita Aman "Test" <script>alert(1)</script>',
            'slug' => 'berita-aman-xss-check',
            'excerpt' => '<img src=x onerror=alert(1)>Ringkasan <b>bersih</b> untuk SEO.',
            'content' => '<p>Konten berita.</p>',
            'thumbnail' => 'javascript:alert(1)',
            'category' => 'Kegiatan',
            'author_name' => 'Admin Humas',
            'reading_time' => 2,
            'status' => NewsStatus::Terbit,
            'published_at' => now(),
        ]);

        $response = $this->get("/berita/{$post->slug}")->assertOk();

        $html = $response->getContent();
        $this->assertIsString($html);
        $head = strstr($html, '</head>', true);
        $this->assertIsString($head);

        $this->assertStringNotContainsString('<script>alert(1)</script>', $head);
        $this->assertStringNotContainsString('onerror=alert(1)', $head);
        $this->assertStringNotContainsString('javascript:alert(1)', $head);
        $this->assertStringContainsString("<meta property=\"og:image\" content=\"{$base}/og-logo.png?v=2\">", $head);
        $this->assertStringContainsString('<meta name="description" content="Ringkasan bersih untuk SEO.">', $head);
        $this->assertStringContainsString('Berita Aman &quot;Test&quot; alert(1)', $head);
    }

    public function test_public_pages_emit_valid_json_ld_and_prevent_script_breakout_xss(): void
    {
        // 1. Homepage emits CollegeOrUniversity JSON-LD
        $homeHtml = (string) $this->get('/')->assertOk()->getContent();
        $homeSchemas = $this->extractJsonLd($homeHtml);
        $this->assertNotEmpty($homeSchemas);
        $this->assertSame('CollegeOrUniversity', $homeSchemas[0]['@type'] ?? null);

        // 2. Public subpage emits BreadcrumbList
        $akreditasiHtml = (string) $this->get('/akreditasi')->assertOk()->getContent();
        $akreditasiSchemas = $this->extractJsonLd($akreditasiHtml);
        $this->assertCount(1, $akreditasiSchemas);
        $this->assertSame('BreadcrumbList', $akreditasiSchemas[0]['@type'] ?? null);

        // 3. News detail emits NewsArticle + BreadcrumbList and escapes </script> breakout attempts
        $post = Post::create([
            'title' => 'Uji JSON-LD </script><script>alert("xss")</script> Aman',
            'slug' => 'uji-json-ld-aman',
            'excerpt' => 'Ringkasan berita aman </script> untuk schema.',
            'content' => '<p>Konten berita.</p>',
            'thumbnail' => 'https://example.com/news.webp',
            'category' => 'Inovasi',
            'author_name' => 'Tim Humas',
            'reading_time' => 3,
            'status' => NewsStatus::Terbit,
            'published_at' => now()->subHour(),
        ]);

        $newsHtml = (string) $this->get("/berita/{$post->slug}")->assertOk()->getContent();
        $newsHead = (string) strstr($newsHtml, '</head>', true);
        $this->assertStringNotContainsString('<script>alert("xss")</script>', $newsHead);

        $newsSchemas = $this->extractJsonLd($newsHead);
        $types = array_column($newsSchemas, '@type');
        $this->assertContains('NewsArticle', $types);
        $this->assertContains('BreadcrumbList', $types);

        // 4. Event detail emits Event + BreadcrumbList
        $event = Event::create([
            'title' => 'Kuliah Umum Fisika Modern',
            'slug' => 'kuliah-umum-fisika-modern',
            'category' => 'Kuliah Umum',
            'starts_at' => now()->addDays(4),
            'ends_at' => now()->addDays(4)->addHours(2),
            'location_type' => 'hybrid',
            'venue' => 'Gedung FST Lantai 3',
            'organizer' => 'Prodi Fisika',
            'description' => 'Kuliah umum terbuka untuk mahasiswa FST.',
            'is_active' => true,
        ]);

        $eventHtml = (string) $this->get("/agenda/{$event->slug}")->assertOk()->getContent();
        $eventTypes = array_column($this->extractJsonLd($eventHtml), '@type');
        $this->assertContains('Event', $eventTypes);
        $this->assertContains('BreadcrumbList', $eventTypes);

        // 5. Private/noindex route (/login) must not emit JSON-LD
        $loginHtml = (string) $this->get('/login')->assertOk()->getContent();
        $this->assertSame([], $this->extractJsonLd($loginHtml));
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function extractJsonLd(string $html): array
    {
        preg_match_all('/<script type="application\/ld\+json">(.*?)<\/script>/s', $html, $matches);
        $schemas = [];

        foreach ($matches[1] as $rawJson) {
            $decoded = json_decode($rawJson, true, 512, JSON_THROW_ON_ERROR);
            $this->assertIsArray($decoded);
            $schemas[] = $decoded;
        }

        return $schemas;
    }
}
