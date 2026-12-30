<?php

namespace App\Models;

use App\Support\HtmlSanitizer;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string|null $title_en
 * @property string $slug
 * @property string $category
 * @property string $priority
 * @property bool $is_pinned
 * @property Carbon|null $published_at
 * @property Carbon|null $valid_until
 * @property string $summary
 * @property string|null $summary_en
 * @property string $content
 * @property string|null $content_en
 * @property string $issuer
 * @property string|null $issuer_en
 * @property string|null $attachment_path
 * @property string|null $attachment_name
 * @property string|null $attachment_size
 * @property string|null $thumbnail_path
 * @property bool $is_active
 * @property int|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title',
    'title_en',
    'slug',
    'category',
    'priority',
    'is_pinned',
    'published_at',
    'valid_until',
    'summary',
    'summary_en',
    'content',
    'content_en',
    'issuer',
    'issuer_en',
    'attachment_path',
    'attachment_name',
    'attachment_size',
    'thumbnail_path',
    'is_active',
    'created_by',
])]
class Announcement extends Model
{
    public const CATEGORIES = [
        'Akademik',
        'Beasiswa',
        'Kemahasiswaan',
        'Keuangan',
        'Umum',
    ];

    protected $table = 'pengumuman';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_pinned' => 'boolean',
            'is_active' => 'boolean',
            'published_at' => 'datetime',
            'valid_until' => 'datetime',
        ];
    }

    public function resolvedThumbnailUrl(): ?string
    {
        return $this->resolvePublicAssetUrl($this->thumbnail_path);
    }

    private function resolvePublicAssetUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return '/storage/'.ltrim($path, '/');
    }

    public function attachmentUrl(): ?string
    {
        return $this->resolvePublicAssetUrl($this->attachment_path);
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'titleEn' => $this->title_en,
            'slug' => $this->slug,
            'category' => $this->category,
            'priority' => $this->priority === 'important' ? 'important' : 'normal',
            'isPinned' => $this->is_pinned,
            'publishedAt' => ($this->published_at ?? $this->created_at)?->toIso8601String() ?? now()->toIso8601String(),
            'validUntil' => $this->valid_until?->toIso8601String(),
            'summary' => $this->summary,
            'summaryEn' => $this->summary_en,
            'content' => HtmlSanitizer::sanitize($this->content),
            'contentEn' => $this->content_en ? HtmlSanitizer::sanitize($this->content_en) : null,
            'attachmentName' => $this->attachment_name,
            'attachmentSize' => $this->attachment_size,
            'attachmentUrl' => $this->attachmentUrl(),
            'thumbnail' => $this->resolvedThumbnailUrl(),
            'issuer' => $this->issuer,
            'issuerEn' => $this->issuer_en,
        ];
    }
}
