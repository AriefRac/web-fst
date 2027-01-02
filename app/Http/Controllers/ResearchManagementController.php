<?php

namespace App\Http\Controllers;

use App\Models\Journal;
use App\Models\Publication;
use App\Models\StudyProgram;
use App\Models\User;
use App\Support\HtmlSanitizer;
use App\Support\SeoMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class ResearchManagementController extends Controller
{
    public function publicIndex(Request $request, string $prodiKey = 'informatika'): Response
    {
        $dbResearch = null;
        $studyPrograms = null;
        $seo = null;

        if (Schema::hasTable('program_studi') && Schema::hasTable('jurnal') && Schema::hasTable('publikasi')) {
            $programs = StudyProgram::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'slug', 'name', 'degree', 'description']);

            if ($programs->isNotEmpty()) {
                $knownSlugs = $programs->pluck('slug')->all();
                $legacySlugs = ['matematika', 'fisika', 'kimia', 'biologi', 'informatika'];
                if (! in_array($prodiKey, $knownSlugs, true) && ! in_array($prodiKey, $legacySlugs, true)) {
                    abort(404);
                }

                $studyPrograms = $programs->map(fn (StudyProgram $program): array => [
                    'key' => $program->slug,
                    'label' => $program->name,
                    'degree' => $program->degree,
                    'description' => $program->description ?? '',
                ])->all();
            }

            $selectedProgram = $programs->firstWhere('slug', $prodiKey);
            if ($selectedProgram !== null) {
                $seo = SeoMeta::make($request, [
                    'title' => "Penelitian & Jurnal {$selectedProgram->name}",
                    'description' => $selectedProgram->description ?: "Publikasi ilmiah, jurnal terakreditasi, dan kegiatan riset Program Studi {$selectedProgram->name} FST UIN Sultan Maulana Hasanuddin Banten.",
                    'canonical' => route('penelitian.show', $selectedProgram->slug),
                ]);
                $journals = Journal::query()
                    ->where('study_program_id', $selectedProgram->id)
                    ->where('is_active', true)
                    ->orderBy('id')
                    ->get();

                $publications = Publication::query()
                    ->where('study_program_id', $selectedProgram->id)
                    ->where('is_active', true)
                    ->orderByDesc('year')
                    ->orderByDesc('id')
                    ->get([
                        'id',
                        'title',
                        'authors',
                        'journal_name',
                        'year',
                        'volume',
                        'issue',
                        'indexing',
                        'doi',
                        'doi_url',
                        'pdf_url',
                    ]);

                $dbResearch = [
                    $selectedProgram->slug => [
                        'journals' => $journals->map(fn (Journal $journal): array => [
                            'id' => $journal->id,
                            'name' => $journal->name,
                            'shortName' => $journal->short_name ?? $journal->name,
                            'description' => $journal->description ?? '',
                            'issnOnline' => $journal->issn_online ?? '-',
                            'issnPrint' => $journal->issn_print,
                            'sintaRank' => $journal->sinta_rank ?? 'Terakreditasi',
                            'frequency' => $journal->frequency ?? '2x setahun',
                            'publisher' => $journal->publisher ?? 'Fakultas Sains dan Teknologi UIN SMH Banten',
                            'ojsUrl' => $journal->ojs_url ?? '#',
                            'submissionUrl' => $journal->submission_url ?? $journal->ojs_url ?? '#',
                            'cover' => $journal->cover ?: '/images/journal-default.webp',
                            'indexing' => $journal->indexing ?? [],
                            'chiefEditor' => $journal->chief_editor ?? '-',
                        ])->all(),
                        'publications' => $publications->map(fn (Publication $pub): array => [
                            'id' => $pub->id,
                            'title' => $pub->title,
                            'authors' => $pub->authors ?? [],
                            'journalName' => $pub->journal_name,
                            'year' => $pub->year,
                            'volume' => $pub->volume ?? '-',
                            'issue' => $pub->issue ?? '-',
                            'indexing' => $pub->indexing ?? 'Nasional',
                            'doi' => $pub->doi ?? '-',
                            'doiUrl' => $pub->doi_url ?? '#',
                            'abstract' => '',
                            'pdfUrl' => $pub->pdf_url,
                        ])->all(),
                    ],
                ];
            }
        }

        $response = Inertia::render('public/penelitian', [
            'prodiKey' => $prodiKey,
            'dbResearch' => $dbResearch,
            'studyPrograms' => $studyPrograms,
        ]);

        return $seo !== null ? $response->withViewData('seo', $seo) : $response;
    }

    public function adminIndex(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $isSuperAdmin = $user->isSuperAdmin();

        $programQuery = StudyProgram::query()->orderBy('sort_order')->orderBy('id');
        $journalQuery = Journal::query()->with('studyProgram:id,name,slug')->latest('id');
        $pubQuery = Publication::query()->with('studyProgram:id,name,slug')->orderByDesc('year')->latest('id');

        if (! $isSuperAdmin) {
            $prodiId = $user->program_studi_id ?? 0;
            $programQuery->where('id', $prodiId);
            $journalQuery->where('study_program_id', $prodiId);
            $pubQuery->where('study_program_id', $prodiId);
        }

        return Inertia::render('cms/research', [
            'isSuperAdmin' => $isSuperAdmin,
            'studyPrograms' => $programQuery->get(['id', 'name', 'slug'])->map(fn (StudyProgram $p): array => [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
            ])->all(),
            'journals' => $journalQuery->get()->map(fn (Journal $j): array => [
                'id' => $j->id,
                'studyProgramId' => $j->study_program_id,
                'studyProgramName' => $j->studyProgram->name ?? '—',
                'name' => $j->name,
                'shortName' => $j->short_name ?? '',
                'description' => $j->description ?? '',
                'issnOnline' => $j->issn_online ?? '',
                'issnPrint' => $j->issn_print ?? '',
                'sintaRank' => $j->sinta_rank ?? '',
                'frequency' => $j->frequency ?? '',
                'publisher' => $j->publisher ?? '',
                'ojsUrl' => $j->ojs_url ?? '',
                'submissionUrl' => $j->submission_url ?? '',
                'indexing' => $j->indexing ?? [],
                'chiefEditor' => $j->chief_editor ?? '',
                'isActive' => $j->is_active,
            ])->all(),
            'publications' => $pubQuery->get()->map(fn (Publication $p): array => [
                'id' => $p->id,
                'studyProgramId' => $p->study_program_id,
                'studyProgramName' => $p->studyProgram->name ?? '—',
                'title' => $p->title,
                'authors' => $p->authors ?? [],
                'journalName' => $p->journal_name,
                'year' => $p->year,
                'volume' => $p->volume ?? '',
                'issue' => $p->issue ?? '',
                'indexing' => $p->indexing ?? '',
                'doi' => $p->doi ?? '',
                'doiUrl' => $p->doi_url ?? '',
                'abstract' => $p->abstract ?? '',
                'pdfUrl' => $p->pdf_url ?? '',
                'isActive' => $p->is_active,
            ])->all(),
        ]);
    }

    public function storeJournal(Request $request): RedirectResponse
    {
        Gate::authorize('create', Journal::class);

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'study_program_id' => $user->isSuperAdmin()
                ? ['required', 'integer', 'exists:program_studi,id']
                : ['nullable'],
            'name' => ['required', 'string', 'max:255'],
            'short_name' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:3000'],
            'issn_online' => ['nullable', 'string', 'max:50'],
            'issn_print' => ['nullable', 'string', 'max:50'],
            'sinta_rank' => ['nullable', 'string', 'max:50'],
            'frequency' => ['nullable', 'string', 'max:100'],
            'publisher' => ['nullable', 'string', 'max:255'],
            'ojs_url' => ['nullable', 'url:http,https', 'max:512'],
            'submission_url' => ['nullable', 'url:http,https', 'max:512'],
            'cover' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Sampul jurnal harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'indexing' => ['nullable', 'array'],
            'indexing.*' => ['required', 'string', 'max:100'],
            'chief_editor' => ['nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // Untuk Admin Prodi, paksa selalu memakai program_studi_id miliknya sendiri (anti-IDOR)
        $validated['study_program_id'] = $user->isSuperAdmin()
            ? (int) $validated['study_program_id']
            : (int) $user->program_studi_id;

        Journal::create($validated);

        return back()->with('success', 'Data jurnal berhasil ditambahkan.');
    }

    public function updateJournal(Request $request, Journal $journal): RedirectResponse
    {
        Gate::authorize('update', $journal);

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'study_program_id' => $user->isSuperAdmin()
                ? ['sometimes', 'required', 'integer', 'exists:program_studi,id']
                : ['nullable'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'short_name' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:3000'],
            'issn_online' => ['nullable', 'string', 'max:50'],
            'issn_print' => ['nullable', 'string', 'max:50'],
            'sinta_rank' => ['nullable', 'string', 'max:50'],
            'frequency' => ['nullable', 'string', 'max:100'],
            'publisher' => ['nullable', 'string', 'max:255'],
            'ojs_url' => ['nullable', 'url:http,https', 'max:512'],
            'submission_url' => ['nullable', 'url:http,https', 'max:512'],
            'cover' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Sampul jurnal harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'indexing' => ['nullable', 'array'],
            'indexing.*' => ['required', 'string', 'max:100'],
            'chief_editor' => ['nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (! $user->isSuperAdmin()) {
            unset($validated['study_program_id']);
        }

        $journal->update($validated);

        return back()->with('success', 'Data jurnal berhasil diperbarui.');
    }

    public function destroyJournal(Journal $journal): RedirectResponse
    {
        Gate::authorize('delete', $journal);

        $journal->delete();

        return back()->with('success', 'Data jurnal berhasil dihapus.');
    }

    public function storePublication(Request $request): RedirectResponse
    {
        Gate::authorize('create', Publication::class);

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'study_program_id' => $user->isSuperAdmin()
                ? ['required', 'integer', 'exists:program_studi,id']
                : ['nullable'],
            'title' => ['required', 'string', 'max:500'],
            'authors' => ['required', 'array', 'min:1'],
            'authors.*' => ['required', 'string', 'max:255'],
            'journal_name' => ['required', 'string', 'max:255'],
            'year' => ['required', 'integer', 'min:1990', 'max:2100'],
            'volume' => ['nullable', 'string', 'max:50'],
            'issue' => ['nullable', 'string', 'max:50'],
            'indexing' => ['nullable', 'string', 'max:100'],
            'doi' => ['nullable', 'string', 'max:255'],
            'doi_url' => ['nullable', 'url:http,https', 'max:512'],
            'abstract' => ['nullable', 'string', 'max:5000'],
            'pdf_url' => ['nullable', 'url:http,https', 'max:512'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // Untuk Admin Prodi, paksa selalu memakai program_studi_id miliknya sendiri (anti-IDOR)
        $validated['study_program_id'] = $user->isSuperAdmin()
            ? (int) $validated['study_program_id']
            : (int) $user->program_studi_id;

        Publication::create($validated);

        return back()->with('success', 'Artikel publikasi berhasil ditambahkan.');
    }

    public function updatePublication(Request $request, Publication $publication): RedirectResponse
    {
        Gate::authorize('update', $publication);

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'study_program_id' => $user->isSuperAdmin()
                ? ['sometimes', 'required', 'integer', 'exists:program_studi,id']
                : ['nullable'],
            'title' => ['sometimes', 'required', 'string', 'max:500'],
            'authors' => ['sometimes', 'required', 'array', 'min:1'],
            'authors.*' => ['required', 'string', 'max:255'],
            'journal_name' => ['sometimes', 'required', 'string', 'max:255'],
            'year' => ['sometimes', 'required', 'integer', 'min:1990', 'max:2100'],
            'volume' => ['nullable', 'string', 'max:50'],
            'issue' => ['nullable', 'string', 'max:50'],
            'indexing' => ['nullable', 'string', 'max:100'],
            'doi' => ['nullable', 'string', 'max:255'],
            'doi_url' => ['nullable', 'url:http,https', 'max:512'],
            'abstract' => ['nullable', 'string', 'max:5000'],
            'pdf_url' => ['nullable', 'url:http,https', 'max:512'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (! $user->isSuperAdmin()) {
            unset($validated['study_program_id']);
        }

        $publication->update($validated);

        return back()->with('success', 'Artikel publikasi berhasil diperbarui.');
    }

    public function destroyPublication(Publication $publication): RedirectResponse
    {
        Gate::authorize('delete', $publication);

        $publication->delete();

        return back()->with('success', 'Artikel publikasi berhasil dihapus.');
    }
}
