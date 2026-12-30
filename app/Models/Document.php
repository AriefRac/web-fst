<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string|null $title_en
 * @property string $category
 * @property string $file_type
 * @property string $file_size
 * @property string|null $file_path
 * @property string|null $file_name
 * @property string|null $external_url
 * @property int $download_count
 * @property string|null $description
 * @property string|null $description_en
 * @property Carbon|null $published_at
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title',
    'title_en',
    'category',
    'file_type',
    'file_size',
    'file_path',
    'file_name',
    'external_url',
    'download_count',
    'description',
    'description_en',
    'published_at',
    'is_active',
])]
class Document extends Model
{
    public const CATEGORIES = [
        'Formulir',
        'Panduan & Pedoman',
        'SK & Peraturan',
        'Akreditasi',
    ];

    public const FILE_TYPES = ['PDF', 'DOCX', 'XLSX', 'LINK'];

    protected $table = 'dokumen';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'download_count' => 'integer',
            'is_active' => 'boolean',
            'published_at' => 'date',
        ];
    }

    public function resolvedFileUrl(): ?string
    {
        if ($this->file_path) {
            if (str_starts_with($this->file_path, 'http://') || str_starts_with($this->file_path, 'https://') || str_starts_with($this->file_path, '/')) {
                return $this->file_path;
            }

            return '/storage/'.ltrim($this->file_path, '/');
        }

        return $this->external_url ?: null;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $hasFile = $this->resolvedFileUrl() !== null;
        $isExternal = $this->file_path === null && filled($this->external_url);

        return [
            'id' => $this->id,
            'title' => $this->title,
            'titleEn' => $this->title_en,
            'category' => $this->category,
            'fileType' => $isExternal
                ? 'LINK'
                : (in_array($this->file_type, self::FILE_TYPES, true) ? $this->file_type : 'PDF'),
            'fileSize' => $isExternal ? '' : ($this->file_size ?: '—'),
            'downloadCount' => $this->download_count,
            'updatedAt' => ($this->published_at ?? $this->updated_at)?->format('Y-m-d') ?? now()->format('Y-m-d'),
            'description' => $this->description ?? '',
            'descriptionEn' => $this->description_en,
            'downloadUrl' => $hasFile ? route('dokumen.download', $this) : '',
            'hasFile' => $hasFile,
            'isExternal' => $isExternal,
        ];
    }
}
