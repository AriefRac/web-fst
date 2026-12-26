<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'step',
    'title',
    'title_en',
    'description',
    'description_en',
    'sort_order',
    'is_active',
])]
class ServiceFlow extends Model
{
    protected $table = 'alur_layanan';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'step' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
