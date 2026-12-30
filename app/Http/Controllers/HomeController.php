<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Banner;
use App\Models\Event;
use App\Models\Lecturer;
use App\Models\Partner;
use App\Models\Post;
use App\Models\SiteSetting;
use App\Models\StudyProgram;
use App\Support\HtmlSanitizer;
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
        $announcements = null;
        $upcomingEvents = null;
        $partners = null;
        $homeStats = null;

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

        if (Schema::hasTable('pengumuman')) {
            $announcements = Announcement::query()
                ->where('is_active', true)
                ->orderByDesc('is_pinned')
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(4)
                ->get()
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
        }

        if (Schema::hasTable('agenda')) {
            $upcomingEvents = Event::query()
                ->upcoming()
                ->limit(4)
                ->get()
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
        }

        if (Schema::hasTable('mitra_kerjasama')) {
            $partners = Partner::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Partner $partner): array => $partner->toPublicArray())
                ->all();
        }

        $setting = SiteSetting::current();
        $lecturerDbCount = Schema::hasTable('dosen')
            ? Lecturer::query()->where('is_active', true)->count()
            : 0;
        $studyProgramDbCount = Schema::hasTable('program_studi')
            ? StudyProgram::query()->where('is_active', true)->count()
            : 0;

        $homeStats = [
            'lecturerCount' => $lecturerDbCount > 0 ? $lecturerDbCount : null,
            'studentCount' => $setting !== null ? $setting->student_count : 0,
            'studyProgramCount' => $studyProgramDbCount > 0 ? $studyProgramDbCount : null,
            'partnerCount' => is_array($partners) ? count($partners) : null,
        ];

        return Inertia::render('public/home', [
            'banners' => $banners,
            'headlinePost' => $headlinePost,
            'latestPosts' => $latestPosts,
            'announcements' => $announcements,
            'upcomingEvents' => $upcomingEvents,
            'partners' => $partners,
            'homeStats' => $homeStats,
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
