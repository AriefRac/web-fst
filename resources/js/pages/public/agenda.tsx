import { Head } from '@inertiajs/react';
import {
    Calendar as CalendarIcon,
    Clock,
    ExternalLink,
    MapPin,
    Search,
    User,
    Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { allEvents, eventCategories, type EventItem } from '@/data/events';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateCategory } from '@/i18n/core';
import { useLocalizedEvents } from '@/i18n/use-localized-content';
import { dateBadge, formatTime } from '@/lib/format';

type AgendaProps = {
    events?: EventItem[];
};

export default function Agenda({ events = allEvents }: AgendaProps) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'mendatang' | 'selesai'>(
        'mendatang',
    );
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

    const localizedList = useLocalizedEvents(events, language);

    const localizedEvents = useMemo(
        () =>
            events.map((raw, idx) => ({
                raw,
                localized: localizedList[idx] ?? raw,
            })),
        [events, localizedList],
    );

    const filteredEvents = useMemo(() => {
        const now = new Date('2026-11-27T00:00:00+07:00');
        const q = search.trim().toLowerCase();

        return localizedEvents.filter(({ raw, localized }) => {
            const eventEndDate = new Date(raw.endsAt);
            const isUpcoming = eventEndDate >= now;

            const matchTab =
                activeTab === 'mendatang' ? isUpcoming : !isUpcoming;
            const matchCat =
                selectedCategory === 'Semua' ||
                raw.category === selectedCategory;
            const matchSearch =
                !q ||
                localized.title.toLowerCase().includes(q) ||
                localized.description.toLowerCase().includes(q) ||
                localized.venue.toLowerCase().includes(q) ||
                raw.title.toLowerCase().includes(q) ||
                (localized.speaker &&
                    localized.speaker.toLowerCase().includes(q));

            return matchTab && matchCat && matchSearch;
        });
    }, [activeTab, localizedEvents, selectedCategory, search]);

    function handleAddToCalendar(ev: (typeof allEvents)[0]) {
        alert(
            t(
                `Agenda "${ev.title}" siap disimpan ke kalender digital Anda (.ics / Google Calendar).`,
                `Event "${ev.title}" is ready to be saved to your digital calendar (.ics / Google Calendar).`,
            ),
        );
    }

    return (
        <>
            <Head
                title={t(
                    'Agenda & Kalender Kegiatan - FST UIN Banten',
                    'Events & Activity Calendar - FST UIN Banten',
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-16 md:py-24 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <CalendarIcon className="size-3.5" />
                            {t(
                                'Agenda & Jadwal Kegiatan',
                                'Events & Activity Schedule',
                            )}
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t('Kalender Agenda FST', 'FST Event Calendar')}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            {t(
                                `Ikuti berbagai seminar nasional, workshop ilmiah, kuliah umum praktisi, dan agenda akademik di ${facultyName}.`,
                                `Join national seminars, scientific workshops, industry practitioner lectures, and academic events at the ${facultyName}.`,
                            )}
                        </p>
                    </Reveal>

                    {/* Search Bar */}
                    <Reveal delay={0.1}>
                        <div className="relative mx-auto mt-8 max-w-lg">
                            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-white/50" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t(
                                    'Cari nama agenda, narasumber, atau tempat...',
                                    'Search event title, speaker, or venue...',
                                )}
                                className="h-12 w-full rounded-full border border-white/20 bg-white/10 pr-12 pl-11 text-sm text-white backdrop-blur-sm transition-all outline-none placeholder:text-white/50 focus:border-brand-yellow focus:bg-white/15 focus:ring-2 focus:ring-brand-yellow/30"
                            />
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Tab Mendatang / Selesai & Filter Kategori (Sticky) */}
            <div className="sticky top-0 z-20 border-b border-border bg-background/95 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-6">
                    {/* Tab Switcher */}
                    <div className="flex items-center gap-1.5 rounded-full bg-muted p-1">
                        <button
                            onClick={() => setActiveTab('mendatang')}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'mendatang'
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-foreground/70 hover:text-primary'
                            }`}
                        >
                            {t('Agenda Mendatang', 'Upcoming Events')}
                        </button>
                        <button
                            onClick={() => setActiveTab('selesai')}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'selesai'
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-foreground/70 hover:text-primary'
                            }`}
                        >
                            {t('Telah Selesai', 'Past Events')}
                        </button>
                    </div>

                    {/* Kategori Pills */}
                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
                        {eventCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                                    selectedCategory === cat
                                        ? 'bg-primary-soft font-bold text-primary'
                                        : 'bg-muted text-foreground/75 hover:bg-accent'
                                }`}
                            >
                                {translateCategory(cat, language)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* List Agenda */}
            <main className="min-h-[50vh] bg-muted/25 py-12 md:py-20 dark:bg-background">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    {filteredEvents.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
                            <CalendarIcon className="mx-auto mb-3 size-12 text-muted-foreground/40" />
                            <h3 className="text-lg font-bold text-foreground">
                                {t(
                                    'Tidak ada agenda yang ditemukan',
                                    'No events found',
                                )}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t(
                                    'Coba ganti kata pencarian atau pilih tab status agenda lainnya.',
                                    'Try changing your search query or selecting another status tab.',
                                )}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredEvents.map(({ localized: ev }, idx) => {
                                const badge = dateBadge(ev.startsAt, language);
                                return (
                                    <Reveal key={ev.id} delay={0.05 * idx}>
                                        <div className="group overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:shadow-xl hover:shadow-primary/5 md:p-8">
                                            <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
                                                {/* Date Badge Besar */}
                                                <div className="flex shrink-0 items-center gap-4 md:flex-col md:gap-1">
                                                    <div className="flex size-20 flex-col items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md md:size-24">
                                                        <span className="text-2xl leading-none font-black md:text-3xl">
                                                            {badge.day}
                                                        </span>
                                                        <span className="mt-0.5 text-xs font-bold tracking-wider text-brand-yellow uppercase">
                                                            {badge.month}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Konten Agenda */}
                                                <div className="flex-1 space-y-3">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="rounded-full bg-primary-soft px-3 py-0.5 text-xs font-bold text-primary">
                                                            {translateCategory(
                                                                ev.category,
                                                                language,
                                                            )}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-0.5 text-xs font-semibold text-foreground/85">
                                                            {ev.locationType ===
                                                            'online' ? (
                                                                <Video className="size-3 text-blue-600 dark:text-blue-400" />
                                                            ) : (
                                                                <MapPin className="size-3 text-rose-600 dark:text-rose-400" />
                                                            )}
                                                            <span className="capitalize">
                                                                {ev.locationType ===
                                                                'offline'
                                                                    ? t(
                                                                          'offline',
                                                                          'in-person',
                                                                      )
                                                                    : ev.locationType}
                                                            </span>
                                                        </span>
                                                        {ev.isFeatured && (
                                                            <span className="rounded-full bg-brand-yellow px-2.5 py-0.5 text-xs font-bold text-brand-yellow-foreground">
                                                                {t(
                                                                    'Unggulan',
                                                                    'Featured',
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h2 className="text-xl font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary md:text-2xl">
                                                        {ev.title}
                                                    </h2>

                                                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                                        {ev.description}
                                                    </p>

                                                    {/* Waktu & Lokasi Detail */}
                                                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                                                        <span className="flex items-center gap-1.5 font-medium">
                                                            <Clock className="size-4 text-primary" />
                                                            {formatTime(
                                                                ev.startsAt,
                                                                language,
                                                            )}{' '}
                                                            –{' '}
                                                            {formatTime(
                                                                ev.endsAt,
                                                                language,
                                                            )}{' '}
                                                            WIB
                                                        </span>
                                                        <span className="flex items-center gap-1.5 font-medium">
                                                            <MapPin className="size-4 text-primary" />
                                                            {ev.venue}
                                                        </span>
                                                        {ev.speaker && (
                                                            <span className="flex items-center gap-1.5 font-medium">
                                                                <User className="size-4 text-primary" />
                                                                {t(
                                                                    'Narasumber:',
                                                                    'Speaker:',
                                                                )}{' '}
                                                                {ev.speaker}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Action Buttons */}
                                                    <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-3">
                                                        {ev.registrationUrl && (
                                                            <a
                                                                href={
                                                                    ev.registrationUrl
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
                                                            >
                                                                <span>
                                                                    {t(
                                                                        'Daftar / Registrasi',
                                                                        'Register Now',
                                                                    )}
                                                                </span>
                                                                <ExternalLink className="size-3.5" />
                                                            </a>
                                                        )}
                                                        <button
                                                            onClick={() =>
                                                                handleAddToCalendar(
                                                                    ev,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
                                                        >
                                                            <CalendarIcon className="size-3.5" />
                                                            <span>
                                                                {t(
                                                                    'Simpan ke Kalender',
                                                                    'Save to Calendar',
                                                                )}
                                                            </span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Reveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
