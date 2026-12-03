<?php

use App\Models\Scholarship;
use App\Models\TranslationEntry;
use App\Services\AutoTranslator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

it('preserves university identity, maps faculty name canonically, and caches translations in db', function () {
    Http::fake([
        'translate.googleapis.com/*' => function ($request) {
            $query = (string) ($request->data()['q'] ?? '');

            return Http::response([
                [['Welcome to '.str_replace('Selamat datang di ', '', $query)]],
            ], 200);
        },
    ]);

    $translator = app(AutoTranslator::class);
    $source = 'Selamat datang di Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten';

    $first = $translator->translate($source, 'en', 'id');

    expect($first)->toBe(
        'Welcome to Faculty of Science and Technology UIN Sultan Maulana Hasanuddin Banten',
    );
    expect(TranslationEntry::query()->count())->toBe(1);

    // Panggilan kedua harus mengambil dari database tanpa memanggil HTTP eksternal lagi
    $second = $translator->translate($source, 'en', 'id');
    expect($second)->toBe($first);
    Http::assertSentCount(1);
});

it('preserves html tags when auto-translating rich article content', function () {
    Http::fake([
        'translate.googleapis.com/*' => function ($request) {
            $q = (string) ($request->data()['q'] ?? '');
            $translated = str_replace(
                ['Judul Artikel', 'Isi paragraf pertama.'],
                ['Article Title', 'First paragraph body.'],
                $q,
            );

            return Http::response([[[$translated]]], 200);
        },
    ]);

    $html = '<p><strong>Judul Artikel</strong></p><p>Isi paragraf pertama.</p>';
    $result = app(AutoTranslator::class)->translate($html, 'en', 'id', 'html');

    expect($result)->toBe('<p><strong>Article Title</strong></p><p>First paragraph body.</p>');
});

it('serves batch translation endpoint and persists results', function () {
    Http::fake([
        'translate.googleapis.com/*' => fn ($request) => Http::response([
            [['Translated: '.($request->data()['q'] ?? '')]],
        ], 200),
    ]);

    $response = $this->postJson('/api/translate-batch', [
        'target' => 'en',
        'items' => [
            [
                'key' => 'p:99:title',
                'text' => 'Berita Kampus Baru',
            ],
        ],
    ]);

    $response->assertSuccessful()
        ->assertJson([
            'translations' => [
                'p:99:title' => 'Translated: Berita Kampus Baru',
            ],
        ]);

    expect(TranslationEntry::query()->count())->toBe(1);
});

it('auto-translates scholarship model fields when admin creates and updates records', function () {
    Http::fake([
        'translate.googleapis.com/*' => function ($request) {
            $q = (string) ($request->data()['q'] ?? '');

            return Http::response([
                [['EN('.$q.')']],
            ], 200);
        },
    ]);

    $scholarship = Scholarship::query()->create([
        'title' => 'Beasiswa Prestasi FST',
        'provider' => 'UIN Sultan Maulana Hasanuddin Banten',
        'short_description' => 'Bantuan biaya kuliah mahasiswa berprestasi.',
        'poster_path' => '/images/beasiswa.jpg',
        'registration_start' => '2026-12-01',
        'registration_end' => '2026-12-30',
        'registration_url' => 'https://uinbanten.ac.id',
    ]);

    expect($scholarship->translations)->toHaveKey('en');
    expect($scholarship->translated('title', 'en'))->toContain('EN(Beasiswa Prestasi');
    expect($scholarship->translated('provider', 'en'))->toContain('UIN Sultan Maulana Hasanuddin Banten');

    $frontend = $scholarship->toFrontendArray();
    expect($frontend['titleEn'])->toBe($scholarship->translated('title', 'en'))
        ->and($frontend['shortDescriptionEn'])->toBe($scholarship->translated('short_description', 'en'));

    // Saat admin mengubah judul, terjemahan otomatis diperbarui
    $scholarship->update(['title' => 'Beasiswa Riset Unggulan']);
    expect($scholarship->fresh()->translated('title', 'en'))->toContain('EN(Beasiswa Riset Unggulan)');
});
