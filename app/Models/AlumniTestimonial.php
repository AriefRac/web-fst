<?php

namespace App\Models;

use App\Support\PublicStorage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string|null $photo_path
 * @property string $graduation_year
 * @property string $study_program
 * @property string $message
 * @property int $sort_order
 * @property bool $is_active
 */
#[Fillable([
    'name',
    'photo_path',
    'graduation_year',
    'study_program',
    'message',
    'sort_order',
    'is_active',
])]
class AlumniTestimonial extends Model
{
    public const STUDY_PROGRAMS = [
        'Matematika',
        'Kimia',
        'Biologi',
        'Fisika',
        'Informatika',
    ];

    protected $table = 'alumni';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function resolvedPhotoUrl(): ?string
    {
        if (! $this->photo_path) {
            return null;
        }

        $resolved = PublicStorage::resolveUrl($this->photo_path);

        return $resolved !== '' ? $resolved : null;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'photo' => $this->resolvedPhotoUrl(),
            'graduationYear' => $this->graduation_year,
            'studyProgram' => $this->study_program,
            'message' => $this->message,
        ];
    }
}
