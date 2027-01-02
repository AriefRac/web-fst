<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Banner;
use App\Models\Event;
use App\Models\Lecturer;
use App\Models\Partner;
use App\Models\Post;
use App\Support\HtmlSanitizer;
use App\Support\SeoMeta;
use App\Support\SiteCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(Request $request): Response
    {
        Post::autoPublishStaleSubmissionsIfDue();

        $upcomingEventModels = Event::query()
            ->activeOrUpcoming()
            ->limit(4)
            ->get();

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

        // Slide ke-3 otomatis mengambil agenda terdekat yang belum dimulai.
        $nextEvent = $upcomingEventModels->first(
            fn (Event $event): bool => $event->starts_at->greaterThanOrEqualTo(now()),
        ) ?? Event::query()->upcoming()->first();
        if ($nextEvent !== null) {
            $banners[] = $nextEvent->toHeroBannerArray();
        }

        $headline = Post::query()
            ->select(Post::LIST_COLUMNS)
            ->activeHeadline()
            ->latest('reviewed_at')
            ->latest('id')
            ->first()
            ?? Post::query()
                ->select(Post::LIST_COLUMNS)
                ->published()
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->first();

        $headlinePost = null;
        $latestPosts = [];

        if ($headline !== null) {
            $headlinePost = $headline->toSummaryArray();

            $latestPosts = Post::query()
                ->select(Post::LIST_COLUMNS)
                ->published()
                ->whereKeyNot($headline->id)
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(4)
                ->get()
                ->map(fn (Post $post): array => $post->toSummaryArray())
                ->all();
        }

        $announcements = Announcement::query()
            ->where('is_active', true)
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(4)
            ->get(['id', 'title', 'title_en', 'slug', 'category', 'priority', 'is_pinned', 'thumbnail_path', 'published_at', 'created_at'])
            ->map(fn (Announcement $item): array => [
                'id' => $item->id,
                'title' => $item->title,
                'titleEn' => $item->title_en,
                'slug' => $item->slug,
                'category' => $item->category,
                'priority' => $item->priority === 'important' ? 'important' : 'normal',
                'isPinned' => $item->is_pinned,
                'thumbnail' => $item->resolvedThumbnailUrl(),
                'publishedAt' => ($item->published_at ?? $item->created_at)?->toIso8601String() ?? now()->toIso8601String(),
            ])
            ->all();

        $upcomingEvents = $upcomingEventModels
            ->map(fn (Event $event): array => [
                'id' => $event->id,
                'title' => $event->title,
                'titleEn' => $event->title_en,
                'slug' => $event->slug,
                'category' => $event->category,
                'startsAt' => $event->starts_at->toIso8601String(),
                'endsAt' => $event->ends_at->toIso8601String(),
                'locationType' => $event->location_type,
                'venue' => $event->venue,
                'venueEn' => $event->venue_en,
                'executionStatus' => $event->execution_status,
            ])
            ->all();

        $partners = Partner::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Partner $partner): array => $partner->toPublicArray())
            ->all();

        $sharedSettings = SiteCache::siteSettings();
        $lecturerDbCount = Lecturer::query()->where('is_active', true)->count();
        $studyProgramDbCount = count(SiteCache::navStudyPrograms());

        $homeStats = [
            'lecturerCount' => $lecturerDbCount > 0 ? $lecturerDbCount : null,
            'studentCount' => (int) ($sharedSettings['studentCount'] ?? 0),
            'studyProgramCount' => $studyProgramDbCount > 0 ? $studyProgramDbCount : null,
            'partnerCount' => count($partners),
        ];

        $seo = SeoMeta::make($request, [
            'json_ld' => [
                SeoMeta::organizationSchema($request, $sharedSettings),
            ],
        ]);

        return Inertia::render('public/home', [
            'banners' => $banners,
            'headlinePost' => $headlinePost,
            'latestPosts' => $latestPosts,
            'announcements' => $announcements,
            'upcomingEvents' => $upcomingEvents,
            'partners' => $partners,
            'homeStats' => $homeStats,
        ])->withViewData('seo', $seo);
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
            'cta_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan tombol harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $banner->update($validated);

        return back()->with('success', 'Konten banner beranda berhasil diperbarui.');
    }
}
