<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Fillable([
    'study_program_id',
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
    protected $table = 'akreditasi_prodi';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'study_program_id' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<StudyProgram, $this>
     */
    public function studyProgram(): BelongsTo
    {
        return $this->belongsTo(StudyProgram::class, 'study_program_id');
    }

    /**
     * Sinkronkan baris akreditasi agar jumlah & nama prodi selalu mengikuti tabel program_studi.
     */
    public static function syncFromStudyPrograms(): void
    {
        if (! Schema::hasTable('program_studi') || ! Schema::hasTable('akreditasi_prodi')) {
            return;
        }

        $programs = StudyProgram::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $programIds = $programs->pluck('id')->all();

        foreach ($programs as $sp) {
            $existing = static::query()
                ->where('study_program_id', $sp->id)
                ->orWhere('study_program', $sp->name)
                ->first();

            if ($existing) {
                $existing->update([
                    'study_program_id' => $sp->id,
                    'study_program' => $sp->name,
                    'sort_order' => $sp->sort_order,
                ]);
            } else {
                static::query()->create([
                    'study_program_id' => $sp->id,
                    'study_program' => $sp->name,
                    'degree' => null,
                    'accreditation' => null,
                    'valid_until' => null,
                    'decree_number' => null,
                    'issuer' => null,
                    'certificate_url' => null,
                    'sort_order' => $sp->sort_order,
                ]);
            }
        }

        $orphans = static::query()
            ->where(function ($q) use ($programIds): void {
                $q->whereNull('study_program_id');
                if ($programIds !== []) {
                    $q->orWhereNotIn('study_program_id', $programIds);
                }
            })
            ->get();

        foreach ($orphans as $orphan) {
            if (is_string($orphan->certificate_url) && Str::startsWith($orphan->certificate_url, '/storage/')) {
                Storage::disk('public')->delete(Str::after($orphan->certificate_url, '/storage/'));
            }
            $orphan->delete();
        }
    }
}
