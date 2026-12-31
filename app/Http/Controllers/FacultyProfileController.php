<?php

namespace App\Http\Controllers;

use App\Models\ContentCategory;
use App\Models\Facility;
use App\Models\FacilityFloorPlan;
use App\Models\Lecturer;
use App\Models\Partner;
use App\Models\SiteSetting;
use App\Support\HtmlSanitizer;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FacultyProfileController extends Controller
{
    public function deanGreeting(): Response
    {
        $setting = SiteSetting::current();

        return Inertia::render('public/profil/sambutan-dekan', [
            'deanProfile' => $setting ? [
                'name' => $setting->resolvedDeanName(),
                'photo' => $setting->resolvedDeanPhotoUrl(),
                'greeting' => $setting->dean_greeting ?? '',
                'greetingEn' => $setting->dean_greeting_en ?? '',
            ] : null,
        ]);
    }

    public function about(): Response
    {
        $setting = SiteSetting::current();

        return Inertia::render('public/profil/sekilas-fst', [
            'aboutProfile' => $setting ? [
                'history' => $setting->about_history ?? '',
                'vision' => $setting->about_vision ?? '',
                'missions' => $setting->about_mission ?? [],
                'objectives' => $setting->about_objectives ?? [],
                'timeline' => $setting->about_timeline ?? [],
                'strategicTargets' => $setting->about_strategic_targets ?? [],
            ] : null,
        ]);
    }

    public function facilities(): Response
    {
        $facilities = null;

        if (Schema::hasTable('fasilitas')) {
            $facilities = Facility::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Facility $item): array => $item->toPublicArray())
                ->all();
        }

        $floorPlans = Schema::hasTable('denah_fasilitas')
            ? FacilityFloorPlan::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (FacilityFloorPlan $item): array => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'description' => $item->description ?? '',
                    'image' => $item->resolvedImageUrl(),
                ])
                ->all()
            : [];

        return Inertia::render('public/fasilitas', [
            'facilities' => $facilities,
            'floorPlans' => $floorPlans,
        ]);
    }

    public function adminIndex(): Response
    {
        $setting = SiteSetting::query()->firstOrCreate([]);

        $partners = Partner::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Partner $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'logo' => $item->resolvedLogoUrl(),
                'logoPath' => $item->logo_path,
                'websiteUrl' => $item->website_url ?? '',
                'sortOrder' => $item->sort_order,
                'isActive' => $item->is_active,
            ])
            ->all();

        $facilities = Facility::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Facility $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'description' => $item->description,
                'category' => $item->category,
                'image' => $item->resolvedImageUrl(),
                'imagePath' => $item->image_path ?? '',
                'sortOrder' => $item->sort_order,
                'isActive' => $item->is_active,
            ])
            ->all();

        $floorPlans = Schema::hasTable('denah_fasilitas')
            ? FacilityFloorPlan::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (FacilityFloorPlan $item): array => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'description' => $item->description ?? '',
                    'image' => $item->resolvedImageUrl(),
                    'imagePath' => $item->image_path,
                    'sortOrder' => $item->sort_order,
                    'isActive' => $item->is_active,
                ])
                ->all()
            : [];

        $lecturers = Schema::hasTable('dosen')
            ? Lecturer::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'study_program', 'photo_path'])
                ->map(fn (Lecturer $item): array => [
                    'id' => $item->id,
                    'name' => $item->name,
                    'studyProgram' => $item->study_program,
                    'photo' => $item->resolvedPhotoUrl(),
                ])
                ->all()
            : [];

        return Inertia::render('cms/faculty-profile', [
            'settings' => [
                'address' => $setting->address,
                'phone' => $setting->phone,
                'email' => $setting->email,
                'mapsQuery' => $setting->maps_query,
                'mapsUrl' => $setting->maps_url,
                'instagramUrl' => $setting->instagram_url ?? '',
                'youtubeUrl' => $setting->youtube_url ?? '',
                'facebookUrl' => $setting->facebook_url ?? '',
                'tiktokUrl' => $setting->tiktok_url ?? '',
                'pmbUrl' => $setting->pmb_url,
                'ppidUrl' => $setting->ppid_url,
                'studentCount' => $setting->student_count,
                'deanLecturerId' => $setting->dean_lecturer_id,
                'deanName' => $setting->resolvedDeanName(),
                'deanPhoto' => $setting->resolvedDeanPhotoUrl(),
                'deanGreeting' => $setting->dean_greeting ?? '',
                'profileVideoYoutubeId' => $setting->profile_video_youtube_id,
                'aboutHistory' => $setting->about_history ?? '',
                'aboutVision' => $setting->about_vision ?? '',
                'aboutMission' => $setting->about_mission ?? [],
                'aboutObjectives' => $setting->about_objectives ?? [],
                'aboutTimeline' => $setting->about_timeline ?? [],
                'aboutStrategicTargets' => $setting->about_strategic_targets ?? [],
            ],
            'lecturers' => $lecturers,
            'partners' => $partners,
            'facilities' => $facilities,
            'floorPlans' => $floorPlans,
            'facilityCategories' => ContentCategory::keyedFor('fasilitas', Facility::CATEGORIES),
            'facilityCategoryItems' => ContentCategory::forGroup('fasilitas'),
        ]);
    }

    public function updateSiteSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'address' => ['required', 'string', 'max:500'],
            'phone' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:150'],
            'maps_query' => ['required', 'string', 'max:300'],
            'maps_url' => ['required', 'url:http,https', 'max:512'],
            'instagram_url' => ['nullable', 'url:http,https', 'max:512'],
            'youtube_url' => ['nullable', 'url:http,https', 'max:512'],
            'facebook_url' => ['nullable', 'url:http,https', 'max:512'],
            'tiktok_url' => ['nullable', 'url:http,https', 'max:512'],
            'pmb_url' => ['required', 'url:http,https', 'max:512'],
            'ppid_url' => ['required', 'url:http,https', 'max:512'],
            'student_count' => ['required', 'integer', 'min:0', 'max:1000000'],
        ]);

        $setting = SiteSetting::query()->firstOrCreate([]);
        $setting->update($validated);

        return back()->with('success', 'Kontak, footer, dan statistik mahasiswa berhasil diperbarui.');
    }

    public function updateDeanProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'dean_lecturer_id' => ['required', 'integer', 'exists:dosen,id'],
            'dean_greeting' => ['required', 'string', 'max:8000'],
            'profile_video_youtube_id' => ['required', 'string', 'max:120'],
        ], [
            'dean_lecturer_id.required' => 'Pilih Dekan dari data SDM terlebih dahulu.',
        ]);

        $setting = SiteSetting::query()->firstOrCreate([]);
        $lecturer = Lecturer::query()->findOrFail((int) $validated['dean_lecturer_id']);
        $youtubeId = $this->extractYoutubeId($validated['profile_video_youtube_id']);

        $this->deleteStoredFile($setting->dean_photo_path);

        $setting->update([
            'dean_lecturer_id' => $lecturer->id,
            'dean_name' => $lecturer->name,
            'dean_photo_path' => null,
            'dean_greeting' => $validated['dean_greeting'],
            'profile_video_youtube_id' => $youtubeId,
        ]);

        return back()->with('success', 'Sambutan Dekan dan video profil berhasil diperbarui.');
    }

    public function updateAboutProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'about_history' => ['required', 'string', 'max:10000'],
            'about_vision' => ['required', 'string', 'max:2000'],
            'about_mission' => ['nullable', 'array'],
            'about_mission.*' => ['nullable', 'string', 'max:1000'],
            'about_objectives' => ['nullable', 'array'],
            'about_objectives.*' => ['nullable', 'string', 'max:1000'],
            'about_strategic_targets' => ['nullable', 'array'],
            'about_strategic_targets.*' => ['nullable', 'string', 'max:1500'],
            'about_timeline' => ['nullable', 'array'],
            'about_timeline.*.year' => ['nullable', 'string', 'max:50'],
            'about_timeline.*.title' => ['nullable', 'string', 'max:500'],
            'about_timeline.*.description' => ['nullable', 'string', 'max:1000'],
            'about_mission_text' => ['nullable', 'string', 'max:5000'],
            'about_objectives_text' => ['nullable', 'string', 'max:5000'],
            'about_timeline_text' => ['nullable', 'string', 'max:5000'],
        ]);

        $missions = $request->has('about_mission')
            ? array_values(array_filter(array_map(fn ($v) => trim((string) $v), $validated['about_mission'] ?? []), fn ($v) => $v !== ''))
            : $this->parseBulletLines($validated['about_mission_text'] ?? '');

        $objectives = $request->has('about_objectives')
            ? array_values(array_filter(array_map(fn ($v) => trim((string) $v), $validated['about_objectives'] ?? []), fn ($v) => $v !== ''))
            : $this->parseBulletLines($validated['about_objectives_text'] ?? '');

        $strategicTargets = $request->has('about_strategic_targets')
            ? array_values(array_filter(array_map(fn ($v) => trim((string) $v), $validated['about_strategic_targets'] ?? []), fn ($v) => $v !== ''))
            : null;

        if ($request->has('about_timeline')) {
            $timeline = [];
            foreach ($validated['about_timeline'] ?? [] as $row) {
                $year = trim((string) ($row['year'] ?? ''));
                $title = trim((string) ($row['title'] ?? ''));
                $description = trim((string) ($row['description'] ?? ''));
                if ($year === '' && $title === '' && $description === '') {
                    continue;
                }
                $timeline[] = [
                    'year' => $year !== '' ? $year : '-',
                    'title' => $title,
                    'description' => $description,
                ];
            }
        } else {
            $timeline = $this->parseTimelineLines($validated['about_timeline_text'] ?? '');
        }

        $setting = SiteSetting::query()->firstOrCreate([]);
        $payload = [
            'about_history' => $validated['about_history'],
            'about_vision' => $validated['about_vision'],
            'about_mission' => $missions,
            'about_objectives' => $objectives,
            'about_timeline' => $timeline,
        ];

        if ($strategicTargets !== null) {
            $payload['about_strategic_targets'] = $strategicTargets;
        }

        $setting->update($payload);

        return back()->with('success', 'Informasi Sekilas FST berhasil diperbarui.');
    }

    public function storePartner(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'website_url' => ['nullable', 'url:http,https', 'max:512'],
            'logo_path' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Path logo mitra harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'logo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'logo_file.uploaded' => 'Gagal mengunggah logo mitra. Pastikan ukuran file maksimal 5 MB.',
            'logo_file.max' => 'Ukuran logo mitra maksimal 5 MB.',
        ]);

        $logoPath = ($validated['logo_path'] ?? '') ?: null;
        if ($request->hasFile('logo_file')) {
            $logoPath = ImageOptimizer::storePublic($request->file('logo_file'), 'mitra', 600);
        }

        if (! $logoPath) {
            return back()->withErrors(['logo_file' => 'Unggah berkas logo atau isi tautan logo mitra.']);
        }

        Partner::query()->create([
            'name' => $validated['name'],
            'logo_path' => $logoPath,
            'website_url' => ($validated['website_url'] ?? '') ?: null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Mitra kerja sama berhasil ditambahkan.');
    }

    public function updatePartner(Request $request, Partner $partner): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'website_url' => ['nullable', 'url:http,https', 'max:512'],
            'logo_path' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Path logo mitra harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'logo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'logo_file.uploaded' => 'Gagal mengunggah logo mitra. Pastikan ukuran file maksimal 5 MB.',
            'logo_file.max' => 'Ukuran logo mitra maksimal 5 MB.',
        ]);

        $data = [
            'name' => $validated['name'],
            'website_url' => ($validated['website_url'] ?? '') ?: null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->hasFile('logo_file')) {
            $this->deleteStoredFile($partner->logo_path);
            $data['logo_path'] = ImageOptimizer::storePublic($request->file('logo_file'), 'mitra', 600);
        } elseif (! empty($validated['logo_path']) && $validated['logo_path'] !== $partner->logo_path) {
            $this->deleteStoredFile($partner->logo_path);
            $data['logo_path'] = $validated['logo_path'];
        }

        $partner->update($data);

        return back()->with('success', 'Mitra kerja sama berhasil diperbarui.');
    }

    public function destroyPartner(Partner $partner): RedirectResponse
    {
        $this->deleteStoredFile($partner->logo_path);
        $partner->delete();

        return back()->with('success', 'Mitra kerja sama berhasil dihapus.');
    }

    public function storeFacility(Request $request): RedirectResponse
    {
        $validated = $this->validateFacility($request);
        $imagePath = ($validated['image_path'] ?? '') ?: null;

        if ($request->hasFile('image_file')) {
            $imagePath = ImageOptimizer::storePublic($request->file('image_file'), 'fasilitas', 1400);
        }

        Facility::query()->create([
            'name' => $validated['name'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'image_path' => $imagePath,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Fasilitas berhasil ditambahkan.');
    }

    public function updateFacility(Request $request, Facility $facility): RedirectResponse
    {
        $validated = $this->validateFacility($request);

        $data = [
            'name' => $validated['name'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->hasFile('image_file')) {
            $this->deleteStoredFile($facility->image_path);
            $data['image_path'] = ImageOptimizer::storePublic($request->file('image_file'), 'fasilitas', 1400);
        } elseif (! empty($validated['image_path']) && $validated['image_path'] !== $facility->image_path) {
            $this->deleteStoredFile($facility->image_path);
            $data['image_path'] = $validated['image_path'];
        }

        $facility->update($data);

        return back()->with('success', 'Fasilitas berhasil diperbarui.');
    }

    public function destroyFacility(Facility $facility): RedirectResponse
    {
        $this->deleteStoredFile($facility->image_path);
        $facility->delete();

        return back()->with('success', 'Fasilitas berhasil dihapus.');
    }

    public function storeFloorPlan(Request $request): RedirectResponse
    {
        $validated = $this->validateFloorPlan($request);

        $imagePath = ($validated['image_path'] ?? '') ?: null;
        if ($request->hasFile('image_file')) {
            $imagePath = ImageOptimizer::storePublic($request->file('image_file'), 'denah', 2000);
        }

        if (! $imagePath) {
            return back()->withErrors(['image_file' => 'Unggah berkas gambar denah atau isi tautan gambar.']);
        }

        FacilityFloorPlan::query()->create([
            'title' => $validated['title'],
            'description' => ($validated['description'] ?? '') ?: null,
            'image_path' => $imagePath,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Denah lokasi fasilitas berhasil ditambahkan.');
    }

    public function updateFloorPlan(Request $request, FacilityFloorPlan $facilityFloorPlan): RedirectResponse
    {
        $validated = $this->validateFloorPlan($request);

        $data = [
            'title' => $validated['title'],
            'description' => ($validated['description'] ?? '') ?: null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->hasFile('image_file')) {
            $this->deleteStoredFile($facilityFloorPlan->image_path);
            $data['image_path'] = ImageOptimizer::storePublic($request->file('image_file'), 'denah', 2000);
        } elseif (! empty($validated['image_path']) && $validated['image_path'] !== $facilityFloorPlan->image_path) {
            $this->deleteStoredFile($facilityFloorPlan->image_path);
            $data['image_path'] = $validated['image_path'];
        }

        $facilityFloorPlan->update($data);

        return back()->with('success', 'Denah lokasi fasilitas berhasil diperbarui.');
    }

    public function destroyFloorPlan(FacilityFloorPlan $facilityFloorPlan): RedirectResponse
    {
        $this->deleteStoredFile($facilityFloorPlan->image_path);
        $facilityFloorPlan->delete();

        return back()->with('success', 'Denah lokasi fasilitas berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateFloorPlan(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'image_path' => ['nullable', 'string', 'max:512'],
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'image_file.uploaded' => 'Gagal mengunggah gambar denah. Pastikan ukuran gambar maksimal 5 MB.',
            'image_file.max' => 'Ukuran gambar denah maksimal 5 MB.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateFacility(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string', 'max:1500'],
            'category' => ['required', 'string', Rule::in(array_keys(ContentCategory::keyedFor('fasilitas', Facility::CATEGORIES)))],
            'image_path' => ['nullable', 'string', 'max:512'],
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'image_file.uploaded' => 'Gagal mengunggah gambar fasilitas. Pastikan ukuran gambar maksimal 5 MB.',
            'image_file.max' => 'Ukuran gambar fasilitas maksimal 5 MB.',
        ]);
    }

    private function extractYoutubeId(string $input): string
    {
        $trimmed = trim($input);
        if (preg_match('/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/', $trimmed, $matches)) {
            return $matches[1];
        }

        return $trimmed;
    }

    /**
     * @return list<string>
     */
    private function parseBulletLines(string $raw): array
    {
        return array_values(array_filter(
            array_map('trim', preg_split('/\r\n|\r|\n/', $raw) ?: []),
            fn (string $v): bool => $v !== '',
        ));
    }

    /**
     * Format per baris: Tahun | Judul | Keterangan
     *
     * @return list<array{year: string, title: string, description: string}>
     */
    private function parseTimelineLines(string $raw): array
    {
        $lines = preg_split('/\r\n|\r|\n/', $raw) ?: [];
        $result = [];

        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '') {
                continue;
            }
            $parts = array_map('trim', explode('|', $trimmed));
            $result[] = [
                'year' => $parts[0] !== '' ? $parts[0] : '-',
                'title' => $parts[1] ?? $trimmed,
                'description' => $parts[2] ?? '',
            ];
        }

        return $result;
    }

    private function deleteStoredFile(?string $path): void
    {
        if (! $path || ! str_starts_with($path, '/storage/')) {
            return;
        }

        $relative = ltrim(substr($path, strlen('/storage/')), '/');
        if (Storage::disk('public')->exists($relative)) {
            Storage::disk('public')->delete($relative);
        }
    }
}
