<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'title_en',
    'subtitle',
    'subtitle_en',
    'image_desktop',
    'image_mobile',
    'image_fit',
    'cta_label',
    'cta_label_en',
    'cta_url',
    'sort_order',
    'is_active',
])]
class Banner extends Model
{
    protected $table = 'banner_beranda';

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
