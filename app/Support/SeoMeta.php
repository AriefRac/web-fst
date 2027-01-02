<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Pembentuk metadata SEO dinamis sisi server (HTML awal Blade) agar terbaca
 * optimal oleh Googlebot, WhatsApp, Telegram, dan media sosial tanpa menambah
 * query database maupun beban SSR daemon.
 */
class SeoMeta
{
    public const DEFAULT_DESCRIPTION = 'Portal resmi Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten. Informasi program studi, berita, pengumuman, agenda, riset, dan layanan akademik.';

    private const DEFAULT_OG_IMAGE_PATH = '/og-logo.png?v=2';

    /**
     * Metadata bawaan per nama route publik.
     *
     * @return array<string, array{title?: string, description: string, canonical_route?: string, canonical_params?: array<string, string>}>
     */
    private static function routeDefaults(): array
    {
        return [
            'home' => [
                'description' => self::DEFAULT_DESCRIPTION,
            ],
            'profil.sambutan-dekan' => [
                'title' => 'Sambutan Dekan',
                'description' => 'Sambutan resmi Dekan Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'profil.sekilas-fst' => [
                'title' => 'Sekilas FST',
                'description' => 'Profil singkat, visi, misi, tujuan, dan sejarah Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'struktur-organisasi.index' => [
                'title' => 'Struktur Organisasi',
                'description' => 'Bagan dan susunan pimpinan serta pengelola Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'akreditasi.index' => [
                'title' => 'Akreditasi Program Studi',
                'description' => 'Status akreditasi resmi program studi dan dokumen sertifikat akreditasi Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
            'sumber-daya-manusia.index' => [
                'title' => 'Sumber Daya Manusia',
                'description' => 'Direktori dosen dan tenaga kependidikan Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
                'canonical_route' => 'sumber-daya-manusia.index',
            ],
            'sumber-daya-manusia.dosen' => [
                'title' => 'Dosen',
                'description' => 'Direktori dosen Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten berdasarkan program studi.',
                'canonical_route' => 'sumber-daya-manusia.index',
            ],
            'sumber-daya-manusia.tenaga-kependidikan' => [
                'title' => 'Tenaga Kependidikan',
                'description' => 'Daftar tenaga kependidikan dan staf administrasi Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'alumni.index' => [
                'title' => 'Alumni',
                'description' => 'Jejak lulusan, testimoni, dan kontribusi alumni Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'fasilitas.index' => [
                'title' => 'Fasilitas & Denah',
                'description' => 'Informasi laboratorium, ruang kuliah, fasilitas pendukung akademik, dan denah gedung FST UIN SMH Banten.',
            ],
            'zona-integritas.index' => [
                'title' => 'Zona Integritas',
                'description' => 'Komitmen pembangunan Zona Integritas menuju WBK/WBBM di Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
            'berita.index' => [
                'title' => 'Berita & Artikel',
                'description' => 'Kumpulan berita terbaru, prestasi, kegiatan akademik, dan liputan Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
            'program-studi.index' => [
                'title' => 'Program Studi',
                'description' => 'Daftar program studi sarjana di Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'beasiswa.index' => [
                'title' => 'Beasiswa',
                'description' => 'Informasi program beasiswa aktif dan syarat pendaftaran bagi mahasiswa FST UIN Sultan Maulana Hasanuddin Banten.',
            ],
            'panduan-akademik.index' => [
                'title' => 'Panduan Akademik',
                'description' => 'Buku pedoman akademik, kurikulum, dan peraturan perkuliahan Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
            'kalender.index' => [
                'title' => 'Kalender Akademik',
                'description' => 'Jadwal kegiatan akademik, registrasi, perkuliahan, dan ujian semester FST UIN SMH Banten.',
            ],
            'portal-akademik.index' => [
                'title' => 'Portal Akademik & Kemahasiswaan',
                'description' => 'Akses cepat ke sistem informasi akademik, SIAKAD, e-learning, dan layanan digital mahasiswa FST UIN SMH Banten.',
            ],
            'penelitian.index' => [
                'title' => 'Penelitian & Jurnal Ilmiah',
                'description' => 'Publikasi ilmiah, jurnal terakreditasi, dan kegiatan riset sivitas akademika FST UIN SMH Banten.',
                'canonical_route' => 'penelitian.show',
                'canonical_params' => ['prodiKey' => 'informatika'],
            ],
            'layanan-administrasi.index' => [
                'title' => 'Layanan Administrasi',
                'description' => 'Alur pengajuan surat menyurat, standar mutu layanan, dan prosedur administrasi FST UIN SMH Banten.',
            ],
            'kritik-saran.index' => [
                'title' => 'Kritik & Saran',
                'description' => 'Kanal resmi penyampaian kritik, saran, aspirasi, dan pengaduan layanan FST UIN SMH Banten.',
            ],
            'agenda.index' => [
                'title' => 'Agenda & Kegiatan',
                'description' => 'Jadwal seminar, kuliah umum, workshop, dan agenda resmi Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
            'pengumuman.index' => [
                'title' => 'Pengumuman',
                'description' => 'Pengumuman resmi akademik, kemahasiswaan, dan administrasi Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
            'dokumen.index' => [
                'title' => 'Dokumen & Unduhan',
                'description' => 'Pusat unduhan formulir, SOP, surat keputusan, dan dokumen resmi Fakultas Sains dan Teknologi UIN SMH Banten.',
            ],
        ];
    }

    /**
     * Hasilkan metadata SEO bawaan untuk request yang sedang berjalan.
     *
     * @return array{
     *     title: string,
     *     description: string,
     *     canonical: string,
     *     type: string,
     *     image: string,
     *     image_alt: string,
     *     is_default_image: bool,
     *     twitter_card: string,
     *     published_time: string|null,
     *     modified_time: string|null,
     *     section: string|null,
     *     site_name: string,
     *     locale: string,
     *     noindex: bool,
     *     json_ld: list<array<string, mixed>>,
     * }
     */
    public static function forRequest(Request $request): array
    {
        $routeName = (string) ($request->route()?->getName() ?? '');
        $defaults = self::routeDefaults()[$routeName] ?? [];

        $overrides = [];
        if (isset($defaults['title'])) {
            $overrides['title'] = $defaults['title'];
        }
        if (isset($defaults['description'])) {
            $overrides['description'] = $defaults['description'];
        }
        if (isset($defaults['canonical_route'])) {
            $overrides['canonical'] = route(
                $defaults['canonical_route'],
                $defaults['canonical_params'] ?? [],
            );
        }

        if (! self::isNoIndexRequest($request) && isset($defaults['title'])) {
            $overrides['json_ld'] = [
                self::breadcrumbSchema($request, [
                    ['name' => 'Beranda', 'url' => self::absoluteUrl($request, '/')],
                    ['name' => $defaults['title'], 'url' => $overrides['canonical'] ?? $request->url()],
                ]),
            ];
        }

        return self::make($request, $overrides);
    }

    /**
     * Bangun payload SEO lengkap dengan sanitasi teks & validasi URL yang ketat.
     *
     * @param  array{
     *     title?: string|null,
     *     description?: string|null,
     *     canonical?: string|null,
     *     type?: string|null,
     *     image?: string|null,
     *     image_alt?: string|null,
     *     twitter_card?: string|null,
     *     published_time?: string|null,
     *     modified_time?: string|null,
     *     section?: string|null,
     *     json_ld?: list<array<string, mixed>>,
     * }  $overrides
     * @return array{
     *     title: string,
     *     description: string,
     *     canonical: string,
     *     type: string,
     *     image: string,
     *     image_alt: string,
     *     is_default_image: bool,
     *     twitter_card: string,
     *     published_time: string|null,
     *     modified_time: string|null,
     *     section: string|null,
     *     site_name: string,
     *     locale: string,
     *     noindex: bool,
     *     json_ld: list<array<string, mixed>>,
     * }
     */
    public static function make(Request $request, array $overrides = []): array
    {
        $siteName = self::sanitizeText((string) config('app.name', 'FST UIN SMH Banten'), 80);
        if ($siteName === '') {
            $siteName = 'FST UIN SMH Banten';
        }

        $rawTitle = self::sanitizeText($overrides['title'] ?? null, 110);
        $fullTitle = $rawTitle !== ''
            ? (str_contains($rawTitle, $siteName) ? $rawTitle : "{$rawTitle} - {$siteName}")
            : $siteName;

        $description = self::sanitizeText($overrides['description'] ?? null, 160);
        if ($description === '') {
            $description = self::DEFAULT_DESCRIPTION;
        }

        $canonical = self::resolveCanonicalUrl($request, $overrides['canonical'] ?? null);

        $defaultImage = self::absoluteUrl($request, self::DEFAULT_OG_IMAGE_PATH);
        $resolvedImage = self::resolveAbsoluteImageUrl($request, $overrides['image'] ?? null);
        $isDefaultImage = $resolvedImage === '' || $resolvedImage === $defaultImage;
        $image = $isDefaultImage ? $defaultImage : $resolvedImage;

        $imageAlt = self::sanitizeText($overrides['image_alt'] ?? null, 120);
        if ($imageAlt === '') {
            $imageAlt = $rawTitle !== '' ? $rawTitle : $siteName;
        }

        $type = ($overrides['type'] ?? 'website') === 'article' ? 'article' : 'website';
        $twitterCard = $overrides['twitter_card']
            ?? ($isDefaultImage ? 'summary' : 'summary_large_image');
        if (! in_array($twitterCard, ['summary', 'summary_large_image'], true)) {
            $twitterCard = 'summary';
        }

        $section = self::sanitizeText($overrides['section'] ?? null, 60);

        $noindex = self::isNoIndexRequest($request);
        $jsonLd = ! $noindex ? ($overrides['json_ld'] ?? []) : [];

        return [
            'title' => $fullTitle,
            'description' => $description,
            'canonical' => $canonical,
            'type' => $type,
            'image' => $image,
            'image_alt' => $imageAlt,
            'is_default_image' => $isDefaultImage,
            'twitter_card' => $twitterCard,
            'published_time' => self::sanitizeIsoDate($overrides['published_time'] ?? null),
            'modified_time' => self::sanitizeIsoDate($overrides['modified_time'] ?? null),
            'section' => $section !== '' ? $section : null,
            'site_name' => $siteName,
            'locale' => 'id_ID',
            'noindex' => $noindex,
            'json_ld' => $jsonLd,
        ];
    }

    /**
     * Encode struktur JSON-LD secara aman terhadap XSS (escaping tag <, >, &, ', ").
     *
     * @param  array<string, mixed>  $schema
     */
    public static function encodeJsonLd(array $schema): string
    {
        return json_encode(
            $schema,
            JSON_UNESCAPED_SLASHES
            | JSON_UNESCAPED_UNICODE
            | JSON_HEX_TAG
            | JSON_HEX_AMP
            | JSON_HEX_APOS
            | JSON_HEX_QUOT
            | JSON_THROW_ON_ERROR,
        );
    }

    /**
     * Schema CollegeOrUniversity untuk halaman Beranda (tanpa query DB tambahan).
     *
     * @param  array<string, mixed>|null  $sharedSettings
     * @return array<string, mixed>
     */
    public static function organizationSchema(Request $request, ?array $sharedSettings = null): array
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $logoUrl = self::absoluteUrl($request, self::DEFAULT_OG_IMAGE_PATH);

        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'CollegeOrUniversity',
            'name' => 'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
            'alternateName' => self::sanitizeText((string) config('app.name', 'FST UIN SMH Banten'), 80),
            'url' => $baseUrl,
            'logo' => $logoUrl,
            'description' => self::DEFAULT_DESCRIPTION,
        ];

        if (is_array($sharedSettings)) {
            $email = self::sanitizeText(is_string($sharedSettings['email'] ?? null) ? $sharedSettings['email'] : null, 120);
            if ($email !== '') {
                $schema['email'] = $email;
            }

            $phone = self::sanitizeText(is_string($sharedSettings['phone'] ?? null) ? $sharedSettings['phone'] : null, 40);
            if ($phone !== '') {
                $schema['telephone'] = $phone;
            }

            $address = self::sanitizeText(is_string($sharedSettings['address'] ?? null) ? $sharedSettings['address'] : null, 200);
            if ($address !== '') {
                $schema['address'] = [
                    '@type' => 'PostalAddress',
                    'streetAddress' => $address,
                    'addressCountry' => 'ID',
                ];
            }

            if (is_array($sharedSettings['socials'] ?? null)) {
                $sameAs = [];
                foreach ($sharedSettings['socials'] as $socialUrl) {
                    if (is_string($socialUrl) && self::isSafeHttpUrl($socialUrl)) {
                        $sameAs[] = trim($socialUrl);
                    }
                }
                if ($sameAs !== []) {
                    $schema['sameAs'] = array_values(array_unique($sameAs));
                }
            }
        }

        return $schema;
    }

    /**
     * Schema BreadcrumbList untuk membantu navigasi rich snippet di hasil pencarian.
     *
     * @param  list<array{name: string, url: string}>  $items
     * @return array<string, mixed>
     */
    public static function breadcrumbSchema(Request $request, array $items): array
    {
        $listItems = [];
        $position = 1;

        foreach ($items as $item) {
            $name = self::sanitizeText($item['name'], 110);
            if ($name === '') {
                continue;
            }

            $listItems[] = [
                '@type' => 'ListItem',
                'position' => $position++,
                'name' => $name,
                'item' => self::resolveCanonicalUrl($request, $item['url']),
            ];
        }

        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => $listItems,
        ];
    }

    /**
     * Schema NewsArticle untuk halaman detail berita (/berita/{slug}).
     *
     * @param  array{
     *     headline: string,
     *     description?: string|null,
     *     url: string,
     *     image?: string|null,
     *     published_time?: string|null,
     *     modified_time?: string|null,
     *     author?: string|null,
     *     section?: string|null,
     * }  $article
     * @return array<string, mixed>
     */
    public static function newsArticleSchema(Request $request, array $article): array
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $logoUrl = self::absoluteUrl($request, self::DEFAULT_OG_IMAGE_PATH);
        $canonicalUrl = self::resolveCanonicalUrl($request, $article['url']);
        $imageUrl = self::resolveAbsoluteImageUrl($request, $article['image'] ?? null) ?: $logoUrl;
        $authorName = self::sanitizeText($article['author'] ?? null, 100) ?: 'Humas FST UIN SMH Banten';

        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'NewsArticle',
            'headline' => self::sanitizeText($article['headline'], 110),
            'description' => self::sanitizeText($article['description'] ?? null, 160) ?: self::DEFAULT_DESCRIPTION,
            'image' => [$imageUrl],
            'inLanguage' => 'id-ID',
            'mainEntityOfPage' => [
                '@type' => 'WebPage',
                '@id' => $canonicalUrl,
            ],
            'author' => [
                '@type' => 'Person',
                'name' => $authorName,
            ],
            'publisher' => [
                '@type' => 'CollegeOrUniversity',
                'name' => 'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
                'url' => $baseUrl,
                'logo' => [
                    '@type' => 'ImageObject',
                    'url' => $logoUrl,
                ],
            ],
        ];

        $published = self::sanitizeIsoDate($article['published_time'] ?? null);
        if ($published !== null) {
            $schema['datePublished'] = $published;
        }

        $modified = self::sanitizeIsoDate($article['modified_time'] ?? null);
        if ($modified !== null) {
            $schema['dateModified'] = $modified;
        }

        $section = self::sanitizeText($article['section'] ?? null, 60);
        if ($section !== '') {
            $schema['articleSection'] = $section;
        }

        return $schema;
    }

    /**
     * Schema Event untuk halaman detail agenda (/agenda/{slug}).
     *
     * @param  array{
     *     name: string,
     *     description?: string|null,
     *     url: string,
     *     start_date?: string|null,
     *     end_date?: string|null,
     *     location_type?: string|null,
     *     venue?: string|null,
     *     organizer?: string|null,
     *     execution_status?: string|null,
     * }  $event
     * @return array<string, mixed>
     */
    public static function eventSchema(Request $request, array $event): array
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $canonicalUrl = self::resolveCanonicalUrl($request, $event['url']);

        $attendanceMode = match ($event['location_type'] ?? 'offline') {
            'online' => 'https://schema.org/OnlineEventAttendanceMode',
            'hybrid' => 'https://schema.org/MixedEventAttendanceMode',
            default => 'https://schema.org/OfflineEventAttendanceMode',
        };

        $eventStatus = match ($event['execution_status'] ?? 'terjadwal') {
            'ditunda' => 'https://schema.org/EventPostponed',
            'dibatalkan' => 'https://schema.org/EventCancelled',
            default => 'https://schema.org/EventScheduled',
        };

        $venue = self::sanitizeText($event['venue'] ?? null, 150) ?: 'Fakultas Sains dan Teknologi UIN SMH Banten';
        $location = ($event['location_type'] ?? 'offline') === 'online'
            ? ['@type' => 'VirtualLocation', 'url' => $canonicalUrl]
            : ['@type' => 'Place', 'name' => $venue];

        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'Event',
            'name' => self::sanitizeText($event['name'], 120),
            'description' => self::sanitizeText($event['description'] ?? null, 160) ?: self::DEFAULT_DESCRIPTION,
            'url' => $canonicalUrl,
            'eventAttendanceMode' => $attendanceMode,
            'eventStatus' => $eventStatus,
            'location' => $location,
            'organizer' => [
                '@type' => 'CollegeOrUniversity',
                'name' => self::sanitizeText($event['organizer'] ?? null, 100) ?: 'Fakultas Sains dan Teknologi UIN SMH Banten',
                'url' => $baseUrl,
            ],
        ];

        $startDate = self::sanitizeIsoDate($event['start_date'] ?? null);
        if ($startDate !== null) {
            $schema['startDate'] = $startDate;
        }

        $endDate = self::sanitizeIsoDate($event['end_date'] ?? null);
        if ($endDate !== null) {
            $schema['endDate'] = $endDate;
        }

        return $schema;
    }

    /**
     * Tentukan apakah rute saat ini bersifat privat (CMS, autentikasi, pengaturan, API)
     * sehingga tidak boleh diindeks oleh mesin pencari.
     */
    public static function isNoIndexRequest(Request $request): bool
    {
        return $request->is(
            'login',
            'logout',
            'register',
            'forgot-password',
            'reset-password',
            'reset-password/*',
            'two-factor-challenge',
            'user/*',
            'dashboard',
            'cms',
            'cms/*',
            'settings',
            'settings/*',
            'api/*',
        );
    }

    /**
     * Bersihkan HTML, entity, dan whitespace berlebih agar aman dirender di meta tag.
     */
    public static function sanitizeText(?string $value, int $maxLength = 160): string
    {
        if ($value === null) {
            return '';
        }

        $plain = strip_tags($value);
        $plain = html_entity_decode($plain, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $plain = preg_replace('/[\x00-\x1F\x7F\s]+/u', ' ', $plain) ?? '';
        $plain = trim($plain);

        if ($plain === '') {
            return '';
        }

        return Str::limit($plain, $maxLength, '...');
    }

    /**
     * Pastikan URL canonical selalu bersih tanpa query string maupun skema berbahaya.
     */
    private static function resolveCanonicalUrl(Request $request, ?string $override): string
    {
        $candidate = is_string($override) && trim($override) !== ''
            ? trim($override)
            : $request->url();

        $parsed = parse_url($candidate);
        if (! is_array($parsed)) {
            return $request->url();
        }

        $scheme = strtolower((string) ($parsed['scheme'] ?? ''));
        $host = (string) ($parsed['host'] ?? '');
        if (! in_array($scheme, ['http', 'https'], true) || $host === '') {
            return $request->url();
        }

        $port = isset($parsed['port']) ? ':'.$parsed['port'] : '';
        $path = $parsed['path'] ?? '/';
        if ($path !== '/') {
            $path = rtrim($path, '/');
        }

        return "{$scheme}://{$host}{$port}{$path}";
    }

    /**
     * Pastikan og:image / twitter:image selalu berupa URL absolut http(s):// yang aman.
     */
    private static function resolveAbsoluteImageUrl(Request $request, ?string $pathOrUrl): string
    {
        $resolved = PublicStorage::resolveUrl($pathOrUrl);
        if ($resolved === '') {
            return '';
        }

        if (str_starts_with($resolved, 'http://') || str_starts_with($resolved, 'https://')) {
            return $resolved;
        }

        if (str_starts_with($resolved, '/')) {
            return self::absoluteUrl($request, $resolved);
        }

        return '';
    }

    private static function absoluteUrl(Request $request, string $path): string
    {
        $base = rtrim($request->getSchemeAndHttpHost(), '/');

        return $base.'/'.ltrim($path, '/');
    }

    private static function isSafeHttpUrl(string $url): bool
    {
        $trimmed = trim($url);
        if ($trimmed === '') {
            return false;
        }

        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        $host = (string) parse_url($trimmed, PHP_URL_HOST);

        return in_array($scheme, ['http', 'https'], true) && $host !== '';
    }

    private static function sanitizeIsoDate(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value);
        if ($trimmed === '' || preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/', $trimmed) !== 1) {
            return null;
        }

        return $trimmed;
    }
}
