<?php

namespace App\Models;

use App\Support\PublicStorage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'logo_path',
    'website_url',
    'sort_order',
    'is_active',
])]
class Partner extends Model
{
    protected $table = 'mitra_kerjasama';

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

    public function resolvedLogoUrl(): string
    {
        return PublicStorage::resolveUrl($this->logo_path);
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'logo' => $this->resolvedLogoUrl(),
            'websiteUrl' => $this->website_url,
        ];
    }
}
