import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Bell,
    Calendar,
    ChevronDown,
    Download,
    FileText,
    Filter,
    Pin,
    Search,
    Sparkles,
    User,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { allAnnouncements, announcementCategories } from '@/data/announcements';
import { formatDate } from '@/lib/format';

export default function Pengumuman() {
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const filtered = useMemo(() => {
        return allAnnouncements
            .filter((item) => {
                const matchCat =
                    selectedCategory === 'Semua' ||
                    item.category === selectedCategory;
                const q = search.trim().toLowerCase();
                const matchSearch =
                    !q ||
                    item.title.toLowerCase().includes(q) ||
                    item.summary.toLowerCase().includes(q) ||
                    item.issuer.toLowerCase().includes(q);
                return matchCat && matchSearch;
            })
            .sort((a, b) => {
                // Yang di-pin tampil di atas
                if (a.isPinned && !b.isPinned) return -1;
                if (!a.isPinned && b.isPinned) return 1;
                return (
                    new Date(b.publishedAt).getTime() -
                    new Date(a.publishedAt).getTime()
                );
            });
    }, [search, selectedCategory]);

    function toggleExpand(id: number) {
        setExpandedId((prev) => (prev === id ? null : id));
    }

    return (
        <>
            <Head title="Pengumuman Resmi - FST UIN Banten" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-strong via-primary to-primary/85 py-16 md:py-24">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <Bell className="size-3.5" />
                            Papan Informasi Resmi Dekanat
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            Pengumuman Fakultas
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            Pemberitahuan resmi mengenai jadwal akademik,
                            kebijakan perkuliahan, beasiswa, dan pengumuman
                            penting civitas akademika FST.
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
                                placeholder="Cari surat edaran, beasiswa, atau pengumuman..."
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
                        {announcementCategories.map((cat) => (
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

            {/* Konten Pengumuman */}
            <main className="min-h-[50vh] bg-neutral-50/50 dark:bg-neutral-950 py-12 md:py-20">
                <div className="mx-auto max-w-4xl px-4 md:px-6">
                    {filtered.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-12 text-center">
                            <Bell className="mx-auto size-12 text-muted-foreground/40 mb-3" />
                            <h3 className="text-lg font-bold text-foreground">
                                Pengumuman tidak ditemukan
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Tidak ada pengumuman yang sesuai dengan filter atau kata kunci pencarian.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filtered.map((item, idx) => (
                                <Reveal key={item.id} delay={0.05 * idx}>
                                    <div
                                        className={`overflow-hidden rounded-3xl border bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all md:p-8 ${
                                            item.isPinned
                                                ? 'border-brand-yellow/60 shadow-md shadow-brand-yellow/5'
                                                : 'border-neutral-200/80 dark:border-neutral-800 hover:shadow-lg'
                                        }`}
                                    >
                                        {/* Header Info */}
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {item.isPinned && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-yellow px-2.5 py-0.5 text-xs font-black text-brand-yellow-foreground">
                                                        <Pin className="size-3 fill-current" />
                                                        Disematkan
                                                    </span>
                                                )}
                                                {item.priority === 'important' && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
                                                        <AlertCircle className="size-3" />
                                                        Penting
                                                    </span>
                                                )}
                                                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
                                                    {item.category}
                                                </span>
                                            </div>

                                            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <Calendar className="size-3.5 text-primary" />
                                                {formatDate(item.publishedAt)}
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
                                            <div className="mt-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 p-5 text-xs sm:text-sm leading-relaxed text-foreground border border-neutral-200/60 dark:border-neutral-800">
                                                <div
                                                    className="prose prose-sm max-w-none"
                                                    dangerouslySetInnerHTML={{
                                                        __html: item.content,
                                                    }}
                                                />
                                                <p className="mt-4 pt-3 border-t border-neutral-200/80 dark:border-neutral-800 text-xs text-muted-foreground font-semibold">
                                                    Diterbitkan oleh: {item.issuer}
                                                </p>
                                            </div>
                                        )}

                                        {/* Footer Action Bar */}
                                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                                            <button
                                                onClick={() => toggleExpand(item.id)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                                            >
                                                <span>
                                                    {expandedId === item.id
                                                        ? 'Sembunyikan Isi Surat'
                                                        : 'Baca Surat Selengkapnya'}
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
                                                            `Mengunduh lampiran resmi: ${item.attachmentName}`,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft/80 px-4 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                                                >
                                                    <Download className="size-3.5" />
                                                    <span>
                                                        Lampiran ({item.attachmentSize})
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
