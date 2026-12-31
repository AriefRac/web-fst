<?php

namespace App\Http\Controllers;

use App\Models\Scholarship;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ScholarshipController extends Controller
{
    public const STATUS_OVERRIDES = [
        'Dibuka',
        'Segera Dibuka',
        'Ditutup',
    ];

    public function index(): Response
    {
        $scholarships = null;

        if (Schema::hasTable('beasiswa')) {
            $scholarships = Scholarship::query()
                ->visiblePublicly()
                ->orderBy('registration_end')
                ->orderByDesc('id')
                ->get()
                ->map(fn (Scholarship $item): array => $item->toFrontendArray())
                ->all();
        }

        return Inertia::render('public/beasiswa', [
            'scholarships' => $scholarships,
        ]);
    }

    public function adminIndex(): Response
    {
        Gate::authorize('create', Scholarship::class);

        $scholarships = Scholarship::query()
            ->orderByDesc('registration_end')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Scholarship $item): array => [
                'id' => $item->id,
                'title' => $item->title,
                'provider' => $item->provider ?? '',
                'shortDescription' => $item->short_description,
                'posterPath' => $item->poster_path,
                'posterUrl' => $item->toFrontendArray()['poster'],
                'registrationStart' => $item->registration_start->toDateString(),
                'registrationEnd' => $item->registration_end->toDateString(),
                'registrationUrl' => $item->registration_url,
                'statusOverride' => $item->status_override ?? '',
                'resolvedStatus' => $item->resolvedStatus(),
            ])
            ->all();

        return Inertia::render('cms/scholarships', [
            'scholarships' => $scholarships,
            'statusOptions' => self::STATUS_OVERRIDES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Scholarship::class);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'provider' => ['nullable', 'string', 'max:255'],
            'short_description' => ['required', 'string', 'max:2000'],
            'poster_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'poster_path' => [
                Rule::requiredIf(! $request->hasFile('poster_file')),
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! self::isValidAssetPath((string) $value)) {
                        $fail('Pamflet harus berupa URL http/https atau path gambar internal yang valid.');
                    }
                },
            ],
            'registration_start' => ['required', 'date'],
            'registration_end' => ['required', 'date', 'after_or_equal:registration_start'],
            'registration_url' => ['required', 'url:http,https', 'max:512'],
            'status_override' => ['nullable', 'string', Rule::in(self::STATUS_OVERRIDES)],
        ], [
            'poster_file.uploaded' => 'Gagal mengunggah pamflet. Pastikan ukuran file maksimal 5 MB.',
            'poster_file.max' => 'Ukuran pamflet maksimal 5 MB.',
        ]);

        $posterPath = $this->resolvePosterPath($request, $validated['poster_path'] ?? null);

        Scholarship::create([
            'title' => $validated['title'],
            'provider' => $validated['provider'] ?? null,
            'short_description' => $validated['short_description'],
            'poster_path' => $posterPath,
            'registration_start' => $validated['registration_start'],
            'registration_end' => $validated['registration_end'],
            'registration_url' => $validated['registration_url'],
            'status_override' => $validated['status_override'] ?? null,
        ]);

        return back()->with('success', 'Informasi beasiswa berhasil ditambahkan.');
    }

    public function update(Request $request, Scholarship $scholarship): RedirectResponse
    {
        Gate::authorize('update', $scholarship);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'provider' => ['nullable', 'string', 'max:255'],
            'short_description' => ['sometimes', 'required', 'string', 'max:2000'],
            'poster_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'poster_path' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! self::isValidAssetPath((string) $value)) {
                        $fail('Pamflet harus berupa URL http/https atau path gambar internal yang valid.');
                    }
                },
            ],
            'registration_start' => ['sometimes', 'required', 'date'],
            'registration_end' => ['sometimes', 'required', 'date', 'after_or_equal:registration_start'],
            'registration_url' => ['sometimes', 'required', 'url:http,https', 'max:512'],
            'status_override' => ['nullable', 'string', Rule::in(self::STATUS_OVERRIDES)],
        ], [
            'poster_file.uploaded' => 'Gagal mengunggah pamflet. Pastikan ukuran file maksimal 5 MB.',
            'poster_file.max' => 'Ukuran pamflet maksimal 5 MB.',
        ]);

        $payload = [];
        foreach (['title', 'provider', 'short_description', 'registration_start', 'registration_end', 'registration_url', 'status_override'] as $field) {
            if (array_key_exists($field, $validated)) {
                $payload[$field] = $validated[$field];
            }
        }

        if ($request->hasFile('poster_file') || ! empty($validated['poster_path'])) {
            $payload['poster_path'] = $this->resolvePosterPath(
                $request,
                $validated['poster_path'] ?? null,
                $scholarship->poster_path,
            );
        }

        $scholarship->update($payload);

        return back()->with('success', 'Informasi beasiswa berhasil diperbarui.');
    }

    public function destroy(Scholarship $scholarship): RedirectResponse
    {
        Gate::authorize('delete', $scholarship);

        $this->deleteLocalPoster($scholarship->poster_path);
        $scholarship->delete();

        return back()->with('success', 'Informasi beasiswa berhasil dihapus.');
    }

    private function resolvePosterPath(Request $request, ?string $rawPath, ?string $existing = null): string
    {
        if ($request->hasFile('poster_file')) {
            $this->deleteLocalPoster($existing);

            return Str::after(
                ImageOptimizer::storePublic($request->file('poster_file'), 'beasiswa', 1400),
                '/storage/',
            );
        }

        return trim((string) ($rawPath ?? $existing ?? ''));
    }

    private function deleteLocalPoster(?string $path): void
    {
        if (
            ! $path
            || Str::startsWith($path, ['http://', 'https://', '/'])
        ) {
            return;
        }

        Storage::disk('public')->delete($path);
    }

    private static function isValidAssetPath(string $path): bool
    {
        $trimmed = trim($path);
        if ($trimmed === '') {
            return true;
        }

        if (Str::startsWith($trimmed, '/') && ! Str::startsWith($trimmed, '//')) {
            return true;
        }

        return (bool) preg_match('~^https?://~i', $trimmed);
    }
}
