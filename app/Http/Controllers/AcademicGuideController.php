<?php

namespace App\Http\Controllers;

use App\Models\AcademicCalendar;
use App\Models\AcademicGuide;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class AcademicGuideController extends Controller
{
    public function show(): Response
    {
        $guide = null;

        if (Schema::hasTable('panduan_akademik')) {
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
        }

        return Inertia::render('public/panduan-akademik', [
            'guide' => $guide,
        ]);
    }

    public function adminIndex(): Response
    {
        $guideRecord = Schema::hasTable('panduan_akademik')
            ? AcademicGuide::query()->first()
            : null;

        $calendarRecord = Schema::hasTable('kalender_akademik')
            ? AcademicCalendar::query()->first()
            : null;

        return Inertia::render('cms/academic-docs', [
            'guide' => $guideRecord ? [
                'id' => $guideRecord->id,
                'title' => $guideRecord->title,
                'description' => $guideRecord->description ?? '',
                'gdriveUrl' => $guideRecord->gdrive_url,
                'updatedAt' => $guideRecord->updated_at?->timezone('Asia/Jakarta')->toIso8601String(),
            ] : null,
            'calendar' => $calendarRecord ? [
                'id' => $calendarRecord->id,
                'title' => $calendarRecord->title,
                'description' => $calendarRecord->description ?? '',
                'gdriveUrl' => $calendarRecord->gdrive_url,
                'updatedAt' => $calendarRecord->updated_at?->timezone('Asia/Jakarta')->toIso8601String(),
            ] : null,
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
                'url:http,https',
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
