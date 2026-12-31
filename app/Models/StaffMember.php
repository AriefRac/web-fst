<?php

namespace App\Models;

use App\Support\PublicStorage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'position',
    'unit',
    'email',
    'photo_path',
    'sort_order',
    'is_active',
])]
class StaffMember extends Model
{
    protected $table = 'tenaga_kependidikan';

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

    public function resolvedPhotoUrl(): ?string
    {
        if (! $this->photo_path) {
            return null;
        }

        $resolved = PublicStorage::resolveUrl($this->photo_path);

        return $resolved !== '' ? $resolved : null;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'position' => $this->position,
            'unit' => $this->unit,
            'email' => $this->email,
            'photo' => $this->resolvedPhotoUrl(),
        ];
    }
}
