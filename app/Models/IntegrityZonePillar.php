<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'number',
    'title',
    'title_en',
    'description',
    'description_en',
    'sort_order',
    'is_active',
])]
class IntegrityZonePillar extends Model
{
    protected $table = 'pilar_zona_integritas';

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
}
