import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, Share2, Tag, User } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { allPosts, type PostDetail } from '@/data/news';
import { useLanguage } from '@/hooks/use-language';
import { translateCategory } from '@/i18n/core';
import { useLocalizedPosts } from '@/i18n/use-localized-content';
import { formatDate } from '@/lib/format';

type Props = {
    slug: string;
    post?: PostDetail | null;
    relatedPosts?: PostDetail[] | null;
};

export default function BeritaDetail({
    slug,
    post: initialPost,
    relatedPosts,
}: Props) {
    const { language, t } = useLanguage();

    // Ambil dari props controller atau data dummy berdasarkan slug
    const rawPost = initialPost ?? allPosts.find((p) => p.slug === slug);
    const rawRelated =
        relatedPosts ??
        (rawPost?.relatedSlugs
            ? allPosts
                  .filter((p) => rawPost.relatedSlugs!.includes(p.slug))
                  .slice(0, 3)
            : allPosts.filter((p) => p.slug !== slug).slice(0, 3));

    const [post] = useLocalizedPosts(rawPost ? [rawPost] : [], language, true);
    const related = useLocalizedPosts(rawRelated, language, false);

    if (!post) {
        return (
            <>
                <Head
                    title={t('Berita Tidak Ditemukan', 'Article Not Found')}
                />
                <section className="mx-auto max-w-2xl px-4 py-32 text-center">
                    <p className="text-6xl font-extrabold text-primary/20">
                        404
                    </p>
                    <h1 className="mt-4 text-2xl font-bold">
                        {t('Berita tidak ditemukan', 'Article not found')}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {t(
                            'Berita yang kamu cari tidak ada atau sudah dihapus.',
                            'The article you are looking for does not exist or has been removed.',
                        )}
                    </p>
                    <Link
                        href="/berita"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                        <ArrowLeft className="size-4" />
                        {t('Kembali ke Berita', 'Back to News')}
                    </Link>
                </section>
            </>
        );
    }

    return (
        <>
            <Head title={post.title} />

            {/* Breadcrumb */}
            <div className="border-b border-border bg-muted/40">
                <div className="mx-auto max-w-4xl px-4 py-2.5 md:px-6 md:py-3">
                    <nav className="flex items-center gap-1.5 text-xs text-muted-foreground sm:gap-2 sm:text-sm">
                        <Link href="/" className="hover:text-primary">
                            {t('Beranda', 'Home')}
                        </Link>
                        <span>/</span>
                        <Link href="/berita" className="hover:text-primary">
                            {t('Berita', 'News')}
                        </Link>
                        <span>/</span>
                        <span className="line-clamp-1 font-medium text-foreground">
                            {post.title}
                        </span>
                    </nav>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 md:px-6 md:py-16">
                <div className="grid gap-7 lg:grid-cols-3 lg:gap-10">
                    {/* Artikel Utama */}
                    <article className="lg:col-span-2">
                        <Reveal disableOnMobile>
                            {/* Badge Kategori */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground sm:px-3 sm:py-1 sm:text-xs">
                                    <Tag className="size-3" />
                                    {translateCategory(post.category, language)}
                                </span>
                            </div>

                            {/* Judul */}
                            <h1 className="mt-3 text-xl leading-snug font-extrabold tracking-tight text-foreground sm:mt-4 sm:text-3xl sm:leading-tight md:text-4xl">
                                {post.title}
                            </h1>

                            {/* Meta */}
                            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-muted-foreground sm:mt-4 sm:gap-x-5 sm:gap-y-2 sm:text-sm">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="size-4 text-primary" />
                                    {formatDate(post.publishedAt, language)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <User className="size-4 text-primary" />
                                    {post.author}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock className="size-4 text-primary" />
                                    {post.readingTime}{' '}
                                    {t('menit baca', 'min read')}
                                </span>
                            </div>
                        </Reveal>

                        {/* Thumbnail */}
                        <Reveal disableOnMobile delay={0.1}>
                            <div className="mt-6 overflow-hidden rounded-2xl">
                                <img
                                    src={post.thumbnail}
                                    alt={post.title}
                                    className="aspect-video w-full object-cover"
                                />
                            </div>
                        </Reveal>

                        {/* Konten artikel */}
                        <Reveal disableOnMobile delay={0.15}>
                            <div
                                className="prose prose-neutral prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-h2:mt-8 prose-h2:text-2xl prose-h2:border-l-4 prose-h2:border-brand-yellow prose-h2:pl-4 prose-p:text-foreground/80 prose-p:leading-relaxed prose-li:text-foreground/80 prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-primary-soft prose-blockquote:rounded-r-xl prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:text-foreground/80 prose-blockquote:not-italic prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline mt-8 max-w-none"
                                dangerouslySetInnerHTML={{
                                    __html: post.content,
                                }}
                            />
                        </Reveal>

                        {/* Tags */}
                        {post.tags.length > 0 && (
                            <Reveal disableOnMobile delay={0.2}>
                                <div className="mt-8 flex flex-wrap items-center gap-2 border-t pt-6">
                                    <span className="text-sm font-semibold text-muted-foreground">
                                        {t('Tag:', 'Tags:')}
                                    </span>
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
                        <Reveal disableOnMobile delay={0.25}>
                            <div className="mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
                                <Link
                                    href="/berita"
                                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-sm font-semibold hover:bg-accent"
                                >
                                    <ArrowLeft className="size-4" />
                                    {t('Kembali ke Berita', 'Back to News')}
                                </Link>
                                <button
                                    onClick={() => {
                                        if (navigator.share) {
                                            navigator.share({
                                                title: post.title,
                                                url: window.location.href,
                                            });
                                        } else {
                                            navigator.clipboard.writeText(
                                                window.location.href,
                                            );
                                        }
                                    }}
                                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                                >
                                    <Share2 className="size-4" />
                                    {t('Bagikan', 'Share')}
                                </button>
                            </div>
                        </Reveal>
                    </article>

                    {/* Sidebar */}
                    <aside className="space-y-6">
                        {/* Berita Terkait */}
                        <Reveal disableOnMobile delay={0.1}>
                            <div className="rounded-2xl border p-5">
                                <h2 className="mb-4 font-bold text-foreground">
                                    {t('Berita Terkait', 'Related Articles')}
                                </h2>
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
                                                        {translateCategory(
                                                            r.category,
                                                            language,
                                                        )}
                                                    </span>
                                                    <p className="line-clamp-2 text-sm leading-snug font-semibold transition-colors group-hover:text-primary">
                                                        {r.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {formatDate(
                                                            r.publishedAt,
                                                            language,
                                                        )}
                                                    </p>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/berita"
                                    className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-full bg-primary-soft py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                                >
                                    {t(
                                        'Lihat Semua Berita →',
                                        'View All News →',
                                    )}
                                </Link>
                            </div>
                        </Reveal>

                        {/* Kategori */}
                        <Reveal disableOnMobile delay={0.15}>
                            <div className="rounded-2xl border border-border bg-card p-5">
                                <h2 className="mb-4 font-bold text-foreground">
                                    {t('Kategori', 'Categories')}
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        'Semua',
                                        'Prestasi',
                                        'Kegiatan',
                                        'Akademik',
                                        'Kerja Sama',
                                        'Pengabdian',
                                        'Fasilitas',
                                        'Kemahasiswaan',
                                    ].map((cat) => (
                                        <Link
                                            key={cat}
                                            href={
                                                cat === 'Semua'
                                                    ? '/berita'
                                                    : `/berita?kategori=${cat}`
                                            }
                                            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                                                post.category === cat
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted hover:bg-primary-soft hover:text-primary'
                                            }`}
                                        >
                                            {translateCategory(cat, language)}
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
