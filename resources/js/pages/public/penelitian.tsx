import { Head, Link } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    Building2,
    Calendar,
    ChevronDown,
    ExternalLink,
    FileText,
    FlaskConical,
    Microscope,
    Search,
    Share2,
    Sparkles,
    User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { researchData } from '@/data/research';
import type { ProgramStudiKey } from '@/types/research';

type Props = {
    prodiKey?: ProgramStudiKey;
};

const PRODI_LIST: { key: ProgramStudiKey; label: string; icon: string }[] = [
    { key: 'informatika', label: 'Informatika', icon: '💻' },
    { key: 'matematika', label: 'Matematika', icon: '📐' },
    { key: 'fisika', label: 'Fisika', icon: '⚡' },
    { key: 'kimia', label: 'Kimia', icon: '🧪' },
    { key: 'biologi', label: 'Biologi', icon: '🔬' },
];

export default function Penelitian({ prodiKey = 'informatika' }: Props) {
    const [selectedProdi, setSelectedProdi] =
        useState<ProgramStudiKey>(prodiKey);
    const [searchPub, setSearchPub] = useState('');
    const [selectedYear, setSelectedYear] = useState<string>('Semua');
    const [expandedAbstract, setExpandedAbstract] = useState<number | null>(
        null,
    );

    const prodi = researchData[selectedProdi] || researchData.informatika;

    // Filter publikasi berdasarkan pencarian dan tahun
    const filteredPublications = useMemo(() => {
        return prodi.publications.filter((pub) => {
            const matchYear =
                selectedYear === 'Semua' || pub.year.toString() === selectedYear;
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

    function toggleAbstract(id: number) {
        setExpandedAbstract((prev) => (prev === id ? null : id));
    }

    return (
        <>
            <Head title={`${prodi.title} - FST UIN Banten`} />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-strong via-primary to-primary/85 py-16 md:py-24">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-5xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <Sparkles className="size-3.5" />
                            Riset & Publikasi Ilmiah FST
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {prodi.title}
                        </h1>
                        <p className="mx-auto mt-4 max-w-3xl text-base text-white/80 md:text-lg">
                            {prodi.subtitle}
                        </p>
                    </Reveal>

                    {/* Stats Ringkas */}
                    <Reveal delay={0.1}>
                        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4">
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-md">
                                <p className="text-2xl font-black text-brand-yellow md:text-3xl">
                                    {prodi.stats.publicationsCount}+
                                </p>
                                <p className="mt-1 text-xs font-medium text-white/80">
                                    Total Publikasi
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-md">
                                <p className="text-2xl font-black text-brand-yellow md:text-3xl">
                                    {prodi.stats.scopusCount}
                                </p>
                                <p className="mt-1 text-xs font-medium text-white/80">
                                    Scopus Terindeks
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-md">
                                <p className="text-2xl font-black text-brand-yellow md:text-3xl">
                                    {prodi.stats.sintaCount}
                                </p>
                                <p className="mt-1 text-xs font-medium text-white/80">
                                    SINTA Terakreditasi
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-md">
                                <p className="text-2xl font-black text-brand-yellow md:text-3xl">
                                    {prodi.stats.labCount}
                                </p>
                                <p className="mt-1 text-xs font-medium text-white/80">
                                    Laboratorium Riset
                                </p>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Tab Navigasi Antar Program Studi (Sticky) */}
            <div className="sticky top-0 z-20 border-b bg-white/95 dark:bg-neutral-950/90 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                        <span className="mr-1 text-xs font-bold text-muted-foreground uppercase tracking-wider hidden sm:inline-block">
                            Program Studi:
                        </span>
                        {PRODI_LIST.map((item) => (
                            <Link
                                key={item.key}
                                href={`/${item.key}`}
                                preserveState={false}
                                onClick={() => setSelectedProdi(item.key)}
                                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                    selectedProdi === item.key
                                        ? 'bg-primary text-primary-foreground shadow-sm scale-105'
                                        : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-primary-soft hover:text-primary'
                                }`}
                            >
                                <span>{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>

                    {prodi.journal.ojsUrl && (
                        <a
                            href={prodi.journal.ojsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft/50 px-3.5 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white md:inline-flex"
                        >
                            <BookOpen className="size-3.5" />
                            <span>Portal OJS ({prodi.journal.shortName})</span>
                            <ExternalLink className="size-3" />
                        </a>
                    )}
                </div>
            </div>

            {/* Konten Halaman Penelitian */}
            <main className="bg-neutral-50/50 dark:bg-neutral-950 py-12 md:py-20">
                <div className="mx-auto max-w-7xl space-y-16 px-4 md:px-6 md:space-y-24">
                    {/* SECTION 1: JURNAL ILMIAH RESMI PRODI */}
                    <section>
                        <Reveal>
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                        Publikasi Berkala
                                    </p>
                                    <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                        Jurnal Ilmiah Program Studi
                                    </h2>
                                </div>
                            </div>
                        </Reveal>

                        <Reveal delay={0.1}>
                            <div className="overflow-hidden rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:shadow-xl hover:shadow-primary/5 sm:p-8 md:p-10">
                                <div className="grid gap-8 md:grid-cols-12 md:items-center md:gap-10">
                                    {/* Cover Jurnal */}
                                    <div className="flex justify-center md:col-span-4 lg:col-span-3">
                                        <div className="group relative w-48 overflow-hidden rounded-2xl border-2 border-primary/20 bg-primary-soft shadow-lg transition-transform duration-300 hover:scale-105 sm:w-56">
                                            <img
                                                src={prodi.journal.cover}
                                                alt={`Cover ${prodi.journal.name}`}
                                                className="aspect-[3/4] size-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-primary-strong/80 via-transparent to-transparent opacity-60" />
                                            <div className="absolute top-3 right-3 rounded-full bg-brand-yellow px-2.5 py-0.5 text-[11px] font-black text-brand-yellow-foreground shadow">
                                                {prodi.journal.sintaRank}
                                            </div>
                                            <div className="absolute bottom-3 inset-x-3 text-center text-xs font-bold text-white">
                                                {prodi.journal.shortName}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Detail Informasi Jurnal */}
                                    <div className="space-y-4 md:col-span-8 lg:col-span-9">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-sm">
                                                <Award className="size-3.5" />
                                                Terakreditasi {prodi.journal.sintaRank}
                                            </span>
                                            <span className="inline-flex items-center rounded-full bg-neutral-100 dark:bg-neutral-800 px-3 py-1 text-xs font-semibold text-foreground">
                                                Peer-Reviewed Journal
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl md:text-3xl">
                                            {prodi.journal.name}
                                        </h3>

                                        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                            {prodi.journal.description}
                                        </p>

                                        {/* Metadata Jurnal */}
                                        <div className="grid grid-cols-1 gap-2 border-y border-neutral-100 dark:border-neutral-800 py-3 text-xs sm:grid-cols-2 md:grid-cols-3">
                                            <div>
                                                <span className="text-muted-foreground">e-ISSN:</span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.issnOnline}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">p-ISSN:</span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.issnPrint}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Frekuensi:</span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.frequency}
                                                </span>
                                            </div>
                                            <div className="sm:col-span-2 md:col-span-3">
                                                <span className="text-muted-foreground">Editor-in-Chief:</span>{' '}
                                                <span className="font-semibold text-foreground">
                                                    {prodi.journal.chiefEditor}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Indeksasi */}
                                        <div>
                                            <p className="mb-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                                Terindeks Pada:
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {prodi.journal.indexing.map((idx) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300"
                                                    >
                                                        {idx}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* CTA Tombol OJS */}
                                        {prodi.journal.ojsUrl ? (
                                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                                <a
                                                    href={prodi.journal.ojsUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:gap-3 hover:bg-primary-strong"
                                                >
                                                    <span>Kunjungi Portal Jurnal (OJS)</span>
                                                    <ExternalLink className="size-3.5" />
                                                </a>
                                                <a
                                                    href={`${prodi.journal.ojsUrl.replace(/\/index$/, '').replace(/\/$/, '')}/about/submissions`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-5 py-2.5 text-xs font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
                                                >
                                                    <FileText className="size-3.5" />
                                                    <span>Petunjuk Penulisan / Submit Paper</span>
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="pt-2">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800 px-4 py-2 text-xs font-semibold text-muted-foreground">
                                                    Tautan Portal OJS akan segera tersedia
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    </section>

                    {/* SECTION 2: KLASTER & FOKUS RISET UNGGULAN */}
                    <section>
                        <Reveal>
                            <div className="mb-6">
                                <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                    Roadmap Penelitian
                                </p>
                                <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                    Fokus & Klaster Riset Unggulan
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Bidang-bidang penelitian prioritas yang dikembangkan oleh kelompok dosen dan mahasiswa {prodi.fullName}.
                                </p>
                            </div>
                        </Reveal>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {prodi.clusters.map((cluster, i) => (
                                <Reveal key={cluster.id} delay={0.05 * i}>
                                    <div className="flex h-full flex-col rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10">
                                        <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary font-bold">
                                            <FlaskConical className="size-5" />
                                        </div>
                                        <h3 className="text-lg font-bold tracking-tight text-foreground">
                                            {cluster.title}
                                        </h3>
                                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                            {cluster.description}
                                        </p>
                                        <div className="mt-4 flex-1 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                            <p className="mb-2 text-[11px] font-bold text-foreground uppercase tracking-wider">
                                                Topik Spesifik:
                                            </p>
                                            <ul className="space-y-1.5 text-xs text-muted-foreground">
                                                {cluster.topics.map((t) => (
                                                    <li
                                                        key={t}
                                                        className="flex items-start gap-1.5"
                                                    >
                                                        <span className="text-primary font-bold">•</span>
                                                        <span>{t}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </section>

                    {/* SECTION 3: ARTIKEL & PUBLIKASI JURNAL TERBARU */}
                    <section>
                        <Reveal>
                            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                        Hasil Riset
                                    </p>
                                    <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                        Artikel & Publikasi Jurnal Terbaru
                                    </h2>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Koleksi karya ilmiah dosen dan mahasiswa yang telah terbit di jurnal nasional dan internasional bereputasi.
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Filter Bar Publikasi */}
                        <Reveal delay={0.05}>
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
                                {/* Search */}
                                <div className="relative min-w-[240px] flex-1 sm:max-w-md">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={searchPub}
                                        onChange={(e) => setSearchPub(e.target.value)}
                                        placeholder="Cari judul artikel, nama penulis, atau jurnal..."
                                        className="h-10 w-full rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 pr-4 pl-9 text-xs outline-none focus:border-primary focus:bg-white dark:bg-neutral-900 focus:ring-1 focus:ring-primary"
                                    />
                                </div>

                                {/* Filter Tahun */}
                                <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                                    <span className="font-semibold text-muted-foreground mr-1">
                                        Tahun:
                                    </span>
                                    {publicationYears.map((yr) => (
                                        <button
                                            key={yr}
                                            onClick={() => setSelectedYear(yr)}
                                            className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                                                selectedYear === yr
                                                    ? 'bg-primary text-white shadow-sm'
                                                    : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                                            }`}
                                        >
                                            {yr}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        {/* List Publikasi */}
                        {filteredPublications.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 py-12 text-center text-sm text-muted-foreground">
                                Tidak ada publikasi yang cocok dengan pencarian atau filter tahun yang dipilih.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredPublications.map((pub, idx) => (
                                    <Reveal key={pub.id} delay={0.05 * idx}>
                                        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-sm transition-all hover:shadow-md md:p-6">
                                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
                                                        {pub.indexing}
                                                    </span>
                                                    <span className="text-xs font-semibold text-muted-foreground">
                                                        {pub.journalName} ({pub.year}) {pub.volume} {pub.issue}
                                                    </span>
                                                </div>
                                                <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                                    <Calendar className="size-3.5 text-primary" />
                                                    Tahun {pub.year}
                                                </span>
                                            </div>

                                            <h4 className="mt-3 text-base font-bold leading-snug text-foreground sm:text-lg">
                                                {pub.title}
                                            </h4>

                                            <p className="mt-2 text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                                                <User className="size-3.5 text-primary shrink-0" />
                                                <span>Penulis: {pub.authors.join(', ')}</span>
                                            </p>

                                            {/* Abstrak Collapsible */}
                                            {expandedAbstract === pub.id && (
                                                <div className="mt-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 p-4 text-xs leading-relaxed text-muted-foreground border border-neutral-200/60 dark:border-neutral-800">
                                                    <p className="font-bold text-foreground mb-1">
                                                        Abstrak:
                                                    </p>
                                                    <p>{pub.abstract}</p>
                                                </div>
                                            )}

                                            {/* Action bar */}
                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs">
                                                <button
                                                    onClick={() => toggleAbstract(pub.id)}
                                                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                                                >
                                                    <span>
                                                        {expandedAbstract === pub.id
                                                            ? 'Sembunyikan Abstrak'
                                                            : 'Baca Ringkasan Abstrak'}
                                                    </span>
                                                    <ChevronDown
                                                        className={`size-3.5 transition-transform ${
                                                            expandedAbstract === pub.id
                                                                ? 'rotate-180'
                                                                : ''
                                                        }`}
                                                    />
                                                </button>

                                                <div className="flex items-center gap-3">
                                                    <a
                                                        href={pub.doiUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
                                                    >
                                                        <span>DOI: {pub.doi}</span>
                                                        <ExternalLink className="size-3" />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </Reveal>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* SECTION 4: LABORATORIUM & FASILITAS RISET */}
                    <section>
                        <Reveal>
                            <div className="mb-6">
                                <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                    Fasilitas Riset
                                </p>
                                <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                    Laboratorium Riset {prodi.name}
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Infrastruktur laboratorium pendukung praktikum dan riset skripsi/tugas akhir mahasiswa serta penelitian dosen.
                                </p>
                            </div>
                        </Reveal>

                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {prodi.labs.map((lab, i) => (
                                <Reveal key={lab.code} delay={0.05 * i}>
                                    <div className="flex h-full flex-col rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:shadow-lg hover:shadow-primary/5">
                                        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                            <span className="font-mono text-xs font-bold text-primary">
                                                {lab.code}
                                            </span>
                                            <Building2 className="size-4 text-primary" />
                                        </div>
                                        <h3 className="mt-3 text-base font-bold text-foreground">
                                            {lab.name}
                                        </h3>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Kepala Lab:{' '}
                                            <span className="font-semibold text-foreground">
                                                {lab.head}
                                            </span>
                                        </p>
                                        <p className="mt-3 flex-1 text-xs leading-relaxed text-muted-foreground">
                                            {lab.description}
                                        </p>
                                        <div className="mt-4 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                            <p className="mb-1.5 text-[11px] font-bold text-foreground uppercase tracking-wider">
                                                Bidang Kajian:
                                            </p>
                                            <div className="flex flex-wrap gap-1">
                                                {lab.focusAreas.map((f) => (
                                                    <span
                                                        key={f}
                                                        className="rounded-full bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 text-[10px] font-semibold text-neutral-600 dark:text-neutral-400"
                                                    >
                                                        {f}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
