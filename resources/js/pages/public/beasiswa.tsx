import { Head } from '@inertiajs/react';
import { Calendar, Expand, ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { scholarships as dummyScholarships } from '@/data/dummy';
import { site } from '@/data/site';
import { type Language, useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { translateScholarshipStatus } from '@/i18n/dummy-content';
import { useLocalizedScholarships } from '@/i18n/use-localized-content';
import {
    addMonthsToIsoDate,
    formatDateRange,
    getTodayJakartaDate,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ScholarshipStatus, ScholarshipSummary } from '@/types/content';

const statusBadgeClasses: Record<ScholarshipStatus, string> = {
    Dibuka: 'bg-emerald-600 text-white',
    'Segera Dibuka': 'bg-brand-yellow text-brand-yellow-foreground',
    Ditutup: 'bg-neutral-700 text-white',
};

function resolveScholarshipStatus(
    item: ScholarshipSummary,
    todayWib: string,
): ScholarshipStatus {
    if (item.status) {
        return item.status;
    }
    if (todayWib < item.registrationStart) {
        return 'Segera Dibuka';
    }
    if (todayWib > item.registrationEnd) {
        return 'Ditutup';
    }
    return 'Dibuka';
}

function resolvePeriodLabel(
    item: ScholarshipSummary,
    language: Language,
): string {
    return (
        item.registrationPeriod ??
        formatDateRange(item.registrationStart, item.registrationEnd, language)
    );
}

function isWithinThreeMonthsAfterEnd(
    registrationEnd: string,
    todayWib: string,
): boolean {
    const archiveCutoff = addMonthsToIsoDate(registrationEnd, 3);
    return todayWib <= archiveCutoff;
}

type BeasiswaProps = {
    scholarships?: ScholarshipSummary[];
};

export default function Beasiswa({
    scholarships = dummyScholarships,
}: BeasiswaProps) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [selectedPosterId, setSelectedPosterId] = useState<number | null>(
        null,
    );
    const [todayWib, setTodayWib] = useState(() => getTodayJakartaDate());

    // Sinkronkan status periode dengan tanggal berjalan (WIB) secara otomatis
    useEffect(() => {
        const timer = window.setInterval(() => {
            const current = getTodayJakartaDate();
            setTodayWib((prev) => (prev === current ? prev : current));
        }, 60_000);

        return () => window.clearInterval(timer);
    }, []);

    // Sembunyikan otomatis beasiswa yang sudah melewati masa tunggu 3 bulan pasca penutupan
    const filteredScholarships = useMemo(
        () =>
            scholarships.filter((item) =>
                isWithinThreeMonthsAfterEnd(item.registrationEnd, todayWib),
            ),
        [scholarships, todayWib],
    );

    const visibleScholarships = useLocalizedScholarships(
        filteredScholarships,
        language,
    );

    const selectedPoster =
        selectedPosterId !== null
            ? (visibleScholarships.find(
                  (item) => item.id === selectedPosterId,
              ) ?? null)
            : null;

    return (
        <>
            <Head title={t('Beasiswa', 'Scholarships')} />

            <PageHeader
                eyebrow={t('Akademik', 'Academics')}
                title={t('Beasiswa', 'Scholarships')}
                description={t(
                    `Informasi program beasiswa pendidikan, prestasi akademik, riset, dan kemitraan bagi mahasiswa ${facultyName} ${site.university}.`,
                    `Information on educational scholarships, academic merit awards, research grants, and partner programs for students of the ${facultyName}, ${site.university}.`,
                )}
                decoration="dna-emblem"
                variant="home-hero"
            />

            <section className="py-7 sm:py-10 md:py-12">
                <div className="mx-auto max-w-7xl px-3 sm:px-4 md:px-6">
                    {visibleScholarships.length === 0 ? (
                        <div className="rounded-xl border border-dashed bg-muted/25 p-10 text-center text-sm text-muted-foreground">
                            {t(
                                'Saat ini belum ada informasi beasiswa aktif.',
                                'There are currently no active scholarship announcements.',
                            )}
                        </div>
                    ) : (
                        /* Tampilan HP: 2 pamflet kanan-kiri ke bawah; Desktop: 3 kolom */
                        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                            {visibleScholarships.map((item, index) => {
                                const liveStatus = resolveScholarshipStatus(
                                    item,
                                    todayWib,
                                );
                                const periodLabel = resolvePeriodLabel(
                                    item,
                                    language,
                                );

                                return (
                                    <Reveal
                                        key={item.id}
                                        delay={index * 0.05}
                                        y={16}
                                    >
                                        <article className="group flex h-full flex-col overflow-hidden rounded-xl border-2 border-neutral-300/90 bg-card shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg dark:border-neutral-700">
                                            {/* Gambar / Pamflet Beasiswa */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedPosterId(item.id)
                                                }
                                                aria-label={t(
                                                    `Perbesar pamflet ${item.title}`,
                                                    `Enlarge poster ${item.title}`,
                                                )}
                                                className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border-b border-border/70 bg-muted text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                            >
                                                <img
                                                    src={item.poster}
                                                    alt={t(
                                                        `Pamflet ${item.title}`,
                                                        `Poster of ${item.title}`,
                                                    )}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />

                                                <span
                                                    className={cn(
                                                        'absolute top-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-bold shadow-sm sm:top-3 sm:left-3 sm:px-3 sm:py-1 sm:text-[11px]',
                                                        statusBadgeClasses[
                                                            liveStatus
                                                        ],
                                                    )}
                                                >
                                                    {translateScholarshipStatus(
                                                        liveStatus,
                                                        language,
                                                    )}
                                                </span>

                                                <span className="absolute right-2 bottom-2 hidden items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white opacity-90 backdrop-blur-xs transition-opacity group-hover:opacity-100 sm:inline-flex">
                                                    <Expand className="size-3" />
                                                    {t(
                                                        'Lihat Pamflet',
                                                        'View Poster',
                                                    )}
                                                </span>
                                            </button>

                                            {/* Detail Informasi Beasiswa */}
                                            <div className="flex flex-1 flex-col p-3 sm:p-5 lg:p-6">
                                                {item.provider && (
                                                    <p className="line-clamp-1 text-[9px] font-bold tracking-wider text-primary uppercase sm:text-[11px]">
                                                        {item.provider}
                                                    </p>
                                                )}

                                                <h2 className="mt-1 line-clamp-2 text-xs leading-snug font-bold tracking-tight text-foreground sm:mt-1.5 sm:text-base lg:text-lg">
                                                    {item.title}
                                                </h2>

                                                <p className="mt-1.5 line-clamp-3 flex-1 text-[11px] leading-relaxed text-muted-foreground sm:mt-2.5 sm:text-sm">
                                                    {item.shortDescription}
                                                </p>

                                                {/* Periode Pendaftaran */}
                                                <div className="mt-3 flex items-start gap-1.5 rounded-lg border bg-muted/40 px-2 py-1.5 text-[10px] sm:mt-4 sm:items-center sm:gap-2 sm:px-3 sm:py-2 sm:text-xs">
                                                    <Calendar className="mt-0.5 size-3.5 shrink-0 text-primary sm:mt-0 sm:size-4" />
                                                    <div className="min-w-0">
                                                        <span className="hidden text-[10px] font-semibold tracking-wide text-muted-foreground uppercase sm:block">
                                                            {t(
                                                                'Periode Pendaftaran',
                                                                'Registration Period',
                                                            )}
                                                        </span>
                                                        <span className="line-clamp-2 leading-tight font-bold text-foreground sm:line-clamp-1">
                                                            {periodLabel}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Tombol Link Pendaftaran */}
                                                <div className="mt-2.5 pt-0.5 sm:mt-4 sm:pt-1">
                                                    {liveStatus ===
                                                    'Ditutup' ? (
                                                        <Button
                                                            type="button"
                                                            disabled
                                                            className="h-8 w-full gap-1.5 text-[11px] font-semibold sm:h-10 sm:gap-2 sm:text-sm"
                                                        >
                                                            {t(
                                                                'Pendaftaran Ditutup',
                                                                'Registration Closed',
                                                            )}
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            asChild
                                                            className="h-8 w-full gap-1.5 text-[11px] font-semibold sm:h-10 sm:gap-2 sm:text-sm"
                                                        >
                                                            <a
                                                                href={
                                                                    item.registrationUrl
                                                                }
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                <span className="sm:hidden">
                                                                    {t(
                                                                        'Daftar',
                                                                        'Apply',
                                                                    )}
                                                                </span>
                                                                <span className="hidden sm:inline">
                                                                    {t(
                                                                        'Link Pendaftaran',
                                                                        'Registration Link',
                                                                    )}
                                                                </span>
                                                                <ExternalLink className="size-3 sm:size-4" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    </Reveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Modal Pratinjau Pamflet Beasiswa */}
            <Dialog
                open={selectedPoster !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedPosterId(null);
                    }
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    {selectedPoster && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {selectedPoster.title}
                                </DialogTitle>
                                <DialogDescription>
                                    {selectedPoster.provider
                                        ? `${selectedPoster.provider} · `
                                        : ''}
                                    {t('Periode', 'Period')}:{' '}
                                    {resolvePeriodLabel(
                                        selectedPoster,
                                        language,
                                    )}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="overflow-hidden rounded-lg border bg-muted">
                                <img
                                    src={selectedPoster.poster}
                                    alt={t(
                                        `Pamflet ${selectedPoster.title}`,
                                        `Poster of ${selectedPoster.title}`,
                                    )}
                                    className="max-h-[60vh] w-full object-contain"
                                />
                            </div>

                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {selectedPoster.shortDescription}
                            </p>

                            {resolveScholarshipStatus(
                                selectedPoster,
                                todayWib,
                            ) === 'Ditutup' ? (
                                <Button
                                    type="button"
                                    disabled
                                    className="w-full font-semibold"
                                >
                                    {t(
                                        'Pendaftaran Ditutup',
                                        'Registration Closed',
                                    )}
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    className="w-full gap-2 font-semibold"
                                >
                                    <a
                                        href={selectedPoster.registrationUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {t(
                                            'Buka Link Pendaftaran',
                                            'Open Registration Link',
                                        )}
                                        <ExternalLink className="size-4" />
                                    </a>
                                </Button>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
