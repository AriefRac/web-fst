<?php

namespace App\Models;

use App\Enums\NewsStatus;
use App\Support\HtmlSanitizer;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * @property int $id
 * @property int|null $author_id
 * @property int|null $program_studi_id
 * @property string $title
 * @property string|null $title_en
 * @property string $slug
 * @property string $excerpt
 * @property string|null $excerpt_en
 * @property string $content
 * @property string|null $content_en
 * @property string $thumbnail
 * @property string $category
 * @property list<string>|null $tags
 * @property list<string>|null $tags_en
 * @property string $author_name
 * @property int $reading_time
 * @property NewsStatus $status
 * @property Carbon|null $submitted_at
 * @property string|null $review_notes
 * @property int|null $reviewed_by
 * @property Carbon|null $reviewed_at
 * @property bool $is_headline
 * @property int|null $headline_duration_days
 * @property Carbon|null $headline_until
 * @property Carbon|null $published_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'author_id',
    'program_studi_id',
    'title',
    'title_en',
    'slug',
    'excerpt',
    'excerpt_en',
    'content',
    'content_en',
    'thumbnail',
    'category',
    'tags',
    'tags_en',
    'author_name',
    'reading_time',
    'status',
    'submitted_at',
    'review_notes',
    'reviewed_by',
    'reviewed_at',
    'is_headline',
    'headline_duration_days',
    'headline_until',
    'published_at',
])]
class Post extends Model
{
    public const PIN_DURATIONS = [3, 7, 14, 30];

    public const AUTO_PUBLISH_DAYS = 7;

    /**
     * Kolom ringan untuk tampilan daftar berita tanpa memuat HTML konten penuh.
     *
     * @var list<string>
     */
    public const LIST_COLUMNS = [
        'id',
        'author_id',
        'program_studi_id',
        'title',
        'title_en',
        'slug',
        'excerpt',
        'excerpt_en',
        'thumbnail',
        'category',
        'tags',
        'tags_en',
        'author_name',
        'reading_time',
        'status',
        'is_headline',
        'headline_duration_days',
        'headline_until',
        'published_at',
        'created_at',
    ];

    protected $table = 'berita';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'tags_en' => 'array',
            'reading_time' => 'integer',
            'status' => NewsStatus::class,
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'is_headline' => 'boolean',
            'headline_duration_days' => 'integer',
            'headline_until' => 'datetime',
            'published_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    /**
     * @return BelongsTo<StudyProgram, $this>
     */
    public function studyProgram(): BelongsTo
    {
        return $this->belongsTo(StudyProgram::class, 'program_studi_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where('status', NewsStatus::Terbit->value)
            ->whereNotNull('published_at');
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeActiveHeadline(Builder $query): Builder
    {
        return $query
            ->published()
            ->where('is_headline', true)
            ->where('headline_until', '>', now());
    }

    public function hasActivePin(): bool
    {
        return $this->status === NewsStatus::Terbit
            && $this->is_headline
            && $this->headline_until !== null
            && $this->headline_until->isFuture();
    }

    /**
     * Terbitkan otomatis berita yang sudah diajukan > 7 hari tanpa respon Admin Humas / Super Admin.
     */
    public static function autoPublishStaleSubmissions(): int
    {
        $cutoff = now()->subDays(self::AUTO_PUBLISH_DAYS);

        $stalePosts = self::query()
            ->where('status', NewsStatus::MenungguTinjauan->value)
            ->where(function (Builder $query) use ($cutoff): void {
                $query->where('submitted_at', '<=', $cutoff)
                    ->orWhere(function (Builder $fallback) use ($cutoff): void {
                        $fallback->whereNull('submitted_at')
                            ->where('updated_at', '<=', $cutoff);
                    });
            })
            ->get();

        $publishedCount = 0;

        foreach ($stalePosts as $post) {
            $post->update([
                'status' => NewsStatus::Terbit,
                'published_at' => $post->published_at ?? now(),
                'reviewed_at' => now(),
                'review_notes' => $post->review_notes ?: 'Diterbitkan otomatis oleh sistem karena tidak ada tanggapan tinjauan dalam '.self::AUTO_PUBLISH_DAYS.' hari.',
            ]);

            $publishedCount++;

            Log::info('Auto-published stale pending news submission.', [
                'post_id' => $post->id,
                'slug' => $post->slug,
                'submitted_at' => ($post->submitted_at ?? $post->updated_at)?->toIso8601String(),
            ]);
        }

        return $publishedCount;
    }

    /**
     * Jalankan pengecekan auto-publish secara berkala (maks. 1x per 5 menit) agar tetap
     * berjalan meski tanpa cron scheduler aktif.
     */
    public static function autoPublishStaleSubmissionsIfDue(): void
    {
        if (Cache::has('berita.auto_publish_checked')) {
            return;
        }

        Cache::put('berita.auto_publish_checked', true, 300);
        self::autoPublishStaleSubmissions();
    }

    /**
     * Sanitasi HTML konten berita untuk mencegah injeksi skrip (XSS).
     */
    public static function sanitizeHtml(string $html): string
    {
        return HtmlSanitizer::sanitize($html);
    }

    /**
     * Estimasi durasi baca dalam menit berdasarkan jumlah kata.
     */
    public static function estimateReadingTime(string $html): int
    {
        $wordCount = str_word_count(strip_tags($html));

        return max(1, (int) ceil($wordCount / 200));
    }

    /**
     * Pastikan URL file upload lokal selalu berupa path relatif `/storage/...`
     * agar gambar tetap tampil baik di `localhost`, `127.0.0.1`, maupun domain produksi.
     */
    public function resolvedThumbnailUrl(): string
    {
        $path = parse_url($this->thumbnail, PHP_URL_PATH);
        if (is_string($path) && str_starts_with($path, '/storage/')) {
            return $path;
        }

        return $this->thumbnail;
    }

    /**
     * @return array<string, mixed>
     */
    public function toSummaryArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'titleEn' => $this->title_en,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'excerptEn' => $this->excerpt_en,
            'thumbnail' => $this->resolvedThumbnailUrl(),
            'category' => $this->category,
            'publishedAt' => ($this->published_at ?? $this->created_at ?? now())->toIso8601String(),
        ];
    }

    /**
     * Representasi ringkas untuk daftar berita publik (tanpa payload HTML artikel penuh).
     *
     * @return array<string, mixed>
     */
    public function toListArray(): array
    {
        return [
            ...$this->toSummaryArray(),
            'author' => $this->author_name,
            'readingTime' => $this->reading_time,
            'content' => '',
            'contentEn' => null,
            'tags' => $this->tags ?? [],
            'tagsEn' => $this->tags_en,
            'isHeadline' => $this->hasActivePin(),
            'headlineDurationDays' => $this->hasActivePin() ? $this->headline_duration_days : null,
            'headlineUntil' => $this->hasActivePin() ? $this->headline_until?->toIso8601String() : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toDetailArray(): array
    {
        return [
            ...$this->toListArray(),
            'content' => $this->content,
            'contentEn' => $this->content_en,
        ];
    }
}
