import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    Layers,
    Search,
    Sparkles,
    Tag,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { SectionHeading } from '@/components/public/section-heading';
import { allPosts, categories } from '@/data/news';
import { formatDate } from '@/lib/format';

const POSTS_PER_PAGE = 6;

export default function Berita() {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>('Semua');
    const [page, setPage] = useState(1);

    // Urutkan berita dari tanggal terbaru ke terlama
    const sortedPosts = useMemo(() => {
        return [...allPosts].sort(
            (a, b) =>
                new Date(b.publishedAt).getTime() -
                new Date(a.publishedAt).getTime(),
        );
    }, []);

    // Filter berdasarkan kategori dan pencarian
    const filtered = useMemo(() => {
        return sortedPosts.filter((p) => {
            const matchCat =
                activeCategory === 'Semua' || p.category === activeCategory;
            const q = search.trim().toLowerCase();
            const matchSearch =
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.excerpt.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)));
            return matchCat && matchSearch;
        });
    }, [sortedPosts, search, activeCategory]);

    const isSearching = search.trim().length > 0;

    // Pembagian konten berita:
    // 1. Berita Utama: item pertama
    // 2. Berita Terbaru: 4 item berikutnya di samping kanan
    // 3. Berita Lainnya: item-item setelahnya dalam grid 3 kolom
    const mainPost = !isSearching && filtered.length > 0 ? filtered[0] : null;
    const latestSidePosts =
        !isSearching && filtered.length > 1 ? filtered.slice(1, 5) : [];
    const otherPosts =
        !isSearching && filtered.length > 5
            ? filtered.slice(5)
            : !isSearching
              ? []
              : filtered;

    // Hitung pagination untuk Berita Lainnya (atau untuk hasil pencarian)
    const listToPaginate = isSearching ? filtered : otherPosts;
    const totalPages = Math.max(
        1,
        Math.ceil(listToPaginate.length / POSTS_PER_PAGE),
    );
    const paginatedPosts = listToPaginate.slice(
        (page - 1) * POSTS_PER_PAGE,
        page * POSTS_PER_PAGE,
    );

    function handleCategory(cat: string) {
        setActiveCategory(cat);
        setPage(1);
    }

    function handleSearch(val: string) {
        setSearch(val);
        setPage(1);
    }

    function handleResetAll() {
        setSearch('');
        setActiveCategory('Semua');
        setPage(1);
    }

    function handlePageChange(newPage: number) {
        setPage(newPage);
        const el = document.getElementById('berita-lainnya');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    const allCategories = ['Semua', ...categories];

    return (
        <>
            <Head title="Berita - Fakultas Sains dan Teknologi" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-strong via-primary to-primary/85 py-16 md:py-24">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />
                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-brand-yellow uppercase">
                            Kabar Fakultas Sains & Teknologi
                        </p>
                        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            Warta & Informasi Terkini
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            Informasi terkini seputar kegiatan akademik,
                            inovasi riset, prestasi mahasiswa, dan kerja sama
                            strategis FST UIN Sultan Maulana Hasanuddin Banten.
                        </p>
                    </Reveal>

                    {/* Kolom Pencarian */}
                    <Reveal delay={0.1}>
                        <div className="relative mx-auto mt-8 max-w-lg">
                            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-white/50" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Cari berita berdasarkan judul, topik, atau kata kunci..."
                                className="h-12 w-full rounded-full border border-white/20 bg-white/10 pr-12 pl-11 text-sm text-white placeholder:text-white/50 backdrop-blur-sm outline-none transition-all focus:border-brand-yellow focus:bg-white dark:focus:bg-neutral-900/15 focus:ring-2 focus:ring-brand-yellow/30"
                            />
                            {search && (
                                <button
                                    onClick={() => handleSearch('')}
                                    title="Hapus pencarian"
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
            <div className="sticky top-0 z-20 border-b bg-white/95 dark:bg-neutral-950/90 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <div className="flex flex-1 items-center gap-2 overflow-x-auto no-scrollbar">
                        {allCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategory(cat)}
                                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                                    activeCategory === cat
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-primary-soft hover:text-primary'
                                }`}
                            >
                                <Tag className="size-3.5" />
                                {cat}
                            </button>
                        ))}
                    </div>

                    {(activeCategory !== 'Semua' || isSearching) && (
                        <button
                            onClick={handleResetAll}
                            className="hidden shrink-0 items-center gap-1 rounded-full border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:inline-flex"
                        >
                            <X className="size-3.5" />
                            Reset Filter
                        </button>
                    )}
                </div>
            </div>

            {/* Konten Utama */}
            <main className="min-h-[50vh] bg-neutral-50/50 dark:bg-neutral-950 pb-20">
                {/* Status Filter / Pencarian Aktif */}
                {(activeCategory !== 'Semua' || isSearching) && (
                    <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary-soft/40 p-4">
                            <div className="flex items-center gap-2">
                                <span className="size-2 rounded-full bg-primary" />
                                <p className="text-sm text-foreground">
                                    {isSearching ? (
                                        <>
                                            Hasil pencarian untuk kata kunci{' '}
                                            <span className="font-bold text-primary">
                                                &ldquo;{search}&rdquo;
                                            </span>
                                            {activeCategory !== 'Semua' && (
                                                <>
                                                    {' '}
                                                    dalam kategori{' '}
                                                    <span className="font-bold text-primary">
                                                        {activeCategory}
                                                    </span>
                                                </>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            Menampilkan kategori:{' '}
                                            <span className="font-bold text-primary">
                                                {activeCategory}
                                            </span>
                                        </>
                                    )}
                                    <span className="ml-2 text-xs text-muted-foreground">
                                        ({filtered.length} berita ditemukan)
                                    </span>
                                </p>
                            </div>
                            <button
                                onClick={handleResetAll}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-primary shadow-sm transition-all hover:bg-primary-soft hover:shadow border border-primary/20"
                            >
                                <Layers className="size-3.5" />
                                Lihat Semua Berita
                            </button>
                        </div>
                    </div>
                )}

                {/* Kondisi 1: Berita Tidak Ditemukan */}
                {filtered.length === 0 ? (
                    <div className="mx-auto max-w-md px-4 py-24 text-center">
                        <Reveal>
                            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-muted-foreground/60">
                                <Search className="size-8" />
                            </div>
                            <h2 className="text-xl font-bold text-foreground">
                                Berita tidak ditemukan
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Tidak ada berita yang cocok dengan kata kunci
                                atau filter yang dipilih. Silakan coba kata
                                kunci lain.
                            </p>
                            <button
                                onClick={handleResetAll}
                                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow transition-all hover:bg-primary-strong"
                            >
                                <Layers className="size-4" />
                                Lihat Semua Berita
                            </button>
                        </Reveal>
                    </div>
                ) : (
                    <>
                        {/* KONDISI DEFAULT (Tidak Sedang Mencari): TAMPILKAN 1. BERITA UTAMA & 2. BERITA TERBARU */}
                        {!isSearching && mainPost && (
                            <section className="mx-auto max-w-7xl px-4 pt-10 pb-6 md:px-6 md:pt-12 md:pb-8">
                                <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
                                    {/* 1. BERITA UTAMA (Sebelah Kiri - Ukuran Besar) */}
                                    <div className="lg:col-span-7 xl:col-span-8">
                                        <Reveal>
                                            <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
                                                {/* Gambar Berita Utama Berukuran Besar */}
                                                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 sm:aspect-[16/9]">
                                                    <img
                                                        src={mainPost.thumbnail}
                                                        alt={mainPost.title}
                                                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                                        loading="eager"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 transition-opacity group-hover:opacity-50" />

                                                    {/* Label BERITA UTAMA & Kategori */}
                                                    <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow px-3.5 py-1 text-xs font-black tracking-wider text-brand-yellow-foreground uppercase shadow-md">
                                                            <Sparkles className="size-3.5" />
                                                            BERITA UTAMA
                                                        </span>
                                                        <span className="inline-flex items-center rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                                                            {mainPost.category}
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
                                                            )}
                                                        </span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1.5">
                                                            <Clock className="size-4" />
                                                            {mainPost.readingTime}{' '}
                                                            menit baca
                                                        </span>
                                                        {mainPost.author && (
                                                            <>
                                                                <span className="hidden sm:inline">
                                                                    •
                                                                </span>
                                                                <span className="hidden sm:inline">
                                                                    Oleh:{' '}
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

                                                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base line-clamp-3">
                                                        {mainPost.excerpt}
                                                    </p>

                                                    {/* Tombol Baca Selengkapnya */}
                                                    <div className="mt-6 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 pt-5">
                                                        <Link
                                                            href={`/berita/${mainPost.slug}`}
                                                            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:gap-3 hover:bg-primary-strong hover:shadow-md"
                                                        >
                                                            <span>
                                                                Baca
                                                                Selengkapnya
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
                                        <Reveal delay={0.1}>
                                            <div className="flex h-full flex-col rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm">
                                                {/* Header Berita Terbaru */}
                                                <div className="mb-4 flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="size-2 rounded-full bg-primary animate-pulse" />
                                                        <h3 className="text-lg font-bold tracking-tight text-foreground md:text-xl">
                                                            Berita Terbaru
                                                        </h3>
                                                    </div>
                                                    <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                                                        Terkini
                                                    </span>
                                                </div>

                                                {/* Daftar Berita Terbaru dengan Pembatas */}
                                                {latestSidePosts.length ===
                                                0 ? (
                                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                                        Tidak ada berita terbaru
                                                        lain dalam kategori ini.
                                                    </p>
                                                ) : (
                                                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                                                        {latestSidePosts.map(
                                                            (post) => (
                                                                <Link
                                                                    key={
                                                                        post.id
                                                                    }
                                                                    href={`/berita/${post.slug}`}
                                                                    className="group flex items-start gap-3 py-3.5 first:pt-1 last:pb-1 transition-colors"
                                                                >
                                                                    {/* Thumbnail Kecil */}
                                                                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800 sm:size-22">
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
                                                                            {
                                                                                post.category
                                                                            }
                                                                        </span>
                                                                        <h4 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                                                                            {
                                                                                post.title
                                                                            }
                                                                        </h4>
                                                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                                            <Calendar className="size-3 text-muted-foreground/70" />
                                                                            {formatDate(
                                                                                post.publishedAt,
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
                            className="mx-auto max-w-7xl px-4 pt-10 pb-16 md:px-6 md:pt-14 md:pb-24"
                        >
                            {/* Heading Section Berita Lainnya */}
                            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800 pb-4">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                        {isSearching
                                            ? 'Hasil Temuan'
                                            : 'Arsip & Informasi'}
                                    </p>
                                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                        {isSearching
                                            ? 'Daftar Berita Sesuai Pencarian'
                                            : activeCategory !== 'Semua'
                                              ? `Berita Lainnya (${activeCategory})`
                                              : 'Berita Lainnya'}
                                    </h2>
                                </div>

                                <div className="flex items-center gap-3">
                                    {(activeCategory !== 'Semua' ||
                                        isSearching) && (
                                        <button
                                            onClick={handleResetAll}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                                        >
                                            <Layers className="size-3.5" />
                                            Lihat Semua Berita
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Grid 3 Kolom untuk Desktop (1 Kolom Mobile, 2 Kolom Tablet) */}
                            {paginatedPosts.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 py-14 text-center">
                                    <p className="text-sm text-muted-foreground">
                                        Semua berita dalam kategori ini sudah
                                        ditampilkan pada bagian Berita Utama &
                                        Berita Terbaru di atas.
                                    </p>
                                    <button
                                        onClick={handleResetAll}
                                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-strong"
                                    >
                                        <Layers className="size-3.5" />
                                        Lihat Semua Berita
                                    </button>
                                </div>
                            ) : (
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {paginatedPosts.map((post, i) => (
                                        <Reveal key={post.id} delay={0.05 * i}>
                                            <Link
                                                href={`/berita/${post.slug}`}
                                                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
                                            >
                                                {/* Gambar / Thumbnail dengan Kategori */}
                                                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                                                    <img
                                                        src={post.thumbnail}
                                                        alt={post.title}
                                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        loading="lazy"
                                                    />
                                                    <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground shadow-sm">
                                                        {post.category}
                                                    </span>
                                                </div>

                                                {/* Isi Kartu */}
                                                <div className="flex flex-1 flex-col p-5">
                                                    {/* Tanggal & Estimasi Waktu */}
                                                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <Calendar className="size-3.5 text-primary" />
                                                        {formatDate(
                                                            post.publishedAt,
                                                        )}
                                                        <span>•</span>
                                                        <span>
                                                            {post.readingTime}{' '}
                                                            menit baca
                                                        </span>
                                                    </p>

                                                    {/* Judul Berita */}
                                                    <h3 className="mt-2.5 line-clamp-2 text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                                                        {post.title}
                                                    </h3>

                                                    {/* Ringkasan Berita */}
                                                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                                                        {post.excerpt}
                                                    </p>

                                                    {/* Tautan Baca Selengkapnya */}
                                                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:underline">
                                                            Baca Selengkapnya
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
                                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-neutral-200/60 dark:border-neutral-800 pt-8 sm:flex-row">
                                    <p className="text-xs text-muted-foreground">
                                        Menampilkan halaman{' '}
                                        <span className="font-semibold text-foreground">
                                            {page}
                                        </span>{' '}
                                        dari{' '}
                                        <span className="font-semibold text-foreground">
                                            {totalPages}
                                        </span>{' '}
                                        (Total {listToPaginate.length} berita)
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
                                            className="inline-flex items-center gap-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                                        >
                                            <ChevronLeft className="size-4" />
                                            <span>Sebelumnya</span>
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
                                                            : 'border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-foreground hover:border-primary hover:bg-primary-soft hover:text-primary'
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
                                            className="inline-flex items-center gap-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                                        >
                                            <span>Berikutnya</span>
                                            <ChevronRight className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </>
    );
}
