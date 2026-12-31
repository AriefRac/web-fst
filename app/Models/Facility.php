<?php

namespace App\Models;

use App\Support\PublicStorage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'name_en',
    'description',
    'description_en',
    'category',
    'image_path',
    'sort_order',
    'is_active',
])]
class Facility extends Model
{
    public const CATEGORIES = [
        'laboratorium' => 'Laboratorium',
        'ruangan-khusus' => 'Ruangan Khusus',
        'lainnya' => 'Lainnya',
    ];

    protected $table = 'fasilitas';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function resolvedImageUrl(): string
    {
        if (! $this->image_path) {
            return '/images/hero/gedung-fst.webp';
        }

        $resolved = PublicStorage::resolveUrl($this->image_path);

        return $resolved !== '' ? $resolved : null;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => (string) $this->id,
            'dbId' => $this->id,
            'nameId' => $this->name,
            'nameEn' => $this->name_en ?: $this->name,
            'descriptionId' => $this->description,
            'descriptionEn' => $this->description_en ?: $this->description,
            'category' => array_key_exists($this->category, self::CATEGORIES) ? $this->category : 'lainnya',
            'image' => $this->resolvedImageUrl(),
        ];
    }
}
