<?php

namespace App\Models;

use App\Concerns\HasAutoTranslations;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * Model Beasiswa dengan pembersihan otomatis (Prunable) setelah 3 bulan melewati `registration_end`
 * serta terjemahan otomatis konten saat disimpan melalui CMS.
 *
 * @property int $id
 * @property string $title
 * @property string|null $provider
 * @property string $short_description
 * @property string $poster_path
 * @property Carbon $registration_start
 * @property Carbon $registration_end
 * @property string $registration_url
 * @property string|null $status_override
 * @property array<string, array<string, string>>|null $translations
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title',
    'provider',
    'short_description',
    'poster_path',
    'registration_start',
    'registration_end',
    'registration_url',
    'status_override',
    'translations',
])]
class Scholarship extends Model
{
    use HasAutoTranslations;
    use Prunable;

    protected $table = 'beasiswa';

    public const TIMEZONE = 'Asia/Jakarta';

    public const RETENTION_MONTHS_AFTER_END = 3;

    /**
     * Kolom teks yang otomatis diterjemahkan saat record baru/diperbarui.
     *
     * @return list<string>
     */
    protected function translatableFields(): array
    {
        return [
            'title',
            'provider',
            'short_description',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'registration_start' => 'date:Y-m-d',
            'registration_end' => 'date:Y-m-d',
            'translations' => 'array',
        ];
    }

    /**
     * Query record yang otomatis dihapus permanen setelah lewat 3 bulan dari tanggal tutup pendaftaran.
     *
     * @return Builder<self>
     */
    public function prunable(): Builder
    {
        $cutoffDate = Carbon::now(self::TIMEZONE)
            ->subMonthsNoOverflow(self::RETENTION_MONTHS_AFTER_END)
            ->toDateString();

        return static::where('registration_end', '<', $cutoffDate);
    }

    /**
     * Hapus file pamflet lokal dari storage saat record dihapus otomatis.
     */
    protected function pruning(): void
    {
        if (
            $this->poster_path !== '' &&
            ! str_starts_with($this->poster_path, 'http://') &&
            ! str_starts_with($this->poster_path, 'https://') &&
            ! str_starts_with($this->poster_path, '/')
        ) {
            Storage::disk('public')->delete($this->poster_path);
        }
    }

    /**
     * Batasi query publik agar tidak menampilkan data yang sudah lewat masa retensi 3 bulan.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeVisiblePublicly(Builder $query): Builder
    {
        $cutoffDate = Carbon::now(self::TIMEZONE)
            ->subMonthsNoOverflow(self::RETENTION_MONTHS_AFTER_END)
            ->toDateString();

        return $query->where('registration_end', '>=', $cutoffDate);
    }

    /**
     * Hitung status pembukaan secara otomatis berdasarkan tanggal berjalan (WIB).
     */
    public function resolvedStatus(): string
    {
        if ($this->status_override !== null && $this->status_override !== '') {
            return $this->status_override;
        }

        $today = Carbon::now(self::TIMEZONE)->toDateString();
        $start = $this->registration_start->toDateString();
        $end = $this->registration_end->toDateString();

        if ($today < $start) {
            return 'Segera Dibuka';
        }

        if ($today > $end) {
            return 'Ditutup';
        }

        return 'Dibuka';
    }

    public function resolvedPosterUrl(): string
    {
        $poster = $this->poster_path;
        if ($poster === '') {
            return '';
        }

        $path = parse_url($poster, PHP_URL_PATH);
        if (is_string($path) && str_starts_with($path, '/storage/')) {
            return $path;
        }

        if (
            ! str_starts_with($poster, 'http://') &&
            ! str_starts_with($poster, 'https://') &&
            ! str_starts_with($poster, '/')
        ) {
            return '/storage/'.ltrim($poster, '/');
        }

        return $poster;
    }

    /**
     * Format data untuk dikirim ke komponen Inertia `public/beasiswa`.
     *
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'titleEn' => $this->translated('title', 'en'),
            'provider' => $this->provider,
            'providerEn' => $this->translated('provider', 'en'),
            'shortDescription' => $this->short_description,
            'shortDescriptionEn' => $this->translated('short_description', 'en'),
            'poster' => $this->resolvedPosterUrl(),
            'registrationStart' => $this->registration_start->toDateString(),
            'registrationEnd' => $this->registration_end->toDateString(),
            'registrationUrl' => $this->registration_url,
            'status' => $this->resolvedStatus(),
        ];
    }
}
