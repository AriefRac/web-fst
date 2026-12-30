<?php

namespace App\Http\Middleware;

use App\Models\ActiveVisitor;
use App\Models\SiteSetting;
use App\Models\StudyProgram;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user !== null) {
            $user->loadMissing('studyProgram:id,slug,name');
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    ...$user->toArray(),
                    'role_label' => $user->role->label(),
                    'study_program' => $user->studyProgram ? [
                        'id' => $user->studyProgram->id,
                        'slug' => $user->studyProgram->slug,
                        'name' => $user->studyProgram->name,
                    ] : null,
                ] : null,
            ],
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
                'error' => fn (): ?string => $request->session()->get('error'),
            ],
            'siteSettings' => fn (): ?array => SiteSetting::current()?->toSharedArray(),
            'navStudyPrograms' => fn (): array => Schema::hasTable('program_studi')
                ? StudyProgram::query()
                    ->where('is_active', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get(['name', 'slug', 'href'])
                    ->map(fn (StudyProgram $program): array => [
                        'name' => $program->name,
                        'slug' => $program->slug,
                        'href' => $program->href,
                    ])
                    ->all()
                : [],
            'onlineVisitors' => fn (): int => ActiveVisitor::countOnline(),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
