<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'title_en',
    'description',
    'description_en',
    'cycle_label',
    'cycle_label_en',
    'audit_label',
    'audit_label_en',
    'achievement_value',
    'achievement_label',
    'achievement_label_en',
    'achievement_period',
    'achievement_period_en',
])]
class QualityAssuranceProfile extends Model
{
    protected $table = 'profil_penjaminan_mutu';
}
