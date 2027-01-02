<?php

namespace Tests\Feature;

use App\Enums\NewsStatus;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Post;
use App\Models\StudyProgram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class SitemapTest extends TestCase
{
    use RefreshDatabase;

    public function test_sitemap_returns_valid_xml_with_public_canonical_and_published_urls_only(): void
    {
        Cache::flush();

        Post::create([
            'title' => 'Berita Terbit Publik Sitemap',
            'slug' => 'berita-terbit-publik-sitemap',
            'excerpt' => 'Ringkasan terbit.',
            'content' => '<p>Konten terbit.</p>',
            'thumbnail' => 'https://example.com/public.webp',
            'category' => 'Kegiatan',
            'author_name' => 'Admin Humas',
            'reading_time' => 2,
            'status' => NewsStatus::Terbit,
            'published_at' => now()->subHour(),
        ]);

        Post::create([
            'title' => 'Berita Draft Rahasia',
            'slug' => 'berita-draft-rahasia-sitemap',
            'excerpt' => 'Draft.',
            'content' => '<p>Draft.</p>',
            'thumbnail' => 'https://example.com/draft.webp',
            'category' => 'Kegiatan',
            'author_name' => 'Admin Prodi',
            'reading_time' => 2,
            'status' => NewsStatus::Draft,
        ]);

        Post::create([
            'title' => 'Berita Pending Tinjauan',
            'slug' => 'berita-pending-sitemap',
            'excerpt' => 'Pending.',
            'content' => '<p>Pending.</p>',
            'thumbnail' => 'https://example.com/pending.webp',
            'category' => 'Kegiatan',
            'author_name' => 'Admin Prodi',
            'reading_time' => 2,
            'status' => NewsStatus::MenungguTinjauan,
        ]);

        Announcement::create([
            'title' => 'Pengumuman Aktif Sitemap',
            'slug' => 'pengumuman-aktif-sitemap',
            'category' => 'Akademik',
            'priority' => 'normal',
            'issuer' => 'FST',
            'summary' => 'Aktif.',
            'content' => '<p>Aktif.</p>',
            'is_active' => true,
            'is_pinned' => false,
            'published_at' => now(),
        ]);

        Announcement::create([
            'title' => 'Pengumuman Nonaktif Rahasia',
            'slug' => 'pengumuman-nonaktif-rahasia',
            'category' => 'Akademik',
            'priority' => 'normal',
            'issuer' => 'FST',
            'summary' => 'Nonaktif.',
            'content' => '<p>Nonaktif.</p>',
            'is_active' => false,
            'is_pinned' => false,
            'published_at' => now(),
        ]);

        Event::create([
            'title' => 'Agenda Aktif Sitemap',
            'slug' => 'agenda-aktif-sitemap',
            'category' => 'Seminar',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHours(2),
            'location_type' => 'offline',
            'venue' => 'Aula FST',
            'organizer' => 'FST',
            'description' => 'Deskripsi agenda aktif.',
            'is_active' => true,
        ]);

        Event::create([
            'title' => 'Agenda Nonaktif Rahasia',
            'slug' => 'agenda-nonaktif-rahasia',
            'category' => 'Seminar',
            'starts_at' => now()->addDays(3),
            'ends_at' => now()->addDays(3)->addHours(2),
            'location_type' => 'offline',
            'venue' => 'Aula FST',
            'organizer' => 'FST',
            'description' => 'Deskripsi agenda nonaktif.',
            'is_active' => false,
        ]);

        StudyProgram::create([
            'slug' => 'prodi-nonaktif-rahasia',
            'name' => 'Prodi Nonaktif',
            'degree' => 'S1',
            'href' => 'https://example.com',
            'sort_order' => 99,
            'is_active' => false,
        ]);

        $response = $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8');

        $cacheControl = (string) $response->headers->get('Cache-Control');
        $this->assertStringContainsString('public', $cacheControl);
        $this->assertStringContainsString('max-age=1800', $cacheControl);

        $content = (string) $response->getContent();
        $xml = simplexml_load_string($content);
        $this->assertNotFalse($xml, 'Sitemap must be valid XML.');

        $base = rtrim(url('/'), '/');

        // Canonical public static & active dynamic URLs MUST be included
        $this->assertStringContainsString("<loc>{$base}/</loc>", $content);
        $this->assertStringContainsString("<loc>{$base}/berita</loc>", $content);
        $this->assertStringContainsString("<loc>{$base}/berita/berita-terbit-publik-sitemap</loc>", $content);
        $this->assertStringContainsString("<loc>{$base}/pengumuman/pengumuman-aktif-sitemap</loc>", $content);
        $this->assertStringContainsString("<loc>{$base}/agenda/agenda-aktif-sitemap</loc>", $content);
        $this->assertStringContainsString("<loc>{$base}/penelitian/informatika</loc>", $content);

        // Security: drafts, pending, inactive records & private/CMS routes MUST NOT leak
        $this->assertStringNotContainsString('berita-draft-rahasia-sitemap', $content);
        $this->assertStringNotContainsString('berita-pending-sitemap', $content);
        $this->assertStringNotContainsString('pengumuman-nonaktif-rahasia', $content);
        $this->assertStringNotContainsString('agenda-nonaktif-rahasia', $content);
        $this->assertStringNotContainsString('prodi-nonaktif-rahasia', $content);
        $this->assertStringNotContainsString('/cms', $content);
        $this->assertStringNotContainsString('/dashboard', $content);
        $this->assertStringNotContainsString('/login', $content);
        $this->assertStringNotContainsString('/settings', $content);

        // Deduplication: alias URLs must not be duplicated in sitemap
        $this->assertStringNotContainsString("<loc>{$base}/sumber-daya-manusia/dosen</loc>", $content);
        $this->assertStringNotContainsString("<loc>{$base}/matematika</loc>", $content);
    }
}
