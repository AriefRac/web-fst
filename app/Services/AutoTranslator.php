<?php

namespace App\Services;

use App\Models\TranslationEntry;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response as HttpResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Throwable;

/**
 * Layanan penerjemahan otomatis dengan cache persisten di database dan proteksi nama lembaga/entitas.
 */
class AutoTranslator
{
    /**
     * Daftar istilah identitas & akreditasi yang tidak boleh diubah oleh mesin penerjemah.
     *
     * @var list<string>
     */
    private const PROTECTED_ENTITIES = [
        'UIN Sultan Maulana Hasanuddin Banten',
        'UIN SMH Banten',
        'UIN Banten',
        'LAM-INFOKOM',
        'LAMSAMA',
        'BAN-PT',
        'BAZNAS Republik Indonesia',
        'BAZNAS',
        'Bank Indonesia KPw Provinsi Banten',
        'Bank Indonesia',
        'Kemendikbudristek & Kemenag RI',
        'Kemendikbudristek',
        'Kemenag RI',
        'Neo-SIAKAD',
        'KIP Kuliah Merdeka',
        'KIP Kuliah',
        'Google Scholar',
        'DEMA FST',
        'BEM FST',
        'SINTA',
        'Scopus',
        'DOAJ',
        'Garuda',
        'Crossref',
        'BRIN',
        'BPOM',
        'PPID',
        'SPMI',
        'MBKM',
        'WBS',
        'PPKS',
        'WBK',
        'WBBM',
        'OKK',
        'UKT',
        'KRS',
        'KHS',
        'SKS',
        'WIB',
        'FST',
    ];

    /**
     * Terjemahan kanonik untuk istilah khusus fakultas saat target adalah bahasa Inggris.
     *
     * @var array<string, string>
     */
    private const CANONICAL_EN_TERMS = [
        'Fakultas Sains dan Teknologi' => 'Faculty of Science and Technology',
        'Fakultas Sains' => 'Faculty of Science',
    ];

    private ?bool $cacheTableAvailable = null;

    /**
     * Terjemahkan satu teks atau HTML dari sourceLang ke targetLang.
     *
     * @param  list<string>  $preserve
     */
    public function translate(
        string $text,
        string $targetLang = 'en',
        string $sourceLang = 'id',
        string $format = 'text',
        array $preserve = [],
    ): string {
        $results = $this->translateBatch([
            [
                'key' => 'single',
                'text' => $text,
                'format' => $format,
                'preserve' => $preserve,
            ],
        ], $targetLang, $sourceLang);

        return $results['single'] ?? $text;
    }

    /**
     * Terjemahkan sekumpulan teks/HTML secara batch dengan memanfaatkan cache database terlebih dahulu.
     *
     * @param  list<array{key: string, text: string, format?: string, preserve?: list<string>}>  $items
     * @return array<string, string>
     */
    public function translateBatch(
        array $items,
        string $targetLang = 'en',
        string $sourceLang = 'id',
    ): array {
        $resolved = [];
        if ($items === []) {
            return $resolved;
        }

        if ($targetLang === $sourceLang || $this->driver() === 'disabled') {
            foreach ($items as $item) {
                $resolved[$item['key']] = $item['text'];
            }

            return $resolved;
        }

        $pending = [];
        $hashes = [];

        foreach ($items as $item) {
            $key = $item['key'];
            $text = $item['text'];
            $format = ($item['format'] ?? 'text') === 'html' ? 'html' : 'text';
            $preserve = array_values(array_filter(
                $item['preserve'] ?? [],
                fn (string $v): bool => trim($v) !== '',
            ));

            if (trim($text) === '') {
                $resolved[$key] = $text;

                continue;
            }

            $hash = $this->makeHash($text, $format, $sourceLang, $preserve);
            $hashes[$hash] = true;
            $pending[] = [
                'key' => $key,
                'text' => $text,
                'format' => $format,
                'preserve' => $preserve,
                'hash' => $hash,
            ];
        }

        if ($pending === []) {
            return $resolved;
        }

        $cachedByHash = $this->fetchCached(array_keys($hashes), $targetLang);

        /** @var array<string, array{text: string, format: string, preserve: list<string>, hash: string}> $uncachedPlain */
        $uncachedPlain = [];
        /** @var array<string, array{text: string, format: string, preserve: list<string>, hash: string}> $uncachedHtml */
        $uncachedHtml = [];

        foreach ($pending as $entry) {
            $hash = $entry['hash'];
            if (isset($cachedByHash[$hash])) {
                $resolved[$entry['key']] = $cachedByHash[$hash];

                continue;
            }

            if ($entry['format'] === 'html') {
                $uncachedHtml[$hash] ??= [
                    'text' => $entry['text'],
                    'format' => 'html',
                    'preserve' => $entry['preserve'],
                    'hash' => $hash,
                ];
            } else {
                $uncachedPlain[$hash] ??= [
                    'text' => $entry['text'],
                    'format' => 'text',
                    'preserve' => $entry['preserve'],
                    'hash' => $hash,
                ];
            }
        }

        // Terjemahkan teks biasa yang belum di-cache secara paralel (batch 6 bersamaan)
        if ($uncachedPlain !== []) {
            $plainTranslated = $this->translatePlainMany(
                array_values($uncachedPlain),
                $targetLang,
                $sourceLang,
            );

            foreach ($plainTranslated as $hash => [$translated, $succeeded]) {
                $cachedByHash[$hash] = $translated;
                if ($succeeded && $translated !== '') {
                    $this->storeCached(
                        $hash,
                        $sourceLang,
                        $targetLang,
                        'text',
                        $uncachedPlain[$hash]['text'],
                        $translated,
                    );
                }
            }
        }

        foreach ($uncachedHtml as $hash => $entry) {
            [$translated, $succeeded] = $this->translateHtml(
                $entry['text'],
                $targetLang,
                $sourceLang,
                $entry['preserve'],
            );
            $cachedByHash[$hash] = $translated;

            if ($succeeded && $translated !== '') {
                $this->storeCached(
                    $hash,
                    $sourceLang,
                    $targetLang,
                    'html',
                    $entry['text'],
                    $translated,
                );
            }
        }

        foreach ($pending as $entry) {
            if (! array_key_exists($entry['key'], $resolved)) {
                $resolved[$entry['key']] = $cachedByHash[$entry['hash']] ?? $entry['text'];
            }
        }

        return $resolved;
    }

    /**
     * Terjemahkan beberapa teks biasa secara paralel menggunakan Http::pool() (chunk 6).
     *
     * @param  list<array{text: string, format: string, preserve: list<string>, hash: string}>  $entries
     * @return array<string, array{0: string, 1: bool}>
     */
    private function translatePlainMany(
        array $entries,
        string $targetLang,
        string $sourceLang,
    ): array {
        $results = [];

        if (count($entries) === 1) {
            $only = $entries[0];
            $results[$only['hash']] = $this->translatePlain(
                $only['text'],
                $targetLang,
                $sourceLang,
                $only['preserve'],
            );

            return $results;
        }

        $driver = $this->driver();
        $timeout = (int) config('services.translator.timeout', 8);
        $skipSslVerify = $this->shouldSkipSslVerify();

        foreach (array_chunk($entries, 6) as $chunk) {
            $prepared = [];
            foreach ($chunk as $entry) {
                [$maskedText, $tokenMap] = $this->maskProtectedTerms(
                    $entry['text'],
                    $targetLang,
                    $entry['preserve'],
                );
                $prepared[$entry['hash']] = [
                    'source' => $entry['text'],
                    'masked' => $maskedText,
                    'tokenMap' => $tokenMap,
                ];
            }

            try {
                $responses = Http::pool(function (Pool $pool) use ($prepared, $driver, $targetLang, $sourceLang, $timeout, $skipSslVerify): array {
                    $requests = [];
                    foreach ($prepared as $hash => $item) {
                        $client = $pool->as($hash)->timeout($timeout);
                        if ($skipSslVerify) {
                            $client = $client->withoutVerifying();
                        }

                        if ($driver === 'google_cloud' && (string) config('services.translator.google_cloud_key', '') !== '') {
                            $requests[] = $client
                                ->withHeaders(['X-goog-api-key' => (string) config('services.translator.google_cloud_key')])
                                ->asJson()
                                ->post('https://translation.googleapis.com/language/translate/v2', [
                                    'q' => $item['masked'],
                                    'source' => $sourceLang,
                                    'target' => $targetLang,
                                    'format' => 'text',
                                ]);
                        } elseif ($driver === 'libre' && (string) config('services.translator.libre_url', '') !== '') {
                            $body = [
                                'q' => $item['masked'],
                                'source' => $sourceLang,
                                'target' => $targetLang,
                                'format' => 'text',
                            ];
                            $apiKey = (string) config('services.translator.libre_key', '');
                            if ($apiKey !== '') {
                                $body['api_key'] = $apiKey;
                            }
                            $requests[] = $client->asJson()->post((string) config('services.translator.libre_url'), $body);
                        } else {
                            $requests[] = $client->get('https://translate.googleapis.com/translate_a/single', [
                                'client' => 'gtx',
                                'sl' => $sourceLang,
                                'tl' => $targetLang,
                                'dt' => 't',
                                'q' => $item['masked'],
                            ]);
                        }
                    }

                    return $requests;
                });

                foreach ($prepared as $hash => $item) {
                    $response = $responses[$hash] ?? null;
                    $rawTranslated = $response instanceof HttpResponse
                        ? $this->parseProviderResponse($driver, $response)
                        : null;

                    if ($rawTranslated === null) {
                        $results[$hash] = [$item['source'], false];
                    } else {
                        $results[$hash] = [
                            $this->restoreProtectedTerms($rawTranslated, $item['tokenMap']),
                            true,
                        ];
                    }
                }
            } catch (Throwable $e) {
                Log::warning('AutoTranslator pooled request failed, falling back per item.', [
                    'driver' => $driver,
                    'target_lang' => $targetLang,
                    'error' => $e->getMessage(),
                ]);

                foreach ($chunk as $entry) {
                    $results[$entry['hash']] = $this->translatePlain(
                        $entry['text'],
                        $targetLang,
                        $sourceLang,
                        $entry['preserve'],
                    );
                }
            }
        }

        return $results;
    }

    private function parseProviderResponse(string $driver, HttpResponse $response): ?string
    {
        if (! $response->successful()) {
            return null;
        }

        if ($driver === 'google_cloud' && (string) config('services.translator.google_cloud_key', '') !== '') {
            $translated = $response->json('data.translations.0.translatedText');

            return is_string($translated) && $translated !== ''
                ? html_entity_decode($translated, ENT_QUOTES | ENT_HTML5, 'UTF-8')
                : null;
        }

        if ($driver === 'libre') {
            $translated = $response->json('translatedText');

            return is_string($translated) && $translated !== '' ? $translated : null;
        }

        $payload = $response->json();
        if (! is_array($payload) || ! isset($payload[0]) || ! is_array($payload[0])) {
            return null;
        }

        $chunks = [];
        foreach ($payload[0] as $segment) {
            if (is_array($segment) && isset($segment[0]) && is_string($segment[0])) {
                $chunks[] = $segment[0];
            }
        }

        $result = implode('', $chunks);

        return $result !== '' ? $result : null;
    }

    private function shouldSkipSslVerify(): bool
    {
        if (! app()->environment('local')) {
            return false;
        }

        $caBundle = (string) ini_get('curl.cainfo');

        return $caBundle === '' || ! is_file($caBundle);
    }

    /**
     * Terjemahkan HTML dengan menjaga seluruh tag HTML tetap utuh.
     *
     * @param  list<string>  $extraPreserve
     * @return array{0: string, 1: bool}
     */
    private function translateHtml(
        string $html,
        string $targetLang,
        string $sourceLang,
        array $extraPreserve,
    ): array {
        $parts = preg_split(
            '/(<[^>]+>)/s',
            $html,
            -1,
            PREG_SPLIT_DELIM_CAPTURE,
        );

        if ($parts === false) {
            return [$html, false];
        }

        $textIndices = [];
        $leadWs = [];
        $tailWs = [];
        $coreTexts = [];

        foreach ($parts as $idx => $part) {
            if ($part === '' || str_starts_with($part, '<')) {
                continue;
            }

            if (preg_match('/^(\s*)(.*?)(\s*)$/s', $part, $matches) !== 1) {
                continue;
            }

            $core = $matches[2];
            if (trim($core) === '') {
                continue;
            }

            $textIndices[] = $idx;
            $leadWs[$idx] = $matches[1];
            $tailWs[$idx] = $matches[3];
            $coreTexts[] = html_entity_decode($core, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        }

        if ($coreTexts === []) {
            return [$html, true];
        }

        // Coba gabungkan seluruh segmen teks agar hemat request HTTP
        $separator = "\nZXQSEP99X\n";
        $combined = implode($separator, $coreTexts);
        [$translatedCombined, $ok] = $this->translatePlain(
            $combined,
            $targetLang,
            $sourceLang,
            $extraPreserve,
        );

        if (! $ok) {
            return [$html, false];
        }

        $translatedParts = preg_split('/\s*zxqsep99x\s*/i', $translatedCombined);
        if (is_array($translatedParts) && count($translatedParts) === count($textIndices)) {
            foreach ($textIndices as $pos => $partIdx) {
                $safeText = htmlspecialchars(
                    trim($translatedParts[$pos]),
                    ENT_NOQUOTES | ENT_HTML5,
                    'UTF-8',
                );
                $parts[$partIdx] = $leadWs[$partIdx].$safeText.$tailWs[$partIdx];
            }

            return [implode('', $parts), true];
        }

        // Fallback per segmen jika pemisah berubah jumlahnya
        $allSucceeded = true;
        foreach ($textIndices as $pos => $partIdx) {
            [$segmentTranslated, $segOk] = $this->translatePlain(
                $coreTexts[$pos],
                $targetLang,
                $sourceLang,
                $extraPreserve,
            );
            if (! $segOk) {
                $allSucceeded = false;

                continue;
            }

            $safeText = htmlspecialchars(
                $segmentTranslated,
                ENT_NOQUOTES | ENT_HTML5,
                'UTF-8',
            );
            $parts[$partIdx] = $leadWs[$partIdx].$safeText.$tailWs[$partIdx];
        }

        return [implode('', $parts), $allSucceeded];
    }

    /**
     * Terjemahkan teks biasa sambil melindungi istilah identitas lembaga.
     *
     * @param  list<string>  $extraPreserve
     * @return array{0: string, 1: bool}
     */
    private function translatePlain(
        string $text,
        string $targetLang,
        string $sourceLang,
        array $extraPreserve,
    ): array {
        [$maskedText, $tokenMap] = $this->maskProtectedTerms(
            $text,
            $targetLang,
            $extraPreserve,
        );

        $rawTranslated = $this->callProvider($maskedText, $targetLang, $sourceLang);
        if ($rawTranslated === null) {
            return [$text, false];
        }

        $restored = $this->restoreProtectedTerms($rawTranslated, $tokenMap);

        return [$restored, true];
    }

    /**
     * @param  list<string>  $extraPreserve
     * @return array{0: string, 1: array<int, string>}
     */
    private function maskProtectedTerms(
        string $text,
        string $targetLang,
        array $extraPreserve,
    ): array {
        $replacements = [];

        if ($targetLang === 'en') {
            foreach (self::CANONICAL_EN_TERMS as $source => $target) {
                $replacements[$source] = $target;
            }
        }

        foreach (self::PROTECTED_ENTITIES as $entity) {
            $replacements[$entity] = $entity;
        }

        foreach ($extraPreserve as $entity) {
            $trimmed = trim($entity);
            if ($trimmed !== '') {
                $replacements[$trimmed] = $trimmed;
            }
        }

        // Urutkan dari frasa terpanjang agar kecocokan lebih spesifik didahulukan
        uksort(
            $replacements,
            fn (string $a, string $b): int => mb_strlen($b) <=> mb_strlen($a),
        );

        $tokenMap = [];
        $counter = 0;

        foreach ($replacements as $needle => $targetReplacement) {
            $pattern = '/(?<![\p{L}\p{N}])'.preg_quote($needle, '/').'(?![\p{L}\p{N}])/iu';
            $text = preg_replace_callback(
                $pattern,
                function () use (&$counter, &$tokenMap, $targetReplacement): string {
                    $index = $counter++;
                    $tokenMap[$index] = $targetReplacement;

                    return 'ZXQ'.$index.'K';
                },
                $text,
            ) ?? $text;
        }

        return [$text, $tokenMap];
    }

    /**
     * @param  array<int, string>  $tokenMap
     */
    private function restoreProtectedTerms(string $text, array $tokenMap): string
    {
        if ($tokenMap === []) {
            return $text;
        }

        return preg_replace_callback(
            '/zxq\s*(\d+)\s*k/i',
            function (array $matches) use ($tokenMap): string {
                $index = (int) $matches[1];

                return $tokenMap[$index] ?? $matches[0];
            },
            $text,
        ) ?? $text;
    }

    private function callProvider(
        string $text,
        string $targetLang,
        string $sourceLang,
    ): ?string {
        $driver = $this->driver();
        $timeout = (int) config('services.translator.timeout', 8);

        try {
            return match ($driver) {
                'google_cloud' => $this->callGoogleCloud($text, $targetLang, $sourceLang, $timeout),
                'libre' => $this->callLibreTranslate($text, $targetLang, $sourceLang, $timeout),
                'google_gtx' => $this->callGoogleGtx($text, $targetLang, $sourceLang, $timeout),
                default => null,
            };
        } catch (Throwable $e) {
            Log::warning('AutoTranslator provider request failed.', [
                'driver' => $driver,
                'target_lang' => $targetLang,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }

    private function httpClient(int $timeout): PendingRequest
    {
        $client = Http::timeout($timeout);

        if (app()->environment('local')) {
            $caBundle = (string) ini_get('curl.cainfo');
            if ($caBundle === '' || ! is_file($caBundle)) {
                $client = $client->withoutVerifying();
            }
        }

        return $client;
    }

    private function callGoogleGtx(
        string $text,
        string $targetLang,
        string $sourceLang,
        int $timeout,
    ): ?string {
        $response = $this->httpClient($timeout)->get(
            'https://translate.googleapis.com/translate_a/single',
            [
                'client' => 'gtx',
                'sl' => $sourceLang,
                'tl' => $targetLang,
                'dt' => 't',
                'q' => $text,
            ],
        );

        if (! $response->successful()) {
            return null;
        }

        $payload = $response->json();
        if (! is_array($payload) || ! isset($payload[0]) || ! is_array($payload[0])) {
            return null;
        }

        $chunks = [];
        foreach ($payload[0] as $segment) {
            if (is_array($segment) && isset($segment[0]) && is_string($segment[0])) {
                $chunks[] = $segment[0];
            }
        }

        $result = implode('', $chunks);

        return $result !== '' ? $result : null;
    }

    private function callGoogleCloud(
        string $text,
        string $targetLang,
        string $sourceLang,
        int $timeout,
    ): ?string {
        $apiKey = (string) config('services.translator.google_cloud_key', '');
        if ($apiKey === '') {
            return $this->callGoogleGtx($text, $targetLang, $sourceLang, $timeout);
        }

        $response = $this->httpClient($timeout)
            ->withHeaders(['X-goog-api-key' => $apiKey])
            ->asJson()
            ->post('https://translation.googleapis.com/language/translate/v2', [
                'q' => $text,
                'source' => $sourceLang,
                'target' => $targetLang,
                'format' => 'text',
            ]);

        if (! $response->successful()) {
            return null;
        }

        $translated = $response->json('data.translations.0.translatedText');

        return is_string($translated) && $translated !== ''
            ? html_entity_decode($translated, ENT_QUOTES | ENT_HTML5, 'UTF-8')
            : null;
    }

    private function callLibreTranslate(
        string $text,
        string $targetLang,
        string $sourceLang,
        int $timeout,
    ): ?string {
        $url = (string) config('services.translator.libre_url', '');
        if ($url === '') {
            return null;
        }

        $body = [
            'q' => $text,
            'source' => $sourceLang,
            'target' => $targetLang,
            'format' => 'text',
        ];

        $apiKey = (string) config('services.translator.libre_key', '');
        if ($apiKey !== '') {
            $body['api_key'] = $apiKey;
        }

        $response = $this->httpClient($timeout)->asJson()->post($url, $body);
        if (! $response->successful()) {
            return null;
        }

        $translated = $response->json('translatedText');

        return is_string($translated) && $translated !== '' ? $translated : null;
    }

    private function driver(): string
    {
        return (string) config('services.translator.driver', 'google_gtx');
    }

    /**
     * @param  list<string>  $preserve
     */
    private function makeHash(
        string $text,
        string $format,
        string $sourceLang,
        array $preserve,
    ): string {
        sort($preserve);

        return hash(
            'sha256',
            $sourceLang.'|'.$format.'|'.implode(',', $preserve).'|'.$text,
        );
    }

    /**
     * @param  list<string>  $hashes
     * @return array<string, string>
     */
    private function fetchCached(array $hashes, string $targetLang): array
    {
        if ($hashes === [] || ! $this->hasCacheTable()) {
            return [];
        }

        try {
            /** @var array<string, string> $rows */
            $rows = TranslationEntry::query()
                ->where('target_lang', $targetLang)
                ->whereIn('source_hash', $hashes)
                ->pluck('translated_text', 'source_hash')
                ->all();

            return $rows;
        } catch (Throwable) {
            return [];
        }
    }

    private function storeCached(
        string $hash,
        string $sourceLang,
        string $targetLang,
        string $format,
        string $sourceText,
        string $translatedText,
    ): void {
        if (! $this->hasCacheTable()) {
            return;
        }

        try {
            TranslationEntry::query()->updateOrCreate(
                [
                    'source_hash' => $hash,
                    'target_lang' => $targetLang,
                ],
                [
                    'source_lang' => $sourceLang,
                    'format' => $format,
                    'source_text' => $sourceText,
                    'translated_text' => $translatedText,
                ],
            );
        } catch (Throwable) {
            // Abaikan bila database sedang read-only atau belum dimigrasi
        }
    }

    private function hasCacheTable(): bool
    {
        if ($this->cacheTableAvailable !== null) {
            return $this->cacheTableAvailable;
        }

        try {
            $this->cacheTableAvailable = Schema::hasTable('entri_terjemahan');
        } catch (Throwable) {
            $this->cacheTableAvailable = false;
        }

        return $this->cacheTableAvailable;
    }
}
