<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'slug',
    'title',
    'title_en',
    'description',
    'description_en',
    'requirements',
    'requirements_en',
    'target_url',
    'is_external',
    'sort_order',
    'is_active',
])]
class AdministrativeService extends Model
{
    protected $table = 'layanan_administrasi';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'requirements' => 'array',
            'requirements_en' => 'array',
            'is_external' => 'boolean',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
