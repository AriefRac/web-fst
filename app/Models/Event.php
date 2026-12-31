<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $title
 * @property string|null $title_en
 * @property string $slug
 * @property string $category
 * @property Carbon $starts_at
 * @property Carbon $ends_at
 * @property string $location_type
 * @property string|null $venue
 * @property string|null $venue_en
 * @property string $execution_status
 * @property string|null $speaker
 * @property string $organizer
 * @property string|null $organizer_en
 * @property string $description
 * @property string|null $description_en
 * @property string|null $registration_url
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title',
    'title_en',
    'slug',
    'category',
    'starts_at',
    'ends_at',
    'location_type',
    'venue',
    'venue_en',
    'execution_status',
    'speaker',
    'organizer',
    'organizer_en',
    'description',
    'description_en',
    'registration_url',
    'is_active',
])]
class Event extends Model
{
    protected $table = 'agenda';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Agenda aktif yang belum dimulai (akan datang) dan tidak dibatalkan,
     * diurutkan dari waktu mulai yang paling dekat.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeUpcoming(Builder $query): Builder
    {
        return $query
            ->where('is_active', true)
            ->where('execution_status', '!=', 'cancelled')
            ->where('starts_at', '>=', now())
            ->where('ends_at', '>=', now())
            ->orderBy('starts_at')
            ->orderBy('id');
    }

    /**
     * Agenda aktif yang sedang berlangsung atau akan datang (belum selesai)
     * dan tidak dibatalkan, untuk daftar Agenda Mendatang di Beranda.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeActiveOrUpcoming(Builder $query): Builder
    {
        return $query
            ->where('is_active', true)
            ->where('execution_status', '!=', 'cancelled')
            ->where('ends_at', '>=', now())
            ->orderBy('starts_at')
            ->orderBy('id');
    }

    /**
     * Format menjadi slide banner dinamis (Slide 3) di Beranda.
     *
     * @return array<string, mixed>
     */
    public function toHeroBannerArray(): array
    {
        $startsWib = $this->starts_at->copy()->timezone('Asia/Jakarta');

        $startsId = $startsWib->copy();
        $startsId->locale('id');
        $subtitleParts = [
            $startsId->translatedFormat('j F Y'),
        ];
        if (! empty($this->venue)) {
            $subtitleParts[] = $this->venue;
        }

        $startsEn = $startsWib->copy();
        $startsEn->locale('en');
        $subtitleEnParts = [
            $startsEn->translatedFormat('F j, Y'),
        ];
        $venueEn = $this->venue_en ?: $this->venue;
        if (! empty($venueEn)) {
            $subtitleEnParts[] = $venueEn;
        }

        $metaId = implode(' · ', $subtitleParts);
        $metaEn = implode(' · ', $subtitleEnParts);

        $descId = trim(strip_tags($this->description));
        $descEn = trim(strip_tags((string) ($this->description_en ?: $this->description)));

        $subtitle = $descId !== ''
            ? $metaId."\n".Str::limit($descId, 180)
            : $metaId;
        $subtitleEn = $descEn !== ''
            ? $metaEn."\n".Str::limit($descEn, 180)
            : $metaEn;

        return [
            'id' => 100000 + $this->id,
            'title' => $this->title,
            'titleEn' => $this->title_en,
            'subtitle' => $subtitle,
            'subtitleEn' => $subtitleEn,
            'imageDesktop' => '',
            'imageMobile' => null,
            'imageFit' => 'cover',
            'ctaLabel' => 'Lihat Agenda',
            'ctaLabelEn' => 'View Events',
            'ctaUrl' => '/agenda',
            'calendarDate' => $startsWib->toIso8601String(),
        ];
    }

    /**
     * Format untuk halaman publik `/agenda`.
     *
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'titleEn' => $this->title_en,
            'slug' => $this->slug,
            'category' => $this->category,
            'startsAt' => $this->starts_at->copy()->timezone('Asia/Jakarta')->toIso8601String(),
            'endsAt' => $this->ends_at->copy()->timezone('Asia/Jakarta')->toIso8601String(),
            'locationType' => $this->location_type,
            'venue' => $this->venue ?? '',
            'venueEn' => $this->venue_en,
            'executionStatus' => $this->execution_status,
            'speaker' => $this->speaker,
            'organizer' => $this->organizer,
            'organizerEn' => $this->organizer_en,
            'description' => $this->description,
            'descriptionEn' => $this->description_en,
            'registrationUrl' => $this->registration_url,
        ];
    }
}
