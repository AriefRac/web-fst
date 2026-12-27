<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Event;
use App\Models\Post;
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
        $headlinePost = null;
        $latestPosts = null;

        if (Schema::hasTable('banner_beranda')) {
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

            // Slide ke-3 otomatis mengambil agenda terdekat yang akan datang.
            // Jika belum ada agenda mendatang, slide ke-3 otomatis nonaktif.
            if (Schema::hasTable('agenda')) {
                $nextEvent = Event::query()->upcoming()->first();
                if ($nextEvent !== null) {
                    $banners[] = $nextEvent->toHeroBannerArray();
                }
            }
        }

        if (Schema::hasTable('berita')) {
            $headline = Post::query()
                ->activeHeadline()
                ->latest('reviewed_at')
                ->latest('id')
                ->first()
                ?? Post::query()
                    ->published()
                    ->orderByDesc('published_at')
                    ->orderByDesc('id')
                    ->first();

            if ($headline !== null) {
                $headlinePost = $headline->toSummaryArray();

                $latestPosts = Post::query()
                    ->published()
                    ->whereKeyNot($headline->id)
                    ->orderByDesc('published_at')
                    ->orderByDesc('id')
                    ->limit(4)
                    ->get()
                    ->map(fn (Post $post): array => $post->toSummaryArray())
                    ->all();
            } else {
                $latestPosts = [];
            }
        }

        return Inertia::render('public/home', [
            'banners' => $banners,
            'headlinePost' => $headlinePost,
            'latestPosts' => $latestPosts,
        ]);
    }

    public function adminBanners(): Response
    {
        $banners = Banner::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Banner $banner): array => [
                'id' => $banner->id,
                'sortOrder' => $banner->sort_order,
                'title' => $banner->title,
                'titleEn' => $banner->title_en ?? '',
                'subtitle' => $banner->subtitle ?? '',
                'subtitleEn' => $banner->subtitle_en ?? '',
                'imageDesktop' => $banner->image_desktop,
                'ctaLabel' => $banner->cta_label ?? '',
                'ctaLabelEn' => $banner->cta_label_en ?? '',
                'ctaUrl' => $banner->cta_url ?? '',
                'isActive' => $banner->is_active,
            ])
            ->all();

        return Inertia::render('cms/banners', [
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
