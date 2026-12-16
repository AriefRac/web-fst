<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'study_program',
    'degree',
    'accreditation',
    'valid_until',
    'decree_number',
    'issuer',
    'certificate_url',
    'sort_order',
])]
class ProgramAccreditation extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }
}
