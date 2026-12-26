<?php

namespace App\Http\Controllers;

use App\Models\Journal;
use App\Models\Publication;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ResearchManagementController extends Controller
{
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
            'cover' => ['nullable', 'string', 'max:512'],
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
            'cover' => ['nullable', 'string', 'max:512'],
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

