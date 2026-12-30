import { Head, Link } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    Calendar,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    FileText,
    Search,
    User,
} from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { CountUp } from '@/components/motion/count-up';
import { Reveal } from '@/components/motion/reveal';
import { DnaAtomEmblem } from '@/components/public/dna-atom-emblem';
import { researchData } from '@/data/research';
import { useLanguage } from '@/hooks/use-language';
import { translateStudyProgram } from '@/i18n/core';
import { localizeResearchData } from '@/i18n/research';
import type {
    JournalInfo,
    ProgramStudiKey,
    PublicationItem,
} from '@/types/research';

type DbResearchEntry = {
    journals: JournalInfo[];
    publications: PublicationItem[];
};

type StudyProgramMeta = {
    key: ProgramStudiKey;
    label: string;
    degree?: string;
    description?: string;
};

type Props = {
    prodiKey?: ProgramStudiKey;
    dbResearch?: Record<string, DbResearchEntry> | null;
    studyPrograms?: StudyProgramMeta[] | null;
};

const ARTICLES_PER_PAGE = 5;

const bookPageVariants = {
    enter: (direction: number) => ({
        x: direction >= 0 ? '14%' : '-14%',
        rotateY: direction >= 0 ? 16 : -16,
        opacity: 0,
        scale: 0.985,
    }),
    center: {
        x: 0,
        rotateY: 0,
        opacity: 1,
        scale: 1,
    },
    exit: (direction: number) => ({
        x: direction >= 0 ? '-14%' : '14%',
        rotateY: direction >= 0 ? -16 : 16,
        opacity: 0,
        scale: 0.985,
    }),
};

const DEFAULT_PRODI_LIST: StudyProgramMeta[] = [
    { key: 'informatika', label: 'Informatika' },
    { key: 'matematika', label: 'Matematika' },
    { key: 'fisika', label: 'Fisika' },
    { key: 'kimia', label: 'Kimia' },
    { key: 'biologi', label: 'Biologi' },
];

const legacyResearchSlugs = new Set([
    'matematika',
    'fisika',
    'kimia',
    'biologi',
    'informatika',
]);

function researchHrefFor(key: string): string {
    return legacyResearchSlugs.has(key) ? `/${key}` : `/penelitian/${key}`;
}

export default function Penelitian({
    prodiKey = 'informatika',
    dbResearch,
    studyPrograms,
}: Props) {
    const prodiList =
        studyPrograms && studyPrograms.length > 0
            ? studyPrograms
            : DEFAULT_PRODI_LIST;
    const { language, t } = useLanguage();
    const [selectedProdi, setSelectedProdi] =
        useState<ProgramStudiKey>(prodiKey);
    const [searchPub, setSearchPub] = useState('');
    const [selectedYear, setSelectedYear] = useState<string>('Semua');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageDirection, setPageDirection] = useState(1);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const selectedMeta = prodiList.find((item) => item.key === selectedProdi);
    const dbEntry = dbResearch?.[selectedProdi];
    const hasStaticFallback = Boolean(researchData[selectedProdi]);
    const hasJournal = Boolean(dbEntry?.journals[0] || hasStaticFallback);
    const baseProdi = useMemo(() => {
        if (researchData[selectedProdi]) {
            return researchData[selectedProdi];
        }
        const label = selectedMeta?.label ?? selectedProdi;
        return {
            key: selectedProdi,
            name: label,
            fullName: `Program Studi ${label}`,
            title: `Riset & Jurnal Ilmiah ${label}`,
            subtitle:
                selectedMeta?.description ||
                `Pengembangan penelitian ilmiah, publikasi, dan pengelolaan jurnal di Program Studi ${label} FST UIN Sultan Maulana Hasanuddin Banten.`,
            description: selectedMeta?.description || '',
            stats: {
                publicationsCount: 0,
                sintaCount: 0,
                scopusCount: 0,
                labCount: 0,
            },
            journal: {
                name: `Jurnal Program Studi ${label}`,
                description: '',
                issnOnline: '-',
                issnPrint: '-',
                sintaRank: 'Terakreditasi',
                publisher:
                    'Fakultas Sains dan Teknologi UIN SMH Banten',
                ojsUrl: '#',
                indexing: [],
                chiefEditor: '-',
            },
            clusters: [],
            publications: [],
            labs: [],
        };
    }, [selectedMeta, selectedProdi]);
    const rawProdi = useMemo(() => {
        if (!dbEntry) return baseProdi;
        return {
            ...baseProdi,
            journal: dbEntry.journals[0] ?? baseProdi.journal,
            publications:
                dbEntry.publications.length > 0
                    ? dbEntry.publications
                    : baseProdi.publications,
        };
    }, [baseProdi, dbEntry]);
    const prodi = useMemo(
        () => localizeResearchData(rawProdi, language),
        [language, rawProdi],
    );

    // Filter publikasi berdasarkan pencarian dan tahun
    const filteredPublications = useMemo(() => {
        return prodi.publications.filter((pub) => {
            const matchYear =
                selectedYear === 'Semua' ||
                pub.year.toString() === selectedYear;
            const q = searchPub.trim().toLowerCase();
            const matchSearch =
                !q ||
                pub.title.toLowerCase().includes(q) ||
                pub.authors.some((a) => a.toLowerCase().includes(q)) ||
                pub.journalName.toLowerCase().includes(q) ||
                pub.indexing.toLowerCase().includes(q);
            return matchYear && matchSearch;
        });
    }, [prodi.publications, searchPub, selectedYear]);

    // Daftar tahun unik untuk filter
    const publicationYears = useMemo(() => {
        const years = [
            ...new Set(prodi.publications.map((p) => p.year.toString())),
        ];
        return ['Semua', ...years.sort().reverse()];
    }, [prodi.publications]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredPublications.length / ARTICLES_PER_PAGE),
    );
    const safePage = Math.min(currentPage, totalPages);

    const paginatedPublications = useMemo(() => {
        const start = (safePage - 1) * ARTICLES_PER_PAGE;
        return filteredPublications.slice(start, start + ARTICLES_PER_PAGE);
    }, [filteredPublications, safePage]);

    const startEntry =
        filteredPublications.length === 0
            ? 0
            : (safePage - 1) * ARTICLES_PER_PAGE + 1;
    const endEntry = Math.min(
        safePage * ARTICLES_PER_PAGE,
        filteredPublications.length,
    );

    const publicationStats = useMemo(() => {
        const total = prodi.publications.length;
        const scopus = prodi.publications.filter((pub) =>
            pub.indexing.toLowerCase().includes('scopus'),
        ).length;
        const sinta = prodi.publications.filter((pub) =>
            pub.indexing.toLowerCase().includes('sinta'),
        ).length;

        return [
            {
                key: 'total',
                value: total,
                label: t('Total Publikasi', 'Total Publications'),
                icon: BookOpen,
            },
            {
                key: 'scopus',
                value: scopus,
                label: t('Scopus Terindeks', 'Scopus Indexed'),
                icon: Award,
            },
            {
                key: 'sinta',
                value: sinta,
                label: t('SINTA Terakreditasi', 'SINTA Accredited'),
                icon: FileText,
            },
        ];
    }, [prodi.publications, t]);

    function goToPage(nextPage: number) {
        const clamped = Math.max(1, Math.min(nextPage, totalPages));
        if (clamped === safePage) return;
        setPageDirection(clamped > safePage ? 1 : -1);
        setCurrentPage(clamped);
    }

    return (
        <>
            <Head title={`${prodi.title} - FST UIN Banten`} />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-[oklch(0.3_0.13_300)] pt-9 pb-14 text-white sm:pt-16 sm:pb-24 md:pt-20 md:pb-28">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[oklch(0.3_0.13_300)]/95 via-[#3d1c6d]/85 to-[#5b3296]/80 md:bg-gradient-to-r"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"
                />
                {/* Dekorasi Emblem 3D FST — Kiri Teks Utama */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -left-6 hidden size-32 -translate-y-1/2 opacity-20 select-none sm:-left-2 sm:block sm:size-48 sm:opacity-35 md:left-2 md:size-52 md:opacity-55 lg:left-3 lg:size-56 lg:opacity-90 xl:left-6 xl:size-60"
                >
                    <DnaAtomEmblem
                        decorative
                        className="relative size-full max-w-none"
                        stageClassName="size-full"
                    />
                </div>

                {/* Dekorasi Emblem 3D FST — Kanan Teks Utama */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -right-6 hidden size-32 -translate-y-1/2 opacity-20 select-none sm:-right-2 sm:block sm:size-48 sm:opacity-35 md:right-2 md:size-52 md:opacity-55 lg:right-3 lg:size-56 lg:opacity-90 xl:right-6 xl:size-60"
                >
                    <DnaAtomEmblem
                        decorative
                        className="relative size-full max-w-none"
                        stageClassName="size-full"
                    />
                </div>

                <div className="relative z-10 mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {prodi.title}
                        </h1>
                        <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-snug text-white/90 sm:mt-4 sm:text-base sm:leading-relaxed md:text-lg">
                            {prodi.subtitle}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Kartu Akumulasi Publikasi (Gaya StatsBand Beranda) */}
            <section className="relative z-20 mx-auto -mt-8 max-w-5xl px-3 pb-4 sm:-mt-12 sm:px-4 sm:pb-6 md:-mt-16 md:px-6 md:pb-8">
                <Reveal y={28}>
                    <div className="grid grid-cols-3 overflow-hidden rounded-2xl border-2 border-border bg-card shadow-xl shadow-primary/10 [&>*+*]:border-l [&>*+*]:border-border">
                        {publicationStats.map((stat, i) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.key}
                                    className="group relative flex flex-col items-center gap-1 p-2.5 text-center sm:gap-2 sm:p-5 md:flex-row md:gap-4 md:p-7 md:text-left"
                                >
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:size-10 sm:rounded-xl md:size-12">
                                        <Icon className="size-4 sm:size-5 md:size-6" />
                                    </span>
                                    <div className="min-w-0">
                                        <CountUp
                                            key={`${selectedProdi}-${stat.key}-${stat.value}`}
                                            to={stat.value}
                                            duration={1.4 + i * 0.15}
                                            className="block text-xl font-extrabold tracking-tight text-primary-strong tabular-nums sm:text-2xl md:text-4xl"
                                        />
                                        <span className="block text-[10px] leading-tight font-medium text-muted-foreground sm:text-xs md:text-sm">
                                            {stat.label}
                                        </span>
                                    </div>
                                    <span className="absolute inset-x-4 bottom-0 h-[3px] origin-center scale-x-0 rounded-t-full bg-brand-yellow transition-transform duration-300 group-hover:scale-x-100 md:inset-x-6" />
                                </div>
                            );
                        })}
                    </div>
                </Reveal>
            </section>

            {/* Tab Navigasi Antar Program Studi (Sticky) */}
            <div className="sticky top-0 z-20 border-b-2 border-border bg-background shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5">
                        <span className="mr-1 hidden text-xs font-bold tracking-wider text-muted-foreground uppercase sm:inline-block">
                            {t('Program Studi:', 'Study Program:')}
                        </span>
                        {prodiList.map((item) => (
                            <Link
                                key={item.key}
                                href={researchHrefFor(item.key)}
                                preserveState={false}
                                onClick={() => {
                                    setSelectedProdi(item.key);
                                    setCurrentPage(1);
                                }}
                                className={`inline-flex shrink-0 items-center gap-2 rounded-none px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                    selectedProdi === item.key
                                        ? 'scale-105 border-2 border-primary-strong bg-primary-strong text-white shadow-sm dark:border-primary dark:bg-primary dark:text-primary-foreground'
                                        : 'border-2 border-neutral-300 bg-white text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground dark:border-neutral-700 dark:bg-card dark:text-foreground dark:hover:border-primary dark:hover:bg-primary dark:hover:text-primary-foreground'
                                }`}
                            >
                                <span>
                                    {translateStudyProgram(
                                        item.label,
                                        language,
                                    )}
                                </span>
                            </Link>
                        ))}
                    </div>

                    {hasJournal &&
                        prodi.journal.ojsUrl &&
                        prodi.journal.ojsUrl !== '#' && (
                            <a
                                href={prodi.journal.ojsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="hidden shrink-0 items-center gap-1.5 rounded-none border-2 border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground md:inline-flex dark:border-neutral-700 dark:bg-card dark:text-foreground dark:hover:border-primary dark:hover:bg-primary dark:hover:text-primary-foreground"
                            >
                                <BookOpen className="size-3.5" />
                                <span>{t('Portal OJS', 'OJS Portal')}</span>
                                <ExternalLink className="size-3" />
                            </a>
                        )}
                </div>
            </div>

            {/* Konten Halaman Penelitian */}
            <main className="bg-muted/25 py-7 sm:py-10 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-7xl space-y-8 px-4 md:space-y-10 md:px-6">
                    {/* SECTION 1: JURNAL ILMIAH RESMI PRODI */}
                    <section>
                        <Reveal>
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                                        {t(
                                            'Jurnal Ilmiah Program Studi',
                                            'Study Program Scientific Journal',
                                        )}
                                    </h2>
                                </div>
                            </div>
                        </Reveal>

                        {hasJournal ? (
                            <Reveal delay={0.1}>
                                <div className="overflow-hidden rounded-3xl border-2 border-border bg-card p-6 shadow-sm transition-all hover:shadow-xl hover:shadow-primary/5 sm:p-8 md:p-10">
                                <div className="grid gap-8 md:grid-cols-12 md:items-center md:gap-10">
                                    {/* Cover Jurnal */}
                                    <div className="flex justify-center md:col-span-4 lg:col-span-3">
                                        <div className="group relative w-48 overflow-hidden rounded-2xl border-2 border-primary/25 bg-primary-soft shadow-lg transition-transform duration-300 hover:scale-105 sm:w-56">
                                            <img
                                                src={
                                                    prodi.journal.cover ||
                                                    '/images/journal-default.webp'
                                                }
                                                alt={`Cover ${prodi.journal.name}`}
                                                className="aspect-[3/4] size-full object-cover"
                                            />
                                        </div>
                                    </div>

                                    {/* Detail Informasi Jurnal */}
                                    <div className="space-y-4 md:col-span-8 lg:col-span-9">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-none bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-sm">
                                                <Award className="size-3.5" />
                                                {t(
                                                    'Terakreditasi',
                                                    'Accredited',
                                                )}{' '}
                                                {prodi.journal.sintaRank}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl md:text-3xl">
                                            {prodi.journal.name}
                                        </h3>

                                        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                            {prodi.journal.description}
                                        </p>

                                        {/* Metadata Jurnal */}
                                        <div className="grid grid-cols-1 gap-2 border-y-2 border-border/80 py-3 text-xs sm:grid-cols-2">
                                            <div>
                                                <span className="text-muted-foreground">
                                                    e-ISSN:
                                                </span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.issnOnline}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">
                                                    p-ISSN:
                                                </span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.issnPrint}
                                                </span>
                                            </div>
                                            <div className="sm:col-span-2">
                                                <span className="text-muted-foreground">
                                                    Editor-in-Chief:
                                                </span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.chiefEditor}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Indeksasi */}
                                        <div>
                                            <p className="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                                {t(
                                                    'Terindeks Pada:',
                                                    'Indexed In:',
                                                )}
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {prodi.journal.indexing.map(
                                                    (idx) => (
                                                        <span
                                                            key={idx}
                                                            className="inline-flex items-center rounded-none border border-border bg-muted/50 px-2.5 py-1 text-[11px] font-semibold text-foreground/85"
                                                        >
                                                            {idx}
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        </div>

                                        {/* CTA Tombol OJS */}
                                        <div className="flex flex-wrap items-center gap-3 pt-2">
                                            <a
                                                href={prodi.journal.ojsUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-2 rounded-none bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:gap-3 hover:bg-primary/90"
                                            >
                                                <span>
                                                    {t(
                                                        'Kunjungi Portal Jurnal (OJS)',
                                                        'Visit Journal Portal (OJS)',
                                                    )}
                                                </span>
                                                <ExternalLink className="size-3.5" />
                                            </a>
                                            <a
                                                href={`${prodi.journal.ojsUrl}/about/submissions`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 rounded-none border-2 border-border bg-card px-5 py-2.5 text-xs font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
                                            >
                                                <FileText className="size-3.5" />
                                                <span>
                                                    {t(
                                                        'Petunjuk Penulisan / Submit Paper',
                                                        'Author Guidelines / Submit Paper',
                                                    )}
                                                </span>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                                </div>
                            </Reveal>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                                {t(
                                    'Jurnal ilmiah untuk program studi ini belum tersedia.',
                                    'Scientific journal for this study program is not yet available.',
                                )}
                            </div>
                        )}
                    </section>

                    {/* SECTION 2: ARTIKEL & PUBLIKASI JURNAL TERBARU */}
                    <section>
                        <Reveal>
                            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                                        {t(
                                            'Artikel & Publikasi Jurnal Terbaru',
                                            'Latest Journal Articles & Publications',
                                        )}
                                    </h2>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {t(
                                            'Koleksi karya ilmiah dosen dan mahasiswa yang telah terbit di jurnal nasional dan internasional bereputasi.',
                                            'Collection of scholarly papers by lecturers and students published in reputable national and international journals.',
                                        )}
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Filter Bar Publikasi */}
                        <Reveal delay={0.05}>
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-border bg-card p-4 shadow-sm">
                                {/* Search */}
                                <div className="relative min-w-[240px] flex-1 sm:max-w-md">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={searchPub}
                                        onChange={(e) => {
                                            setSearchPub(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        placeholder={t(
                                            'Cari judul artikel, nama penulis, atau jurnal...',
                                            'Search article title, author, or journal...',
                                        )}
                                        className="h-10 w-full rounded-none border border-input bg-background/70 pr-4 pl-9 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:ring-1 focus:ring-primary"
                                    />
                                </div>

                                {/* Filter Tahun */}
                                <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                                    <span className="mr-1 font-semibold text-muted-foreground">
                                        {t('Tahun:', 'Year:')}
                                    </span>
                                    {publicationYears.map((yr) => (
                                        <button
                                            key={yr}
                                            onClick={() => {
                                                setSelectedYear(yr);
                                                setCurrentPage(1);
                                            }}
                                            className={`rounded-none px-3 py-1 font-semibold transition-colors ${
                                                selectedYear === yr
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'bg-muted text-foreground/80 hover:bg-accent'
                                            }`}
                                        >
                                            {yr === 'Semua'
                                                ? t('Semua', 'All')
                                                : yr}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        {/* Buku Publikasi (5 Artikel per Halaman) */}
                        {filteredPublications.length === 0 ? (
                            <div className="rounded-2xl border-2 border-dashed border-border bg-card py-12 text-center text-sm text-muted-foreground">
                                {t(
                                    'Tidak ada publikasi yang cocok dengan pencarian atau filter tahun yang dipilih.',
                                    'No publications match the selected search or year filter.',
                                )}
                            </div>
                        ) : (
                            <div className="relative pr-2 pb-3 sm:pr-3">
                                {/* Lapisan Tumpukan Kertas Buku */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 border-2 border-border bg-muted/80 dark:bg-neutral-900"
                                />
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1 border-2 border-border bg-card/90"
                                />

                                {/* Bingkai Utama Buku */}
                                <div className="relative flex overflow-hidden border-2 border-border bg-card shadow-lg">
                                    {/* Punggung / Jilid Buku (Spine) */}
                                    <div
                                        aria-hidden="true"
                                        className="relative w-3 shrink-0 border-r-2 border-primary-strong/40 bg-gradient-to-b from-surface-purple via-primary to-surface-purple shadow-[inset_-4px_0_10px_rgba(0,0,0,0.25)] sm:w-5"
                                    >
                                        <div className="absolute inset-x-0 top-12 h-0.5 bg-brand-yellow/60" />
                                        <div className="absolute inset-x-0 bottom-12 h-0.5 bg-brand-yellow/60" />
                                    </div>

                                    {/* Isi Halaman Buku */}
                                    <div className="min-w-0 flex-1 bg-card">
                                        {/* Header Buku (Running Header) */}
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-muted/40 px-4 py-3 sm:px-6 dark:bg-muted/20">
                                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-foreground">
                                                <BookOpen className="size-4 shrink-0 text-primary" />
                                                <span className="tracking-wide uppercase">
                                                    {selectedYear === 'Semua'
                                                        ? t(
                                                              'Katalog Publikasi — Semua Tahun',
                                                              'Publication Catalog — All Years',
                                                          )
                                                        : `${t('Edisi Tahun', 'Year Edition')} ${selectedYear}`}
                                                </span>
                                            </div>

                                            <div className="font-mono text-xs font-bold text-muted-foreground">
                                                {t('Halaman', 'Page')}{' '}
                                                <span className="text-foreground">
                                                    {safePage}
                                                </span>{' '}
                                                / {totalPages}
                                            </div>
                                        </div>

                                        {/* Area Geser / Balik Halaman Buku */}
                                        <div
                                            className="relative overflow-hidden p-4 [perspective:1600px] sm:p-6 md:p-7"
                                            onTouchStart={(e) => {
                                                const touch =
                                                    e.changedTouches[0];
                                                if (!touch) return;
                                                touchStartRef.current = {
                                                    x: touch.clientX,
                                                    y: touch.clientY,
                                                };
                                            }}
                                            onTouchEnd={(e) => {
                                                const start =
                                                    touchStartRef.current;
                                                const touch =
                                                    e.changedTouches[0];
                                                touchStartRef.current = null;
                                                if (!start || !touch) return;
                                                const dx =
                                                    touch.clientX - start.x;
                                                const dy =
                                                    touch.clientY - start.y;
                                                if (
                                                    Math.abs(dx) > 50 &&
                                                    Math.abs(dx) > Math.abs(dy)
                                                ) {
                                                    goToPage(
                                                        dx < 0
                                                            ? safePage + 1
                                                            : safePage - 1,
                                                    );
                                                }
                                            }}
                                        >
                                            {/* Bayangan lipatan jilid sebelah kiri */}
                                            <div
                                                aria-hidden="true"
                                                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-black/10 to-transparent dark:from-black/35"
                                            />

                                            <AnimatePresence
                                                mode="wait"
                                                custom={pageDirection}
                                            >
                                                <m.div
                                                    key={`${selectedProdi}-${selectedYear}-${searchPub}-${safePage}`}
                                                    custom={pageDirection}
                                                    variants={bookPageVariants}
                                                    initial="enter"
                                                    animate="center"
                                                    exit="exit"
                                                    transition={{
                                                        duration: 0.34,
                                                        ease: [
                                                            0.22, 1, 0.36, 1,
                                                        ],
                                                    }}
                                                    style={{
                                                        transformOrigin:
                                                            'left center',
                                                    }}
                                                    className="space-y-3"
                                                >
                                                    {paginatedPublications.map(
                                                        (pub, idx) => {
                                                            const articleNumber =
                                                                String(
                                                                    (safePage -
                                                                        1) *
                                                                        ARTICLES_PER_PAGE +
                                                                        idx +
                                                                        1,
                                                                ).padStart(
                                                                    2,
                                                                    '0',
                                                                );

                                                            return (
                                                                <article
                                                                    key={pub.id}
                                                                    className="border-2 border-primary-strong/40 bg-gradient-to-br from-surface-purple via-primary to-primary/90 p-4 text-white shadow-sm transition-all hover:shadow-lg hover:shadow-primary/20 sm:p-5 dark:border-primary/45 dark:from-surface-purple dark:via-[#2b0b47] dark:to-[#1b082e]"
                                                                >
                                                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/20 pb-2.5">
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            <span className="inline-flex items-center rounded-none bg-white/15 px-2 py-0.5 font-mono text-xs font-bold text-brand-yellow">
                                                                                #
                                                                                {
                                                                                    articleNumber
                                                                                }
                                                                            </span>
                                                                            <span className="inline-flex items-center rounded-none bg-brand-yellow px-2.5 py-0.5 text-xs font-bold text-brand-yellow-foreground">
                                                                                {
                                                                                    pub.indexing
                                                                                }
                                                                            </span>
                                                                            <span className="text-xs font-semibold text-white/85">
                                                                                {
                                                                                    pub.journalName
                                                                                }{' '}
                                                                                (
                                                                                {
                                                                                    pub.year
                                                                                }
                                                                                ){' '}
                                                                                {
                                                                                    pub.volume
                                                                                }{' '}
                                                                                {
                                                                                    pub.issue
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                        <span className="flex items-center gap-1 text-xs font-medium text-white/85">
                                                                            <Calendar className="size-3.5 text-brand-yellow" />
                                                                            {t(
                                                                                'Tahun',
                                                                                'Year',
                                                                            )}{' '}
                                                                            {
                                                                                pub.year
                                                                            }
                                                                        </span>
                                                                    </div>

                                                                    <h4 className="mt-2.5 text-sm leading-snug font-bold text-white sm:text-base">
                                                                        {
                                                                            pub.title
                                                                        }
                                                                    </h4>

                                                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-2.5 text-xs">
                                                                        <p className="flex items-center gap-1.5 font-medium text-white/80">
                                                                            <User className="size-3.5 shrink-0 text-brand-yellow" />
                                                                            <span>
                                                                                {t(
                                                                                    'Penulis:',
                                                                                    'Authors:',
                                                                                )}{' '}
                                                                                {pub.authors.join(
                                                                                    ', ',
                                                                                )}
                                                                            </span>
                                                                        </p>

                                                                        <a
                                                                            href={
                                                                                pub.doiUrl
                                                                            }
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-brand-yellow hover:text-brand-yellow/80 hover:underline"
                                                                        >
                                                                            <span>
                                                                                DOI:{' '}
                                                                                {
                                                                                    pub.doi
                                                                                }
                                                                            </span>
                                                                            <ExternalLink className="size-3" />
                                                                        </a>
                                                                    </div>
                                                                </article>
                                                            );
                                                        },
                                                    )}
                                                </m.div>
                                            </AnimatePresence>
                                        </div>

                                        {/* Footer Navigasi Halaman Buku */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-border bg-muted/40 px-4 py-3.5 sm:px-6 dark:bg-muted/20">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    goToPage(safePage - 1)
                                                }
                                                disabled={safePage <= 1}
                                                className="inline-flex items-center gap-1.5 rounded-none border-2 border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-40"
                                            >
                                                <ChevronLeft className="size-3.5" />
                                                <span>
                                                    {t(
                                                        'Sebelumnya',
                                                        'Previous',
                                                    )}
                                                </span>
                                            </button>

                                            <div className="flex flex-wrap items-center justify-center gap-2">
                                                <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
                                                    {t(
                                                        `Menampilkan ${startEntry}–${endEntry} dari ${filteredPublications.length} artikel`,
                                                        `Showing ${startEntry}–${endEntry} of ${filteredPublications.length} articles`,
                                                    )}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    {Array.from(
                                                        { length: totalPages },
                                                        (_, i) => i + 1,
                                                    ).map((pageNum) => (
                                                        <button
                                                            key={pageNum}
                                                            type="button"
                                                            onClick={() =>
                                                                goToPage(
                                                                    pageNum,
                                                                )
                                                            }
                                                            aria-label={t(
                                                                `Halaman ${pageNum}`,
                                                                `Page ${pageNum}`,
                                                            )}
                                                            className={`min-w-8 rounded-none px-2.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                                                                safePage ===
                                                                pageNum
                                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                                    : 'border-2 border-border bg-card text-foreground hover:border-primary hover:text-primary'
                                                            }`}
                                                        >
                                                            {pageNum}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    goToPage(safePage + 1)
                                                }
                                                disabled={
                                                    safePage >= totalPages
                                                }
                                                className="inline-flex items-center gap-1.5 rounded-none border-2 border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-40"
                                            >
                                                <span>
                                                    {t('Berikutnya', 'Next')}
                                                </span>
                                                <ChevronRight className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
