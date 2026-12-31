<?php

use App\Models\Post;
use App\Models\Scholarship;
use App\Support\PublicStorage;

test('PublicStorage::resolveUrl preserves external Supabase Storage URLs and blocks unsafe schemes', function () {
    $supabaseUrl = 'https://awatwbscoohfwjlsnfuu.supabase.co/storage/v1/object/public/web-fst/berita-thumbnails/sample.webp';

    config()->set('app.url', 'https://web-fst-zeta.vercel.app');
    config()->set('filesystems.public_disk', 's3');
    config()->set('filesystems.disks.s3.url', 'https://awatwbscoohfwjlsnfuu.supabase.co/storage/v1/object/public/web-fst');

    expect(PublicStorage::resolveUrl($supabaseUrl))->toBe($supabaseUrl);
    expect(PublicStorage::resolveUrl('/storage/dokumen/panduan.pdf'))
        ->toBe('https://awatwbscoohfwjlsnfuu.supabase.co/storage/v1/object/public/web-fst/dokumen/panduan.pdf');
    expect(PublicStorage::resolveUrl('berita-thumbnails/sample.webp'))
        ->toBe($supabaseUrl);
    expect(PublicStorage::resolveUrl('/images/prodi/defaults/matematika-3d.webp'))
        ->toBe('/images/prodi/defaults/matematika-3d.webp');

    // Security: block XSS/protocol-relative schemes
    expect(PublicStorage::resolveUrl('javascript:alert(1)'))->toBe('');
    expect(PublicStorage::resolveUrl('data:text/html,<script>alert(1)</script>'))->toBe('');
    expect(PublicStorage::resolveUrl('//evil.example.com/payload.png'))->toBe('');

    // Post and Scholarship must preserve Supabase URLs
    $post = new Post(['thumbnail' => $supabaseUrl]);
    expect($post->resolvedThumbnailUrl())->toBe($supabaseUrl);

    $scholarship = new Scholarship(['poster_path' => $supabaseUrl]);
    expect($scholarship->resolvedPosterUrl())->toBe($supabaseUrl);

    // Local disk normalizes localhost URLs back to relative /storage/...
    config()->set('filesystems.public_disk', 'public');
    expect(PublicStorage::resolveUrl('http://localhost:8010/storage/berita-thumbnails/sample.webp'))
        ->toBe('/storage/berita-thumbnails/sample.webp');
});
