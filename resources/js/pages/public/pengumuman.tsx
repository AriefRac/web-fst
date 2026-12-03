import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Bell,
    Calendar,
    ChevronDown,
    Download,
    Pin,
    Search,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import {
    allAnnouncements,
    announcementCategories,
    type AnnouncementItem,
} from '@/data/announcements';
import { useLanguage } from '@/hooks/use-language';
import { translateCategory } from '@/i18n/core';
import { useLocalizedAnnouncements } from '@/i18n/use-localized-content';
import { formatDate } from '@/lib/format';

type PengumumanProps = {
    announcements?: AnnouncementItem[];
};

export default function Pengumuman({
    announcements = allAnnouncements,
}: PengumumanProps) {
    const { language, t } = useLanguage();
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const localizedList = useLocalizedAnnouncements(announcements, language);

    const localizedAnnouncements = useMemo(
        () =>
            announcements.map((raw, idx) => ({
                raw,
                localized: localizedList[idx] ?? raw,
            })),
        [announcements, localizedList],
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return localizedAnnouncements
            .filter(({ raw, localized }) => {
                const matchCat =
                    selectedCategory === 'Semua' ||
                    raw.category === selectedCategory;
                const matchSearch =
                    !q ||
                    localized.title.toLowerCase().includes(q) ||
                    localized.summary.toLowerCase().includes(q) ||
                    localized.issuer.toLowerCase().includes(q) ||
                    raw.title.toLowerCase().includes(q);
                return matchCat && matchSearch;
            })
            .sort((a, b) => {
                // Yang di-pin tampil di atas
                if (a.raw.isPinned && !b.raw.isPinned) return -1;
                if (!a.raw.isPinned && b.raw.isPinned) return 1;
                return (
                    new Date(b.raw.publishedAt).getTime() -
                    new Date(a.raw.publishedAt).getTime()
                );
            });
    }, [localizedAnnouncements, search, selectedCategory]);

    function toggleExpand(id: number) {
        setExpandedId((prev) => (prev === id ? null : id));
    }

    return (
        <>
            <Head
                title={t(
                    'Pengumuman Resmi - FST UIN Banten',
                    'Official Announcements - FST UIN Banten',
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-16 md:py-24 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <Bell className="size-3.5" />
                            {t(
                                'Papan Informasi Resmi Dekanat',
                                "Dean's Official Notice Board",
                            )}
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t('Pengumuman Fakultas', 'Faculty Announcements')}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            {t(
                                'Pemberitahuan resmi mengenai jadwal akademik, kebijakan perkuliahan, beasiswa, dan pengumuman penting civitas akademika FST.',
                                'Official notices on academic schedules, lecture policies, scholarships, and important updates for the FST academic community.',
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
                                    'Cari surat edaran, beasiswa, atau pengumuman...',
                                    'Search circulars, scholarships, or notices...',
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
                        {announcementCategories.map((cat) => (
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

            {/* Konten Pengumuman */}
            <main className="min-h-[50vh] bg-muted/25 py-12 md:py-20 dark:bg-background">
                <div className="mx-auto max-w-4xl px-4 md:px-6">
                    {filtered.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
                            <Bell className="mx-auto mb-3 size-12 text-muted-foreground/40" />
                            <h3 className="text-lg font-bold text-foreground">
                                {t(
                                    'Pengumuman tidak ditemukan',
                                    'No announcements found',
                                )}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t(
                                    'Tidak ada pengumuman yang sesuai dengan filter atau kata kunci pencarian.',
                                    'No announcements match your active filter or search query.',
                                )}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filtered.map(({ localized: item }, idx) => (
                                <Reveal key={item.id} delay={0.05 * idx}>
                                    <div
                                        className={`overflow-hidden rounded-3xl border bg-card p-6 shadow-sm transition-all md:p-8 ${
                                            item.isPinned
                                                ? 'border-brand-yellow/60 shadow-md shadow-brand-yellow/5'
                                                : 'border-border/80 hover:shadow-lg'
                                        }`}
                                    >
                                        {/* Header Info */}
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {item.isPinned && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-yellow px-2.5 py-0.5 text-xs font-black text-brand-yellow-foreground">
                                                        <Pin className="size-3 fill-current" />
                                                        {t(
                                                            'Disematkan',
                                                            'Pinned',
                                                        )}
                                                    </span>
                                                )}
                                                {item.priority ===
                                                    'important' && (
                                                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                                                        <AlertCircle className="size-3" />
                                                        {t(
                                                            'Penting',
                                                            'Important',
                                                        )}
                                                    </span>
                                                )}
                                                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
                                                    {translateCategory(
                                                        item.category,
                                                        language,
                                                    )}
                                                </span>
                                            </div>

                                            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <Calendar className="size-3.5 text-primary" />
                                                {formatDate(
                                                    item.publishedAt,
                                                    language,
                                                )}
                                            </span>
                                        </div>

                                        {/* Judul & Ringkasan */}
                                        <h2 className="mt-4 text-lg font-extrabold tracking-tight text-foreground sm:text-xl md:text-2xl">
                                            {item.title}
                                        </h2>

                                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                            {item.summary}
                                        </p>

                                        {/* Isi Lengkap Expandable */}
                                        {expandedId === item.id && (
                                            <div className="mt-4 rounded-2xl border border-border/70 bg-muted/40 p-5 text-xs leading-relaxed text-foreground sm:text-sm">
                                                <div
                                                    className="prose prose-sm dark:prose-invert max-w-none"
                                                    dangerouslySetInnerHTML={{
                                                        __html: item.content,
                                                    }}
                                                />
                                                <p className="mt-4 border-t border-border/70 pt-3 text-xs font-semibold text-muted-foreground">
                                                    {t(
                                                        'Diterbitkan oleh:',
                                                        'Issued by:',
                                                    )}{' '}
                                                    {item.issuer}
                                                </p>
                                            </div>
                                        )}

                                        {/* Footer Action Bar */}
                                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                                            <button
                                                onClick={() =>
                                                    toggleExpand(item.id)
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                                            >
                                                <span>
                                                    {expandedId === item.id
                                                        ? t(
                                                              'Sembunyikan Isi Surat',
                                                              'Hide Full Notice',
                                                          )
                                                        : t(
                                                              'Baca Surat Selengkapnya',
                                                              'Read Full Notice',
                                                          )}
                                                </span>
                                                <ChevronDown
                                                    className={`size-3.5 transition-transform ${
                                                        expandedId === item.id
                                                            ? 'rotate-180'
                                                            : ''
                                                    }`}
                                                />
                                            </button>

                                            {item.attachmentName && (
                                                <button
                                                    onClick={() =>
                                                        alert(
                                                            t(
                                                                `Mengunduh lampiran resmi: ${item.attachmentName}`,
                                                                `Downloading official attachment: ${item.attachmentName}`,
                                                            ),
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft/80 px-4 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                                                >
                                                    <Download className="size-3.5" />
                                                    <span>
                                                        {t(
                                                            'Lampiran',
                                                            'Attachment',
                                                        )}{' '}
                                                        ({item.attachmentSize})
                                                    </span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
