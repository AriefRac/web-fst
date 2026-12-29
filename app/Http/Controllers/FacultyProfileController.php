<?php

namespace App\Http\Controllers;

use App\Models\ContentCategory;
use App\Models\Facility;
use App\Models\Partner;
use App\Models\SiteSetting;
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
                'name' => $setting->dean_name,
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
            ] : null,
        ]);
    }

    public function facilities(): Response
    {
        $facilities = null;

        if (Schema::hasTable('fasilitas')) {
            $rows = Facility::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            if ($rows->isNotEmpty()) {
                $facilities = $rows
                    ->map(fn (Facility $item): array => $item->toPublicArray())
                    ->all();
            }
        }

        return Inertia::render('public/fasilitas', [
            'facilities' => $facilities,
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
                'portalAkademikUrl' => $setting->portal_akademik_url,
                'ppidUrl' => $setting->ppid_url,
                'studentCount' => $setting->student_count,
                'deanName' => $setting->dean_name,
                'deanPhoto' => $setting->resolvedDeanPhotoUrl(),
                'deanGreeting' => $setting->dean_greeting ?? '',
                'profileVideoYoutubeId' => $setting->profile_video_youtube_id,
                'aboutHistory' => $setting->about_history ?? '',
                'aboutVision' => $setting->about_vision ?? '',
                'aboutMission' => $setting->about_mission ?? [],
                'aboutObjectives' => $setting->about_objectives ?? [],
                'aboutTimeline' => $setting->about_timeline ?? [],
            ],
            'partners' => $partners,
            'facilities' => $facilities,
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
            'maps_url' => ['required', 'url', 'max:512'],
            'instagram_url' => ['nullable', 'url', 'max:512'],
            'youtube_url' => ['nullable', 'url', 'max:512'],
            'facebook_url' => ['nullable', 'url', 'max:512'],
            'tiktok_url' => ['nullable', 'url', 'max:512'],
            'pmb_url' => ['required', 'url', 'max:512'],
            'portal_akademik_url' => ['required', 'url', 'max:512'],
            'ppid_url' => ['required', 'url', 'max:512'],
            'student_count' => ['required', 'integer', 'min:0', 'max:1000000'],
        ]);

        $setting = SiteSetting::query()->firstOrCreate([]);
        $setting->update($validated);

        return back()->with('success', 'Kontak, footer, dan statistik mahasiswa berhasil diperbarui.');
    }

    public function updateDeanProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'dean_name' => ['required', 'string', 'max:200'],
            'dean_greeting' => ['required', 'string', 'max:8000'],
            'profile_video_youtube_id' => ['required', 'string', 'max:120'],
            'dean_photo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_dean_photo' => ['sometimes', 'boolean'],
        ], [
            'dean_photo_file.uploaded' => 'Gagal mengunggah foto dekan. Pastikan ukuran gambar maksimal 5 MB.',
            'dean_photo_file.max' => 'Ukuran foto dekan maksimal 5 MB.',
        ]);

        $setting = SiteSetting::query()->firstOrCreate([]);
        $youtubeId = $this->extractYoutubeId($validated['profile_video_youtube_id']);

        $data = [
            'dean_name' => $validated['dean_name'],
            'dean_greeting' => $validated['dean_greeting'],
            'profile_video_youtube_id' => $youtubeId,
        ];

        if ($request->boolean('remove_dean_photo')) {
            $this->deleteStoredFile($setting->dean_photo_path);
            $data['dean_photo_path'] = null;
        } elseif ($request->hasFile('dean_photo_file')) {
            $this->deleteStoredFile($setting->dean_photo_path);
            $data['dean_photo_path'] = '/storage/'.$request->file('dean_photo_file')->store('profil', 'public');
        }

        $setting->update($data);

        return back()->with('success', 'Sambutan Dekan dan video profil berhasil diperbarui.');
    }

    public function updateAboutProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'about_history' => ['required', 'string', 'max:10000'],
            'about_vision' => ['required', 'string', 'max:2000'],
            'about_mission_text' => ['nullable', 'string', 'max:5000'],
            'about_objectives_text' => ['nullable', 'string', 'max:5000'],
            'about_timeline_text' => ['nullable', 'string', 'max:5000'],
        ]);

        $setting = SiteSetting::query()->firstOrCreate([]);
        $setting->update([
            'about_history' => $validated['about_history'],
            'about_vision' => $validated['about_vision'],
            'about_mission' => $this->parseBulletLines($validated['about_mission_text'] ?? ''),
            'about_objectives' => $this->parseBulletLines($validated['about_objectives_text'] ?? ''),
            'about_timeline' => $this->parseTimelineLines($validated['about_timeline_text'] ?? ''),
        ]);

        return back()->with('success', 'Informasi Sekilas FST berhasil diperbarui.');
    }

    public function storePartner(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'website_url' => ['nullable', 'url', 'max:512'],
            'logo_path' => ['nullable', 'string', 'max:512'],
            'logo_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'logo_file.uploaded' => 'Gagal mengunggah logo mitra. Pastikan ukuran file maksimal 5 MB.',
            'logo_file.max' => 'Ukuran logo mitra maksimal 5 MB.',
        ]);

        $logoPath = ($validated['logo_path'] ?? '') ?: null;
        if ($request->hasFile('logo_file')) {
            $logoPath = '/storage/'.$request->file('logo_file')->store('mitra', 'public');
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
            'website_url' => ['nullable', 'url', 'max:512'],
            'logo_path' => ['nullable', 'string', 'max:512'],
            'logo_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:5120'],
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
            $data['logo_path'] = '/storage/'.$request->file('logo_file')->store('mitra', 'public');
        } elseif (! empty($validated['logo_path'])) {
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
            $imagePath = '/storage/'.$request->file('image_file')->store('fasilitas', 'public');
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
            $data['image_path'] = '/storage/'.$request->file('image_file')->store('fasilitas', 'public');
        } elseif (! empty($validated['image_path'])) {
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
