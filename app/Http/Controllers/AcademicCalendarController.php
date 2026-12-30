<?php

namespace App\Http\Controllers;

use App\Models\AcademicCalendar;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class AcademicCalendarController extends Controller
{
    private const DEFAULT_GDRIVE_URL = 'https://drive.google.com/file/d/1AD9T6rFLkq2XgqSAqdVn0vCC9z5EmYW_/view';

    public function show(): Response
    {
        $calendar = null;

        if (Schema::hasTable('kalender_akademik')) {
            $record = AcademicCalendar::query()->first();

            if ($record !== null) {
                $calendar = [
                    'id' => $record->id,
                    'title' => $record->title,
                    'description' => $record->description,
                    'gdriveUrl' => $record->gdrive_url,
                    'updatedAt' => $record->updated_at?->toIso8601String(),
                ];
            }
        } else {
            $calendar = [
                'id' => 0,
                'title' => 'Kalender Akademik Fakultas Sains dan Teknologi',
                'description' => 'Jadwal resmi kegiatan akademik, perkuliahan, ujian, dan libur akademik Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
                'gdriveUrl' => self::DEFAULT_GDRIVE_URL,
                'updatedAt' => null,
            ];
        }

        return Inertia::render('public/kalender', [
            'calendar' => $calendar,
        ]);
    }

    /**
     * Simpan atau perbarui satu-satunya dokumen Kalender Akademik (khusus admin).
     */
    public function upsert(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'gdrive_url' => [
                'required',
                'url:http,https',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! AcademicGuideController::extractDriveFileId((string) $value)) {
                        $fail('Link harus berupa tautan file Google Drive yang valid (mis. https://drive.google.com/file/d/FILE_ID/view).');
                    }
                },
            ],
        ]);

        $record = AcademicCalendar::query()->first();

        if ($record !== null) {
            $record->update($validated);
        } else {
            AcademicCalendar::create($validated);
        }

        return back()->with('success', 'Dokumen Kalender Akademik berhasil disimpan.');
    }

    /**
     * Hapus dokumen Kalender Akademik (khusus admin).
     */
    public function destroy(): RedirectResponse
    {
        AcademicCalendar::query()->delete();

        return back()->with('success', 'Dokumen Kalender Akademik berhasil dihapus.');
    }
}
