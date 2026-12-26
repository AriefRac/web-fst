<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'description',
    'gdrive_url',
])]
class AcademicGuide extends Model
{
    protected $table = 'panduan_akademik';
}
