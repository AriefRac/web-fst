import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, Share2, Tag, User } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { allPosts } from '@/data/news';
import { formatDate } from '@/lib/format';

type Props = {
    slug: string;
};

export default function BeritaDetail({ slug }: Props) {
    // Ambil dari data dummy berdasarkan slug (nanti diganti props dari controller)
    const post = allPosts.find((p) => p.slug === slug);
    const related = post?.relatedSlugs
        ? allPosts.filter((p) => post.relatedSlugs!.includes(p.slug)).slice(0, 3)
        : allPosts.filter((p) => p.slug !== slug).slice(0, 3);

    if (!post) {
        return (
            <>
                <Head title="Berita Tidak Ditemukan" />
                <section className="mx-auto max-w-2xl px-4 py-32 text-center">
                    <p className="text-6xl font-extrabold text-primary/20">404</p>
                    <h1 className="mt-4 text-2xl font-bold">Berita tidak ditemukan</h1>
                    <p className="mt-2 text-muted-foreground">
                        Berita yang kamu cari tidak ada atau sudah dihapus.
                    </p>
                    <Link
                        href="/berita"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-strong"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Berita
                    </Link>
                </section>
            </>
        );
    }

    return (
        <>
            <Head title={post.title} />

            {/* Breadcrumb */}
            <div className="border-b bg-neutral-50 dark:bg-neutral-800/60">
                <div className="mx-auto max-w-4xl px-4 py-3 md:px-6">
                    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link href="/" className="hover:text-primary">Beranda</Link>
                        <span>/</span>
                        <Link href="/berita" className="hover:text-primary">Berita</Link>
                        <span>/</span>
                        <span className="line-clamp-1 text-foreground font-medium">{post.title}</span>
                    </nav>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16">
                <div className="grid gap-10 lg:grid-cols-3">

                    {/* Artikel Utama */}
                    <article className="lg:col-span-2">
                        <Reveal>
                            {/* Badge Kategori */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                                    <Tag className="size-3" />
                                    {post.category}
                                </span>
                            </div>

                            {/* Judul */}
                            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl">
                                {post.title}
                            </h1>

                            {/* Meta */}
                            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="size-4 text-primary" />
                                    {formatDate(post.publishedAt)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <User className="size-4 text-primary" />
                                    {post.author}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock className="size-4 text-primary" />
                                    {post.readingTime} menit baca
                                </span>
                            </div>
                        </Reveal>

                        {/* Thumbnail */}
                        <Reveal delay={0.1}>
                            <div className="mt-6 overflow-hidden rounded-2xl">
                                <img
                                    src={post.thumbnail}
                                    alt={post.title}
                                    className="aspect-video w-full object-cover"
                                />
                            </div>
                        </Reveal>

                        {/* Konten artikel */}
                        <Reveal delay={0.15}>
                            <div
                                className="prose prose-neutral mt-8 max-w-none
                                    prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground
                                    prose-h2:mt-8 prose-h2:text-2xl prose-h2:border-l-4 prose-h2:border-brand-yellow prose-h2:pl-4
                                    prose-p:text-foreground/80 prose-p:leading-relaxed
                                    prose-li:text-foreground/80
                                    prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-primary-soft prose-blockquote:rounded-r-xl prose-blockquote:py-1 prose-blockquote:px-4
                                    prose-blockquote:text-foreground/80 prose-blockquote:not-italic
                                    prose-strong:text-foreground
                                    prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
                                dangerouslySetInnerHTML={{ __html: post.content }}
                            />
                        </Reveal>

                        {/* Tags */}
                        {post.tags.length > 0 && (
                            <Reveal delay={0.2}>
                                <div className="mt-8 flex flex-wrap items-center gap-2 border-t pt-6">
                                    <span className="text-sm font-semibold text-muted-foreground">Tag:</span>
                                    {post.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-primary/20 bg-primary-soft px-3 py-0.5 text-xs font-semibold text-primary"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </Reveal>
                        )}

                        {/* Tombol Bagikan & Kembali */}
                        <Reveal delay={0.25}>
                            <div className="mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
                                <Link
                                    href="/berita"
                                    className="inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold hover:bg-neutral-50 dark:bg-neutral-800/60"
                                >
                                    <ArrowLeft className="size-4" />
                                    Kembali ke Berita
                                </Link>
                                <button
                                    onClick={() => {
                                        if (navigator.share) {
                                            navigator.share({ title: post.title, url: window.location.href });
                                        } else {
                                            navigator.clipboard.writeText(window.location.href);
                                        }
                                    }}
                                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-strong"
                                >
                                    <Share2 className="size-4" />
                                    Bagikan
                                </button>
                            </div>
                        </Reveal>
                    </article>

                    {/* Sidebar */}
                    <aside className="space-y-6">
                        {/* Berita Terkait */}
                        <Reveal delay={0.1}>
                            <div className="rounded-2xl border p-5">
                                <h2 className="mb-4 font-bold text-foreground">Berita Terkait</h2>
                                <ul className="flex flex-col gap-4">
                                    {related.map((r) => (
                                        <li key={r.id}>
                                            <Link
                                                href={`/berita/${r.slug}`}
                                                className="group flex gap-3"
                                            >
                                                <div className="size-16 shrink-0 overflow-hidden rounded-lg">
                                                    <img
                                                        src={r.thumbnail}
                                                        alt={r.title}
                                                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                        loading="lazy"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <span className="text-xs font-semibold text-primary">
                                                        {r.category}
                                                    </span>
                                                    <p className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-primary">
                                                        {r.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {formatDate(r.publishedAt)}
                                                    </p>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/berita"
                                    className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-full bg-primary-soft py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white transition-colors"
                                >
                                    Lihat Semua Berita →
                                </Link>
                            </div>
                        </Reveal>

                        {/* Kategori */}
                        <Reveal delay={0.15}>
                            <div className="rounded-2xl border p-5">
                                <h2 className="mb-4 font-bold text-foreground">Kategori</h2>
                                <div className="flex flex-wrap gap-2">
                                    {['Semua', 'Prestasi', 'Kegiatan', 'Akademik', 'Kerja Sama', 'Pengabdian', 'Fasilitas', 'Kemahasiswaan'].map((cat) => (
                                        <Link
                                            key={cat}
                                            href={cat === 'Semua' ? '/berita' : `/berita?kategori=${cat}`}
                                            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                                                post.category === cat
                                                    ? 'bg-primary text-white'
                                                    : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-primary-soft hover:text-primary'
                                            }`}
                                        >
                                            {cat}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                    </aside>
                </div>
            </div>
        </>
    );
}
