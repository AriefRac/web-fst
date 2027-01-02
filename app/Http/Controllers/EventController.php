<?php

namespace App\Http\Controllers;

use App\Models\ContentCategory;
use App\Models\Event;
use App\Support\SeoMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request, ?string $slug = null): Response
    {
        $events = null;
        $pagination = null;
        $seo = null;

        if (Schema::hasTable('agenda')) {
            $paginator = Event::query()
                ->where('is_active', true)
                ->orderByDesc('starts_at')
                ->orderByDesc('id')
                ->paginate(20)
                ->withQueryString();

            $items = $paginator->getCollection();
            if ($slug !== null && ! $items->contains('slug', $slug)) {
                $matched = Event::query()
                    ->where('is_active', true)
                    ->where('slug', $slug)
                    ->first();
                if ($matched !== null) {
                    $items->prepend($matched);
                }
            }

            if ($slug !== null) {
                $activeEvent = $items->firstWhere('slug', $slug);
                if ($activeEvent instanceof Event) {
                    $fallbackDesc = trim(implode(' · ', array_filter([
                        $activeEvent->category,
                        $activeEvent->starts_at->copy()->timezone('Asia/Jakarta')->translatedFormat('d F Y, H:i').' WIB',
                        $activeEvent->venue,
                    ])));

                    $canonicalUrl = route('agenda.show', $activeEvent->slug);
                    $seo = SeoMeta::make($request, [
                        'title' => $activeEvent->title,
                        'description' => $activeEvent->description ?: $fallbackDesc,
                        'canonical' => $canonicalUrl,
                        'section' => $activeEvent->category,
                        'json_ld' => [
                            SeoMeta::eventSchema($request, [
                                'name' => $activeEvent->title,
                                'description' => $activeEvent->description ?: $fallbackDesc,
                                'url' => $canonicalUrl,
                                'start_date' => $activeEvent->starts_at->toIso8601String(),
                                'end_date' => $activeEvent->ends_at->toIso8601String(),
                                'location_type' => $activeEvent->location_type,
                                'venue' => $activeEvent->venue,
                                'organizer' => $activeEvent->organizer,
                                'execution_status' => $activeEvent->execution_status,
                            ]),
                            SeoMeta::breadcrumbSchema($request, [
                                ['name' => 'Beranda', 'url' => route('home')],
                                ['name' => 'Agenda', 'url' => route('agenda.index')],
                                ['name' => $activeEvent->title, 'url' => $canonicalUrl],
                            ]),
                        ],
                    ]);
                }
            }

            $events = $items
                ->map(fn (Event $event): array => $event->toFrontendArray())
                ->values()
                ->all();

            $pagination = [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ];
        }

        $response = Inertia::render('public/agenda', [
            'events' => $events,
            'initialSlug' => $slug,
            'pagination' => $pagination,
        ]);

        return $seo !== null ? $response->withViewData('seo', $seo) : $response;
    }

    public function adminIndex(): Response
    {
        $nearestUpcomingId = Event::query()->upcoming()->value('id');

        $events = Event::query()
            ->orderByDesc('starts_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Event $event): array => [
                'id' => $event->id,
                'title' => $event->title,
                'titleEn' => $event->title_en,
                'category' => $event->category,
                'startsAt' => $event->starts_at->copy()->timezone('Asia/Jakarta')->format('Y-m-d\TH:i'),
                'endsAt' => $event->ends_at->copy()->timezone('Asia/Jakarta')->format('Y-m-d\TH:i'),
                'locationType' => $event->location_type,
                'venue' => $event->venue ?? '',
                'executionStatus' => $event->execution_status,
                'speaker' => $event->speaker ?? '',
                'organizer' => $event->organizer,
                'description' => $event->description,
                'registrationUrl' => $event->registration_url ?? '',
                'isActive' => $event->is_active,
                'isSlide3' => $nearestUpcomingId !== null && $event->id === $nearestUpcomingId,
                'isUpcoming' => $event->is_active
                    && $event->execution_status !== 'cancelled'
                    && $event->ends_at->greaterThanOrEqualTo(now()),
            ])
            ->all();

        return Inertia::render('cms/events', [
            'events' => $events,
            'categories' => ContentCategory::namesFor('agenda', [
                'Seminar',
                'Kuliah Umum',
                'Workshop',
                'Akademik',
                'Kemahasiswaan',
                'Umum',
            ]),
            'categoryItems' => ContentCategory::forGroup('agenda'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateEvent($request);
        $validated['slug'] = $this->generateUniqueSlug($validated['title']);

        Event::query()->create($validated);

        return back()->with('success', 'Agenda kegiatan berhasil ditambahkan.');
    }

    public function update(Request $request, Event $event): RedirectResponse
    {
        $validated = $this->validateEvent($request, $event);
        $event->update($validated);

        return back()->with('success', 'Agenda kegiatan berhasil diperbarui.');
    }

    public function destroy(Event $event): RedirectResponse
    {
        $event->delete();

        return back()->with('success', 'Agenda kegiatan berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateEvent(Request $request, ?Event $event = null): array
    {
        $allowedCategories = ContentCategory::namesFor('agenda', [
            'Seminar',
            'Kuliah Umum',
            'Workshop',
            'Akademik',
            'Kemahasiswaan',
            'Umum',
        ]);
        if ($event !== null && $event->category) {
            $allowedCategories[] = $event->category;
        }
        $allowedCategories = array_values(array_unique($allowedCategories));

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100', Rule::in($allowedCategories)],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after_or_equal:starts_at'],
            'location_type' => ['required', Rule::in(['offline', 'online', 'hybrid'])],
            'venue' => ['nullable', 'string', 'max:255'],
            'venue_en' => ['nullable', 'string', 'max:255'],
            'execution_status' => ['sometimes', Rule::in(['scheduled', 'postponed', 'cancelled'])],
            'speaker' => ['nullable', 'string', 'max:255'],
            'organizer' => ['nullable', 'string', 'max:255'],
            'organizer_en' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'description_en' => ['nullable', 'string', 'max:5000'],
            'registration_url' => ['nullable', 'url:http,https', 'max:512'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        return [
            'title' => $validated['title'],
            'title_en' => $validated['title_en'] ?? null,
            'category' => $validated['category'] ?? 'Agenda',
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
            'location_type' => $validated['location_type'],
            'venue' => $validated['venue'] ?? null,
            'venue_en' => $validated['venue_en'] ?? null,
            'execution_status' => $validated['execution_status'] ?? 'scheduled',
            'speaker' => $validated['speaker'] ?? null,
            'organizer' => $validated['organizer'] ?? 'Fakultas Sains dan Teknologi',
            'organizer_en' => $validated['organizer_en'] ?? null,
            'description' => $validated['description'] ?? '',
            'description_en' => $validated['description_en'] ?? null,
            'registration_url' => $validated['registration_url'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ];
    }

    private function generateUniqueSlug(string $title): string
    {
        $base = Str::slug($title);
        if ($base === '') {
            $base = 'agenda';
        }

        $slug = $base;
        $counter = 2;

        while (Event::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
