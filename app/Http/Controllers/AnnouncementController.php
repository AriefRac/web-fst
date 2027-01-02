<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\ContentCategory;
use App\Support\HtmlSanitizer;
use App\Support\ImageOptimizer;
use App\Support\PublicStorage;
use App\Support\SeoMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnnouncementController extends Controller
{
    public function index(Request $request, ?string $slug = null): Response
    {
        $announcements = null;
        $pagination = null;
        $seo = null;
        $search = trim((string) $request->query('q', ''));
        $category = trim((string) $request->query('kategori', ''));
        $categories = ContentCategory::namesFor('pengumuman', Announcement::CATEGORIES);

        if (Schema::hasTable('pengumuman')) {
            $query = Announcement::query()
                ->where('is_active', true);

            if ($category !== '' && $category !== 'Semua') {
                $query->where('category', $category);
            }

            if ($search !== '') {
                $like = '%'.mb_strtolower(str_replace(['%', '_'], ['\\%', '\\_'], $search)).'%';
                $query->where(function ($builder) use ($like): void {
                    $builder->whereRaw('LOWER(title) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(summary) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(issuer) LIKE ?', [$like]);
                });
            }

            $paginator = $query
                ->orderByDesc('is_pinned')
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->paginate(12)
                ->withQueryString();

            $items = $paginator->getCollection();
            if ($slug !== null && ! $items->contains('slug', $slug)) {
                $matched = Announcement::query()
                    ->where('is_active', true)
                    ->where('slug', $slug)
                    ->first();
                if ($matched !== null) {
                    $items->prepend($matched);
                }
            }

            if ($slug !== null) {
                $activeAnnouncement = $items->firstWhere('slug', $slug);
                if ($activeAnnouncement instanceof Announcement) {
                    $canonicalUrl = route('pengumuman.show', $activeAnnouncement->slug);
                    $seo = SeoMeta::make($request, [
                        'title' => $activeAnnouncement->title,
                        'description' => $activeAnnouncement->summary ?: $activeAnnouncement->content,
                        'canonical' => $canonicalUrl,
                        'type' => 'article',
                        'image' => $activeAnnouncement->resolvedThumbnailUrl(),
                        'image_alt' => $activeAnnouncement->title,
                        'published_time' => ($activeAnnouncement->published_at ?? $activeAnnouncement->created_at)?->toIso8601String(),
                        'modified_time' => $activeAnnouncement->updated_at?->toIso8601String(),
                        'section' => $activeAnnouncement->category,
                        'json_ld' => [
                            SeoMeta::breadcrumbSchema($request, [
                                ['name' => 'Beranda', 'url' => route('home')],
                                ['name' => 'Pengumuman', 'url' => route('pengumuman.index')],
                                ['name' => $activeAnnouncement->title, 'url' => $canonicalUrl],
                            ]),
                        ],
                    ]);
                }
            }

            $announcements = $items
                ->map(fn (Announcement $item): array => $item->toPublicArray())
                ->values()
                ->all();

            $pagination = [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ];
        }

        $response = Inertia::render('public/pengumuman', [
            'announcements' => $announcements,
            'initialSlug' => $slug,
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'kategori' => $category !== '' ? $category : 'Semua',
            ],
            'pagination' => $pagination,
        ]);

        return $seo !== null ? $response->withViewData('seo', $seo) : $response;
    }

    public function download(Announcement $announcement): BinaryFileResponse|StreamedResponse|RedirectResponse
    {
        if (! $announcement->is_active || ! $announcement->attachment_path) {
            abort(404);
        }

        $downloadName = $announcement->attachment_name ?: basename($announcement->attachment_path);
        $response = PublicStorage::downloadByUrl($announcement->attachment_path, $downloadName);
        if ($response !== null) {
            return $response;
        }

        abort(404);
    }

    public function adminIndex(): Response
    {
        $items = Announcement::query()
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Announcement $item): array => [
                'id' => $item->id,
                'title' => $item->title,
                'category' => $item->category,
                'priority' => $item->priority,
                'isPinned' => $item->is_pinned,
                'publishedAt' => $item->published_at?->format('Y-m-d\TH:i') ?? '',
                'validUntil' => $item->valid_until?->format('Y-m-d\TH:i') ?? '',
                'summary' => $item->summary,
                'content' => $item->content,
                'issuer' => $item->issuer,
                'attachmentName' => $item->attachment_name,
                'attachmentSize' => $item->attachment_size,
                'attachmentUrl' => $item->attachmentUrl(),
                'thumbnail' => $item->resolvedThumbnailUrl(),
                'isActive' => $item->is_active,
            ])
            ->all();

        return Inertia::render('cms/announcements', [
            'announcements' => $items,
            'categories' => ContentCategory::namesFor('pengumuman', Announcement::CATEGORIES),
            'categoryItems' => ContentCategory::forGroup('pengumuman'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateRequest($request);
        $attachment = $this->handleAttachment($request);
        $thumbnailPath = $this->handleThumbnail($request);
        $sanitizedContent = HtmlSanitizer::sanitize($validated['content']);
        $summary = trim((string) ($validated['summary'] ?? ''));
        if ($summary === '') {
            $summary = Str::limit(trim(strip_tags($sanitizedContent)), 200) ?: $validated['title'];
        }

        Announcement::query()->create([
            'title' => $validated['title'],
            'slug' => $this->generateUniqueSlug($validated['title']),
            'category' => $validated['category'],
            'priority' => $validated['priority'],
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'published_at' => $validated['published_at'] ?? now(),
            'valid_until' => $validated['valid_until'] ?? null,
            'summary' => $summary,
            'content' => $sanitizedContent,
            'issuer' => $validated['issuer'],
            'thumbnail_path' => $thumbnailPath,
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'created_by' => $request->user()?->id,
            ...$attachment,
        ]);

        return back()->with('success', 'Pengumuman berhasil ditambahkan.');
    }

    public function update(Request $request, Announcement $announcement): RedirectResponse
    {
        $validated = $this->validateRequest($request, $announcement);
        $sanitizedContent = HtmlSanitizer::sanitize($validated['content']);
        $summary = trim((string) ($validated['summary'] ?? ''));
        if ($summary === '') {
            $summary = Str::limit(trim(strip_tags($sanitizedContent)), 200) ?: $validated['title'];
        }

        $data = [
            'title' => $validated['title'],
            'category' => $validated['category'],
            'priority' => $validated['priority'],
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'published_at' => $validated['published_at'] ?? $announcement->published_at ?? now(),
            'valid_until' => $validated['valid_until'] ?? null,
            'summary' => $summary,
            'content' => $sanitizedContent,
            'issuer' => $validated['issuer'],
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->hasFile('thumbnail_file')) {
            $this->deleteStoredFile($announcement->thumbnail_path);
            $data['thumbnail_path'] = $this->handleThumbnail($request);
        }

        if ($request->boolean('remove_attachment')) {
            $this->deleteStoredFile($announcement->attachment_path);
            $data['attachment_path'] = null;
            $data['attachment_name'] = null;
            $data['attachment_size'] = null;
        } elseif ($request->hasFile('attachment_file')) {
            $this->deleteStoredFile($announcement->attachment_path);
            $data = [...$data, ...$this->handleAttachment($request)];
        }

        $announcement->update($data);

        return back()->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function destroy(Announcement $announcement): RedirectResponse
    {
        $this->deleteStoredFile($announcement->thumbnail_path);
        $this->deleteStoredFile($announcement->attachment_path);
        $announcement->delete();

        return back()->with('success', 'Pengumuman berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRequest(Request $request, ?Announcement $announcement = null): array
    {
        $needsThumbnail = $announcement === null || ! $announcement->thumbnail_path;

        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', Rule::in(ContentCategory::namesFor('pengumuman', Announcement::CATEGORIES))],
            'priority' => ['required', 'string', Rule::in(['normal', 'important'])],
            'is_pinned' => ['sometimes', 'boolean'],
            'published_at' => ['nullable', 'date'],
            'valid_until' => ['nullable', 'date'],
            'summary' => ['nullable', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'issuer' => ['required', 'string', 'max:150'],
            'is_active' => ['sometimes', 'boolean'],
            'thumbnail_file' => [Rule::requiredIf($needsThumbnail), 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'attachment_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png', 'max:10240'],
            'remove_attachment' => ['sometimes', 'boolean'],
        ], [
            'thumbnail_file.required' => 'Gambar thumbnail pengumuman wajib diunggah.',
            'thumbnail_file.image' => 'Thumbnail pengumuman harus berupa berkas gambar (JPG, PNG, WebP).',
            'thumbnail_file.uploaded' => 'Gagal mengunggah thumbnail. Pastikan ukuran gambar maksimal 5 MB.',
            'thumbnail_file.max' => 'Ukuran gambar thumbnail maksimal 5 MB.',
            'attachment_file.uploaded' => 'Gagal mengunggah lampiran. Pastikan ukuran berkas maksimal 10 MB.',
            'attachment_file.max' => 'Ukuran berkas lampiran maksimal 10 MB.',
        ]);
    }

    private function handleThumbnail(Request $request): ?string
    {
        if (! $request->hasFile('thumbnail_file')) {
            return null;
        }

        return ImageOptimizer::storePublic($request->file('thumbnail_file'), 'pengumuman/thumbnails', 1200);
    }

    /**
     * @return array<string, ?string>
     */
    private function handleAttachment(Request $request): array
    {
        if (! $request->hasFile('attachment_file')) {
            return [];
        }

        $file = $request->file('attachment_file');
        $bytes = (int) ($file->getSize() ?: 0);

        return [
            'attachment_path' => PublicStorage::storeUploaded($file, 'pengumuman'),
            'attachment_name' => $file->getClientOriginalName(),
            'attachment_size' => $this->formatBytes($bytes),
        ];
    }

    private function formatBytes(int $bytes): string
    {
        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 1).' MB';
        }

        return max(1, (int) round($bytes / 1024)).' KB';
    }

    private function deleteStoredFile(?string $path): void
    {
        PublicStorage::deleteByUrl($path);
    }

    private function generateUniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'pengumuman';
        $slug = $base;
        $counter = 2;

        while (Announcement::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
