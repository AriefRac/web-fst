<?php

namespace App\Http\Controllers;

use App\Models\StudyProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class StudyProgramController extends Controller
{
    /**
     * Perbarui data kartu program studi.
     * Admin Prodi hanya diizinkan mengubah deskripsi, logo/gambar sampul, dan tautan website prodinya sendiri.
     */
    public function update(Request $request, StudyProgram $studyProgram): RedirectResponse
    {
        Gate::authorize('update', $studyProgram);

        $user = $request->user();

        if ($user !== null && $user->isSuperAdmin()) {
            $validated = $request->validate([
                'name' => ['sometimes', 'required', 'string', 'max:150'],
                'degree' => ['sometimes', 'required', 'string', 'max:20'],
                'accreditation' => ['nullable', 'string', 'max:50'],
                'description' => ['nullable', 'string', 'max:2000'],
                'cover_image' => ['nullable', 'string', 'max:512'],
                'logo' => ['nullable', 'string', 'max:512'],
                'href' => ['sometimes', 'required', 'url:http,https', 'max:512'],
                'sort_order' => ['sometimes', 'integer', 'min:0'],
                'is_active' => ['sometimes', 'boolean'],
            ]);
        } else {
            $validated = $request->validate([
                'description' => ['nullable', 'string', 'max:2000'],
                'cover_image' => ['nullable', 'string', 'max:512'],
                'logo' => ['nullable', 'string', 'max:512'],
                'href' => ['sometimes', 'required', 'url:http,https', 'max:512'],
            ]);
        }

        $studyProgram->update($validated);

        return back()->with('success', 'Data kartu program studi berhasil diperbarui.');
    }
}

