<?php

namespace App\Http\Controllers;

use App\Enums\NewsStatus;
use App\Models\ContentCategory;
use App\Models\Post;
use App\Models\StudyProgram;
use App\Models\User;
use App\Support\ImageOptimizer;
use App\Support\PublicStorage;
use App\Support\SeoMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function index(Request $request): Response
    {
        $posts = null;
        $headlineId = null;
        $pagination = null;
        $search = trim((string) $request->query('q', ''));
        $category = trim((string) $request->query('kategori', ''));
        $categories = ContentCategory::namesFor('berita', [
            'Akademik',
            'Prestasi',
            'Kegiatan',
            'Inovasi',
            'Kerja Sama',
            'Kemahasiswaan',
        ]);

        if (Schema::hasTable('berita')) {
            Post::autoPublishStaleSubmissionsIfDue();

            $query = Post::query()
                ->select(Post::LIST_COLUMNS)
                ->published();

            if ($category !== '' && $category !== 'Semua') {
                $query->where('category', $category);
            }

            if ($search !== '') {
                $like = '%'.mb_strtolower(str_replace(['%', '_'], ['\\%', '\\_'], $search)).'%';
                $query->where(function ($builder) use ($like): void {
                    $builder->whereRaw('LOWER(title) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(excerpt) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(category) LIKE ?', [$like]);
                });
            }

            $activePinned = Post::query()
                ->activeHeadline()
                ->latest('reviewed_at')
                ->latest('id')
                ->first(['id']);

            $paginator = $query
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->paginate(17)
                ->withQueryString();

            $collection = $paginator->getCollection();
            $headlineId = $activePinned !== null
                ? $activePinned->id
                : $collection->first()?->id;

            $posts = $collection
                ->map(fn (Post $post): array => $post->toListArray())
                ->values()
                ->all();

            $pagination = [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ];
        }

        return Inertia::render('public/berita', [
            'posts' => $posts,
            'headlineId' => $headlineId,
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'kategori' => $category !== '' ? $category : 'Semua',
            ],
            'pagination' => $pagination,
        ]);
    }

    public function adminIndex(Request $request): Response
    {
        Post::autoPublishStaleSubmissionsIfDue();

        /** @var User $user */
        $user = $request->user();
        $canManageNews = $user->canManageNews();

        $query = Post::query()
            ->with('studyProgram:id,name')
            ->latest('updated_at')
            ->latest('id');

        if (! $canManageNews) {
            $query->where(function ($builder) use ($user): void {
                $builder->where('author_id', $user->id);
                if ($user->program_studi_id !== null) {
                    $builder->orWhere('program_studi_id', $user->program_studi_id);
                }
            });
        }

        $posts = $query->get()
            ->map(fn (Post $post): array => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'content' => $post->content,
                'thumbnail' => $post->resolvedThumbnailUrl(),
                'category' => $post->category,
                'authorName' => $post->author_name,
                'programStudiId' => $post->program_studi_id,
                'studyProgramName' => $post->studyProgram?->name,
                'status' => $post->status->value,
                'statusLabel' => $post->status->label(),
                'submittedAt' => $post->submitted_at?->timezone('Asia/Jakarta')->toIso8601String(),
                'autoPublishAt' => $post->status === NewsStatus::MenungguTinjauan
                    ? ($post->submitted_at ?? $post->updated_at)?->copy()->addDays(Post::AUTO_PUBLISH_DAYS)->timezone('Asia/Jakarta')->toIso8601String()
                    : null,
                'reviewNotes' => $post->review_notes,
                'isHeadline' => $post->is_headline && ($post->headline_until === null || $post->headline_until->isFuture()),
                'headlineDurationDays' => $post->headline_duration_days,
                'headlineUntil' => $post->headline_until?->timezone('Asia/Jakarta')->toIso8601String(),
                'publishedAt' => $post->published_at?->timezone('Asia/Jakarta')->toIso8601String(),
                'updatedAt' => $post->updated_at?->timezone('Asia/Jakarta')->toIso8601String(),
            ])
            ->all();

        $studyPrograms = $user->isSuperAdmin()
            ? StudyProgram::query()
                ->orderBy('sort_order')
                ->get(['id', 'name'])
                ->map(fn (StudyProgram $program): array => [
                    'id' => $program->id,
                    'name' => $program->name,
                ])
                ->all()
            : [];

        return Inertia::render('cms/news', [
            'posts' => $posts,
            'studyPrograms' => $studyPrograms,
            'pinDurations' => Post::PIN_DURATIONS,
            'canManageNews' => $canManageNews,
            'categories' => ContentCategory::namesFor('berita', [
                'Akademik',
                'Prestasi',
                'Kegiatan',
                'Inovasi',
                'Kerja Sama',
                'Kemahasiswaan',
            ]),
            'categoryItems' => ContentCategory::forGroup('berita'),
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $post = null;
        $relatedPosts = null;
        $seo = null;

        if (Schema::hasTable('berita')) {
            $record = Post::query()
                ->published()
                ->where('slug', $slug)
                ->firstOrFail();

            $post = $record->toDetailArray();
            $canonicalUrl = route('berita.show', $record->slug);
            $publishedIso = ($record->published_at ?? $record->created_at)?->toIso8601String();
            $modifiedIso = $record->updated_at?->toIso8601String();
            $thumbnailUrl = $record->resolvedThumbnailUrl();

            $seo = SeoMeta::make($request, [
                'title' => $record->title,
                'description' => $record->excerpt ?: $record->content,
                'canonical' => $canonicalUrl,
                'type' => 'article',
                'image' => $thumbnailUrl,
                'image_alt' => $record->title,
                'twitter_card' => 'summary_large_image',
                'published_time' => $publishedIso,
                'modified_time' => $modifiedIso,
                'section' => $record->category,
                'json_ld' => [
                    SeoMeta::newsArticleSchema($request, [
                        'headline' => $record->title,
                        'description' => $record->excerpt ?: $record->content,
                        'url' => $canonicalUrl,
                        'image' => $thumbnailUrl,
                        'published_time' => $publishedIso,
                        'modified_time' => $modifiedIso,
                        'author' => $record->author_name,
                        'section' => $record->category,
                    ]),
                    SeoMeta::breadcrumbSchema($request, [
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Berita', 'url' => route('berita.index')],
                        ['name' => $record->title, 'url' => $canonicalUrl],
                    ]),
                ],
            ]);

            $relatedPosts = Post::query()
                ->select(Post::LIST_COLUMNS)
                ->published()
                ->whereKeyNot($record->id)
                ->orderByRaw('CASE WHEN category = ? THEN 0 ELSE 1 END', [$record->category])
                ->orderByDesc('published_at')
                ->limit(3)
                ->get()
                ->map(fn (Post $item): array => $item->toListArray())
                ->all();
        }

        $response = Inertia::render('public/berita-detail', [
            'slug' => $slug,
            'post' => $post,
            'relatedPosts' => $relatedPosts,
        ]);

        return $seo !== null ? $response->withViewData('seo', $seo) : $response;
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Post::class);

        /** @var User $user */
        $user = $request->user();
        $canManageNews = $user->canManageNews();

        $allowedStatuses = $canManageNews
            ? [NewsStatus::Draft->value, NewsStatus::Terbit->value]
            : [NewsStatus::Draft->value, NewsStatus::MenungguTinjauan->value];

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'excerpt_en' => ['nullable', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'content_en' => ['nullable', 'string'],
            'thumbnail_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! self::isValidAssetPath((string) $value)) {
                        $fail('Thumbnail harus berupa URL http/https atau path gambar internal yang valid.');
                    }
                },
            ],
            'category' => [
                'required',
                'string',
                'max:100',
                Rule::in(ContentCategory::namesFor('berita', [
                    'Akademik',
                    'Prestasi',
                    'Kegiatan',
                    'Inovasi',
                    'Kerja Sama',
                    'Kemahasiswaan',
                ])),
            ],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['required', 'string', 'max:60'],
            'tags_en' => ['nullable', 'array'],
            'tags_en.*' => ['required', 'string', 'max:60'],
            'author_name' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'string', Rule::in($allowedStatuses)],
            'program_studi_id' => $user->isSuperAdmin()
                ? ['nullable', 'integer', 'exists:program_studi,id']
                : ['nullable'],
            'is_headline' => ['sometimes', 'boolean'],
            'headline_duration_days' => [
                Rule::requiredIf($canManageNews && $request->boolean('is_headline') && $request->input('status') === NewsStatus::Terbit->value),
                'nullable',
                'integer',
                Rule::in(Post::PIN_DURATIONS),
            ],
        ], [
            'thumbnail_file.uploaded' => 'Gagal mengunggah gambar sampul. Pastikan ukuran file maksimal 5 MB.',
            'thumbnail_file.max' => 'Ukuran gambar sampul maksimal 5 MB.',
        ]);

        $sanitizedContent = Post::sanitizeHtml($validated['content']);
        $sanitizedContentEn = isset($validated['content_en']) ? Post::sanitizeHtml((string) $validated['content_en']) : null;

        $thumbnail = $this->resolveThumbnailInput($request, $validated['thumbnail'] ?? null)
            ?? '/images/prodi/defaults/default-3d.webp';

        $status = NewsStatus::from($validated['status'] ?? ($canManageNews ? NewsStatus::Terbit->value : NewsStatus::MenungguTinjauan->value));
        $excerpt = trim((string) ($validated['excerpt'] ?? ''));
        if ($excerpt === '') {
            $excerpt = Str::limit(trim(strip_tags($sanitizedContent)), 180);
        }

        $programStudiId = $user->isAdminProdi()
            ? $user->program_studi_id
            : ($user->isSuperAdmin() && ! empty($validated['program_studi_id']) ? (int) $validated['program_studi_id'] : null);

        $post = Post::create([
            'author_id' => $user->id,
            'program_studi_id' => $programStudiId,
            'title' => $validated['title'],
            'title_en' => $validated['title_en'] ?? null,
            'slug' => $this->generateUniqueSlug($validated['title']),
            'excerpt' => $excerpt,
            'excerpt_en' => $validated['excerpt_en'] ?? null,
            'content' => $sanitizedContent,
            'content_en' => $sanitizedContentEn,
            'thumbnail' => $thumbnail,
            'category' => $validated['category'],
            'tags' => $validated['tags'] ?? [],
            'tags_en' => $validated['tags_en'] ?? null,
            'author_name' => trim((string) ($validated['author_name'] ?? '')) ?: $user->name,
            'reading_time' => Post::estimateReadingTime($sanitizedContent),
            'status' => $status,
            'submitted_at' => $status === NewsStatus::MenungguTinjauan ? now() : null,
            'published_at' => $status === NewsStatus::Terbit ? now() : null,
            'reviewed_by' => $canManageNews && $status === NewsStatus::Terbit ? $user->id : null,
            'reviewed_at' => $canManageNews && $status === NewsStatus::Terbit ? now() : null,
            'is_headline' => false,
            'headline_duration_days' => null,
            'headline_until' => null,
        ]);

        if ($canManageNews && $status === NewsStatus::Terbit && $request->boolean('is_headline')) {
            $this->applyHeadlinePin($post, true, (int) $validated['headline_duration_days']);
        }

        return back()->with('success', 'Berita berhasil disimpan.');
    }

    public function update(Request $request, Post $post): RedirectResponse
    {
        Gate::authorize('update', $post);

        /** @var User $user */
        $user = $request->user();
        $canManageNews = $user->canManageNews();

        $allowedStatuses = $canManageNews
            ? [NewsStatus::Draft->value, NewsStatus::Terbit->value, NewsStatus::PerluRevisi->value]
            : [NewsStatus::Draft->value, NewsStatus::MenungguTinjauan->value];

        $willBePublished = $canManageNews && (
            $request->input('status') === NewsStatus::Terbit->value
            || (! $request->has('status') && $post->status === NewsStatus::Terbit)
        );

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'excerpt_en' => ['nullable', 'string', 'max:1000'],
            'content' => ['sometimes', 'required', 'string'],
            'content_en' => ['nullable', 'string'],
            'thumbnail_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! self::isValidAssetPath((string) $value)) {
                        $fail('Thumbnail harus berupa URL http/https atau path gambar internal yang valid.');
                    }
                },
            ],
            'category' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                Rule::in(array_values(array_unique([
                    ...ContentCategory::namesFor('berita', [
                        'Akademik',
                        'Prestasi',
                        'Kegiatan',
                        'Inovasi',
                        'Kerja Sama',
                        'Kemahasiswaan',
                    ]),
                    $post->category,
                ]))),
            ],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['required', 'string', 'max:60'],
            'tags_en' => ['nullable', 'array'],
            'tags_en.*' => ['required', 'string', 'max:60'],
            'author_name' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'string', Rule::in($allowedStatuses)],
            'is_headline' => ['sometimes', 'boolean'],
            'headline_duration_days' => [
                Rule::requiredIf($willBePublished && $request->boolean('is_headline')),
                'nullable',
                'integer',
                Rule::in(Post::PIN_DURATIONS),
            ],
        ], [
            'thumbnail_file.uploaded' => 'Gagal mengunggah gambar sampul. Pastikan ukuran file maksimal 5 MB.',
            'thumbnail_file.max' => 'Ukuran gambar sampul maksimal 5 MB.',
        ]);

        $payload = [];

        foreach (['title', 'title_en', 'excerpt', 'excerpt_en', 'category', 'tags', 'tags_en', 'author_name'] as $field) {
            if (array_key_exists($field, $validated)) {
                $payload[$field] = $validated[$field];
            }
        }

        if (isset($validated['content'])) {
            $sanitized = Post::sanitizeHtml($validated['content']);
            $payload['content'] = $sanitized;
            $payload['reading_time'] = Post::estimateReadingTime($sanitized);
        }

        if (array_key_exists('content_en', $validated)) {
            $payload['content_en'] = $validated['content_en'] !== null
                ? Post::sanitizeHtml((string) $validated['content_en'])
                : null;
        }

        $newThumbnail = $this->resolveThumbnailInput($request, $validated['thumbnail'] ?? null, $post->thumbnail);
        if ($newThumbnail !== null) {
            $payload['thumbnail'] = $newThumbnail;
        }

        if (isset($validated['status'])) {
            $nextStatus = NewsStatus::from($validated['status']);
            $payload['status'] = $nextStatus;

            if ($nextStatus === NewsStatus::Terbit) {
                $payload['published_at'] = $post->published_at ?? now();
                $payload['reviewed_by'] = $user->id;
                $payload['reviewed_at'] = now();
                $payload['review_notes'] = null;
            } elseif ($nextStatus === NewsStatus::MenungguTinjauan) {
                $payload['submitted_at'] = now();
            } elseif ($nextStatus === NewsStatus::Draft) {
                $payload['submitted_at'] = null;
            }
        }

        $post->update($payload);

        if ($canManageNews && $request->has('is_headline')) {
            if ($post->status === NewsStatus::Terbit && $request->boolean('is_headline')) {
                $this->applyHeadlinePin($post, true, (int) $validated['headline_duration_days']);
            } else {
                $this->applyHeadlinePin($post, false, null);
            }
        }

        return back()->with('success', 'Berita berhasil diperbarui.');
    }

    public function submitForReview(Post $post): RedirectResponse
    {
        Gate::authorize('update', $post);

        $post->update([
            'status' => NewsStatus::MenungguTinjauan,
            'submitted_at' => now(),
        ]);

        return back()->with('success', 'Berita berhasil diajukan ke Admin Humas untuk ditinjau.');
    }

    /**
     * Tindak lanjut Admin Humas / Super Admin terhadap ajuan berita dari Prodi.
     */
    public function review(Request $request, Post $post): RedirectResponse
    {
        Gate::authorize('review', $post);

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'decision' => ['required', 'string', Rule::in(['terbitkan', 'revisi', 'tolak'])],
            'review_notes' => [
                Rule::requiredIf(in_array($request->input('decision'), ['revisi', 'tolak'], true)),
                'nullable',
                'string',
                'max:2000',
            ],
            'is_headline' => ['sometimes', 'boolean'],
            'headline_duration_days' => [
                Rule::requiredIf($request->input('decision') === 'terbitkan' && $request->boolean('is_headline')),
                'nullable',
                'integer',
                Rule::in(Post::PIN_DURATIONS),
            ],
        ], [
            'review_notes.required' => 'Catatan wajib diisi saat meminta revisi atau menolak berita.',
            'headline_duration_days.required' => 'Durasi pin (3, 7, 14, atau 30 hari) wajib dipilih saat menjadikan Berita Utama.',
        ]);

        $decision = $validated['decision'];

        if ($decision === 'terbitkan') {
            $post->update([
                'status' => NewsStatus::Terbit,
                'published_at' => $post->published_at ?? now(),
                'reviewed_by' => $user->id,
                'reviewed_at' => now(),
                'review_notes' => $validated['review_notes'] ?? null,
            ]);

            if ($request->boolean('is_headline')) {
                $this->applyHeadlinePin($post, true, (int) $validated['headline_duration_days']);
            }
        } elseif ($decision === 'revisi') {
            $post->update([
                'status' => NewsStatus::PerluRevisi,
                'reviewed_by' => $user->id,
                'reviewed_at' => now(),
                'review_notes' => $validated['review_notes'],
            ]);
            $this->applyHeadlinePin($post, false, null);
        } else {
            $post->update([
                'status' => NewsStatus::Ditolak,
                'reviewed_by' => $user->id,
                'reviewed_at' => now(),
                'review_notes' => $validated['review_notes'],
            ]);
            $this->applyHeadlinePin($post, false, null);
        }

        return back()->with('success', 'Status tinjauan berita berhasil diperbarui.');
    }

    /**
     * Atur atau lepas pin Berita Utama dengan durasi 3 / 7 / 14 / 30 hari.
     */
    public function pin(Request $request, Post $post): RedirectResponse
    {
        Gate::authorize('pin', $post);

        if ($post->status !== NewsStatus::Terbit) {
            return back()->withErrors([
                'status' => 'Hanya berita berstatus Terbit yang dapat dijadikan Berita Utama.',
            ]);
        }

        $validated = $request->validate([
            'is_headline' => ['required', 'boolean'],
            'headline_duration_days' => [
                Rule::requiredIf($request->boolean('is_headline')),
                'nullable',
                'integer',
                Rule::in(Post::PIN_DURATIONS),
            ],
        ], [
            'headline_duration_days.in' => 'Durasi pin Berita Utama harus 3, 7, 14, atau 30 hari.',
        ]);

        if ($request->boolean('is_headline')) {
            $this->applyHeadlinePin($post, true, (int) $validated['headline_duration_days']);

            return back()->with('success', "Berita berhasil disematkan sebagai Berita Utama selama {$validated['headline_duration_days']} hari.");
        }

        $this->applyHeadlinePin($post, false, null);

        return back()->with('success', 'Pin Berita Utama berhasil dilepas.');
    }

    public function destroy(Post $post): RedirectResponse
    {
        Gate::authorize('delete', $post);

        PublicStorage::deleteByUrl($post->thumbnail);

        $post->delete();

        return back()->with('success', 'Berita berhasil dihapus.');
    }

    private function applyHeadlinePin(Post $post, bool $isHeadline, ?int $durationDays): void
    {
        if (! $isHeadline || $durationDays === null) {
            $post->update([
                'is_headline' => false,
                'headline_duration_days' => null,
                'headline_until' => null,
            ]);

            return;
        }

        Post::query()
            ->whereKeyNot($post->id)
            ->where('is_headline', true)
            ->update([
                'is_headline' => false,
                'headline_duration_days' => null,
                'headline_until' => null,
            ]);

        $post->update([
            'is_headline' => true,
            'headline_duration_days' => $durationDays,
            'headline_until' => now()->addDays($durationDays),
        ]);
    }

    private function generateUniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'berita';
        $slug = $base;
        $counter = 2;

        while (Post::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function resolveThumbnailInput(Request $request, ?string $rawThumbnail, ?string $existing = null): ?string
    {
        if ($request->hasFile('thumbnail_file')) {
            PublicStorage::deleteByUrl($existing);

            return ImageOptimizer::storePublic($request->file('thumbnail_file'), 'berita-thumbnails', 1600);
        }

        $trimmed = trim((string) ($rawThumbnail ?? ''));

        return $trimmed !== '' ? $trimmed : null;
    }

    private static function isValidAssetPath(string $path): bool
    {
        $trimmed = trim($path);
        if ($trimmed === '') {
            return true;
        }

        if (Str::startsWith($trimmed, '/') && ! Str::startsWith($trimmed, '//')) {
            return true;
        }

        return (bool) preg_match('~^https?://~i', $trimmed);
    }
}
