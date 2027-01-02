<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Menyajikan /robots.txt dinamis agar URL absolut Sitemap otomatis mengikuti
 * domain aktif (localhost, VPS, atau domain fakultas) tanpa hardcode host.
 */
class RobotsController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');

        $lines = [
            'User-agent: *',
            'Disallow: /login',
            'Disallow: /logout',
            'Disallow: /register',
            'Disallow: /forgot-password',
            'Disallow: /reset-password',
            'Disallow: /two-factor-challenge',
            'Disallow: /user/',
            'Disallow: /dashboard',
            'Disallow: /cms',
            'Disallow: /settings',
            'Disallow: /api/',
            '',
            "Sitemap: {$baseUrl}/sitemap.xml",
            '',
        ];

        return response(implode("\n", $lines), 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
