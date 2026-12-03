<?php

namespace App\Http\Controllers;

use App\Services\AutoTranslator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TranslationController extends Controller
{
    /**
     * Terjemahkan batch konten dinamis (berita, agenda, pengumuman, beasiswa, dokumen)
     * yang belum memiliki terjemahan bawaan dari database/kamus statis.
     */
    public function __invoke(
        Request $request,
        AutoTranslator $translator,
    ): JsonResponse {
        /** @var array{target: string, source?: string, items: list<array{key: string, text: string, format?: string, preserve?: list<string>}>} $validated */
        $validated = $request->validate([
            'target' => ['required', 'string', 'in:en,id'],
            'source' => ['sometimes', 'string', 'in:en,id'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.key' => ['required', 'string', 'max:120'],
            'items.*.text' => ['required', 'string', 'max:15000'],
            'items.*.format' => ['sometimes', 'string', 'in:text,html'],
            'items.*.preserve' => ['sometimes', 'array', 'max:15'],
            'items.*.preserve.*' => ['string', 'max:150'],
        ]);

        $translations = $translator->translateBatch(
            $validated['items'],
            $validated['target'],
            $validated['source'] ?? 'id',
        );

        return response()->json([
            'translations' => $translations,
        ]);
    }
}
