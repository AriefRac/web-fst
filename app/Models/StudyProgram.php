<?php

namespace App\Models;

use App\Support\SiteCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Schema;

#[Fillable([
    'slug',
    'name',
    'degree',
    'accreditation',
    'description',
    'cover_image',
    'logo',
    'href',
    'sort_order',
    'is_active',
])]
class StudyProgram extends Model
{
    protected $table = 'program_studi';

    protected static function booted(): void
    {
        static::saved(static function (): void {
            SiteCache::forgetNavStudyPrograms();
        });

        static::deleted(static function (): void {
            SiteCache::forgetNavStudyPrograms();
        });
    }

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

    /**
     * Daftar nama program studi dari database (atau fallback bawaan jika kosong).
     *
     * @param  list<string>  $fallback
     * @param  list<string>  $extra
     * @return list<string>
     */
    public static function optionNames(bool $onlyActive = false, array $fallback = [], array $extra = []): array
    {
        $names = [];

        if (Schema::hasTable('program_studi')) {
            $names = self::query()
                ->when($onlyActive, fn ($query) => $query->where('is_active', true))
                ->orderBy('sort_order')
                ->orderBy('id')
                ->pluck('name')
                ->all();
        }

        if ($names === []) {
            $names = $fallback;
        }

        foreach ($extra as $item) {
            if (! in_array($item, $names, true)) {
                $names[] = $item;
            }
        }

        return array_values(array_unique($names));
    }

    /**
     * @return HasOne<Journal, $this>
     */
    public function journal(): HasOne
    {
        return $this->hasOne(Journal::class);
    }

    /**
     * @return HasMany<Journal, $this>
     */
    public function journals(): HasMany
    {
        return $this->hasMany(Journal::class);
    }

    /**
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'program_studi_id');
    }

    /**
     * @return HasMany<Publication, $this>
     */
    public function publications(): HasMany
    {
        return $this->hasMany(Publication::class);
    }
}
