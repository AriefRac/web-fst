<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $banners = null;

        if (Schema::hasTable('banners')) {
            $banners = Banner::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Banner $banner): array => [
                    'id' => $banner->id,
                    'title' => $banner->title,
                    'titleEn' => $banner->title_en,
                    'subtitle' => $banner->subtitle,
                    'subtitleEn' => $banner->subtitle_en,
                    'imageDesktop' => $banner->image_desktop,
                    'imageMobile' => $banner->image_mobile,
                    'imageFit' => $banner->image_fit === 'contain' ? 'contain' : 'cover',
                    'ctaLabel' => $banner->cta_label,
                    'ctaLabelEn' => $banner->cta_label_en,
                    'ctaUrl' => $banner->cta_url,
                ])
                ->all();
        }

        return Inertia::render('public/home', [
            'banners' => $banners,
        ]);
    }

    /**
     * Perbarui judul, keterangan, atau tombol banner hero beranda dari CMS admin.
     */
    public function updateBanner(Request $request, Banner $banner): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:1000'],
            'subtitle_en' => ['nullable', 'string', 'max:1000'],
            'cta_label' => ['nullable', 'string', 'max:100'],
            'cta_label_en' => ['nullable', 'string', 'max:100'],
            'cta_url' => ['nullable', 'string', 'max:512'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $banner->update($validated);

        return back()->with('success', 'Konten banner beranda berhasil diperbarui.');
    }
}
