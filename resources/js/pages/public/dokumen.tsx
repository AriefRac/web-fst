import { Head } from '@inertiajs/react';
import {
    Calendar,
    Download,
    FileCheck,
    FileSpreadsheet,
    FileText,
    Filter,
    FolderDown,
    Search,
    Sparkles,
    Tag,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { allDocuments, documentCategoriesList } from '@/data/documents';

export default function Dokumen() {
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

    const filtered = useMemo(() => {
        return allDocuments.filter((doc) => {
            const matchCat =
                selectedCategory === 'Semua' || doc.category === selectedCategory;
            const q = search.trim().toLowerCase();
            const matchSearch =
                !q ||
                doc.title.toLowerCase().includes(q) ||
                doc.description.toLowerCase().includes(q) ||
                doc.category.toLowerCase().includes(q);
            return matchCat && matchSearch;
        });
    }, [search, selectedCategory]);

    function handleDownload(doc: (typeof allDocuments)[0]) {
        alert(
            `Mengunduh berkas resmi: "${doc.title}" (${doc.fileType} - ${doc.fileSize}).`,
        );
    }

    return (
        <>
            <Head title="Unduhan Dokumen Resmi - FST UIN Banten" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-strong via-primary to-primary/85 py-16 md:py-24">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <FolderDown className="size-3.5" />
                            Pusat Repositori Berkas Resmi
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            Unduhan Dokumen FST
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            Akses mudah ke formulir akademik, buku pedoman
                            skripsi & kerja praktik, surat keputusan dekan, dan
                            sertifikat akreditasi program studi.
                        </p>
                    </Reveal>

                    {/* Kolom Pencarian */}
                    <Reveal delay={0.1}>
                        <div className="relative mx-auto mt-8 max-w-lg">
                            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-white/50" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama formulir, pedoman skripsi, atau SK..."
                                className="h-12 w-full rounded-full border border-white/20 bg-white/10 pr-12 pl-11 text-sm text-white placeholder:text-white/50 backdrop-blur-sm outline-none transition-all focus:border-brand-yellow focus:bg-white dark:focus:bg-neutral-900/15 focus:ring-2 focus:ring-brand-yellow/30"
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

            {/* Filter Kategori Sticky */}
            <div className="sticky top-0 z-20 border-b bg-white/95 dark:bg-neutral-950/90 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                        <span className="mr-1 text-xs font-bold text-muted-foreground uppercase tracking-wider hidden sm:inline-block">
                            Kategori:
                        </span>
                        {documentCategoriesList.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                                    selectedCategory === cat
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/70 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {(selectedCategory !== 'Semua' || search) && (
                        <button
                            onClick={() => {
                                setSelectedCategory('Semua');
                                setSearch('');
                            }}
                            className="text-xs font-semibold text-primary hover:underline"
                        >
                            Reset Filter
                        </button>
                    )}
                </div>
            </div>

            {/* List Dokumen */}
            <main className="min-h-[50vh] bg-neutral-50/50 dark:bg-neutral-950 py-12 md:py-20">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    <div className="mb-6 flex items-center justify-between">
                        <p className="text-xs font-semibold text-muted-foreground">
                            Menampilkan{' '}
                            <span className="font-bold text-foreground">
                                {filtered.length} dokumen
                            </span>{' '}
                            tersedia untuk diunduh
                        </p>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-12 text-center">
                            <FileText className="mx-auto size-12 text-muted-foreground/40 mb-3" />
                            <h3 className="text-lg font-bold text-foreground">
                                Dokumen tidak ditemukan
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Silakan gunakan kata kunci pencarian yang lain atau pilih kategori Semua.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map((doc, idx) => {
                                const isPdf = doc.fileType === 'PDF';
                                const isWord = doc.fileType === 'DOCX';
                                return (
                                    <Reveal key={doc.id} delay={0.04 * idx}>
                                        <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
                                            <div>
                                                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                                    <span
                                                        className={`rounded-lg px-2.5 py-0.5 text-[11px] font-black tracking-wider ${
                                                            isPdf
                                                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                                                : isWord
                                                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        }`}
                                                    >
                                                        {doc.fileType}
                                                    </span>
                                                    <span className="text-[11px] font-semibold text-muted-foreground">
                                                        {doc.fileSize}
                                                    </span>
                                                </div>

                                                <span className="mt-3 inline-block rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary uppercase tracking-wide">
                                                    {doc.category}
                                                </span>

                                                <h3 className="mt-2 text-sm font-bold leading-snug text-foreground">
                                                    {doc.title}
                                                </h3>

                                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                                                    {doc.description}
                                                </p>
                                            </div>

                                            <div className="mt-6 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                                <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
                                                    <span>Diperbarui: {doc.updatedAt}</span>
                                                    <span>{doc.downloadCount}x diunduh</span>
                                                </div>

                                                <button
                                                    onClick={() => handleDownload(doc)}
                                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-primary-strong hover:gap-2.5"
                                                >
                                                    <Download className="size-3.5" />
                                                    <span>Unduh Berkas</span>
                                                </button>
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
