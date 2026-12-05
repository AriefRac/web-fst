<?php

namespace App\Http\Controllers;

use App\Models\AcademicGuide;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class AcademicGuideController extends Controller
{
    private const DEFAULT_GDRIVE_URL = 'https://drive.google.com/file/d/1mk-ThAU92hxXJdrcBSbiWbB0HfOmDvIU/view';

    public function show(): Response
    {
        $guide = null;

        if (Schema::hasTable('academic_guides')) {
            $record = AcademicGuide::query()->first();

            if ($record !== null) {
                $guide = [
                    'id' => $record->id,
                    'title' => $record->title,
                    'description' => $record->description,
                    'gdriveUrl' => $record->gdrive_url,
                    'updatedAt' => $record->updated_at?->toIso8601String(),
                ];
            }
        } else {
            $guide = [
                'id' => 0,
                'title' => 'Pedoman Akademik Fakultas Sains dan Teknologi',
                'description' => 'Dokumen resmi pedoman penyelenggaraan pendidikan, kurikulum, evaluasi studi, dan tata tertib akademik Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
                'gdriveUrl' => self::DEFAULT_GDRIVE_URL,
                'updatedAt' => null,
            ];
        }

        return Inertia::render('public/panduan-akademik', [
            'guide' => $guide,
        ]);
    }

    /**
     * Simpan atau perbarui satu-satunya dokumen Pedoman Akademik (khusus admin).
     */
    public function upsert(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'gdrive_url' => [
                'required',
                'url',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! self::extractDriveFileId((string) $value)) {
                        $fail('Link harus berupa tautan file Google Drive yang valid (mis. https://drive.google.com/file/d/FILE_ID/view).');
                    }
                },
            ],
        ]);

        $record = AcademicGuide::query()->first();

        if ($record !== null) {
            $record->update($validated);
        } else {
            AcademicGuide::create($validated);
        }

        return back()->with('success', 'Dokumen Pedoman Akademik berhasil disimpan.');
    }

    /**
     * Hapus dokumen Pedoman Akademik (khusus admin).
     */
    public function destroy(): RedirectResponse
    {
        AcademicGuide::query()->delete();

        return back()->with('success', 'Dokumen Pedoman Akademik berhasil dihapus.');
    }

    public static function extractDriveFileId(string $url): ?string
    {
        if (preg_match('~drive\.google\.com/file/d/([a-zA-Z0-9_-]+)~', $url, $matches)) {
            return $matches[1];
        }

        if (preg_match('~drive\.google\.com/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)~', $url, $matches)) {
            return $matches[1];
        }

        if (preg_match('~docs\.google\.com/(?:document|spreadsheets|presentation)/d/([a-zA-Z0-9_-]+)~', $url, $matches)) {
            return $matches[1];
        }

        return null;
    }
}
