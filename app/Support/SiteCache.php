<?php

namespace App\Support;

use App\Models\SiteSetting;
use App\Models\StudyProgram;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class SiteCache
{
    public const SITE_SETTINGS_KEY = 'site.shared_settings';

    public const NAV_STUDY_PROGRAMS_KEY = 'site.nav_study_programs';

    public const ONLINE_VISITORS_KEY = 'site.online_visitors';

    private const SHARED_TTL_SECONDS = 3600;

    /**
     * @return array<string, mixed>|null
     */
    public static function siteSettings(): ?array
    {
        return Cache::remember(
            self::SITE_SETTINGS_KEY,
            self::SHARED_TTL_SECONDS,
            static fn (): ?array => SiteSetting::current()?->toSharedArray(),
        );
    }

    /**
     * @return list<array{name: string, slug: string, href: string}>
     */
    public static function navStudyPrograms(): array
    {
        return Cache::remember(
            self::NAV_STUDY_PROGRAMS_KEY,
            self::SHARED_TTL_SECONDS,
            static function (): array {
                if (! Schema::hasTable('program_studi')) {
                    return [];
                }

                return array_values(
                    StudyProgram::query()
                        ->where('is_active', true)
                        ->orderBy('sort_order')
                        ->orderBy('id')
                        ->get(['name', 'slug', 'href'])
                        ->map(static fn (StudyProgram $program): array => [
                            'name' => $program->name,
                            'slug' => $program->slug,
                            'href' => $program->href,
                        ])
                        ->all(),
                );
            },
        );
    }

    public static function forgetSiteSettings(): void
    {
        Cache::forget(self::SITE_SETTINGS_KEY);
    }

    public static function forgetNavStudyPrograms(): void
    {
        Cache::forget(self::NAV_STUDY_PROGRAMS_KEY);
    }
}
