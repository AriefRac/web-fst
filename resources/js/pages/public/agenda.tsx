import { Head, router } from '@inertiajs/react';
import {
    Calendar as CalendarIcon,
    ChevronRight,
    Clock,
    ExternalLink,
    MapPin,
    Search,
    User,
    Video,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import {
    ServerPagination,
    type ServerPaginationMeta,
} from '@/components/public/server-pagination';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { allEvents, type EventItem } from '@/data/events';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateCategory } from '@/i18n/core';
import { useLocalizedEvents } from '@/i18n/use-localized-content';
import { dateBadge, formatDate, formatTime } from '@/lib/format';

type AgendaProps = {
    events?: EventItem[] | null;
    initialSlug?: string | null;
    pagination?: ServerPaginationMeta | null;
};

export default function Agenda({ events, initialSlug, pagination }: AgendaProps) {
    const resolvedEvents = events ?? allEvents;
    const matchedInitialEvent = initialSlug
        ? (resolvedEvents.find((ev) => ev.slug === initialSlug) ?? null)
        : null;
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'mendatang' | 'selesai'>(() => {
        if (matchedInitialEvent && new Date(matchedInitialEvent.endsAt) < new Date()) {
            return 'selesai';
        }
        return 'mendatang';
    });
    const [selectedEventId, setSelectedEventId] = useState<number | null>(
        matchedInitialEvent?.id ?? null,
    );

    const localizedList = useLocalizedEvents(resolvedEvents, language);

    const localizedEvents = useMemo(
        () =>
            resolvedEvents.map((raw, idx) => ({
                raw,
                localized: localizedList[idx] ?? raw,
            })),
        [resolvedEvents, localizedList],
    );

    const filteredEvents = useMemo(() => {
        const now = new Date();
        const q = search.trim().toLowerCase();

        return localizedEvents.filter(({ raw, localized }) => {
            const eventEndDate = new Date(raw.endsAt);
            const isUpcoming = eventEndDate >= now;

            const matchTab =
                activeTab === 'mendatang' ? isUpcoming : !isUpcoming;
            const matchSearch =
                !q ||
                localized.title.toLowerCase().includes(q) ||
                localized.description.toLowerCase().includes(q) ||
                localized.venue.toLowerCase().includes(q) ||
                raw.title.toLowerCase().includes(q) ||
                (localized.speaker &&
                    localized.speaker.toLowerCase().includes(q));

            return matchTab && matchSearch;
        });
    }, [activeTab, localizedEvents, search]);

    const selectedEvent =
        selectedEventId !== null
            ? (localizedEvents.find(({ raw }) => raw.id === selectedEventId)
                  ?.localized ?? null)
            : null;

    return (
        <>
            <Head
                title={t(
                    'Agenda & Kalender Kegiatan - FST UIN Banten',
                    'Events & Activity Calendar - FST UIN Banten',
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-7 sm:py-10 md:py-16 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal disableOnMobile>
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t('Kalender Agenda FST', 'FST Event Calendar')}
                        </h1>
                        <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-snug text-white/85 sm:mt-4 sm:text-base sm:leading-relaxed md:text-lg">
                            {t(
                                `Ikuti berbagai seminar nasional, workshop ilmiah, kuliah umum praktisi, dan agenda akademik di ${facultyName}.`,
                                `Join national seminars, scientific workshops, industry practitioner lectures, and academic events at the ${facultyName}.`,
                            )}
                        </p>
                    </Reveal>

                    {/* Search Bar */}
                    <Reveal disableOnMobile delay={0.1}>
                        <div className="relative mx-auto mt-4 max-w-lg sm:mt-8">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/50 sm:left-4 sm:size-5" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t(
                                    'Cari nama agenda, narasumber, atau tempat...',
                                    'Search event title, speaker, or venue...',
                                )}
                                className="h-10 w-full rounded-full border border-white/20 bg-white/10 pr-10 pl-10 text-xs text-white backdrop-blur-sm transition-all outline-none placeholder:text-white/50 focus:border-brand-yellow focus:bg-white/15 focus:ring-2 focus:ring-brand-yellow/30 sm:h-12 sm:pr-12 sm:pl-11 sm:text-sm"
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch('')}
                                    className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full p-1 text-white/60 hover:text-white"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Tab Mendatang / Selesai (Sticky) */}
            <div className="sticky top-0 z-20 border-b border-border bg-background shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-3 md:px-6">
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
                </div>
            </div>

            {/* List Agenda */}
            <main className="min-h-[50vh] bg-muted/25 py-6 sm:py-8 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    {filteredEvents.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center sm:p-12">
                            <CalendarIcon className="mx-auto mb-3 size-10 text-muted-foreground/40 sm:size-12" />
                            <h3 className="text-base font-bold text-foreground sm:text-lg">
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
                        <div className="space-y-4 sm:space-y-6">
                            {filteredEvents.map(({ localized: ev }, idx) => {
                                const badge = dateBadge(ev.startsAt, language);

                                return (
                                    <Reveal
                                        disableOnMobile
                                        key={ev.id}
                                        delay={0.05 * idx}
                                    >
                                        <div className="group overflow-hidden rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm transition-all hover:shadow-xl hover:shadow-primary/5 sm:rounded-3xl sm:p-6 md:p-8">
                                            <div className="flex items-start gap-3.5 md:gap-8">
                                                {/* Date Badge (sejajar di kiri judul pada HP & Desktop) */}
                                                <div className="flex shrink-0 flex-col items-center">
                                                    <div className="flex size-16 flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md sm:size-20 sm:rounded-2xl md:size-24">
                                                        <span className="text-xl leading-none font-black sm:text-2xl md:text-3xl">
                                                            {badge.day}
                                                        </span>
                                                        <span className="mt-0.5 text-[10px] font-bold tracking-wider text-brand-yellow uppercase sm:text-xs">
                                                            {badge.month}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Konten Agenda */}
                                                <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-3">
                                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                                        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary sm:px-3 sm:text-xs">
                                                            {translateCategory(
                                                                ev.category,
                                                                language,
                                                            )}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-foreground/85 sm:px-3 sm:text-xs">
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
                                                    </div>

                                                    <h2 className="text-[15px] leading-snug font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-xl md:text-2xl">
                                                        {ev.title}
                                                    </h2>

                                                    <p className="hidden text-xs leading-relaxed text-muted-foreground sm:block sm:text-sm">
                                                        {ev.description}
                                                    </p>

                                                    {/* Waktu & Lokasi Detail (Desktop/Tablet) */}
                                                    <div className="hidden flex-wrap gap-x-6 gap-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground sm:flex">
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

                                                    {/* Action Buttons (Desktop/Tablet) */}
                                                    {ev.registrationUrl && (
                                                        <div className="hidden flex-wrap items-center gap-3 border-t border-border/70 pt-3 sm:flex">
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
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Footer HP: full-width di bawah baris tanggal + judul */}
                                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 sm:hidden">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedEventId(
                                                            ev.id,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
                                                >
                                                    <span>
                                                        {t(
                                                            'Baca Selengkapnya',
                                                            'Read More',
                                                        )}
                                                    </span>
                                                    <ChevronRight className="size-3.5" />
                                                </button>
                                                {ev.registrationUrl && (
                                                    <a
                                                        href={
                                                            ev.registrationUrl
                                                        }
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                                                    >
                                                        <span>
                                                            {t(
                                                                'Daftar',
                                                                'Register',
                                                            )}
                                                        </span>
                                                        <ExternalLink className="size-3" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </Reveal>
                                );
                            })}
                        </div>
                    )}

                    <ServerPagination
                        pagination={pagination}
                        onPageChange={(nextPage) =>
                            router.get(
                                '/agenda',
                                nextPage > 1 ? { page: nextPage } : {},
                                {
                                    preserveState: true,
                                    preserveScroll: true,
                                    replace: true,
                                },
                            )
                        }
                        itemLabelId="agenda"
                        itemLabelEn="events"
                    />
                </div>
            </main>

            {/* Popup Detail Agenda (HP) */}
            <Dialog
                open={selectedEvent !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedEventId(null);
                    }
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    {selectedEvent && (
                        <>
                            <DialogHeader className="text-left">
                                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary">
                                        {translateCategory(
                                            selectedEvent.category,
                                            language,
                                        )}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-foreground/85">
                                        {selectedEvent.locationType ===
                                        'online' ? (
                                            <Video className="size-3 text-blue-600 dark:text-blue-400" />
                                        ) : (
                                            <MapPin className="size-3 text-rose-600 dark:text-rose-400" />
                                        )}
                                        <span className="capitalize">
                                            {selectedEvent.locationType ===
                                            'offline'
                                                ? t('offline', 'in-person')
                                                : selectedEvent.locationType}
                                        </span>
                                    </span>
                                </div>
                                <DialogTitle className="text-base leading-snug font-extrabold text-foreground">
                                    {selectedEvent.title}
                                </DialogTitle>
                                <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                                    {selectedEvent.description}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-2 rounded-xl border border-border/70 bg-muted/40 p-3.5 text-xs text-foreground">
                                <p className="flex items-center gap-2 font-medium">
                                    <CalendarIcon className="size-3.5 shrink-0 text-primary" />
                                    <span>
                                        {formatDate(
                                            selectedEvent.startsAt,
                                            language,
                                        )}
                                    </span>
                                </p>
                                <p className="flex items-center gap-2 font-medium">
                                    <Clock className="size-3.5 shrink-0 text-primary" />
                                    <span>
                                        {formatTime(
                                            selectedEvent.startsAt,
                                            language,
                                        )}{' '}
                                        –{' '}
                                        {formatTime(
                                            selectedEvent.endsAt,
                                            language,
                                        )}{' '}
                                        WIB
                                    </span>
                                </p>
                                <p className="flex items-center gap-2 font-medium">
                                    <MapPin className="size-3.5 shrink-0 text-primary" />
                                    <span>{selectedEvent.venue}</span>
                                </p>
                                {selectedEvent.speaker && (
                                    <p className="flex items-center gap-2 font-medium">
                                        <User className="size-3.5 shrink-0 text-primary" />
                                        <span>
                                            {t('Narasumber:', 'Speaker:')}{' '}
                                            {selectedEvent.speaker}
                                        </span>
                                    </p>
                                )}
                            </div>

                            {selectedEvent.registrationUrl && (
                                <a
                                    href={selectedEvent.registrationUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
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
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
