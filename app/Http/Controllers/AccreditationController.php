<?php

namespace App\Http\Controllers;

use App\Models\ProgramAccreditation;
use App\Support\HtmlSanitizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AccreditationController extends Controller
{
    public function index(): Response
    {
        $accreditations = null;

        if (Schema::hasTable('akreditasi_prodi')) {
            ProgramAccreditation::syncFromStudyPrograms();

            $accreditations = ProgramAccreditation::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (ProgramAccreditation $item): array => [
                    'id' => $item->id,
                    'studyProgram' => $item->study_program,
                    'degree' => $item->degree ?? '',
                    'accreditation' => $item->accreditation ?? '',
                    'validUntil' => $item->valid_until ?? '',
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

    public function adminIndex(): Response
    {
        ProgramAccreditation::syncFromStudyPrograms();

        $accreditations = ProgramAccreditation::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ProgramAccreditation $item): array => [
                'id' => $item->id,
                'studyProgram' => $item->study_program,
                'degree' => $item->degree ?? '',
                'accreditation' => $item->accreditation ?? '',
                'validUntil' => $item->valid_until ?? '',
                'decreeNumber' => $item->decree_number ?? '',
                'issuer' => $item->issuer ?? '',
                'certificateUrl' => $item->certificate_url ?? '',
            ])
            ->all();

        return Inertia::render('cms/accreditations', [
            'accreditations' => $accreditations,
        ]);
    }

    /**
     * Perbarui data akreditasi atau sertifikat program studi oleh admin.
     */
    public function update(Request $request, ProgramAccreditation $programAccreditation): RedirectResponse
    {
        $validated = $request->validate([
            'study_program' => ['sometimes', 'required', 'string', 'max:100'],
            'degree' => ['nullable', 'string', 'max:20'],
            'accreditation' => ['sometimes', 'required', 'string', 'max:50'],
            'valid_until' => ['sometimes', 'required', 'string', 'max:100'],
            'decree_number' => ['nullable', 'string', 'max:255'],
            'issuer' => ['nullable', 'string', 'max:100'],
            'certificate_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
            'certificate_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan sertifikat harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
        ], [
            'certificate_file.uploaded' => 'Gagal mengunggah sertifikat. Pastikan ukuran file maksimal 10 MB.',
            'certificate_file.max' => 'Ukuran berkas sertifikat maksimal 10 MB.',
        ]);

        unset($validated['certificate_file']);

        if ($request->hasFile('certificate_file')) {
            if (is_string($programAccreditation->certificate_url) && Str::startsWith($programAccreditation->certificate_url, '/storage/')) {
                Storage::disk('public')->delete(Str::after($programAccreditation->certificate_url, '/storage/'));
            }

            $stored = $request->file('certificate_file')->store('akreditasi', 'public');
            if (is_string($stored)) {
                $validated['certificate_url'] = '/storage/'.ltrim($stored, '/');
            }
        }

        $programAccreditation->update($validated);

        return back()->with('success', 'Data akreditasi program studi berhasil diperbarui.');
    }
}
