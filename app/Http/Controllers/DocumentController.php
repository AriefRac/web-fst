<?php

namespace App\Http\Controllers;

use App\Models\ContentCategory;
use App\Models\Document;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DocumentController extends Controller
{
    public function index(Request $request): Response
    {
        $documents = null;
        $pagination = null;
        $search = trim((string) $request->query('q', ''));
        $category = trim((string) $request->query('kategori', ''));
        $categories = ContentCategory::namesFor('dokumen', Document::CATEGORIES);

        if (Schema::hasTable('dokumen')) {
            $query = Document::query()
                ->where('is_active', true);

            if ($category !== '' && $category !== 'Semua') {
                $query->where('category', $category);
            }

            if ($search !== '') {
                $like = '%'.mb_strtolower(str_replace(['%', '_'], ['\\%', '\\_'], $search)).'%';
                $query->where(function ($builder) use ($like): void {
                    $builder->whereRaw('LOWER(title) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(description) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(category) LIKE ?', [$like]);
                });
            }

            $paginator = $query
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->paginate(18)
                ->withQueryString();

            $documents = $paginator->getCollection()
                ->map(fn (Document $doc): array => $doc->toPublicArray())
                ->values()
                ->all();

            $pagination = [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ];
        }

        return Inertia::render('public/dokumen', [
            'documents' => $documents,
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'kategori' => $category !== '' ? $category : 'Semua',
            ],
            'pagination' => $pagination,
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
                $downloadName = $document->file_name;
                if (! $downloadName) {
                    $ext = pathinfo($relative, PATHINFO_EXTENSION);
                    $slug = Str::slug($document->title) ?: 'dokumen';
                    $downloadName = $ext !== '' ? "{$slug}.{$ext}" : $slug;
                }

                return response()->download(Storage::disk('public')->path($relative), $downloadName);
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
                'fileName' => $doc->file_name ?: ($doc->file_path ? basename($doc->file_path) : null),
                'uploadedFileUrl' => $doc->file_path ? $doc->resolvedFileUrl() : null,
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

        $hasUploadedFile = isset($fileData['file_path']);
        $externalUrl = $hasUploadedFile ? null : (($validated['external_url'] ?? '') ?: null);

        Document::query()->create([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'file_type' => $hasUploadedFile
                ? $fileData['file_type']
                : ($externalUrl !== null ? 'LINK' : (($validated['file_type'] ?? '') ?: 'PDF')),
            'file_size' => $fileData['file_size'] ?? ($externalUrl !== null ? '—' : (($validated['file_size'] ?? '') ?: '—')),
            'file_path' => $fileData['file_path'] ?? null,
            'file_name' => $fileData['file_name'] ?? null,
            'external_url' => $externalUrl,
            'description' => $validated['description'] ?? null,
            'published_at' => $validated['published_at'] ?? now()->toDateString(),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Dokumen berhasil ditambahkan.');
    }

    public function update(Request $request, Document $document): RedirectResponse
    {
        $validated = $this->validateRequest($request);

        $externalUrl = ($validated['external_url'] ?? '') ?: null;

        $data = [
            'title' => $validated['title'],
            'category' => $validated['category'],
            'file_type' => ($validated['file_type'] ?? '') ?: $document->file_type,
            'file_size' => ($validated['file_size'] ?? '') ?: $document->file_size,
            'external_url' => $externalUrl,
            'description' => $validated['description'] ?? null,
            'published_at' => $validated['published_at'] ?? $document->published_at,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ];

        if ($request->boolean('remove_file')) {
            $this->deleteStoredFile($document->file_path);
            $data['file_path'] = null;
            $data['file_name'] = null;
            if (! $request->filled('file_size')) {
                $data['file_size'] = '—';
            }
            if ($externalUrl !== null) {
                $data['file_type'] = 'LINK';
            }
        } elseif ($request->hasFile('document_file')) {
            $this->deleteStoredFile($document->file_path);
            $data = [
                ...$data,
                ...$this->handleUpload($request),
                'external_url' => null,
            ];
        } elseif ($document->file_path === null && $externalUrl !== null) {
            $data['file_type'] = 'LINK';
            $data['file_size'] = '—';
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
            'file_type' => ['nullable', 'string', Rule::in(Document::FILE_TYPES)],
            'file_size' => ['nullable', 'string', 'max:40'],
            'external_url' => ['nullable', 'url:http,https', 'max:512'],
            'description' => ['nullable', 'string', 'max:1500'],
            'published_at' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
            'document_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx', 'max:15360'],
            'remove_file' => ['sometimes', 'boolean'],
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
            'file_name' => $file->getClientOriginalName(),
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
