<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'title_en',
    'description',
    'description_en',
    'document_path',
    'document_name',
    'sort_order',
    'is_active',
])]
class QualityStandard extends Model
{
    protected $table = 'standar_mutu';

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
