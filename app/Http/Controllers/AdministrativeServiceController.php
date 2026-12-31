<?php

namespace App\Http\Controllers;

use App\Models\AdministrativeService;
use App\Models\QualityAssuranceProfile;
use App\Models\QualityStandard;
use App\Models\ServiceFlow;
use App\Models\ServicePortal;
use App\Support\HtmlSanitizer;
use App\Support\PublicStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class AdministrativeServiceController extends Controller
{
    public function portals(): Response
    {
        $portals = null;

        if (Schema::hasTable('portal_layanan')) {
            $portals = ServicePortal::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (ServicePortal $portal): array => [
                    'id' => $portal->id,
                    'name' => $portal->name,
                    'nameEn' => $portal->name_en,
                    'description' => $portal->description,
                    'descriptionEn' => $portal->description_en,
                    'url' => $portal->url,
                ])
                ->all();
        }

        return Inertia::render('public/portal-akademik', [
            'portals' => $portals,
        ]);
    }

    public function index(Request $request): Response
    {
        $initialTab = $request->query('tab') === 'mutu' ? 'mutu' : 'layanan';

        $portals = null;
        $flows = null;
        $services = null;
        $spmiProfile = null;
        $qualityStandards = null;

        if (Schema::hasTable('portal_layanan')) {
            $portals = ServicePortal::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (ServicePortal $portal): array => [
                    'id' => $portal->id,
                    'name' => $portal->name,
                    'nameEn' => $portal->name_en,
                    'description' => $portal->description,
                    'descriptionEn' => $portal->description_en,
                    'url' => $portal->url,
                ])
                ->all();
        }

        if (Schema::hasTable('alur_layanan')) {
            $flows = ServiceFlow::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('step')
                ->orderBy('id')
                ->get()
                ->map(fn (ServiceFlow $flow): array => [
                    'id' => $flow->id,
                    'step' => $flow->step,
                    'title' => $flow->title,
                    'titleEn' => $flow->title_en,
                    'desc' => $flow->description,
                    'descEn' => $flow->description_en,
                ])
                ->all();
        }

        if (Schema::hasTable('layanan_administrasi')) {
            $services = AdministrativeService::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (AdministrativeService $service): array => [
                    'id' => $service->slug,
                    'dbId' => $service->id,
                    'title' => $service->title,
                    'titleEn' => $service->title_en,
                    'description' => $service->description,
                    'descriptionEn' => $service->description_en,
                    'requirements' => $service->requirements ?? [],
                    'requirementsEn' => $service->requirements_en,
                    'targetUrl' => $service->target_url,
                    'isExternal' => $service->is_external,
                ])
                ->all();
        }

        if (Schema::hasTable('profil_penjaminan_mutu')) {
            $profile = QualityAssuranceProfile::query()->first();

            if ($profile !== null) {
                $spmiProfile = [
                    'title' => $profile->title,
                    'titleEn' => $profile->title_en,
                    'description' => $profile->description,
                    'descriptionEn' => $profile->description_en,
                    'cycleLabel' => $profile->cycle_label,
                    'cycleLabelEn' => $profile->cycle_label_en,
                    'auditLabel' => $profile->audit_label,
                    'auditLabelEn' => $profile->audit_label_en,
                    'achievementValue' => $profile->achievement_value,
                    'achievementLabel' => $profile->achievement_label,
                    'achievementLabelEn' => $profile->achievement_label_en,
                    'achievementPeriod' => $profile->achievement_period,
                    'achievementPeriodEn' => $profile->achievement_period_en,
                ];
            }
        }

        if (Schema::hasTable('standar_mutu')) {
            $qualityStandards = QualityStandard::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (QualityStandard $standard): array => [
                    'id' => $standard->id,
                    'title' => $standard->title,
                    'titleEn' => $standard->title_en,
                    'desc' => $standard->description,
                    'descEn' => $standard->description_en,
                    'documentUrl' => $this->resolveDocumentUrl($standard->document_path),
                    'downloadUrl' => $this->hasDocument($standard->document_path)
                        ? route('layanan-administrasi.standards.download', $standard, absolute: false)
                        : null,
                ])
                ->all();
        }

        return Inertia::render('public/layanan-administrasi', [
            'initialTab' => $initialTab,
            'flows' => $flows,
            'services' => $services,
            'spmiProfile' => $spmiProfile,
            'qualityStandards' => $qualityStandards,
        ]);
    }

    public function adminPortals(): Response
    {
        $portals = ServicePortal::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ServicePortal $p): array => [
                'id' => $p->id,
                'name' => $p->name,
                'description' => $p->description,
                'url' => $p->url,
                'sortOrder' => $p->sort_order,
                'isActive' => $p->is_active,
            ])
            ->all();

        return Inertia::render('cms/academic-portals', [
            'portals' => $portals,
        ]);
    }

    public function adminIndex(): Response
    {
        $flows = ServiceFlow::query()
            ->orderBy('sort_order')
            ->orderBy('step')
            ->orderBy('id')
            ->get()
            ->map(fn (ServiceFlow $f): array => [
                'id' => $f->id,
                'step' => $f->step,
                'title' => $f->title,
                'description' => $f->description,
                'sortOrder' => $f->sort_order,
                'isActive' => $f->is_active,
            ])
            ->all();

        $services = AdministrativeService::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (AdministrativeService $s): array => [
                'id' => $s->id,
                'slug' => $s->slug,
                'title' => $s->title,
                'description' => $s->description,
                'requirements' => $s->requirements ?? [],
                'targetUrl' => $s->target_url ?? '',
                'isExternal' => $s->is_external,
                'sortOrder' => $s->sort_order,
                'isActive' => $s->is_active,
            ])
            ->all();

        $profile = QualityAssuranceProfile::query()->first();
        $spmiProfile = $profile ? [
            'title' => $profile->title,
            'description' => $profile->description,
            'cycleLabel' => $profile->cycle_label,
            'auditLabel' => $profile->audit_label,
            'achievementValue' => $profile->achievement_value,
            'achievementLabel' => $profile->achievement_label,
            'achievementPeriod' => $profile->achievement_period,
        ] : null;

        $qualityStandards = QualityStandard::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (QualityStandard $st): array => [
                'id' => $st->id,
                'title' => $st->title,
                'description' => $st->description,
                'documentPath' => $st->document_path ?? '',
                'documentName' => $st->document_name ?: ($st->document_path && ! Str::startsWith($st->document_path, ['http://', 'https://', '/']) ? basename($st->document_path) : null),
                'documentUrl' => $this->resolveDocumentUrl($st->document_path),
                'sortOrder' => $st->sort_order,
                'isActive' => $st->is_active,
            ])
            ->all();

        return Inertia::render('cms/administrative-services', [
            'flows' => $flows,
            'services' => $services,
            'spmiProfile' => $spmiProfile,
            'qualityStandards' => $qualityStandards,
        ]);
    }

    /**
     * Mengunduh atau mengalihkan ke dokumen Standar & Laporan Mutu SPMI.
     */
    public function downloadQualityStandard(QualityStandard $qualityStandard): SymfonyResponse
    {
        if (! $qualityStandard->is_active || ! $this->hasDocument($qualityStandard->document_path)) {
            abort(404);
        }

        $path = trim((string) $qualityStandard->document_path);

        if (Str::startsWith($path, ['http://', 'https://'])) {
            return redirect()->away($this->resolveExternalDownloadUrl($path));
        }

        if (Str::startsWith($path, '/') && ! Str::startsWith($path, '//')) {
            return redirect($path);
        }

        $extension = pathinfo($path, PATHINFO_EXTENSION);
        $filename = Str::slug($qualityStandard->title) ?: 'dokumen-standar-mutu';
        if ($extension !== '') {
            $filename .= ".{$extension}";
        }

        $response = PublicStorage::downloadByUrl($path, $filename);
        if ($response !== null) {
            return $response;
        }

        abort(404);
    }

    public function storePortal(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'url' => ['required', 'url:http,https', 'max:512'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        ServicePortal::create($validated);

        return back()->with('success', 'Portal akademik berhasil ditambahkan.');
    }

    public function updatePortal(Request $request, ServicePortal $servicePortal): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'url' => ['sometimes', 'required', 'url:http,https', 'max:512'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $servicePortal->update($validated);

        return back()->with('success', 'Portal akademik berhasil diperbarui.');
    }

    public function destroyPortal(ServicePortal $servicePortal): RedirectResponse
    {
        $servicePortal->delete();

        return back()->with('success', 'Portal akademik berhasil dihapus.');
    }

    public function storeFlow(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'step' => ['required', 'integer', 'min:1', 'max:99'],
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        ServiceFlow::create($validated);

        return back()->with('success', 'Langkah alur layanan berhasil ditambahkan.');
    }

    public function updateFlow(Request $request, ServiceFlow $serviceFlow): RedirectResponse
    {
        $validated = $request->validate([
            'step' => ['sometimes', 'required', 'integer', 'min:1', 'max:99'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:2000'],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $serviceFlow->update($validated);

        return back()->with('success', 'Langkah alur layanan berhasil diperbarui.');
    }

    public function destroyFlow(ServiceFlow $serviceFlow): RedirectResponse
    {
        $serviceFlow->delete();

        return back()->with('success', 'Langkah alur layanan berhasil dihapus.');
    }

    public function storeService(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'slug' => ['nullable', 'string', 'max:120', 'unique:layanan_administrasi,slug'],
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'requirements' => ['required', 'array', 'min:1'],
            'requirements.*' => ['required', 'string', 'max:500'],
            'requirements_en' => ['nullable', 'array'],
            'requirements_en.*' => ['required', 'string', 'max:500'],
            'target_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan layanan harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'is_external' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (empty($validated['slug'])) {
            $baseSlug = Str::slug($validated['title']) ?: 'layanan';
            $slug = $baseSlug;
            $counter = 2;

            while (AdministrativeService::query()->where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }

            $validated['slug'] = $slug;
        }

        AdministrativeService::create($validated);

        return back()->with('success', 'Layanan administrasi berhasil ditambahkan.');
    }

    public function updateService(Request $request, AdministrativeService $administrativeService): RedirectResponse
    {
        $validated = $request->validate([
            'slug' => ['sometimes', 'required', 'string', 'max:120', 'unique:layanan_administrasi,slug,'.$administrativeService->id],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'requirements' => ['sometimes', 'required', 'array', 'min:1'],
            'requirements.*' => ['required', 'string', 'max:500'],
            'requirements_en' => ['nullable', 'array'],
            'requirements_en.*' => ['required', 'string', 'max:500'],
            'target_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan layanan harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'is_external' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $administrativeService->update($validated);

        return back()->with('success', 'Layanan administrasi berhasil diperbarui.');
    }

    public function destroyService(AdministrativeService $administrativeService): RedirectResponse
    {
        $administrativeService->delete();

        return back()->with('success', 'Layanan administrasi berhasil dihapus.');
    }

    public function upsertSpmiProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'cycle_label' => ['required', 'string', 'max:255'],
            'cycle_label_en' => ['nullable', 'string', 'max:255'],
            'audit_label' => ['required', 'string', 'max:255'],
            'audit_label_en' => ['nullable', 'string', 'max:255'],
            'achievement_value' => ['required', 'string', 'max:50'],
            'achievement_label' => ['required', 'string', 'max:255'],
            'achievement_label_en' => ['nullable', 'string', 'max:255'],
            'achievement_period' => ['required', 'string', 'max:255'],
            'achievement_period_en' => ['nullable', 'string', 'max:255'],
        ]);

        $record = QualityAssuranceProfile::query()->first();

        if ($record !== null) {
            $record->update($validated);
        } else {
            QualityAssuranceProfile::create($validated);
        }

        return back()->with('success', 'Profil Sistem Penjaminan Mutu Internal berhasil diperbarui.');
    }

    public function storeQualityStandard(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'document_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx,ppt,pptx,jpg,jpeg,png,webp', 'max:10240'],
            'document_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan dokumen harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $documentPath = null;
        $documentName = null;

        if ($request->hasFile('document_file')) {
            $file = $request->file('document_file');
            $storedUrl = PublicStorage::storeUploaded($file, 'quality-standards');
            $documentPath = PublicStorage::diskName() === 'public'
                ? (PublicStorage::relativeFromUrl($storedUrl) ?? $storedUrl)
                : $storedUrl;
            $documentName = $file->getClientOriginalName();
        } elseif (! empty($validated['document_url'])) {
            $documentPath = trim((string) $validated['document_url']);
        }

        QualityStandard::create([
            'title' => $validated['title'],
            'title_en' => $validated['title_en'] ?? null,
            'description' => $validated['description'],
            'description_en' => $validated['description_en'] ?? null,
            'document_path' => $documentPath,
            'document_name' => $documentName,
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', 'Dokumen standar mutu berhasil ditambahkan.');
    }

    public function updateQualityStandard(Request $request, QualityStandard $qualityStandard): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'document_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx,ppt,pptx,jpg,jpeg,png,webp', 'max:10240'],
            'document_url' => [
                'nullable',
                'string',
                'max:512',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && trim((string) $value) !== '' && ! HtmlSanitizer::isSafeUrl((string) $value, allowRelativePath: true)) {
                        $fail('Tautan dokumen harus berupa jalur internal (/) atau URL http/https yang valid.');
                    }
                },
            ],
            'remove_document' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $documentPath = $qualityStandard->document_path;
        $documentName = $qualityStandard->document_name;

        if ($request->boolean('remove_document')) {
            $this->deleteStoredDocument($documentPath);
            $documentPath = null;
            $documentName = null;
        } elseif ($request->hasFile('document_file')) {
            $this->deleteStoredDocument($documentPath);
            $file = $request->file('document_file');
            $storedUrl = PublicStorage::storeUploaded($file, 'quality-standards');
            $documentPath = PublicStorage::diskName() === 'public'
                ? (PublicStorage::relativeFromUrl($storedUrl) ?? $storedUrl)
                : $storedUrl;
            $documentName = $file->getClientOriginalName();
        } elseif (array_key_exists('document_url', $validated)) {
            $url = trim((string) ($validated['document_url'] ?? ''));
            if ($url !== '' && $url !== $documentPath) {
                $this->deleteStoredDocument($documentPath);
                $documentPath = $url;
                $documentName = null;
            } elseif ($url === '' && $request->has('document_url')) {
                $this->deleteStoredDocument($documentPath);
                $documentPath = null;
                $documentName = null;
            }
        }

        $payload = [
            'document_path' => $documentPath,
            'document_name' => $documentName,
        ];

        foreach (['title', 'title_en', 'description', 'description_en', 'sort_order', 'is_active'] as $field) {
            if (array_key_exists($field, $validated)) {
                $payload[$field] = $validated[$field];
            }
        }

        $qualityStandard->update($payload);

        return back()->with('success', 'Dokumen standar mutu berhasil diperbarui.');
    }

    public function destroyQualityStandard(QualityStandard $qualityStandard): RedirectResponse
    {
        $this->deleteStoredDocument($qualityStandard->document_path);
        $qualityStandard->delete();

        return back()->with('success', 'Dokumen standar mutu berhasil dihapus.');
    }

    private function hasDocument(?string $path): bool
    {
        return trim((string) ($path ?? '')) !== '';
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

    private function resolveExternalDownloadUrl(string $url): string
    {
        if (preg_match('~drive\.google\.com/file/d/([a-zA-Z0-9_-]+)~', $url, $matches)) {
            return "https://drive.google.com/uc?export=download&id={$matches[1]}";
        }

        if (preg_match('~drive\.google\.com/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)~', $url, $matches)) {
            return "https://drive.google.com/uc?export=download&id={$matches[1]}";
        }

        if (preg_match('~docs\.google\.com/(document|spreadsheets|presentation)/d/([a-zA-Z0-9_-]+)~', $url, $matches)) {
            return "https://docs.google.com/{$matches[1]}/d/{$matches[2]}/export?format=pdf";
        }

        return $url;
    }

    private function deleteStoredDocument(?string $path): void
    {
        PublicStorage::deleteByUrl($path);
    }
}
