<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'title_en',
    'content',
    'content_en',
    'signatory',
    'signatory_en',
    'document_path',
])]
class IntegrityZoneCharter extends Model
{
    protected $table = 'maklumat_zona_integritas';
}
