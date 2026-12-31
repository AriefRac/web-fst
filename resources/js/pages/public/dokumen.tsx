import { Head, router } from '@inertiajs/react';
import {
    ChevronRight,
    Download,
    ExternalLink,
    FileText,
    Search,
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
    documents?: DocumentItem[] | null;
    categories?: string[] | null;
    filters?: { q?: string; kategori?: string } | null;
    pagination?: ServerPaginationMeta | null;
};

export default function Dokumen({
    documents,
    categories,
    filters,
    pagination,
}: DokumenProps) {
    const resolvedDocuments = documents ?? allDocuments;
    const isServerPaginated = Boolean(pagination && pagination.lastPage > 1);
    const categoryOptions =
        categories && categories.length > 0
            ? ['Semua', ...categories]
            : documentCategoriesList;
    const { language, t } = useLanguage();
    const [search, setSearch] = useState(filters?.q ?? '');
    const [selectedCategory, setSelectedCategory] = useState<string>(
        filters?.kategori || 'Semua',
    );
    const [selectedDocId, setSelectedDocId] = useState<number | null>(null);

    function visitServer(next: { q?: string; kategori?: string; page?: number }) {
        const params: Record<string, string | number> = {};
        if (next.q && next.q.trim() !== '') params.q = next.q.trim();
        if (next.kategori && next.kategori !== 'Semua') params.kategori = next.kategori;
        if (next.page && next.page > 1) params.page = next.page;
        router.get('/dokumen', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    const localizedList = useLocalizedDocuments(resolvedDocuments, language);

    const localizedDocs = useMemo(
        () =>
            resolvedDocuments.map((raw, idx) => ({
                raw,
                localized: localizedList[idx] ?? raw,
            })),
        [resolvedDocuments, localizedList],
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

    function handleDownload(doc: DocumentItem) {
        if (
            doc.downloadUrl &&
            (doc.downloadUrl.startsWith('/') ||
                doc.downloadUrl.startsWith('http://') ||
                doc.downloadUrl.startsWith('https://'))
        ) {
            window.open(doc.downloadUrl, '_blank', 'noopener,noreferrer');
            return;
        }
        alert(
            t(
                `Berkas "${doc.title}" belum dilampirkan oleh admin.`,
                `The file "${doc.title}" has not been attached by the administrator yet.`,
            ),
        );
    }

    const selectedDoc =
        selectedDocId !== null
            ? (localizedDocs.find(({ raw }) => raw.id === selectedDocId)
                  ?.localized ?? null)
            : null;

    return (
        <>
            <Head
                title={t(
                    'Unduhan Dokumen Resmi - FST UIN Banten',
                    'Official Document Downloads - FST UIN Banten',
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-7 sm:py-10 md:py-16 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal disableOnMobile>
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t('Unduhan Dokumen FST', 'FST Document Downloads')}
                        </h1>
                        <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-snug text-white/85 sm:mt-4 sm:text-base sm:leading-relaxed md:text-lg">
                            {t(
                                'Akses mudah ke formulir akademik, buku pedoman skripsi & kerja praktik, surat keputusan dekan, dan sertifikat akreditasi program studi.',
                                'Easy access to academic forms, thesis & internship handbooks, dean decrees, and study program accreditation certificates.',
                            )}
                        </p>
                    </Reveal>

                    {/* Kolom Pencarian */}
                    <Reveal disableOnMobile delay={0.1}>
                        <div className="relative mx-auto mt-4 max-w-lg sm:mt-8">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/50 sm:left-4 sm:size-5" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t(
                                    'Cari nama formulir, pedoman skripsi, atau SK...',
                                    'Search forms, thesis guidelines, or decrees...',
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

            {/* Filter Kategori Sticky */}
            <div className="sticky top-0 z-20 border-b border-border bg-background shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
                        <span className="mr-1 hidden text-xs font-bold tracking-wider text-muted-foreground uppercase sm:inline-block">
                            {t('Kategori:', 'Category:')}
                        </span>
                        {categoryOptions.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => {
                                    setSelectedCategory(cat);
                                    if (isServerPaginated) {
                                        visitServer({ q: search, kategori: cat, page: 1 });
                                    }
                                }}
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
                                if (isServerPaginated) {
                                    visitServer({ q: '', kategori: 'Semua', page: 1 });
                                }
                            }}
                            className="text-xs font-semibold text-primary hover:underline"
                        >
                            {t('Reset Filter', 'Reset Filter')}
                        </button>
                    )}
                </div>
            </div>

            {/* List Dokumen */}
            <main className="min-h-[50vh] bg-muted/25 py-6 sm:py-8 md:py-12 dark:bg-background">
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
                                const isExternal = Boolean(
                                    doc.isExternal || doc.fileType === 'LINK',
                                );
                                const isPdf = doc.fileType === 'PDF';
                                const isWord = doc.fileType === 'DOCX';
                                return (
                                    <Reveal disableOnMobile key={doc.id} delay={0.04 * idx}>
                                        <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5 sm:p-6">
                                            <div>
                                                <div className="flex items-center justify-between border-b border-border/70 pb-2.5 sm:pb-3">
                                                    <span
                                                        className={`rounded-lg px-2 py-0.5 text-[10px] font-black tracking-wider sm:px-2.5 sm:text-[11px] ${
                                                            isExternal
                                                                ? 'border border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300'
                                                                : isPdf
                                                                  ? 'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                                                                  : isWord
                                                                    ? 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300'
                                                                    : 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                        }`}
                                                    >
                                                        {isExternal
                                                            ? t('TAUTAN', 'LINK')
                                                            : doc.fileType}
                                                    </span>
                                                    {doc.fileSize && (
                                                        <span className="text-[11px] font-semibold text-muted-foreground">
                                                            {doc.fileSize}
                                                        </span>
                                                    )}
                                                </div>

                                                <span className="mt-2.5 inline-block rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase sm:mt-3">
                                                    {translateCategory(
                                                        doc.category,
                                                        language,
                                                    )}
                                                </span>

                                                <h3 className="mt-1.5 text-sm leading-snug font-bold text-foreground sm:mt-2">
                                                    {doc.title}
                                                </h3>

                                                <p className="mt-2 hidden line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:block">
                                                    {doc.description}
                                                </p>
                                            </div>

                                            <div className="mt-4 border-t border-border/70 pt-3 sm:mt-6">
                                                {/* Footer HP: Baca Selengkapnya di pojok kiri bawah + Unduh ringkas di kanan */}
                                                <div className="flex items-center justify-between gap-2 sm:hidden">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedDocId(
                                                                doc.id,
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
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDownload(doc)
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                                                    >
                                                        {isExternal ? (
                                                            <ExternalLink className="size-3" />
                                                        ) : (
                                                            <Download className="size-3" />
                                                        )}
                                                        <span>
                                                            {isExternal
                                                                ? t('Buka', 'Open')
                                                                : t(
                                                                      'Unduh',
                                                                      'Download',
                                                                  )}
                                                        </span>
                                                    </button>
                                                </div>

                                                {/* Footer Desktop/Tablet */}
                                                <div className="hidden sm:block">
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
                                                            {isExternal
                                                                ? t(
                                                                      'dibuka',
                                                                      'views',
                                                                  )
                                                                : t(
                                                                      'diunduh',
                                                                      'downloads',
                                                                  )}
                                                        </span>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDownload(doc)
                                                        }
                                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:gap-2.5 hover:bg-primary/90"
                                                    >
                                                        {isExternal ? (
                                                            <ExternalLink className="size-3.5" />
                                                        ) : (
                                                            <Download className="size-3.5" />
                                                        )}
                                                        <span>
                                                            {isExternal
                                                                ? t(
                                                                      'Buka Tautan',
                                                                      'Open Link',
                                                                  )
                                                                : t(
                                                                      'Unduh Berkas',
                                                                      'Download File',
                                                                  )}
                                                        </span>
                                                    </button>
                                                </div>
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
                            visitServer({
                                q: search,
                                kategori: selectedCategory,
                                page: nextPage,
                            })
                        }
                        itemLabelId="dokumen"
                        itemLabelEn="documents"
                    />
                </div>
            </main>

            {/* Popup Detail Dokumen (HP) */}
            <Dialog
                open={selectedDoc !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedDocId(null);
                    }
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    {selectedDoc && (
                        <>
                            <DialogHeader className="text-left">
                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                    <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-black tracking-wider text-foreground">
                                        {selectedDoc.isExternal ||
                                        selectedDoc.fileType === 'LINK'
                                            ? t('TAUTAN', 'LINK')
                                            : `${selectedDoc.fileType} · ${selectedDoc.fileSize}`}
                                    </span>
                                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
                                        {translateCategory(
                                            selectedDoc.category,
                                            language,
                                        )}
                                    </span>
                                </div>
                                <DialogTitle className="text-base leading-snug font-bold text-foreground">
                                    {selectedDoc.title}
                                </DialogTitle>
                                <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                                    {selectedDoc.description}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-2 flex items-center justify-between border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
                                <span>
                                    {t('Diperbarui:', 'Updated:')}{' '}
                                    {formatDate(
                                        selectedDoc.updatedAt,
                                        language,
                                    )}
                                </span>
                                <span>
                                    {selectedDoc.downloadCount}x{' '}
                                    {selectedDoc.isExternal ||
                                    selectedDoc.fileType === 'LINK'
                                        ? t('dibuka', 'views')
                                        : t('diunduh', 'downloads')}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleDownload(selectedDoc)}
                                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
                            >
                                {selectedDoc.isExternal ||
                                selectedDoc.fileType === 'LINK' ? (
                                    <ExternalLink className="size-4" />
                                ) : (
                                    <Download className="size-4" />
                                )}
                                <span>
                                    {selectedDoc.isExternal ||
                                    selectedDoc.fileType === 'LINK'
                                        ? t('Buka Tautan', 'Open Link')
                                        : t('Unduh Berkas', 'Download File')}
                                </span>
                            </button>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
