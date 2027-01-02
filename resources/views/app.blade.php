<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        @php
            $seoData = is_array($seo ?? null) ? $seo : \App\Support\SeoMeta::forRequest(request());
        @endphp

        <link rel="icon" href="/favicon.ico?v=2" sizes="any">
        <link rel="icon" href="/favicon.png?v=2" type="image/png" sizes="192x192">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
        <link rel="canonical" href="{{ $seoData['canonical'] }}">

        <meta name="description" content="{{ $seoData['description'] }}">
        @if (! empty($seoData['noindex']))
            <meta name="robots" content="noindex, nofollow, noarchive">
        @endif
        <meta property="og:type" content="{{ $seoData['type'] }}">
        <meta property="og:locale" content="{{ $seoData['locale'] }}">
        <meta property="og:site_name" content="{{ $seoData['site_name'] }}">
        <meta property="og:title" content="{{ $seoData['title'] }}">
        <meta property="og:description" content="{{ $seoData['description'] }}">
        <meta property="og:url" content="{{ $seoData['canonical'] }}">
        <meta property="og:image" content="{{ $seoData['image'] }}">
        <meta property="og:image:alt" content="{{ $seoData['image_alt'] }}">
        @if ($seoData['is_default_image'])
            <meta property="og:image:type" content="image/png">
            <meta property="og:image:width" content="512">
            <meta property="og:image:height" content="512">
        @endif
        @if ($seoData['type'] === 'article')
            @if ($seoData['published_time'])
                <meta property="article:published_time" content="{{ $seoData['published_time'] }}">
            @endif
            @if ($seoData['modified_time'])
                <meta property="article:modified_time" content="{{ $seoData['modified_time'] }}">
            @endif
            @if ($seoData['section'])
                <meta property="article:section" content="{{ $seoData['section'] }}">
            @endif
        @endif
        <meta name="twitter:card" content="{{ $seoData['twitter_card'] }}">
        <meta name="twitter:title" content="{{ $seoData['title'] }}">
        <meta name="twitter:description" content="{{ $seoData['description'] }}">
        <meta name="twitter:image" content="{{ $seoData['image'] }}">
        @foreach ($seoData['json_ld'] ?? [] as $schema)
            <script type="application/ld+json">{!! \App\Support\SeoMeta::encodeJsonLd($schema) !!}</script>
        @endforeach

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $seoData['title'] }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
