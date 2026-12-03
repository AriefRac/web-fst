import { Head } from '@inertiajs/react';
import { Download, FileText, FolderDown, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import {
    allDocuments,
    documentCategoriesList,
    type DocumentItem,
} from '@/data/documents';
import { useLanguage } from '@/hooks/use-language';
import { translateCategory } from '@/i18n/core';
import { useLocalizedDocuments } from '@/i18n/use-localized-content';
import { formatDate } from '@/lib/format';

type DokumenProps = {
    documents?: DocumentItem[];
};

export default function Dokumen({ documents = allDocuments }: DokumenProps) {
    const { language, t } = useLanguage();
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

    const localizedList = useLocalizedDocuments(documents, language);

    const localizedDocs = useMemo(
        () =>
            documents.map((raw, idx) => ({
                raw,
                localized: localizedList[idx] ?? raw,
            })),
        [documents, localizedList],
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return localizedDocs.filter(({ raw, localized }) => {
            const matchCat =
                selectedCategory === 'Semua' ||
                raw.category === selectedCategory;
            const catTranslated = translateCategory(raw.category, language);
            const matchSearch =
                !q ||
                localized.title.toLowerCase().includes(q) ||
                localized.description.toLowerCase().includes(q) ||
                raw.title.toLowerCase().includes(q) ||
                raw.category.toLowerCase().includes(q) ||
                catTranslated.toLowerCase().includes(q);
            return matchCat && matchSearch;
        });
    }, [language, localizedDocs, search, selectedCategory]);

    function handleDownload(doc: (typeof allDocuments)[0]) {
        alert(
            t(
                `Mengunduh berkas resmi: "${doc.title}" (${doc.fileType} - ${doc.fileSize}).`,
                `Downloading official file: "${doc.title}" (${doc.fileType} - ${doc.fileSize}).`,
            ),
        );
    }

    return (
        <>
            <Head
                title={t(
                    'Unduhan Dokumen Resmi - FST UIN Banten',
                    'Official Document Downloads - FST UIN Banten',
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-16 md:py-24 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <FolderDown className="size-3.5" />
                            {t(
                                'Pusat Repositori Berkas Resmi',
                                'Official Document Repository Center',
                            )}
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t('Unduhan Dokumen FST', 'FST Document Downloads')}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            {t(
                                'Akses mudah ke formulir akademik, buku pedoman skripsi & kerja praktik, surat keputusan dekan, dan sertifikat akreditasi program studi.',
                                'Easy access to academic forms, thesis & internship handbooks, dean decrees, and study program accreditation certificates.',
                            )}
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
                                placeholder={t(
                                    'Cari nama formulir, pedoman skripsi, atau SK...',
                                    'Search forms, thesis guidelines, or decrees...',
                                )}
                                className="h-12 w-full rounded-full border border-white/20 bg-white/10 pr-12 pl-11 text-sm text-white backdrop-blur-sm transition-all outline-none placeholder:text-white/50 focus:border-brand-yellow focus:bg-white/15 focus:ring-2 focus:ring-brand-yellow/30"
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
            <div className="sticky top-0 z-20 border-b border-border bg-background/95 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
                        <span className="mr-1 hidden text-xs font-bold tracking-wider text-muted-foreground uppercase sm:inline-block">
                            {t('Kategori:', 'Category:')}
                        </span>
                        {documentCategoriesList.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                                    selectedCategory === cat
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'bg-muted text-foreground/75 hover:bg-accent'
                                }`}
                            >
                                {translateCategory(cat, language)}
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
                            {t('Reset Filter', 'Reset Filter')}
                        </button>
                    )}
                </div>
            </div>

            {/* List Dokumen */}
            <main className="min-h-[50vh] bg-muted/25 py-12 md:py-20 dark:bg-background">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    <div className="mb-6 flex items-center justify-between">
                        <p className="text-xs font-semibold text-muted-foreground">
                            {t('Menampilkan', 'Showing')}{' '}
                            <span className="font-bold text-foreground">
                                {filtered.length} {t('dokumen', 'documents')}
                            </span>{' '}
                            {t(
                                'tersedia untuk diunduh',
                                'available for download',
                            )}
                        </p>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
                            <FileText className="mx-auto mb-3 size-12 text-muted-foreground/40" />
                            <h3 className="text-lg font-bold text-foreground">
                                {t(
                                    'Dokumen tidak ditemukan',
                                    'No documents found',
                                )}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t(
                                    'Silakan gunakan kata kunci pencarian yang lain atau pilih kategori Semua.',
                                    'Please try another search keyword or select the All category.',
                                )}
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map(({ localized: doc }, idx) => {
                                const isPdf = doc.fileType === 'PDF';
                                const isWord = doc.fileType === 'DOCX';
                                return (
                                    <Reveal key={doc.id} delay={0.04 * idx}>
                                        <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
                                            <div>
                                                <div className="flex items-center justify-between border-b border-border/70 pb-3">
                                                    <span
                                                        className={`rounded-lg px-2.5 py-0.5 text-[11px] font-black tracking-wider ${
                                                            isPdf
                                                                ? 'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                                                                : isWord
                                                                  ? 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300'
                                                                  : 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                        }`}
                                                    >
                                                        {doc.fileType}
                                                    </span>
                                                    <span className="text-[11px] font-semibold text-muted-foreground">
                                                        {doc.fileSize}
                                                    </span>
                                                </div>

                                                <span className="mt-3 inline-block rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
                                                    {translateCategory(
                                                        doc.category,
                                                        language,
                                                    )}
                                                </span>

                                                <h3 className="mt-2 text-sm leading-snug font-bold text-foreground">
                                                    {doc.title}
                                                </h3>

                                                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                    {doc.description}
                                                </p>
                                            </div>

                                            <div className="mt-6 border-t border-border/70 pt-3">
                                                <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
                                                    <span>
                                                        {t(
                                                            'Diperbarui:',
                                                            'Updated:',
                                                        )}{' '}
                                                        {formatDate(
                                                            doc.updatedAt,
                                                            language,
                                                        )}
                                                    </span>
                                                    <span>
                                                        {doc.downloadCount}x{' '}
                                                        {t(
                                                            'diunduh',
                                                            'downloads',
                                                        )}
                                                    </span>
                                                </div>

                                                <button
                                                    onClick={() =>
                                                        handleDownload(doc)
                                                    }
                                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:gap-2.5 hover:bg-primary/90"
                                                >
                                                    <Download className="size-3.5" />
                                                    <span>
                                                        {t(
                                                            'Unduh Berkas',
                                                            'Download File',
                                                        )}
                                                    </span>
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
