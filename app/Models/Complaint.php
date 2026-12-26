<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'email',
    'report_type',
    'department_category',
    'message',
    'is_anonymous',
    'status',
    'admin_notes',
])]
class Complaint extends Model
{
    protected $table = 'pengaduan';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
        ];
    }
}
