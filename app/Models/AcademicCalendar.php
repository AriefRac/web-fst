<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'description',
    'gdrive_url',
])]
class AcademicCalendar extends Model
{
    protected $table = 'kalender_akademik';
}
