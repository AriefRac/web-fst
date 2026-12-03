import { Head, Link } from '@inertiajs/react';
import { Clock, MapPin, Pin } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { HeroSlider } from '@/components/public/hero-slider';
import { PartnerMarquee } from '@/components/public/partner-marquee';
import { SectionHeading } from '@/components/public/section-heading';
import { StatsBand } from '@/components/public/stats-band';
import { StudyProgramsSection } from '@/components/public/study-programs-section';
import { YoutubeEmbed } from '@/components/public/youtube-embed';
import { Badge } from '@/components/ui/badge';
import {
    announcements,
    banners,
    headlinePost,
    latestPosts,
    studyPrograms,
    upcomingEvents,
} from '@/data/dummy';
import { partners } from '@/data/partners';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateCategory } from '@/i18n/core';
import {
    useLocalizedAnnouncementSummaries,
    useLocalizedEventSummaries,
    useLocalizedPostSummaries,
} from '@/i18n/use-localized-content';
import { dateBadge, formatDate, formatTime } from '@/lib/format';
import type { EventExecutionStatus } from '@/types/content';

function CategoryBadge({ children }: { children: string }) {
    return (
        <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            {children}
        </span>
    );
}

export default function Home() {
    const { language, t } = useLanguage();
    const localizedHeadlineList = useLocalizedPostSummaries(
        [headlinePost],
        language,
    );
    const localizedHeadline = localizedHeadlineList[0] ?? headlinePost;
    const localizedLatestPosts = useLocalizedPostSummaries(
        latestPosts,
        language,
    );
    const localizedAnnouncements = useLocalizedAnnouncementSummaries(
        announcements,
        language,
    );
    const localizedEvents = useLocalizedEventSummaries(
        upcomingEvents,
        language,
    );

    const executionLabel: Partial<Record<EventExecutionStatus, string>> = {
        postponed: t('Ditunda', 'Postponed'),
        cancelled: t('Dibatalkan', 'Cancelled'),
    };

    return (
        <>
            <Head title={t('Beranda', 'Home')} />

            <HeroSlider banners={banners} />

            <div className="flow-root dark:bg-neutral-900/60">
                <StatsBand />

                <StudyProgramsSection programs={studyPrograms} />

                {/* Headline + berita terbaru */}
                <section className="bg-muted/40 py-20 md:py-24 dark:bg-transparent">
                    <div className="mx-auto max-w-7xl px-4 md:px-6">
                        <Reveal>
                            <SectionHeading
                                eyebrow={t('Kabar Fakultas', 'Faculty News')}
                                title={t('Berita Terkini', 'Latest News')}
                                moreHref="/berita"
                            />
                        </Reveal>

                        <div className="grid gap-8 lg:grid-cols-5">
                            <Reveal className="lg:col-span-3">
                                <Link
                                    href={`/berita/${localizedHeadline.slug}`}
                                    className="group block overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-xl hover:shadow-primary/10"
                                >
                                    <div className="relative overflow-hidden">
                                        <img
                                            src={localizedHeadline.thumbnail}
                                            alt=""
                                            className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <span className="absolute top-4 left-4 rounded-full bg-brand-yellow px-3 py-1 text-xs font-bold text-brand-yellow-foreground">
                                            {t('Utama', 'Featured')}
                                        </span>
                                    </div>
                                    <div className="p-6">
                                        <CategoryBadge>
                                            {translateCategory(
                                                localizedHeadline.category,
                                                language,
                                            )}
                                        </CategoryBadge>
                                        <h3 className="mt-3 text-2xl font-bold tracking-tight text-balance transition-colors group-hover:text-primary md:text-3xl">
                                            {localizedHeadline.title}
                                        </h3>
                                        <p className="mt-3 text-muted-foreground">
                                            {localizedHeadline.excerpt}
                                        </p>
                                        <p className="mt-4 text-sm text-muted-foreground">
                                            {formatDate(
                                                localizedHeadline.publishedAt,
                                                language,
                                            )}
                                        </p>
                                    </div>
                                </Link>
                            </Reveal>

                            <Reveal
                                delay={0.1}
                                className="flex flex-col gap-4 lg:col-span-2"
                            >
                                {localizedLatestPosts.map((post) => (
                                    <Link
                                        key={post.id}
                                        href={`/berita/${post.slug}`}
                                        className="group flex gap-4 rounded-xl border bg-card p-3 transition-shadow hover:shadow-lg hover:shadow-primary/10"
                                    >
                                        <div className="w-32 shrink-0 overflow-hidden rounded-lg md:w-36">
                                            <img
                                                src={post.thumbnail}
                                                alt=""
                                                className="aspect-[4/3] size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                loading="lazy"
                                            />
                                        </div>
                                        <div className="min-w-0 py-1">
                                            <p className="text-xs font-semibold text-primary">
                                                {translateCategory(
                                                    post.category,
                                                    language,
                                                )}
                                            </p>
                                            <h4 className="mt-1 line-clamp-2 font-bold transition-colors group-hover:text-primary">
                                                {post.title}
                                            </h4>
                                            <p className="mt-2 text-xs text-muted-foreground">
                                                {formatDate(
                                                    post.publishedAt,
                                                    language,
                                                )}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </Reveal>
                        </div>
                    </div>
                </section>
            </div>

            {/* Pengumuman + agenda */}
            <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:px-6 md:py-24 lg:grid-cols-2">
                <div>
                    <Reveal>
                        <SectionHeading
                            eyebrow={t('Informasi', 'Information')}
                            title={t('Pengumuman', 'Announcements')}
                            moreHref="/pengumuman"
                        />
                    </Reveal>
                    <Reveal delay={0.08} y={16}>
                        <ul className="divide-y overflow-hidden rounded-2xl border">
                            {localizedAnnouncements.map((item) => (
                                <li key={item.id}>
                                    <Link
                                        href={`/pengumuman/${item.slug}`}
                                        className="group flex items-start gap-3 border-l-[3px] border-transparent p-4 transition-colors hover:border-brand-yellow hover:bg-primary-soft/60"
                                    >
                                        {item.isPinned ? (
                                            <Pin className="mt-0.5 size-4 shrink-0 fill-brand-yellow text-brand-yellow" />
                                        ) : (
                                            <span className="size-4 shrink-0" />
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold transition-colors group-hover:text-primary">
                                                {item.title}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {translateCategory(
                                                    item.category,
                                                    language,
                                                )}{' '}
                                                ·{' '}
                                                {formatDate(
                                                    item.publishedAt,
                                                    language,
                                                )}
                                            </p>
                                        </div>
                                        {item.priority === 'important' && (
                                            <Badge variant="destructive">
                                                {t('Penting', 'Important')}
                                            </Badge>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Reveal>
                </div>

                <div>
                    <Reveal>
                        <SectionHeading
                            eyebrow={t('Segera Hadir', 'Coming Soon')}
                            title={t('Agenda Mendatang', 'Upcoming Events')}
                            moreHref="/agenda"
                        />
                    </Reveal>
                    <Reveal delay={0.08} y={16}>
                        <ul className="flex flex-col gap-4">
                            {localizedEvents.map((event) => {
                                const badge = dateBadge(
                                    event.startsAt,
                                    language,
                                );
                                const status =
                                    executionLabel[event.executionStatus];

                                return (
                                    <li key={event.id}>
                                        <Link
                                            href={`/agenda/${event.slug}`}
                                            className="group flex gap-4 rounded-2xl border p-4 transition-shadow hover:shadow-lg hover:shadow-primary/10"
                                        >
                                            <div className="relative flex w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-primary py-2 text-primary-foreground">
                                                <span className="absolute inset-x-0 top-0 h-1 bg-brand-yellow" />
                                                <span className="text-2xl leading-none font-extrabold">
                                                    {badge.day}
                                                </span>
                                                <span className="mt-1 text-xs font-semibold uppercase">
                                                    {badge.month}
                                                </span>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <CategoryBadge>
                                                        {translateCategory(
                                                            event.category,
                                                            language,
                                                        )}
                                                    </CategoryBadge>
                                                    {status && (
                                                        <Badge variant="outline">
                                                            {status}
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="mt-1.5 font-bold transition-colors group-hover:text-primary">
                                                    {event.title}
                                                </p>
                                                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="size-3.5" />
                                                        {formatTime(
                                                            event.startsAt,
                                                            language,
                                                        )}{' '}
                                                        WIB
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="size-3.5" />
                                                        {event.venue}
                                                    </span>
                                                </p>
                                            </div>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </Reveal>
                </div>
            </section>

            {/* Video profil fakultas */}
            <section className="bg-muted/40 py-20 md:py-24 dark:bg-neutral-900/60">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    <Reveal>
                        <SectionHeading
                            align="center"
                            eyebrow={t('Kenali Kami', 'Get to Know Us')}
                            title={t(
                                'Video Profil Fakultas',
                                'Faculty Profile Video',
                            )}
                        />
                    </Reveal>
                    <Reveal delay={0.1} y={32}>
                        <div className="relative">
                            <div className="absolute -inset-3 -z-0 rounded-3xl bg-gradient-to-br from-primary/15 via-transparent to-brand-yellow/25" />
                            <div className="relative">
                                <YoutubeEmbed
                                    videoId={site.profileVideo.youtubeId}
                                    start={site.profileVideo.start}
                                    title={t(
                                        `Video Profil ${getFacultyName(language)}`,
                                        `${getFacultyName(language)} Profile Video`,
                                    )}
                                />
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Mitra kerja sama */}
            <section className="pt-20 md:pt-24">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    <Reveal>
                        <SectionHeading
                            align="center"
                            eyebrow={t('Kolaborasi', 'Collaboration')}
                            title={t(
                                'Mitra Kerja Sama',
                                'Cooperation Partners',
                            )}
                        />
                    </Reveal>
                </div>
                <Reveal delay={0.1}>
                    <PartnerMarquee partners={partners} />
                </Reveal>
            </section>
        </>
    );
}
