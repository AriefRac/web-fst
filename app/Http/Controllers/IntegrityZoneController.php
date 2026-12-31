<?php

namespace App\Http\Controllers;

use App\Models\IntegrityZoneCharter;
use App\Models\IntegrityZonePillar;
use App\Support\HtmlSanitizer;
use App\Support\PublicStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class IntegrityZoneController extends Controller
{
    public function index(): Response
    {
        $charter = null;
        $pillars = null;

        if (Schema::hasTable('maklumat_zona_integritas')) {
            $record = IntegrityZoneCharter::query()->first();

            if ($record !== null) {
                $charter = [
                    'title' => $record->title,
                    'titleEn' => $record->title_en,
                    'content' => $record->content,
                    'contentEn' => $record->content_en,
                    'signatory' => $record->signatory,
                    'signatoryEn' => $record->signatory_en,
                    'documentUrl' => $this->resolveDocumentUrl($record->document_path),
                ];
            }
        }

        if (Schema::hasTable('pilar_zona_integritas')) {
            $pillars = IntegrityZonePillar::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (IntegrityZonePillar $pillar): array => [
                    'id' => $pillar->id,
                    'number' => $pillar->number,
                    'title' => $pillar->title,
                    'titleEn' => $pillar->title_en,
                    'desc' => $pillar->description,
                    'descEn' => $pillar->description_en,
                ])
                ->all();
        }

        return Inertia::render('public/zona-integritas', [
            'charter' => $charter,
            'pillars' => $pillars,
        ]);
    }

    public function adminIndex(): Response
    {
        $record = IntegrityZoneCharter::query()->first();
        $charter = $record ? [
            'title' => $record->title,
            'content' => $record->content,
            'signatory' => $record->signatory,
            'documentUrl' => $this->resolveDocumentUrl($record->document_path),
            'documentPath' => $record->document_path ?? '',
        ] : null;

        $pillars = IntegrityZonePillar::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (IntegrityZonePillar $pillar): array => [
                'id' => $pillar->id,
                'number' => $pillar->number,
                'title' => $pillar->title,
                'description' => $pillar->description,
                'sortOrder' => $pillar->sort_order,
                'isActive' => $pillar->is_active,
            ])
            ->all();

        return Inertia::render('cms/integrity-zone', [
            'charter' => $charter,
            'pillars' => $pillars,
        ]);
    }

    /**
     * Simpan atau perbarui Maklumat Pelayanan & berkas gambar/PDF surat Dekan.
     */
    public function upsertCharter(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'string', 'max:3000'],
            'content_en' => ['nullable', 'string', 'max:3000'],
            'signatory' => ['required', 'string', 'max:255'],
            'signatory_en' => ['nullable', 'string', 'max:255'],
            'document_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'document_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan surat maklumat harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'remove_document' => ['sometimes', 'boolean'],
        ]);

        $record = IntegrityZoneCharter::query()->first();
        $documentPath = $record?->document_path;

        if ($request->boolean('remove_document')) {
            $this->deleteStoredDocument($documentPath);
            $documentPath = null;
        } elseif ($request->hasFile('document_file')) {
            $this->deleteStoredDocument($documentPath);
            $storedUrl = PublicStorage::storeUploaded($request->file('document_file'), 'integrity-zone');
            $documentPath = PublicStorage::diskName() === 'public'
                ? (PublicStorage::relativeFromUrl($storedUrl) ?? $storedUrl)
                : $storedUrl;
        } elseif (array_key_exists('document_url', $validated)) {
            $url = trim((string) ($validated['document_url'] ?? ''));
            if ($url !== '' && $url !== $documentPath) {
                $this->deleteStoredDocument($documentPath);
                $documentPath = $url;
            } elseif ($url === '' && $request->has('document_url')) {
                $this->deleteStoredDocument($documentPath);
                $documentPath = null;
            }
        }

        $payload = [
            'title' => $validated['title'],
            'title_en' => $validated['title_en'] ?? null,
            'content' => $validated['content'],
            'content_en' => $validated['content_en'] ?? null,
            'signatory' => $validated['signatory'],
            'signatory_en' => $validated['signatory_en'] ?? null,
            'document_path' => $documentPath,
        ];

        if ($record !== null) {
            $record->update($payload);
        } else {
            IntegrityZoneCharter::create($payload);
        }

        return back()->with('success', 'Maklumat Pelayanan berhasil disimpan.');
    }

    public function storePillar(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'number' => ['required', 'string', 'max:10'],
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        IntegrityZonePillar::create($validated);

        return back()->with('success', 'Area Perubahan Zona Integritas berhasil ditambahkan.');
    }

    public function updatePillar(Request $request, IntegrityZonePillar $pillar): RedirectResponse
    {
        $validated = $request->validate([
            'number' => ['sometimes', 'required', 'string', 'max:10'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $pillar->update($validated);

        return back()->with('success', 'Area Perubahan Zona Integritas berhasil diperbarui.');
    }

    public function destroyPillar(IntegrityZonePillar $pillar): RedirectResponse
    {
        $pillar->delete();

        return back()->with('success', 'Area Perubahan Zona Integritas berhasil dihapus.');
    }

    private function resolveDocumentUrl(?string $path): ?string
    {
        $trimmed = trim((string) ($path ?? ''));
        if ($trimmed === '') {
            return null;
        }

        if (Str::startsWith($trimmed, ['http://', 'https://', '/'])) {
            return $trimmed;
        }

        return '/storage/'.ltrim($trimmed, '/');
    }

    private function deleteStoredDocument(?string $path): void
    {
        PublicStorage::deleteByUrl($path);
    }
}
