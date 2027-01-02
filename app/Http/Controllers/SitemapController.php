<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Event;
use App\Models\Post;
use App\Models\StudyProgram;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

/**
 * Menghasilkan /sitemap.xml dinamis khusus halaman publik & konten terbit/aktif.
 * Di-cache 30 menit agar ringan bagi database dan terlindung dari beban crawl berlebih.
 */
class SitemapController extends Controller
{
    private const CACHE_TTL_SECONDS = 1800;

    private const MAX_DYNAMIC_ITEMS = 5000;

    public function __invoke(Request $request): Response
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $cacheKey = 'seo.sitemap.xml.'.md5($baseUrl);

        $xml = Cache::remember(
            $cacheKey,
            self::CACHE_TTL_SECONDS,
            fn (): string => $this->buildXml($baseUrl),
        );

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Cache-Control' => 'public, max-age='.self::CACHE_TTL_SECONDS,
        ]);
    }

    private function buildXml(string $baseUrl): string
    {
        /** @var list<array{loc: string, lastmod: string|null, changefreq: string, priority: string}> $entries */
        $entries = [];

        foreach ($this->staticRoutes() as $item) {
            $entries[] = [
                'loc' => $baseUrl.$item['path'],
                'lastmod' => null,
                'changefreq' => $item['changefreq'],
                'priority' => $item['priority'],
            ];
        }

        if (Schema::hasTable('program_studi')) {
            $programs = StudyProgram::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->limit(self::MAX_DYNAMIC_ITEMS)
                ->get(['slug', 'updated_at']);

            foreach ($programs as $program) {
                if ($program->slug === '') {
                    continue;
                }

                $entries[] = [
                    'loc' => $baseUrl.'/penelitian/'.rawurlencode($program->slug),
                    'lastmod' => $this->formatDate($program->updated_at),
                    'changefreq' => 'monthly',
                    'priority' => '0.7',
                ];
            }
        }

        if (Schema::hasTable('berita')) {
            $posts = Post::query()
                ->published()
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(self::MAX_DYNAMIC_ITEMS)
                ->get(['slug', 'published_at', 'updated_at']);

            foreach ($posts as $post) {
                if ($post->slug === '') {
                    continue;
                }

                $entries[] = [
                    'loc' => $baseUrl.'/berita/'.rawurlencode($post->slug),
                    'lastmod' => $this->formatDate($post->updated_at ?? $post->published_at),
                    'changefreq' => 'weekly',
                    'priority' => '0.8',
                ];
            }
        }

        if (Schema::hasTable('pengumuman')) {
            $announcements = Announcement::query()
                ->where('is_active', true)
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(self::MAX_DYNAMIC_ITEMS)
                ->get(['slug', 'published_at', 'updated_at']);

            foreach ($announcements as $announcement) {
                if ($announcement->slug === '') {
                    continue;
                }

                $entries[] = [
                    'loc' => $baseUrl.'/pengumuman/'.rawurlencode($announcement->slug),
                    'lastmod' => $this->formatDate($announcement->updated_at ?? $announcement->published_at),
                    'changefreq' => 'weekly',
                    'priority' => '0.7',
                ];
            }
        }

        if (Schema::hasTable('agenda')) {
            $events = Event::query()
                ->where('is_active', true)
                ->orderByDesc('starts_at')
                ->orderByDesc('id')
                ->limit(self::MAX_DYNAMIC_ITEMS)
                ->get(['slug', 'updated_at']);

            foreach ($events as $event) {
                if ($event->slug === '') {
                    continue;
                }

                $entries[] = [
                    'loc' => $baseUrl.'/agenda/'.rawurlencode($event->slug),
                    'lastmod' => $this->formatDate($event->updated_at),
                    'changefreq' => 'weekly',
                    'priority' => '0.7',
                ];
            }
        }

        $lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ];

        foreach ($entries as $entry) {
            $loc = htmlspecialchars($entry['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $lines[] = '  <url>';
            $lines[] = "    <loc>{$loc}</loc>";
            if ($entry['lastmod'] !== null) {
                $lastmod = htmlspecialchars($entry['lastmod'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $lines[] = "    <lastmod>{$lastmod}</lastmod>";
            }
            $lines[] = "    <changefreq>{$entry['changefreq']}</changefreq>";
            $lines[] = "    <priority>{$entry['priority']}</priority>";
            $lines[] = '  </url>';
        }

        $lines[] = '</urlset>';

        return implode("\n", $lines)."\n";
    }

    /**
     * Daftar URL publik kanonis (tanpa duplikat alias maupun rute privat/CMS).
     *
     * @return list<array{path: string, changefreq: string, priority: string}>
     */
    private function staticRoutes(): array
    {
        return [
            ['path' => '/', 'changefreq' => 'daily', 'priority' => '1.0'],
            ['path' => '/berita', 'changefreq' => 'daily', 'priority' => '0.9'],
            ['path' => '/pengumuman', 'changefreq' => 'daily', 'priority' => '0.9'],
            ['path' => '/agenda', 'changefreq' => 'daily', 'priority' => '0.9'],
            ['path' => '/profil/sambutan-dekan', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['path' => '/profil/sekilas-fst', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['path' => '/struktur-organisasi', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['path' => '/akreditasi', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['path' => '/program-studi', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['path' => '/sumber-daya-manusia', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['path' => '/sumber-daya-manusia/tenaga-kependidikan', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/alumni', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/fasilitas', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/zona-integritas', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/beasiswa', 'changefreq' => 'weekly', 'priority' => '0.8'],
            ['path' => '/panduan-akademik', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/kalender', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/portal-akademik', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/layanan-administrasi', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['path' => '/dokumen', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ['path' => '/kritik-saran', 'changefreq' => 'monthly', 'priority' => '0.6'],
        ];
    }

    private function formatDate(mixed $date): ?string
    {
        if ($date instanceof \DateTimeInterface) {
            return Carbon::instance($date)->toAtomString();
        }

        return null;
    }
}
