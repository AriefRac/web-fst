<?php

namespace App\Http\Controllers;

use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StudyProgramController extends Controller
{
    public function index(): Response
    {
        $programs = null;

        if (Schema::hasTable('program_studi')) {
            $rows = StudyProgram::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            if ($rows->isNotEmpty()) {
                $programs = $rows->map(fn (StudyProgram $program): array => [
                    'id' => $program->id,
                    'name' => $program->name,
                    'slug' => $program->slug,
                    'degree' => $program->degree,
                    'accreditation' => $program->accreditation ?? '',
                    'description' => $program->description ?? '',
                    'coverImage' => $program->cover_image,
                    'logo' => $program->logo,
                    'href' => $program->href,
                ])->all();
            }
        }

        return Inertia::render('public/program-studi', [
            'programs' => $programs,
        ]);
    }

    public function adminIndex(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $isSuperAdmin = $user->isSuperAdmin();

        $query = StudyProgram::query()
            ->orderBy('sort_order')
            ->orderBy('id');

        if (! $isSuperAdmin) {
            $query->where('id', $user->program_studi_id ?? 0);
        }

        $programs = $query->get()->map(fn (StudyProgram $program): array => [
            'id' => $program->id,
            'name' => $program->name,
            'slug' => $program->slug,
            'degree' => $program->degree,
            'accreditation' => $program->accreditation ?? '',
            'description' => $program->description ?? '',
            'coverImage' => $program->cover_image ?? '',
            'logo' => $program->logo ?? '',
            'href' => $program->href,
            'sortOrder' => $program->sort_order,
            'isActive' => $program->is_active,
        ])->all();

        return Inertia::render('cms/study-programs', [
            'programs' => $programs,
            'isSuperAdmin' => $isSuperAdmin,
        ]);
    }

    /**
     * Perbarui data kartu program studi.
     * Admin Prodi hanya diizinkan mengubah deskripsi, logo/gambar sampul, dan tautan website prodinya sendiri.
     */
    public function update(Request $request, StudyProgram $studyProgram): RedirectResponse
    {
        Gate::authorize('update', $studyProgram);

        $user = $request->user();

        $messages = [
            'cover_file.uploaded' => 'Gagal mengunggah gambar. Pastikan ukuran file tidak melebihi 5 MB.',
            'cover_file.max' => 'Ukuran gambar maksimal 5 MB.',
            'cover_file.image' => 'File yang diunggah harus berupa gambar (JPG, PNG, atau WebP).',
        ];

        if ($user !== null && $user->isSuperAdmin()) {
            $validated = $request->validate([
                'name' => ['sometimes', 'required', 'string', 'max:150'],
                'degree' => ['sometimes', 'required', 'string', 'max:20'],
                'accreditation' => ['nullable', 'string', 'max:50'],
                'description' => ['nullable', 'string', 'max:2000'],
                'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
                'cover_image' => ['nullable', 'string', 'max:512'],
                'logo' => ['nullable', 'string', 'max:512'],
                'href' => ['sometimes', 'required', 'url:http,https', 'max:512'],
                'sort_order' => ['sometimes', 'integer', 'min:0'],
                'is_active' => ['sometimes', 'boolean'],
            ], $messages);
        } else {
            $validated = $request->validate([
                'description' => ['nullable', 'string', 'max:2000'],
                'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
                'cover_image' => ['nullable', 'string', 'max:512'],
                'logo' => ['nullable', 'string', 'max:512'],
                'href' => ['sometimes', 'required', 'url:http,https', 'max:512'],
            ], $messages);
        }

        unset($validated['cover_file']);

        if ($request->hasFile('cover_file')) {
            if (is_string($studyProgram->cover_image) && Str::startsWith($studyProgram->cover_image, '/storage/')) {
                Storage::disk('public')->delete(Str::after($studyProgram->cover_image, '/storage/'));
            }

            $stored = $request->file('cover_file')->store('prodi-covers', 'public');
            if (is_string($stored)) {
                $validated['cover_image'] = '/storage/'.ltrim($stored, '/');
            }
        }

        $studyProgram->update($validated);

        return back()->with('success', 'Data kartu program studi berhasil diperbarui.');
    }
}
