<?php

namespace App\Http\Controllers;

use App\Models\Lecturer;
use App\Models\OrgDivision;
use App\Models\OrgPositionSlot;
use App\Models\SiteSetting;
use App\Models\StaffMember;
use App\Support\ImageOptimizer;
use App\Models\StudyProgram;
use App\Support\SortOrderShift;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationStructureController extends Controller
{
    public function index(): Response
    {
        $divisions = null;
        $slots = null;
        $lecturers = null;

        if (Schema::hasTable('divisi_organisasi') && Schema::hasTable('jabatan_organisasi')) {
            $divRows = OrgDivision::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            $slotRows = OrgPositionSlot::query()
                ->with(['lecturer', 'staffMember'])
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            if ($divRows->isNotEmpty() && $slotRows->isNotEmpty()) {
                $divisions = $divRows
                    ->map(fn (OrgDivision $item): array => $item->toPublicArray())
                    ->all();
                $slots = $slotRows
                    ->map(fn (OrgPositionSlot $item): array => $item->toPublicArray())
                    ->all();
            }
        }

        if (Schema::hasTable('dosen')) {
            $lecRows = Lecturer::query()->where('is_active', true)->orderBy('sort_order')->orderBy('name')->get();
            if ($lecRows->isNotEmpty()) {
                $lecturers = $lecRows->map(fn (Lecturer $item): array => $item->toPublicArray())->all();
            }
        }

        return Inertia::render('public/profil/struktur-organisasi', [
            'dbDivisions' => $divisions,
            'dbSlots' => $slots,
            'dbLecturers' => $lecturers,
            'chartImage' => SiteSetting::current()?->resolvedOrgChartImageUrl(),
        ]);
    }

    public function adminIndex(): Response
    {
        $divisions = OrgDivision::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (OrgDivision $item): array => [
                'id' => $item->id,
                'code' => $item->code,
                'name' => $item->name,
                'taskDescription' => $item->task_description ?? '',
                'sortOrder' => $item->sort_order,
                'isActive' => $item->is_active,
            ])
            ->all();

        $slots = OrgPositionSlot::query()
            ->with(['lecturer', 'staffMember'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function (OrgPositionSlot $item): array {
                $holder = $item->resolvedHolder();
                $holderKey = ($holder !== null && $holder['staffType'] !== null && $holder['staffId'] !== null)
                    ? "{$holder['staffType']}:{$holder['staffId']}"
                    : '';

                return [
                    'id' => $item->id,
                    'slotCode' => $item->slot_code,
                    'title' => $item->title,
                    'divisionCode' => $item->division_code,
                    'parentSlotCode' => $item->parent_slot_code ?? '',
                    'studyProgram' => $item->study_program ?? '',
                    'prodiRole' => $item->prodi_role ?? '',
                    'holderKey' => $holderKey,
                    'holderName' => $holder['name'] ?? '',
                    'holderPhoto' => $holder['photo'] ?? null,
                    'holderSubtitle' => $holder['subtitle'] ?? '',
                    'sortOrder' => $item->sort_order,
                    'isActive' => $item->is_active,
                ];
            })
            ->all();

        $lecturers = array_values(
            Lecturer::query()
                ->orderBy('name')
                ->get()
                ->map(fn (Lecturer $item): array => [
                    'key' => "dosen:{$item->id}",
                    'name' => $item->name,
                    'subtitle' => "Prodi {$item->study_program} · {$item->functional_position}",
                    'photo' => $item->resolvedPhotoUrl(),
                ])
                ->all(),
        );

        $staffMembers = array_values(
            StaffMember::query()
                ->orderBy('name')
                ->get()
                ->map(fn (StaffMember $item): array => [
                    'key' => "tendik:{$item->id}",
                    'name' => $item->name,
                    'subtitle' => "{$item->position} · {$item->unit}",
                    'photo' => $item->resolvedPhotoUrl(),
                ])
                ->all(),
        );

        return Inertia::render('cms/org-structure', [
            'divisions' => $divisions,
            'slots' => $slots,
            'studyPrograms' => StudyProgram::optionNames(false, Lecturer::STUDY_PROGRAMS),
            'chartImage' => SiteSetting::current()?->resolvedOrgChartImageUrl(),
            'personnel' => [
                'lecturers' => $lecturers,
                'staffMembers' => $staffMembers,
            ],
        ]);
    }

    public function updateChartImage(Request $request): RedirectResponse
    {
        $request->validate([
            'chart_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'remove_chart_image' => ['sometimes', 'boolean'],
        ], [
            'chart_image.uploaded' => 'Gagal mengunggah gambar bagan. Pastikan ukuran gambar maksimal 10 MB.',
            'chart_image.max' => 'Ukuran gambar bagan maksimal 10 MB.',
        ]);

        $setting = SiteSetting::query()->firstOrCreate([]);

        if ($request->boolean('remove_chart_image')) {
            $this->deleteStoredFile($setting->org_chart_image_path);
            $setting->update(['org_chart_image_path' => null]);

            return back()->with('success', 'Gambar bagan struktur organisasi berhasil dihapus.');
        }

        if ($request->hasFile('chart_image')) {
            $this->deleteStoredFile($setting->org_chart_image_path);
            $path = ImageOptimizer::storePublic($request->file('chart_image'), 'struktur/bagan', 2000);
            $setting->update(['org_chart_image_path' => $path]);

            return back()->with('success', 'Gambar bagan struktur organisasi berhasil diperbarui.');
        }

        return back();
    }

    public function storeDivision(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'task_description' => ['nullable', 'string', 'max:1000'],
            'tier_level' => ['nullable', 'integer', 'min:1', 'max:5'],
            'parent_division_code' => ['nullable', 'string', 'max:80'],
            'parent_slot_code' => ['nullable', 'string', 'max:80'],
            'theme_color' => ['nullable', 'string', Rule::in(OrgDivision::THEME_COLORS)],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $code = $this->uniqueDivisionCode($validated['name']);
        $requestedOrder = (int) ($validated['sort_order'] ?? 0);

        DB::transaction(function () use ($validated, $code, $requestedOrder): void {
            $resolvedOrder = SortOrderShift::reserve(OrgDivision::query(), $requestedOrder);

            OrgDivision::query()->create([
                'code' => $code,
                'name' => $validated['name'],
                'task_description' => ($validated['task_description'] ?? '') ?: null,
                'tier_level' => (int) ($validated['tier_level'] ?? 2),
                'parent_division_code' => ($validated['parent_division_code'] ?? '') ?: null,
                'parent_slot_code' => ($validated['parent_slot_code'] ?? '') ?: null,
                'theme_color' => ($validated['theme_color'] ?? '') ?: 'blue',
                'sort_order' => $resolvedOrder,
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);
        });

        return back()->with('success', 'Divisi organisasi berhasil ditambahkan.');
    }

    public function updateDivision(Request $request, OrgDivision $orgDivision): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'task_description' => ['nullable', 'string', 'max:1000'],
            'tier_level' => ['nullable', 'integer', 'min:1', 'max:5'],
            'parent_division_code' => ['nullable', 'string', 'max:80'],
            'parent_slot_code' => ['nullable', 'string', 'max:80'],
            'theme_color' => ['nullable', 'string', Rule::in(OrgDivision::THEME_COLORS)],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $requestedOrder = (int) ($validated['sort_order'] ?? 0);

        DB::transaction(function () use ($orgDivision, $validated, $requestedOrder): void {
            $resolvedOrder = SortOrderShift::reserve(OrgDivision::query(), $requestedOrder, $orgDivision->id);

            $orgDivision->update([
                'name' => $validated['name'],
                'task_description' => ($validated['task_description'] ?? '') ?: null,
                'tier_level' => (int) ($validated['tier_level'] ?? $orgDivision->tier_level),
                'parent_division_code' => array_key_exists('parent_division_code', $validated)
                    ? (($validated['parent_division_code'] ?? '') ?: null)
                    : $orgDivision->parent_division_code,
                'parent_slot_code' => array_key_exists('parent_slot_code', $validated)
                    ? (($validated['parent_slot_code'] ?? '') ?: null)
                    : $orgDivision->parent_slot_code,
                'theme_color' => ($validated['theme_color'] ?? '') ?: ($orgDivision->theme_color ?? 'blue'),
                'sort_order' => $resolvedOrder,
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);
        });

        return back()->with('success', 'Divisi organisasi berhasil diperbarui.');
    }

    public function destroyDivision(OrgDivision $orgDivision): RedirectResponse
    {
        DB::transaction(function () use ($orgDivision): void {
            $orgDivision->delete();
            SortOrderShift::compact(OrgDivision::query());
        });

        return back()->with('success', 'Divisi organisasi berhasil dihapus.');
    }

    public function storeSlot(Request $request): RedirectResponse
    {
        $validated = $this->validateSlot($request);
        $holderData = $this->resolveHolderColumns($validated['holder_key'] ?? null);
        $requestedOrder = (int) ($validated['sort_order'] ?? 0);
        $parentSlotCode = ($validated['parent_slot_code'] ?? '') ?: null;
        $tierLevel = isset($validated['tier_level'])
            ? (int) $validated['tier_level']
            : ($parentSlotCode !== null ? 2 : 1);

        DB::transaction(function () use ($validated, $holderData, $requestedOrder, $parentSlotCode, $tierLevel): void {
            $resolvedOrder = SortOrderShift::reserve(OrgPositionSlot::query(), $requestedOrder);

            OrgPositionSlot::query()->create([
                'slot_code' => $this->uniqueSlotCode($validated['title']),
                'title' => $validated['title'],
                'short_title' => ($validated['short_title'] ?? '') ?: null,
                'tier_level' => $tierLevel,
                'division_code' => $validated['division_code'],
                'branch' => $this->resolveBranch($validated),
                'parent_slot_code' => $parentSlotCode,
                'study_program' => ($validated['study_program'] ?? '') ?: null,
                'prodi_role' => ($validated['prodi_role'] ?? '') ?: null,
                ...$holderData,
                'sort_order' => $resolvedOrder,
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);
        });

        return back()->with('success', 'Jabatan struktur organisasi berhasil ditambahkan.');
    }

    public function updateSlot(Request $request, OrgPositionSlot $orgPositionSlot): RedirectResponse
    {
        $validated = $this->validateSlot($request);
        $holderData = $this->resolveHolderColumns($validated['holder_key'] ?? null);
        $this->deleteStoredFile($orgPositionSlot->holder_photo_path);

        $parentSlotCode = ($validated['parent_slot_code'] ?? '') ?: null;
        $tierLevel = isset($validated['tier_level'])
            ? (int) $validated['tier_level']
            : ($parentSlotCode !== null ? 2 : 1);

        $data = [
            'title' => $validated['title'],
            'short_title' => array_key_exists('short_title', $validated)
                ? (($validated['short_title'] ?? '') ?: null)
                : $orgPositionSlot->short_title,
            'tier_level' => $tierLevel,
            'division_code' => $validated['division_code'],
            'branch' => $this->resolveBranch($validated, $orgPositionSlot->branch),
            'parent_slot_code' => $parentSlotCode,
            'study_program' => ($validated['study_program'] ?? '') ?: null,
            'prodi_role' => ($validated['prodi_role'] ?? '') ?: null,
            ...$holderData,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        $requestedOrder = (int) ($validated['sort_order'] ?? 0);

        DB::transaction(function () use ($orgPositionSlot, $data, $requestedOrder): void {
            $data['sort_order'] = SortOrderShift::reserve(OrgPositionSlot::query(), $requestedOrder, $orgPositionSlot->id);
            $orgPositionSlot->update($data);
        });

        return back()->with('success', 'Jabatan struktur organisasi berhasil diperbarui.');
    }

    public function destroySlot(OrgPositionSlot $orgPositionSlot): RedirectResponse
    {
        $this->deleteStoredFile($orgPositionSlot->holder_photo_path);

        DB::transaction(function () use ($orgPositionSlot): void {
            $orgPositionSlot->delete();
            SortOrderShift::compact(OrgPositionSlot::query());
        });

        return back()->with('success', 'Jabatan struktur organisasi berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateSlot(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'short_title' => ['nullable', 'string', 'max:100'],
            'tier_level' => ['nullable', 'integer', 'min:1', 'max:5'],
            'division_code' => ['required', 'string', 'max:80'],
            'branch' => ['nullable', 'string', Rule::in(array_keys(OrgPositionSlot::BRANCHES))],
            'parent_slot_code' => ['nullable', 'string', 'max:80'],
            'study_program' => ['nullable', 'string', 'max:100'],
            'prodi_role' => ['nullable', 'string', Rule::in(['Ketua', 'Sekretaris'])],
            'holder_key' => ['nullable', 'string', 'regex:/^(dosen|tendik):[0-9]+$/'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'holder_key.regex' => 'Pilihan pejabat SDM tidak valid.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function resolveBranch(array $validated, ?string $fallback = null): string
    {
        $explicit = (string) ($validated['branch'] ?? '');
        if ($explicit !== '') {
            return $explicit;
        }

        if ($fallback !== null && $fallback !== '') {
            return $fallback;
        }

        return match ($validated['division_code'] ?? '') {
            'dekanat' => 'dekan',
            'program-studi' => 'prodi',
            'laboratorium' => 'laboratorium',
            'tata-usaha' => 'tata-usaha',
            'jabatan-fungsional' => 'fungsional',
            default => 'prodi',
        };
    }

    /**
     * @return array{holder_type: string|null, holder_id: int|null, holder_name: string|null, holder_photo_path: null, holder_unit_detail: null}
     */
    private function resolveHolderColumns(?string $holderKey): array
    {
        $trimmed = trim((string) $holderKey);
        if ($trimmed === '') {
            return [
                'holder_type' => null,
                'holder_id' => null,
                'holder_name' => null,
                'holder_photo_path' => null,
                'holder_unit_detail' => null,
            ];
        }

        [$type, $rawId] = explode(':', $trimmed, 2);
        $id = (int) $rawId;

        if ($type === 'dosen') {
            $lecturer = Lecturer::query()->find($id);
            if ($lecturer === null) {
                throw ValidationException::withMessages([
                    'holder_key' => 'Data dosen yang dipilih tidak ditemukan di SDM.',
                ]);
            }

            return [
                'holder_type' => 'dosen',
                'holder_id' => $lecturer->id,
                'holder_name' => $lecturer->name,
                'holder_photo_path' => null,
                'holder_unit_detail' => null,
            ];
        }

        $staff = StaffMember::query()->find($id);
        if ($staff === null) {
            throw ValidationException::withMessages([
                'holder_key' => 'Data tenaga kependidikan yang dipilih tidak ditemukan di SDM.',
            ]);
        }

        return [
            'holder_type' => 'tendik',
            'holder_id' => $staff->id,
            'holder_name' => $staff->name,
            'holder_photo_path' => null,
            'holder_unit_detail' => null,
        ];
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

    private function uniqueDivisionCode(string $name): string
    {
        $base = Str::slug($name) ?: 'divisi';
        $code = $base;
        $i = 2;
        while (OrgDivision::query()->where('code', $code)->exists()) {
            $code = "{$base}-{$i}";
            $i++;
        }

        return $code;
    }

    private function uniqueSlotCode(string $title): string
    {
        $base = Str::slug($title) ?: 'jabatan';
        $code = $base;
        $i = 2;
        while (OrgPositionSlot::query()->where('slot_code', $code)->exists()) {
            $code = "{$base}-{$i}";
            $i++;
        }

        return $code;
    }
}
