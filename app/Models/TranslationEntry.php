<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * Cache permanen hasil terjemahan otomatis untuk konten dinamis (berita, agenda, pengumuman, beasiswa).
 *
 * @property int $id
 * @property string $source_hash
 * @property string $source_lang
 * @property string $target_lang
 * @property string $format
 * @property string $source_text
 * @property string $translated_text
 */
#[Fillable([
    'source_hash',
    'source_lang',
    'target_lang',
    'format',
    'source_text',
    'translated_text',
])]
class TranslationEntry extends Model
{
    protected $table = 'entri_terjemahan';
}
