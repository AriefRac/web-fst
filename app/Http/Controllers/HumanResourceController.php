<?php

namespace App\Http\Controllers;

use App\Models\Lecturer;
use App\Models\OrgPositionSlot;
use App\Models\StaffMember;
use App\Models\StudyProgram;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HumanResourceController extends Controller
{
    public function index(string $initialTab = 'dosen'): Response
    {
        $lecturers = null;
        $staffMembers = [];

        if (Schema::hasTable('dosen')) {
            $rows = Lecturer::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get();

            if ($rows->isNotEmpty()) {
                $lecturers = $rows
                    ->map(fn (Lecturer $item): array => $item->toPublicArray())
                    ->all();
            }
        }

        if (Schema::hasTable('tenaga_kependidikan')) {
            $staffMembers = StaffMember::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get()
                ->map(fn (StaffMember $item): array => $item->toPublicArray())
                ->all();
        }

        return Inertia::render('public/sumber-daya-manusia', [
            'initialTab' => $initialTab === 'tenaga-kependidikan' ? 'tenaga-kependidikan' : 'dosen',
            'lecturers' => $lecturers,
            'staffMembers' => $staffMembers,
            'studyPrograms' => StudyProgram::optionNames(true, Lecturer::STUDY_PROGRAMS),
        ]);
    }

    public function adminIndex(): Response
    {
        $heldPositions = ['dosen' => [], 'tendik' => []];
        if (Schema::hasTable('jabatan_organisasi') && Schema::hasColumn('jabatan_organisasi', 'holder_type')) {
            foreach (OrgPositionSlot::query()->whereNotNull('holder_id')->orderBy('sort_order')->get(['holder_type', 'holder_id', 'title']) as $slot) {
                if (isset($heldPositions[$slot->holder_type])) {
                    $heldPositions[$slot->holder_type][(int) $slot->holder_id][] = $slot->title;
                }
            }
        }

        $lecturers = Lecturer::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Lecturer $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'heldPositions' => $heldPositions['dosen'][$item->id] ?? [],
                'studyProgram' => $item->study_program,
                'functionalPosition' => $item->functional_position,
                'expertise' => $item->expertise ?? [],
                'educationHistory' => $item->education_history ?? [],
                'positionsHeld' => $item->positions_held ?? [],
                'sintaUrl' => $item->sinta_url ?? '',
                'scholarUrl' => $item->scholar_url ?? '',
                'scopusUrl' => $item->scopus_url ?? '',
                'photo' => $item->resolvedPhotoUrl(),
                'sortOrder' => $item->sort_order,
                'isActive' => $item->is_active,
            ])
            ->all();

        $staffMembers = StaffMember::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (StaffMember $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'heldPositions' => $heldPositions['tendik'][$item->id] ?? [],
                'position' => $item->position,
                'unit' => $item->unit,
                'email' => $item->email ?? '',
                'photo' => $item->resolvedPhotoUrl(),
                'sortOrder' => $item->sort_order,
                'isActive' => $item->is_active,
            ])
            ->all();

        return Inertia::render('cms/human-resources', [
            'lecturers' => $lecturers,
            'staffMembers' => $staffMembers,
            'studyPrograms' => StudyProgram::optionNames(false, Lecturer::STUDY_PROGRAMS),
        ]);
    }

    public function storeLecturer(Request $request): RedirectResponse
    {
        $validated = $this->validateLecturer($request);
        $photoPath = $this->storePhoto($request, 'photo_file', 'sdm/dosen');

        Lecturer::query()->create([
            'name' => $validated['name'],
            'slug' => $this->generateUniqueSlug($validated['name']),
            'study_program' => $validated['study_program'],
            'functional_position' => $validated['functional_position'],
            'expertise' => $this->parseLines($validated['expertise_text'] ?? ''),
            'education_history' => $this->parseEducationLines($validated['education_text'] ?? ''),
            'positions_held' => $this->parsePositionLines($validated['positions_text'] ?? ''),
            'sinta_url' => ($validated['sinta_url'] ?? '') ?: null,
            'scholar_url' => ($validated['scholar_url'] ?? '') ?: null,
            'scopus_url' => ($validated['scopus_url'] ?? '') ?: null,
            'photo_path' => $photoPath,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Data dosen berhasil ditambahkan.');
    }

    public function updateLecturer(Request $request, Lecturer $lecturer): RedirectResponse
    {
        $validated = $this->validateLecturer($request);

        $data = [
            'name' => $validated['name'],
            'study_program' => $validated['study_program'],
            'functional_position' => $validated['functional_position'],
            'expertise' => $this->parseLines($validated['expertise_text'] ?? ''),
            'education_history' => $this->parseEducationLines($validated['education_text'] ?? ''),
            'positions_held' => $this->parsePositionLines($validated['positions_text'] ?? ''),
            'sinta_url' => ($validated['sinta_url'] ?? '') ?: null,
            'scholar_url' => ($validated['scholar_url'] ?? '') ?: null,
            'scopus_url' => ($validated['scopus_url'] ?? '') ?: null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->boolean('remove_photo')) {
            $this->deleteStoredFile($lecturer->photo_path);
            $data['photo_path'] = null;
        } elseif ($request->hasFile('photo_file')) {
            $this->deleteStoredFile($lecturer->photo_path);
            $data['photo_path'] = $this->storePhoto($request, 'photo_file', 'sdm/dosen');
        }

        $lecturer->update($data);

        if (Schema::hasTable('jabatan_organisasi') && Schema::hasColumn('jabatan_organisasi', 'holder_type')) {
            OrgPositionSlot::query()
                ->where('holder_type', 'dosen')
                ->where('holder_id', $lecturer->id)
                ->update(['holder_name' => $validated['name']]);
        }

        return back()->with('success', 'Data dosen berhasil diperbarui.');
    }

    public function destroyLecturer(Lecturer $lecturer): RedirectResponse
    {
        if (Schema::hasTable('jabatan_organisasi') && Schema::hasColumn('jabatan_organisasi', 'holder_type')) {
            OrgPositionSlot::query()
                ->where('holder_type', 'dosen')
                ->where('holder_id', $lecturer->id)
                ->update([
                    'holder_type' => null,
                    'holder_id' => null,
                    'holder_name' => null,
                    'holder_photo_path' => null,
                ]);
        }

        $this->deleteStoredFile($lecturer->photo_path);
        $lecturer->delete();

        return back()->with('success', 'Data dosen berhasil dihapus.');
    }

    public function storeStaff(Request $request): RedirectResponse
    {
        $validated = $this->validateStaff($request);
        $photoPath = $this->storePhoto($request, 'photo_file', 'sdm/tendik');

        StaffMember::query()->create([
            'name' => $validated['name'],
            'position' => $validated['position'],
            'unit' => $validated['unit'],
            'email' => ($validated['email'] ?? '') ?: null,
            'photo_path' => $photoPath,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Data tenaga kependidikan berhasil ditambahkan.');
    }

    public function updateStaff(Request $request, StaffMember $staffMember): RedirectResponse
    {
        $validated = $this->validateStaff($request);

        $data = [
            'name' => $validated['name'],
            'position' => $validated['position'],
            'unit' => $validated['unit'],
            'email' => ($validated['email'] ?? '') ?: null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->boolean('remove_photo')) {
            $this->deleteStoredFile($staffMember->photo_path);
            $data['photo_path'] = null;
        } elseif ($request->hasFile('photo_file')) {
            $this->deleteStoredFile($staffMember->photo_path);
            $data['photo_path'] = $this->storePhoto($request, 'photo_file', 'sdm/tendik');
        }

        $staffMember->update($data);

        if (Schema::hasTable('jabatan_organisasi') && Schema::hasColumn('jabatan_organisasi', 'holder_type')) {
            OrgPositionSlot::query()
                ->where('holder_type', 'tendik')
                ->where('holder_id', $staffMember->id)
                ->update(['holder_name' => $validated['name']]);
        }

        return back()->with('success', 'Data tenaga kependidikan berhasil diperbarui.');
    }

    public function destroyStaff(StaffMember $staffMember): RedirectResponse
    {
        if (Schema::hasTable('jabatan_organisasi') && Schema::hasColumn('jabatan_organisasi', 'holder_type')) {
            OrgPositionSlot::query()
                ->where('holder_type', 'tendik')
                ->where('holder_id', $staffMember->id)
                ->update([
                    'holder_type' => null,
                    'holder_id' => null,
                    'holder_name' => null,
                    'holder_photo_path' => null,
                ]);
        }

        $this->deleteStoredFile($staffMember->photo_path);
        $staffMember->delete();

        return back()->with('success', 'Data tenaga kependidikan berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateLecturer(Request $request): array
    {
        $validStudyPrograms = StudyProgram::optionNames(false, Lecturer::STUDY_PROGRAMS);

        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'study_program' => ['required', 'string', Rule::in($validStudyPrograms)],
            'functional_position' => ['required', 'string', 'max:100'],
            'expertise_text' => ['nullable', 'string', 'max:2000'],
            'education_text' => ['nullable', 'string', 'max:3000'],
            'positions_text' => ['nullable', 'string', 'max:3000'],
            'sinta_url' => ['nullable', 'url:http,https', 'max:512'],
            'scholar_url' => ['nullable', 'url:http,https', 'max:512'],
            'scopus_url' => ['nullable', 'url:http,https', 'max:512'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'photo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_photo' => ['sometimes', 'boolean'],
        ], [
            'photo_file.uploaded' => 'Gagal mengunggah foto. Pastikan ukuran gambar maksimal 5 MB.',
            'photo_file.max' => 'Ukuran foto maksimal 5 MB.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateStaff(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:150'],
            'unit' => ['required', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:150'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'photo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_photo' => ['sometimes', 'boolean'],
        ], [
            'photo_file.uploaded' => 'Gagal mengunggah foto. Pastikan ukuran gambar maksimal 5 MB.',
            'photo_file.max' => 'Ukuran foto maksimal 5 MB.',
        ]);
    }

    private function storePhoto(Request $request, string $field, string $dir): ?string
    {
        if (! $request->hasFile($field)) {
            return null;
        }

        return ImageOptimizer::storePublic($request->file($field), $dir, 800);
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

    /**
     * @return list<string>
     */
    private function parseLines(string $raw): array
    {
        return array_values(array_filter(
            array_map('trim', preg_split('/\r\n|\r|\n|,/', $raw) ?: []),
            fn (string $v): bool => $v !== '',
        ));
    }

    /**
     * Format per baris: Jenjang | Bidang | Kampus | Tahun
     *
     * @return list<array{degree: string, field: string, institution: string, year: string}>
     */
    private function parseEducationLines(string $raw): array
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
                'degree' => $parts[0] !== '' ? $parts[0] : 'S2',
                'field' => $parts[1] ?? $trimmed,
                'institution' => $parts[2] ?? '-',
                'year' => $parts[3] ?? '-',
            ];
        }

        return $result;
    }

    /**
     * Format per baris: Jabatan | Unit | Periode
     *
     * @return list<array{role: string, unit: string, period: string}>
     */
    private function parsePositionLines(string $raw): array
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
                'role' => $parts[0] !== '' ? $parts[0] : $trimmed,
                'unit' => $parts[1] ?? 'Fakultas Sains dan Teknologi',
                'period' => $parts[2] ?? '-',
            ];
        }

        return $result;
    }

    private function generateUniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'dosen';
        $slug = $base;
        $counter = 2;

        while (Lecturer::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
