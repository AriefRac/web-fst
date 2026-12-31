<?php

namespace App\Models;

use App\Support\SiteCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $photo_path
 * @property string $study_program
 * @property string $functional_position
 * @property list<string>|null $expertise
 * @property list<array{degree: string, field: string, institution: string, year: string}>|null $education_history
 * @property list<array{role: string, unit: string, period: string}>|null $positions_held
 * @property string|null $sinta_url
 * @property string|null $scholar_url
 * @property string|null $scopus_url
 * @property int $sort_order
 * @property bool $is_active
 */
#[Fillable([
    'name',
    'slug',
    'photo_path',
    'study_program',
    'functional_position',
    'expertise',
    'education_history',
    'positions_held',
    'sinta_url',
    'scholar_url',
    'scopus_url',
    'sort_order',
    'is_active',
])]
class Lecturer extends Model
{
    public const STUDY_PROGRAMS = [
        'Matematika',
        'Kimia',
        'Biologi',
        'Fisika',
        'Informatika',
    ];

    protected $table = 'dosen';

    protected static function booted(): void
    {
        static::saved(static function (): void {
            SiteCache::forgetSiteSettings();
        });

        static::deleted(static function (): void {
            SiteCache::forgetSiteSettings();
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'expertise' => 'array',
            'education_history' => 'array',
            'positions_held' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function resolvedPhotoUrl(): ?string
    {
        if (! $this->photo_path) {
            return null;
        }

        if (str_starts_with($this->photo_path, 'http://') || str_starts_with($this->photo_path, 'https://') || str_starts_with($this->photo_path, '/')) {
            return $this->photo_path;
        }

        return '/storage/'.ltrim($this->photo_path, '/');
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'photo' => $this->resolvedPhotoUrl(),
            'studyProgram' => $this->study_program,
            'functionalPosition' => $this->functional_position,
            'expertise' => $this->expertise ?? [],
            'educationHistory' => $this->education_history ?? [],
            'positionsHeld' => $this->positions_held ?? [],
            'sintaUrl' => $this->sinta_url,
            'scholarUrl' => $this->scholar_url,
            'scopusUrl' => $this->scopus_url,
        ];
    }
}
