<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property list<string>|null $authors
 * @property-read StudyProgram|null $studyProgram
 */
#[Fillable([
    'study_program_id',
    'title',
    'authors',
    'journal_name',
    'year',
    'volume',
    'issue',
    'indexing',
    'doi',
    'doi_url',
    'abstract',
    'pdf_url',
    'is_active',
])]
class Publication extends Model
{
    protected $table = 'publikasi';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'authors' => 'array',
            'year' => 'integer',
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
