<?php

namespace App\Http\Controllers;

use App\Models\ProgramAccreditation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class AccreditationController extends Controller
{
    public function index(): Response
    {
        $accreditations = null;

        if (Schema::hasTable('program_accreditations')) {
            $accreditations = ProgramAccreditation::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (ProgramAccreditation $item): array => [
                    'id' => $item->id,
                    'studyProgram' => $item->study_program,
                    'degree' => $item->degree,
                    'accreditation' => $item->accreditation,
                    'validUntil' => $item->valid_until,
                    'decreeNumber' => $item->decree_number,
                    'issuer' => $item->issuer,
                    'certificateUrl' => $item->certificate_url,
                ])
                ->all();
        }

        return Inertia::render('public/akreditasi', [
            'accreditations' => $accreditations,
        ]);
    }

    /**
     * Perbarui data akreditasi atau tautan sertifikat program studi oleh admin.
     */
    public function update(Request $request, ProgramAccreditation $programAccreditation): RedirectResponse
    {
        $validated = $request->validate([
            'study_program' => ['sometimes', 'required', 'string', 'max:100'],
            'degree' => ['sometimes', 'required', 'string', 'max:20'],
            'accreditation' => ['sometimes', 'required', 'string', 'max:50'],
            'valid_until' => ['sometimes', 'required', 'string', 'max:100'],
            'decree_number' => ['nullable', 'string', 'max:255'],
            'issuer' => ['nullable', 'string', 'max:100'],
            'certificate_url' => ['nullable', 'string', 'max:512'],
        ]);

        $programAccreditation->update($validated);

        return back()->with('success', 'Data akreditasi program studi berhasil diperbarui.');
    }
}
