<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property list<string>|null $indexing
 * @property-read StudyProgram|null $studyProgram
 */
#[Fillable([
    'study_program_id',
    'name',
    'short_name',
    'description',
    'issn_online',
    'issn_print',
    'sinta_rank',
    'frequency',
    'publisher',
    'ojs_url',
    'submission_url',
    'cover',
    'indexing',
    'chief_editor',
    'is_active',
])]
class Journal extends Model
{
    protected $table = 'jurnal';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'indexing' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<StudyProgram, $this>
     */
    public function studyProgram(): BelongsTo
    {
        return $this->belongsTo(StudyProgram::class);
    }
}
