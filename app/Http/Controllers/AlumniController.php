<?php

namespace App\Http\Controllers;

use App\Models\AlumniTestimonial;
use App\Models\StudyProgram;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AlumniController extends Controller
{
    public function index(): Response
    {
        $testimonials = null;

        if (Schema::hasTable('alumni')) {
            $rows = AlumniTestimonial::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderByDesc('graduation_year')
                ->orderBy('name')
                ->get();

            if ($rows->isNotEmpty()) {
                $testimonials = $rows
                    ->map(fn (AlumniTestimonial $item): array => $item->toPublicArray())
                    ->all();
            }
        }

        return Inertia::render('public/alumni', [
            'testimonials' => $testimonials,
            'studyPrograms' => StudyProgram::optionNames(true, AlumniTestimonial::STUDY_PROGRAMS),
        ]);
    }

    public function adminIndex(): Response
    {
        $items = AlumniTestimonial::query()
            ->orderBy('sort_order')
            ->orderByDesc('graduation_year')
            ->orderBy('name')
            ->get()
            ->map(fn (AlumniTestimonial $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'photo' => $item->resolvedPhotoUrl(),
                'graduationYear' => $item->graduation_year,
                'studyProgram' => $item->study_program,
                'message' => $item->message,
                'sortOrder' => $item->sort_order,
                'isActive' => $item->is_active,
            ])
            ->all();

        return Inertia::render('cms/alumni', [
            'testimonials' => $items,
            'studyPrograms' => StudyProgram::optionNames(false, AlumniTestimonial::STUDY_PROGRAMS),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateRequest($request);
        $photoPath = $this->storePhoto($request);

        AlumniTestimonial::query()->create([
            'name' => $validated['name'],
            'photo_path' => $photoPath,
            'graduation_year' => $validated['graduation_year'],
            'study_program' => $validated['study_program'],
            'message' => $validated['message'],
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Data alumni berhasil ditambahkan.');
    }

    public function update(Request $request, AlumniTestimonial $alumniTestimonial): RedirectResponse
    {
        $validated = $this->validateRequest($request);

        $data = [
            'name' => $validated['name'],
            'graduation_year' => $validated['graduation_year'],
            'study_program' => $validated['study_program'],
            'message' => $validated['message'],
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->boolean('remove_photo')) {
            $this->deleteStoredFile($alumniTestimonial->photo_path);
            $data['photo_path'] = null;
        } elseif ($request->hasFile('photo_file')) {
            $this->deleteStoredFile($alumniTestimonial->photo_path);
            $data['photo_path'] = $this->storePhoto($request);
        }

        $alumniTestimonial->update($data);

        return back()->with('success', 'Data alumni berhasil diperbarui.');
    }

    public function destroy(AlumniTestimonial $alumniTestimonial): RedirectResponse
    {
        $this->deleteStoredFile($alumniTestimonial->photo_path);
        $alumniTestimonial->delete();

        return back()->with('success', 'Data alumni berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRequest(Request $request): array
    {
        $validStudyPrograms = StudyProgram::optionNames(false, AlumniTestimonial::STUDY_PROGRAMS);

        return $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'graduation_year' => ['required', 'string', 'max:20'],
            'study_program' => ['required', 'string', Rule::in($validStudyPrograms)],
            'message' => ['required', 'string', 'max:2000'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'photo_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_photo' => ['sometimes', 'boolean'],
        ], [
            'photo_file.uploaded' => 'Gagal mengunggah foto alumni. Pastikan ukuran gambar maksimal 5 MB.',
            'photo_file.max' => 'Ukuran foto alumni maksimal 5 MB.',
        ]);
    }

    private function storePhoto(Request $request): ?string
    {
        if (! $request->hasFile('photo_file')) {
            return null;
        }

        return ImageOptimizer::storePublic($request->file('photo_file'), 'alumni', 800);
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
