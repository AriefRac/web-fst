<?php

namespace App\Http\Controllers;

use App\Models\ContentCategory;
use App\Models\Document;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DocumentController extends Controller
{
    public function index(): Response
    {
        $documents = null;

        if (Schema::hasTable('dokumen')) {
            $documents = Document::query()
                ->where('is_active', true)
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->get()
                ->map(fn (Document $doc): array => $doc->toPublicArray())
                ->all();
        }

        return Inertia::render('public/dokumen', [
            'documents' => $documents,
        ]);
    }

    public function download(Document $document): BinaryFileResponse|RedirectResponse
    {
        if (! $document->is_active) {
            abort(404);
        }

        $document->increment('download_count');

        if ($document->file_path && str_starts_with($document->file_path, '/storage/')) {
            $relative = ltrim(substr($document->file_path, strlen('/storage/')), '/');
            if (Storage::disk('public')->exists($relative)) {
                return response()->download(Storage::disk('public')->path($relative));
            }
        }

        $url = $document->resolvedFileUrl();
        if ($url !== null) {
            return redirect()->away($url);
        }

        abort(404);
    }

    public function adminIndex(): Response
    {
        $documents = Document::query()
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Document $doc): array => [
                'id' => $doc->id,
                'title' => $doc->title,
                'category' => $doc->category,
                'fileType' => $doc->file_type,
                'fileSize' => $doc->file_size,
                'fileUrl' => $doc->resolvedFileUrl(),
                'externalUrl' => $doc->external_url ?? '',
                'downloadCount' => $doc->download_count,
                'description' => $doc->description ?? '',
                'publishedAt' => $doc->published_at?->format('Y-m-d') ?? '',
                'isActive' => $doc->is_active,
            ])
            ->all();

        return Inertia::render('cms/documents', [
            'documents' => $documents,
            'categories' => ContentCategory::namesFor('dokumen', Document::CATEGORIES),
            'categoryItems' => ContentCategory::forGroup('dokumen'),
            'fileTypes' => Document::FILE_TYPES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateRequest($request);
        $fileData = $this->handleUpload($request);

        Document::query()->create([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'file_type' => $fileData['file_type'] ?? $validated['file_type'],
            'file_size' => $fileData['file_size'] ?? (($validated['file_size'] ?? '') ?: '—'),
            'file_path' => $fileData['file_path'] ?? null,
            'external_url' => ($validated['external_url'] ?? '') ?: null,
            'description' => $validated['description'] ?? null,
            'published_at' => $validated['published_at'] ?? now()->toDateString(),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Dokumen berhasil ditambahkan.');
    }

    public function update(Request $request, Document $document): RedirectResponse
    {
        $validated = $this->validateRequest($request);

        $data = [
            'title' => $validated['title'],
            'category' => $validated['category'],
            'file_type' => $validated['file_type'],
            'file_size' => ($validated['file_size'] ?? '') ?: $document->file_size,
            'external_url' => ($validated['external_url'] ?? '') ?: null,
            'description' => $validated['description'] ?? null,
            'published_at' => $validated['published_at'] ?? $document->published_at,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->hasFile('document_file')) {
            $this->deleteStoredFile($document->file_path);
            $data = [...$data, ...$this->handleUpload($request)];
        }

        $document->update($data);

        return back()->with('success', 'Dokumen berhasil diperbarui.');
    }

    public function destroy(Document $document): RedirectResponse
    {
        $this->deleteStoredFile($document->file_path);
        $document->delete();

        return back()->with('success', 'Dokumen berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRequest(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', Rule::in(ContentCategory::namesFor('dokumen', Document::CATEGORIES))],
            'file_type' => ['required', 'string', Rule::in(Document::FILE_TYPES)],
            'file_size' => ['nullable', 'string', 'max:40'],
            'external_url' => ['nullable', 'url', 'max:512'],
            'description' => ['nullable', 'string', 'max:1500'],
            'published_at' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
            'document_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx', 'max:15360'],
        ], [
            'document_file.uploaded' => 'Gagal mengunggah dokumen. Pastikan ukuran berkas maksimal 15 MB.',
            'document_file.max' => 'Ukuran berkas dokumen maksimal 15 MB.',
        ]);
    }

    /**
     * @return array<string, string>
     */
    private function handleUpload(Request $request): array
    {
        if (! $request->hasFile('document_file')) {
            return [];
        }

        $file = $request->file('document_file');
        $path = $file->store('dokumen', 'public');
        $ext = strtoupper($file->getClientOriginalExtension());
        $fileType = match ($ext) {
            'DOC', 'DOCX' => 'DOCX',
            'XLS', 'XLSX' => 'XLSX',
            default => 'PDF',
        };
        $bytes = (int) ($file->getSize() ?: 0);
        $sizeLabel = $bytes >= 1048576
            ? number_format($bytes / 1048576, 1).' MB'
            : max(1, (int) round($bytes / 1024)).' KB';

        return [
            'file_path' => '/storage/'.$path,
            'file_type' => $fileType,
            'file_size' => $sizeLabel,
        ];
    }

    private function deleteStoredFile(?string $path): void
    {
        if (! $path || ! str_starts_with($path, '/storage/')) {
            return;
        }

        $relative = ltrim(substr($path, strlen('/storage/')), '/');
        if (Storage::disk('public')->exists($relative)) {
            Storage::disk('public')->delete($relative);
        }
    }
}
