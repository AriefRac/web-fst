<?php

namespace App\Models;

use App\Support\PublicStorage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $title
 * @property string|null $description
 * @property string $image_path
 * @property int $sort_order
 * @property bool $is_active
 */
#[Fillable([
    'title',
    'description',
    'image_path',
    'sort_order',
    'is_active',
])]
class FacilityFloorPlan extends Model
{
    protected $table = 'denah_fasilitas';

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
        return PublicStorage::resolveUrl($this->image_path);
    }
}
