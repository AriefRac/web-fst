<?php

namespace App\Http\Controllers;

use App\Models\ProgramAccreditation;
use App\Models\StudyProgram;
use App\Models\User;
use App\Support\HtmlSanitizer;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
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
            ->withCount(['users', 'journals', 'publications'])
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
            'adminCount' => (int) ($program->users_count ?? 0),
            'researchCount' => (int) (($program->journals_count ?? 0) + ($program->publications_count ?? 0)),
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
                'description' => ['nullable', 'string', 'max:2000'],
                'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
                'cover_image' => [
                    'nullable',
                    'string',
                    'max:512',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                            $fail('Gambar sampul harus berupa jalur internal (/) atau URL http/https yang valid.');
                        }
                    },
                ],
                'logo' => [
                    'nullable',
                    'string',
                    'max:512',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                            $fail('Logo prodi harus berupa jalur internal (/) atau URL http/https yang valid.');
                        }
                    },
                ],
                'href' => ['sometimes', 'required', 'url:http,https', 'max:512'],
                'sort_order' => ['sometimes', 'integer', 'min:0'],
                'is_active' => ['sometimes', 'boolean'],
            ], $messages);
        } else {
            $validated = $request->validate([
                'description' => ['nullable', 'string', 'max:2000'],
                'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
                'cover_image' => [
                    'nullable',
                    'string',
                    'max:512',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                            $fail('Gambar sampul harus berupa jalur internal (/) atau URL http/https yang valid.');
                        }
                    },
                ],
                'logo' => [
                    'nullable',
                    'string',
                    'max:512',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                            $fail('Logo prodi harus berupa jalur internal (/) atau URL http/https yang valid.');
                        }
                    },
                ],
                'href' => ['sometimes', 'required', 'url:http,https', 'max:512'],
            ], $messages);
        }

        unset($validated['cover_file']);

        if ($request->hasFile('cover_file')) {
            if (is_string($studyProgram->cover_image) && Str::startsWith($studyProgram->cover_image, '/storage/')) {
                Storage::disk('public')->delete(Str::after($studyProgram->cover_image, '/storage/'));
            }

            $validated['cover_image'] = ImageOptimizer::storePublic($request->file('cover_file'), 'prodi-covers', 1200);
        }

        $studyProgram->update($validated);
        ProgramAccreditation::syncFromStudyPrograms();

        return back()->with('success', 'Data kartu program studi berhasil diperbarui.');
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        if ($user === null || ! $user->isSuperAdmin()) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'degree' => ['sometimes', 'required', 'string', 'max:20'],
            'description' => ['nullable', 'string', 'max:2000'],
            'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'cover_image' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Gambar sampul harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'href' => ['required', 'url:http,https', 'max:512'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'cover_file.uploaded' => 'Gagal mengunggah gambar. Pastikan ukuran file tidak melebihi 5 MB.',
            'cover_file.max' => 'Ukuran gambar maksimal 5 MB.',
            'cover_file.image' => 'File yang diunggah harus berupa gambar (JPG, PNG, atau WebP).',
        ]);

        unset($validated['cover_file']);

        if ($request->hasFile('cover_file')) {
            $validated['cover_image'] = ImageOptimizer::storePublic($request->file('cover_file'), 'prodi-covers', 1200);
        }

        $baseSlug = Str::slug($validated['name']) ?: 'prodi';
        $slug = $baseSlug;
        $suffix = 2;
        while (StudyProgram::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$suffix}";
            $suffix++;
        }

        $validated['degree'] = $validated['degree'] ?? 'S1';
        $validated['slug'] = $slug;
        $validated['sort_order'] = (int) (StudyProgram::query()->max('sort_order') ?? 0) + 1;
        $validated['is_active'] = $request->boolean('is_active', true);

        StudyProgram::query()->create($validated);
        ProgramAccreditation::syncFromStudyPrograms();

        return back()->with('success', 'Program studi baru berhasil ditambahkan.');
    }

    public function destroy(Request $request, StudyProgram $studyProgram): RedirectResponse
    {
        $user = $request->user();
        if ($user === null || ! $user->isSuperAdmin()) {
            abort(403);
        }

        $adminCount = $studyProgram->users()->count();
        if ($adminCount > 0) {
            return back()->with('error', "Program studi {$studyProgram->name} tidak dapat dihapus karena masih memiliki {$adminCount} akun Admin Prodi terkait. Pindahkan atau hapus akun admin tersebut terlebih dahulu di Manajemen Akun.");
        }

        $researchCount = $studyProgram->journals()->count() + $studyProgram->publications()->count();
        if ($researchCount > 0) {
            return back()->with('error', "Program studi {$studyProgram->name} tidak dapat dihapus karena masih memiliki data Jurnal atau Artikel terkait.");
        }

        if (is_string($studyProgram->cover_image) && Str::startsWith($studyProgram->cover_image, '/storage/')) {
            Storage::disk('public')->delete(Str::after($studyProgram->cover_image, '/storage/'));
        }

        $deletedId = $studyProgram->id;
        $deletedName = $studyProgram->name;
        $studyProgram->delete();
        ProgramAccreditation::syncFromStudyPrograms();

        Log::info('Admin deleted study program.', [
            'actor_id' => $user->id,
            'actor_username' => $user->username,
            'study_program_id' => $deletedId,
            'study_program_name' => $deletedName,
            'ip' => $request->ip(),
        ]);

        return back()->with('success', 'Program studi berhasil dihapus.');
    }
}
