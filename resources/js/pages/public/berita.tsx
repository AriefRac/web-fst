import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    Layers,
    Search,
    Tag,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import {
    ServerPagination,
    type ServerPaginationMeta,
} from '@/components/public/server-pagination';
import { allPosts, categories, type PostDetail } from '@/data/news';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateCategory } from '@/i18n/core';
import { useLocalizedPosts } from '@/i18n/use-localized-content';
import { formatDate } from '@/lib/format';

const POSTS_PER_PAGE = 6;

type BeritaProps = {
    posts?: PostDetail[] | null;
    headlineId?: number | null;
    categories?: string[] | null;
    filters?: { q?: string; kategori?: string } | null;
    pagination?: ServerPaginationMeta | null;
};

export default function Berita({
    posts,
    headlineId,
    categories: dbCategories,
    filters,
    pagination,
}: BeritaProps) {
    const sourcePosts = posts ?? allPosts;
    const isServerPaginated = Boolean(pagination && pagination.lastPage > 1);
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [search, setSearch] = useState(filters?.q ?? '');
    const [activeCategory, setActiveCategory] = useState<string>(
        filters?.kategori || 'Semua',
    );
    const [page, setPage] = useState(1);

    const dynamicCategories = useMemo(
        () => [...new Set(sourcePosts.map((p) => p.category))],
        [sourcePosts],
    );
    const activeCategoriesList =
        dbCategories && dbCategories.length > 0
            ? dbCategories
            : sourcePosts === allPosts
              ? categories
              : dynamicCategories;

    function visitServer(next: { q?: string; kategori?: string; page?: number }) {
        const params: Record<string, string | number> = {};
        if (next.q && next.q.trim() !== '') params.q = next.q.trim();
        if (next.kategori && next.kategori !== 'Semua') params.kategori = next.kategori;
        if (next.page && next.page > 1) params.page = next.page;
        router.get('/berita', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    const localizedAll = useLocalizedPosts(sourcePosts, language);

    // Urutkan berita dari tanggal terbaru ke terlama
    const sortedPosts = useMemo(() => {
        return sourcePosts
            .map((raw, idx) => ({
                raw,
                localized: localizedAll[idx] ?? raw,
            }))
            .sort(
                (a, b) =>
                    new Date(b.raw.publishedAt).getTime() -
                    new Date(a.raw.publishedAt).getTime(),
            );
    }, [localizedAll, sourcePosts]);

    // Filter berdasarkan kategori dan pencarian
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return sortedPosts.filter(({ raw, localized }) => {
            const matchCat =
                activeCategory === 'Semua' || raw.category === activeCategory;
            const catTranslated = translateCategory(raw.category, language);
            const matchSearch =
                !q ||
                localized.title.toLowerCase().includes(q) ||
                localized.excerpt.toLowerCase().includes(q) ||
                raw.title.toLowerCase().includes(q) ||
                raw.category.toLowerCase().includes(q) ||
                catTranslated.toLowerCase().includes(q) ||
                localized.tags.some((tg) => tg.toLowerCase().includes(q));
            return matchCat && matchSearch;
        });
    }, [activeCategory, language, search, sortedPosts]);

    const isSearching =
        search.trim().length > 0 ||
        (isServerPaginated && (pagination?.currentPage ?? 1) > 1);

    // Pembagian konten berita:
    // 1. Berita Utama: berita ter-pin aktif (jika ada & lolos filter) atau item terbaru
    // 2. Berita Terbaru: 4 item berikutnya di samping kanan
    // 3. Berita Lainnya: item-item setelahnya dalam grid 3 kolom
    const pinnedHeadlineEntry =
        !isSearching && headlineId != null
            ? filtered.find(({ raw }) => raw.id === headlineId)
            : undefined;
    const orderedForDisplay = pinnedHeadlineEntry
        ? [
              pinnedHeadlineEntry,
              ...filtered.filter(({ raw }) => raw.id !== headlineId),
          ]
        : filtered;

    const mainPost =
        !isSearching && orderedForDisplay.length > 0
            ? orderedForDisplay[0].localized
            : null;
    const latestSidePosts =
        !isSearching && orderedForDisplay.length > 1
            ? orderedForDisplay.slice(1, 5).map((item) => item.localized)
            : [];
    const otherPosts =
        !isSearching && orderedForDisplay.length > 5
            ? orderedForDisplay.slice(5).map((item) => item.localized)
            : !isSearching
              ? []
              : orderedForDisplay.map((item) => item.localized);

    // Hitung pagination untuk Berita Lainnya (atau untuk hasil pencarian)
    const listToPaginate = isSearching
        ? filtered.map((item) => item.localized)
        : otherPosts;
    const totalPages = isServerPaginated
        ? 1
        : Math.max(1, Math.ceil(listToPaginate.length / POSTS_PER_PAGE));
    const paginatedPosts = isServerPaginated
        ? listToPaginate
        : listToPaginate.slice(
              (page - 1) * POSTS_PER_PAGE,
              page * POSTS_PER_PAGE,
          );

    function handleCategory(cat: string) {
        setActiveCategory(cat);
        setPage(1);
        if (isServerPaginated) {
            visitServer({ q: search, kategori: cat, page: 1 });
        }
    }

    function handleSearch(val: string) {
        setSearch(val);
        setPage(1);
    }

    function handleResetAll() {
        setSearch('');
        setActiveCategory('Semua');
        setPage(1);
        if (isServerPaginated || (filters?.kategori && filters.kategori !== 'Semua') || filters?.q) {
            visitServer({ q: '', kategori: 'Semua', page: 1 });
        }
    }

    function handlePageChange(newPage: number) {
        setPage(newPage);
        const el = document.getElementById('berita-lainnya');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    const allCategories = ['Semua', ...activeCategoriesList];
    const activeCategoryLabel = translateCategory(activeCategory, language);

    return (
        <>
            <Head title={`${t('Berita', 'News')} - ${facultyName}`} />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-7 sm:py-10 md:py-16 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal disableOnMobile>
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t(
                                'Warta & Informasi Terkini',
                                'Latest News & Updates',
                            )}
                        </h1>
                        <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-snug text-white/85 sm:mt-4 sm:text-base sm:leading-relaxed md:text-lg">
                            {t(
                                'Informasi terkini seputar kegiatan akademik, inovasi riset, prestasi mahasiswa, dan kerja sama strategis FST UIN Sultan Maulana Hasanuddin Banten.',
                                'Up-to-date news on academic activities, research innovations, student achievements, and strategic partnerships at FST, UIN Sultan Maulana Hasanuddin Banten.',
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
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder={t(
                                    'Cari berita berdasarkan judul, topik, atau kata kunci...',
                                    'Search news by title, topic, or keyword...',
                                )}
                                className="h-10 w-full rounded-full border border-white/20 bg-white/10 pr-10 pl-10 text-xs text-white backdrop-blur-sm transition-all outline-none placeholder:text-white/50 focus:border-brand-yellow focus:bg-white/15 focus:ring-2 focus:ring-brand-yellow/30 sm:h-12 sm:pr-12 sm:pl-11 sm:text-sm"
                            />
                            {search && (
                                <button
                                    onClick={() => handleSearch('')}
                                    title={t('Hapus pencarian', 'Clear search')}
                                    className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Filter Kategori (Sticky) */}
            <div className="sticky top-0 z-20 border-b border-border bg-background shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto">
                        {allCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategory(cat)}
                                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                                    activeCategory === cat
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'bg-muted text-foreground/80 hover:bg-primary-soft hover:text-primary'
                                }`}
                            >
                                <Tag className="size-3.5" />
                                {translateCategory(cat, language)}
                            </button>
                        ))}
                    </div>

                    {(activeCategory !== 'Semua' || isSearching) && (
                        <button
                            onClick={handleResetAll}
                            className="hidden shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:inline-flex"
                        >
                            <X className="size-3.5" />
                            {t('Reset Filter', 'Reset Filter')}
                        </button>
                    )}
                </div>
            </div>

            {/* Konten Utama */}
            <main className="min-h-[50vh] bg-muted/25 pb-20 dark:bg-background">
                {/* Status Filter / Pencarian Aktif */}
                {(activeCategory !== 'Semua' || isSearching) && (
                    <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary-soft/40 p-4">
                            <div className="flex items-center gap-2">
                                <span className="size-2 rounded-full bg-primary" />
                                <p className="text-sm text-foreground">
                                    {isSearching ? (
                                        <>
                                            {t(
                                                'Hasil pencarian untuk kata kunci',
                                                'Search results for',
                                            )}{' '}
                                            <span className="font-bold text-primary">
                                                &ldquo;{search}&rdquo;
                                            </span>
                                            {activeCategory !== 'Semua' && (
                                                <>
                                                    {' '}
                                                    {t(
                                                        'dalam kategori',
                                                        'in category',
                                                    )}{' '}
                                                    <span className="font-bold text-primary">
                                                        {activeCategoryLabel}
                                                    </span>
                                                </>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            {t(
                                                'Menampilkan kategori:',
                                                'Showing category:',
                                            )}{' '}
                                            <span className="font-bold text-primary">
                                                {activeCategoryLabel}
                                            </span>
                                        </>
                                    )}
                                    <span className="ml-2 text-xs text-muted-foreground">
                                        ({filtered.length}{' '}
                                        {t(
                                            'berita ditemukan',
                                            'articles found',
                                        )}
                                        )
                                    </span>
                                </p>
                            </div>
                            <button
                                onClick={handleResetAll}
                                className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-card px-4 py-1.5 text-xs font-semibold text-primary shadow-sm transition-all hover:bg-primary-soft hover:shadow"
                            >
                                <Layers className="size-3.5" />
                                {t('Lihat Semua Berita', 'View All News')}
                            </button>
                        </div>
                    </div>
                )}

                {/* Kondisi 1: Berita Tidak Ditemukan */}
                {filtered.length === 0 ? (
                    <div className="mx-auto max-w-md px-4 py-24 text-center">
                        <Reveal disableOnMobile>
                            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground/60">
                                <Search className="size-8" />
                            </div>
                            <h2 className="text-xl font-bold text-foreground">
                                {t(
                                    'Berita tidak ditemukan',
                                    'No articles found',
                                )}
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {t(
                                    'Tidak ada berita yang cocok dengan kata kunci atau filter yang dipilih. Silakan coba kata kunci lain.',
                                    'No articles match the selected keyword or filter. Please try another search term.',
                                )}
                            </p>
                            <button
                                onClick={handleResetAll}
                                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow transition-all hover:bg-primary/90"
                            >
                                <Layers className="size-4" />
                                {t('Lihat Semua Berita', 'View All News')}
                            </button>
                        </Reveal>
                    </div>
                ) : (
                    <>
                        {/* KONDISI DEFAULT (Tidak Sedang Mencari): TAMPILKAN 1. BERITA UTAMA & 2. BERITA TERBARU */}
                        {!isSearching && mainPost && (
                            <section className="mx-auto max-w-7xl px-4 pt-7 pb-5 md:px-6 md:pt-10 md:pb-6">
                                <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
                                    {/* 1. BERITA UTAMA (Sebelah Kiri - Ukuran Besar) */}
                                    <div className="lg:col-span-7 xl:col-span-8">
                                        <Reveal disableOnMobile>
                                            <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
                                                {/* Gambar Berita Utama Berukuran Besar */}
                                                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted sm:aspect-[16/9]">
                                                    <img
                                                        src={mainPost.thumbnail}
                                                        alt={mainPost.title}
                                                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                                        loading="eager"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 transition-opacity group-hover:opacity-50" />

                                                    {/* Label BERITA UTAMA & Kategori */}
                                                    <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                                                        <span className="inline-flex items-center rounded-full bg-brand-yellow px-3.5 py-1 text-xs font-black tracking-wider text-brand-yellow-foreground uppercase shadow-md">
                                                            {t(
                                                                'BERITA UTAMA',
                                                                'TOP STORY',
                                                            )}
                                                        </span>
                                                        <span className="inline-flex items-center rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                                                            {translateCategory(
                                                                mainPost.category,
                                                                language,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Detail Berita Utama */}
                                                <div className="flex flex-1 flex-col p-6 sm:p-8">
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground sm:text-sm">
                                                        <span className="flex items-center gap-1.5 font-semibold text-primary">
                                                            <Calendar className="size-4" />
                                                            {formatDate(
                                                                mainPost.publishedAt,
                                                                language,
                                                            )}
                                                        </span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1.5">
                                                            <Clock className="size-4" />
                                                            {
                                                                mainPost.readingTime
                                                            }{' '}
                                                            {t(
                                                                'menit baca',
                                                                'min read',
                                                            )}
                                                        </span>
                                                        {mainPost.author && (
                                                            <>
                                                                <span className="hidden sm:inline">
                                                                    •
                                                                </span>
                                                                <span className="hidden sm:inline">
                                                                    {t(
                                                                        'Oleh:',
                                                                        'By:',
                                                                    )}{' '}
                                                                    {
                                                                        mainPost.author
                                                                    }
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>

                                                    <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-3xl">
                                                        <Link
                                                            href={`/berita/${mainPost.slug}`}
                                                            className="hover:underline focus:outline-none"
                                                        >
                                                            {mainPost.title}
                                                        </Link>
                                                    </h2>

                                                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                                                        {mainPost.excerpt}
                                                    </p>

                                                    {/* Tombol Baca Selengkapnya */}
                                                    <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-5">
                                                        <Link
                                                            href={`/berita/${mainPost.slug}`}
                                                            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:gap-3 hover:bg-primary/90 hover:shadow-md"
                                                        >
                                                            <span>
                                                                {t(
                                                                    'Baca Selengkapnya',
                                                                    'Read More',
                                                                )}
                                                            </span>
                                                            <ArrowRight className="size-4" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </Reveal>
                                    </div>

                                    {/* 2. BERITA TERBARU (Sebelah Kanan - Ukuran Lebih Kecil & Vertikal) */}
                                    <div className="flex flex-col lg:col-span-5 xl:col-span-4">
                                        <Reveal disableOnMobile delay={0.1}>
                                            <div className="flex h-full flex-col rounded-3xl border border-border/80 bg-card p-6 shadow-sm">
                                                {/* Header Berita Terbaru */}
                                                <div className="mb-4 flex items-center justify-between border-b border-border/70 pb-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="size-2 animate-pulse rounded-full bg-primary" />
                                                        <h3 className="text-lg font-bold tracking-tight text-foreground md:text-xl">
                                                            {t(
                                                                'Berita Terbaru',
                                                                'Latest News',
                                                            )}
                                                        </h3>
                                                    </div>
                                                    <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                                                        {t('Terkini', 'Recent')}
                                                    </span>
                                                </div>

                                                {/* Daftar Berita Terbaru dengan Pembatas */}
                                                {latestSidePosts.length ===
                                                0 ? (
                                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                                        {t(
                                                            'Tidak ada berita terbaru lain dalam kategori ini.',
                                                            'No other recent articles in this category.',
                                                        )}
                                                    </p>
                                                ) : (
                                                    <div className="divide-y divide-border/70">
                                                        {latestSidePosts.map(
                                                            (post) => (
                                                                <Link
                                                                    key={
                                                                        post.id
                                                                    }
                                                                    href={`/berita/${post.slug}`}
                                                                    className="group flex items-start gap-3 py-3.5 transition-colors first:pt-1 last:pb-1"
                                                                >
                                                                    {/* Thumbnail Kecil */}
                                                                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-22">
                                                                        <img
                                                                            src={
                                                                                post.thumbnail
                                                                            }
                                                                            alt={
                                                                                post.title
                                                                            }
                                                                            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                            loading="lazy"
                                                                        />
                                                                    </div>

                                                                    {/* Konten Ringkas */}
                                                                    <div className="min-w-0 flex-1">
                                                                        <span className="inline-block text-[11px] font-bold tracking-wider text-primary uppercase">
                                                                            {translateCategory(
                                                                                post.category,
                                                                                language,
                                                                            )}
                                                                        </span>
                                                                        <h4 className="mt-1 line-clamp-2 text-sm leading-snug font-bold text-foreground transition-colors group-hover:text-primary">
                                                                            {
                                                                                post.title
                                                                            }
                                                                        </h4>
                                                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                                            <Calendar className="size-3 text-muted-foreground/70" />
                                                                            {formatDate(
                                                                                post.publishedAt,
                                                                                language,
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                </Link>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </Reveal>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* 3. BERITA LAINNYA & 4. BERITA ARSIP */}
                        <section
                            id="berita-lainnya"
                            className="mx-auto max-w-7xl px-4 pt-7 pb-10 md:px-6 md:pt-10 md:pb-12"
                        >
                            {/* Heading Section Berita Lainnya */}
                            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-3 sm:mb-8 sm:pb-4">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                                        {isSearching
                                            ? t(
                                                  'Daftar Berita Sesuai Pencarian',
                                                  'Matching Articles',
                                              )
                                            : activeCategory !== 'Semua'
                                              ? t(
                                                    `Berita Lainnya (${activeCategoryLabel})`,
                                                    `More Articles (${activeCategoryLabel})`,
                                                )
                                              : t(
                                                    'Berita Lainnya',
                                                    'More News',
                                                )}
                                    </h2>
                                </div>

                                <div className="flex items-center gap-3">
                                    {(activeCategory !== 'Semua' ||
                                        isSearching) && (
                                        <button
                                            onClick={handleResetAll}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                                        >
                                            <Layers className="size-3.5" />
                                            {t(
                                                'Lihat Semua Berita',
                                                'View All News',
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Grid 3 Kolom untuk Desktop (1 Kolom Mobile, 2 Kolom Tablet) */}
                            {paginatedPosts.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center">
                                    <p className="text-sm text-muted-foreground">
                                        {t(
                                            'Semua berita dalam kategori ini sudah ditampilkan pada bagian Berita Utama & Berita Terbaru di atas.',
                                            'All articles in this category are already displayed in Top Story & Latest News above.',
                                        )}
                                    </p>
                                    <button
                                        onClick={handleResetAll}
                                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
                                    >
                                        <Layers className="size-3.5" />
                                        {t(
                                            'Lihat Semua Berita',
                                            'View All News',
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {paginatedPosts.map((post, i) => (
                                        <Reveal disableOnMobile key={post.id} delay={0.05 * i}>
                                            <Link
                                                href={`/berita/${post.slug}`}
                                                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
                                            >
                                                {/* Gambar / Thumbnail dengan Kategori */}
                                                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                                                    <img
                                                        src={post.thumbnail}
                                                        alt={post.title}
                                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        loading="lazy"
                                                    />
                                                    <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground shadow-sm">
                                                        {translateCategory(
                                                            post.category,
                                                            language,
                                                        )}
                                                    </span>
                                                </div>

                                                {/* Isi Kartu */}
                                                <div className="flex flex-1 flex-col p-5">
                                                    {/* Tanggal & Estimasi Waktu */}
                                                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <Calendar className="size-3.5 text-primary" />
                                                        {formatDate(
                                                            post.publishedAt,
                                                            language,
                                                        )}
                                                        <span>•</span>
                                                        <span>
                                                            {post.readingTime}{' '}
                                                            {t(
                                                                'menit baca',
                                                                'min read',
                                                            )}
                                                        </span>
                                                    </p>

                                                    {/* Judul Berita */}
                                                    <h3 className="mt-2.5 line-clamp-2 text-base leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                                                        {post.title}
                                                    </h3>

                                                    {/* Ringkasan Berita */}
                                                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                                                        {post.excerpt}
                                                    </p>

                                                    {/* Tautan Baca Selengkapnya */}
                                                    <div className="mt-4 border-t border-border/70 pt-3">
                                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:underline">
                                                            {t(
                                                                'Baca Selengkapnya',
                                                                'Read More',
                                                            )}
                                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                                        </span>
                                                    </div>
                                                </div>
                                            </Link>
                                        </Reveal>
                                    ))}
                                </div>
                            )}

                            {/* 4. BERITA ARSIP & PAGINATION */}
                            {totalPages > 1 && (
                                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-8 sm:flex-row">
                                    <p className="text-xs text-muted-foreground">
                                        {t(
                                            'Menampilkan halaman',
                                            'Showing page',
                                        )}{' '}
                                        <span className="font-semibold text-foreground">
                                            {page}
                                        </span>{' '}
                                        {t('dari', 'of')}{' '}
                                        <span className="font-semibold text-foreground">
                                            {totalPages}
                                        </span>{' '}
                                        ({t('Total', 'Total')}{' '}
                                        {listToPaginate.length}{' '}
                                        {t('berita', 'articles')})
                                    </p>

                                    <div className="flex items-center gap-2">
                                        {/* Tombol Sebelumnya */}
                                        <button
                                            onClick={() =>
                                                handlePageChange(
                                                    Math.max(1, page - 1),
                                                )
                                            }
                                            disabled={page === 1}
                                            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                                        >
                                            <ChevronLeft className="size-4" />
                                            <span>
                                                {t('Sebelumnya', 'Previous')}
                                            </span>
                                        </button>

                                        {/* Nomor Halaman */}
                                        <div className="flex items-center gap-1">
                                            {Array.from(
                                                { length: totalPages },
                                                (_, idx) => idx + 1,
                                            ).map((p) => (
                                                <button
                                                    key={p}
                                                    onClick={() =>
                                                        handlePageChange(p)
                                                    }
                                                    className={`size-8 rounded-full text-xs font-bold transition-all ${
                                                        p === page
                                                            ? 'bg-primary text-primary-foreground shadow-sm'
                                                            : 'border border-border bg-card text-foreground hover:border-primary hover:bg-primary-soft hover:text-primary'
                                                    }`}
                                                >
                                                    {p}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Tombol Berikutnya */}
                                        <button
                                            onClick={() =>
                                                handlePageChange(
                                                    Math.min(
                                                        totalPages,
                                                        page + 1,
                                                    ),
                                                )
                                            }
                                            disabled={page === totalPages}
                                            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                                        >
                                            <span>
                                                {t('Berikutnya', 'Next')}
                                            </span>
                                            <ChevronRight className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <ServerPagination
                                pagination={pagination}
                                onPageChange={(nextPage) =>
                                    visitServer({
                                        q: search,
                                        kategori: activeCategory,
                                        page: nextPage,
                                    })
                                }
                                itemLabelId="berita"
                                itemLabelEn="articles"
                            />
                        </section>
                    </>
                )}
            </main>
        </>
    );
}
