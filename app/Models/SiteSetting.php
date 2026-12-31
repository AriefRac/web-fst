<?php

namespace App\Models;

use App\Support\SiteCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

/**
 * @property int $id
 * @property string $address
 * @property string $phone
 * @property string $email
 * @property string $maps_query
 * @property string $maps_url
 * @property string|null $instagram_url
 * @property string|null $youtube_url
 * @property string|null $facebook_url
 * @property string|null $tiktok_url
 * @property string $pmb_url
 * @property string $portal_akademik_url
 * @property string $ppid_url
 * @property int $student_count
 * @property string $dean_name
 * @property int|null $dean_lecturer_id
 * @property string|null $dean_photo_path
 * @property string|null $dean_greeting
 * @property string|null $dean_greeting_en
 * @property string $profile_video_youtube_id
 * @property string|null $about_history
 * @property string|null $about_vision
 * @property list<string>|null $about_mission
 * @property list<string>|null $about_objectives
 * @property list<array{year: string, title: string, description: string}>|null $about_timeline
 * @property list<string>|null $about_strategic_targets
 * @property string|null $org_chart_image_path
 */
#[Fillable([
    'address',
    'phone',
    'email',
    'maps_query',
    'maps_url',
    'instagram_url',
    'youtube_url',
    'facebook_url',
    'tiktok_url',
    'pmb_url',
    'portal_akademik_url',
    'ppid_url',
    'student_count',
    'dean_name',
    'dean_lecturer_id',
    'dean_photo_path',
    'dean_greeting',
    'dean_greeting_en',
    'profile_video_youtube_id',
    'about_history',
    'about_vision',
    'about_mission',
    'about_objectives',
    'about_timeline',
    'about_strategic_targets',
    'org_chart_image_path',
])]
class SiteSetting extends Model
{
    protected $table = 'pengaturan_situs';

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
            'student_count' => 'integer',
            'about_mission' => 'array',
            'about_objectives' => 'array',
            'about_timeline' => 'array',
            'about_strategic_targets' => 'array',
        ];
    }

    public static function current(): ?self
    {
        if (! Schema::hasTable('pengaturan_situs')) {
            return null;
        }

        return self::query()->first();
    }

    /**
     * @return BelongsTo<Lecturer, $this>
     */
    public function deanLecturer(): BelongsTo
    {
        return $this->belongsTo(Lecturer::class, 'dean_lecturer_id');
    }

    public function resolvedDeanName(): string
    {
        if ($this->dean_lecturer_id !== null) {
            $this->loadMissing('deanLecturer');
            if ($this->deanLecturer !== null) {
                return $this->deanLecturer->name;
            }
        }

        return $this->dean_name;
    }

    public function resolvedDeanPhotoUrl(): ?string
    {
        if ($this->dean_lecturer_id !== null) {
            $this->loadMissing('deanLecturer');
            if ($this->deanLecturer !== null) {
                return $this->deanLecturer->resolvedPhotoUrl();
            }
        }

        return $this->resolvePublicAssetUrl($this->dean_photo_path);
    }

    public function resolvedOrgChartImageUrl(): ?string
    {
        return $this->resolvePublicAssetUrl($this->org_chart_image_path);
    }

    private function resolvePublicAssetUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return '/storage/'.ltrim($path, '/');
    }

    /**
     * @return array<string, mixed>
     */
    public function toSharedArray(): array
    {
        $digits = preg_replace('/[^0-9+]/', '', $this->phone) ?: '0254200323';
        $phoneHref = str_starts_with($digits, '+')
            ? 'tel:'.$digits
            : 'tel:+62'.ltrim($digits, '0');

        return [
            'address' => $this->address,
            'phone' => $this->phone,
            'phoneHref' => $phoneHref,
            'email' => $this->email,
            'mapsQuery' => $this->maps_query,
            'mapsUrl' => $this->maps_url,
            'socials' => [
                'instagram' => $this->instagram_url,
                'youtube' => $this->youtube_url,
                'facebook' => $this->facebook_url,
                'tiktok' => $this->tiktok_url,
            ],
            'links' => [
                'pmb' => $this->pmb_url ?: 'https://pmb.uinbanten.ac.id/',
                'portalAkademik' => $this->portal_akademik_url ?: 'https://neosiakad.uinbanten.ac.id',
                'ppid' => $this->ppid_url ?: 'https://fsaintek-ppid.uinbanten.ac.id/',
            ],
            'studentCount' => $this->student_count,
            'dean' => [
                'name' => $this->resolvedDeanName(),
                'photo' => $this->resolvedDeanPhotoUrl(),
                'greeting' => $this->dean_greeting ?? '',
                'greetingEn' => $this->dean_greeting_en ?? '',
            ],
            'profileVideo' => [
                'youtubeId' => $this->profile_video_youtube_id ?: 'YEbLl6_FOqE',
            ],
        ];
    }
}
