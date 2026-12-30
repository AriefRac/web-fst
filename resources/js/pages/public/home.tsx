import { Head, Link, usePage } from '@inertiajs/react';
import { Bell, Clock, MapPin, Pin } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { HeroSlider } from '@/components/public/hero-slider';
import { PartnerMarquee } from '@/components/public/partner-marquee';
import { SectionHeading } from '@/components/public/section-heading';
import { StatsBand } from '@/components/public/stats-band';
import { YoutubeEmbed } from '@/components/public/youtube-embed';
import { Badge } from '@/components/ui/badge';
import {
    announcements as dummyAnnouncements,
    banners as dummyBanners,
    headlinePost as dummyHeadlinePost,
    latestPosts as dummyLatestPosts,
    upcomingEvents as dummyUpcomingEvents,
} from '@/data/dummy';
import { partners as dummyPartners, type Partner } from '@/data/partners';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateCategory } from '@/i18n/core';
import {
    useLocalizedAnnouncementSummaries,
    useLocalizedEventSummaries,
    useLocalizedPostSummaries,
} from '@/i18n/use-localized-content';
import { dateBadge, formatDate, formatTime } from '@/lib/format';
import type {
    AnnouncementSummary,
    Banner,
    EventExecutionStatus,
    EventSummary,
    PostSummary,
} from '@/types/content';

function CategoryBadge({ children }: { children: string }) {
    return (
        <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            {children}
        </span>
    );
}

type HomeProps = {
    banners?: Banner[] | null;
    headlinePost?: PostSummary | null;
    latestPosts?: PostSummary[] | null;
    announcements?: AnnouncementSummary[] | null;
    upcomingEvents?: EventSummary[] | null;
    partners?: Partner[] | null;
    homeStats?: {
        lecturerCount?: number | null;
        studentCount?: number | null;
        studyProgramCount?: number | null;
        partnerCount?: number | null;
    } | null;
};

export default function Home({
    banners,
    headlinePost,
    latestPosts,
    announcements,
    upcomingEvents,
    partners,
    homeStats,
}: HomeProps) {
    const { siteSettings } = usePage().props;
    const heroBanners = banners ?? dummyBanners;
    const resolvedHeadline =
        headlinePost === undefined ? dummyHeadlinePost : headlinePost;
    const resolvedLatest = latestPosts ?? dummyLatestPosts;
    const resolvedAnnouncements =
        announcements && announcements.length > 0
            ? announcements
            : dummyAnnouncements;
    const resolvedEvents =
        upcomingEvents !== undefined && upcomingEvents !== null
            ? upcomingEvents
            : dummyUpcomingEvents;
    const resolvedPartners =
        partners && partners.length > 0 ? partners : dummyPartners;
    const youtubeVideoId =
        siteSettings?.profileVideo?.youtubeId || site.profileVideo.youtubeId;
    const { language, t } = useLanguage();
    const localizedHeadlineList = useLocalizedPostSummaries(
        resolvedHeadline ? [resolvedHeadline] : [],
        language,
    );
    const localizedHeadline = localizedHeadlineList[0] ?? null;
    const localizedLatestPosts = useLocalizedPostSummaries(
        resolvedLatest,
        language,
    );
    const localizedAnnouncements = useLocalizedAnnouncementSummaries(
        resolvedAnnouncements,
        language,
    );
    const latestAnnouncement = localizedAnnouncements.reduce<
        (typeof localizedAnnouncements)[number] | null
    >((latest, item) => {
        if (!latest) return item;
        const itemTime = Date.parse(item.publishedAt) || 0;
        const latestTime = Date.parse(latest.publishedAt) || 0;
        if (itemTime > latestTime) return item;
        if (itemTime === latestTime && Number(item.id) > Number(latest.id)) {
            return item;
        }
        return latest;
    }, null);
    const latestAnnouncementId = latestAnnouncement?.id ?? null;
    const localizedEvents = useLocalizedEventSummaries(
        resolvedEvents,
        language,
    );

    const executionLabel: Partial<Record<EventExecutionStatus, string>> = {
        postponed: t('Ditunda', 'Postponed'),
        cancelled: t('Dibatalkan', 'Cancelled'),
    };

    return (
        <>
            <Head title={t('Beranda', 'Home')} />

            <HeroSlider banners={heroBanners} />

            <StatsBand
                lecturerCount={homeStats?.lecturerCount ?? undefined}
                studentCount={
                    homeStats?.studentCount ??
                    siteSettings?.studentCount ??
                    undefined
                }
                studyProgramCount={homeStats?.studyProgramCount ?? undefined}
                partnerCount={
                    homeStats?.partnerCount ?? resolvedPartners.length
                }
            />

            {/* Headline + berita terbaru */}
            <section className="bg-muted/40 py-8 sm:py-10 md:mt-14 md:pt-14 md:pb-12 lg:mt-18 dark:bg-neutral-900/60">
                    <div className="mx-auto max-w-7xl px-4 md:px-6">
                        <Reveal>
                            <SectionHeading
                                eyebrow={t('Kabar Fakultas', 'Faculty News')}
                                title={t('Berita Terkini', 'Latest News')}
                                moreHref="/berita"
                            />
                        </Reveal>

                        {localizedHeadline && (
                            <div className="grid grid-cols-1 gap-1.5 lg:h-[440px] lg:grid-cols-2 xl:h-[470px]">
                                <Reveal disableOnMobile className="lg:h-full">
                                    <Link
                                        href={`/berita/${localizedHeadline.slug}`}
                                        className="group relative block aspect-[4/3] w-full overflow-hidden bg-neutral-900 sm:aspect-[16/10] lg:aspect-auto lg:h-full"
                                    >
                                        <img
                                            src={localizedHeadline.thumbnail}
                                            alt=""
                                            className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-opacity duration-300 group-hover:from-black/95"
                                        />
                                        <div className="relative z-10 flex size-full flex-col justify-end p-4 sm:p-6">
                                            <span className="inline-flex w-fit items-center bg-primary px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-primary-foreground uppercase sm:text-[11px] lg:bg-black/75 lg:text-white">
                                                {translateCategory(
                                                    localizedHeadline.category,
                                                    language,
                                                )}
                                            </span>
                                            <h3 className="mt-2 line-clamp-3 text-lg leading-snug font-extrabold tracking-tight text-balance text-white sm:text-2xl lg:text-[26px]">
                                                {localizedHeadline.title}
                                            </h3>
                                            <p className="mt-1.5 text-xs font-medium text-white/85 sm:mt-2 sm:text-sm">
                                                {formatDate(
                                                    localizedHeadline.publishedAt,
                                                    language,
                                                )}
                                            </p>
                                        </div>
                                    </Link>
                                </Reveal>

                                <Reveal
                                    disableOnMobile
                                    delay={0.1}
                                    className="min-w-0 lg:h-full"
                                >
                                    <div
                                        aria-label={t(
                                            'Berita Pendamping',
                                            'More News',
                                        )}
                                        className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto scroll-smooth [scrollbar-width:none] lg:grid lg:h-full lg:grid-cols-2 lg:grid-rows-2 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
                                    >
                                        {localizedLatestPosts
                                            .slice(0, 4)
                                            .map((post) => (
                                                <Link
                                                    key={post.id}
                                                    href={`/berita/${post.slug}`}
                                                    className="group relative block aspect-[4/3] w-[74%] shrink-0 snap-start overflow-hidden bg-neutral-900 sm:w-[48%] lg:aspect-auto lg:h-full lg:w-full"
                                                >
                                                    <img
                                                        src={post.thumbnail}
                                                        alt=""
                                                        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        loading="lazy"
                                                        decoding="async"
                                                    />
                                                    <div
                                                        aria-hidden="true"
                                                        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent transition-opacity duration-300 group-hover:from-black/95"
                                                    />
                                                    <div className="relative z-10 flex size-full flex-col justify-end p-3.5 sm:p-4">
                                                        <span className="inline-flex w-fit items-center bg-black/75 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase sm:text-[10px]">
                                                            {translateCategory(
                                                                post.category,
                                                                language,
                                                            )}
                                                        </span>
                                                        <h4 className="mt-1.5 line-clamp-3 text-sm leading-snug font-bold text-white sm:text-base lg:text-sm xl:text-base">
                                                            {post.title}
                                                        </h4>
                                                    </div>
                                                </Link>
                                            ))}
                                    </div>
                                </Reveal>
                            </div>
                        )}
                    </div>
                </section>

            {/* Pengumuman + agenda */}
            <section className="mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:py-10 md:gap-10 md:px-6 md:py-12 lg:grid-cols-2">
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
                            {localizedAnnouncements.map((item) => {
                                const isLatest =
                                    item.id === latestAnnouncementId;

                                return (
                                    <li key={item.id}>
                                        <Link
                                            href={`/pengumuman/${item.slug}`}
                                            className="group flex items-stretch border-l-[3px] border-transparent transition-colors hover:border-brand-yellow hover:bg-primary-soft/60"
                                        >
                                            <div className="flex min-w-0 flex-1 items-center gap-3 p-3 sm:gap-3.5 sm:p-4">
                                                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-primary-soft/60 sm:size-14">
                                                    {item.thumbnail ? (
                                                        <img
                                                            src={item.thumbnail}
                                                            alt={item.title}
                                                            loading="lazy"
                                                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <Bell className="size-5 text-primary/70" />
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs leading-snug font-semibold transition-colors group-hover:text-primary sm:text-sm md:text-base">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground sm:text-xs">
                                                        {item.isPinned && (
                                                            <Pin className="size-3 shrink-0 fill-brand-yellow text-brand-yellow" />
                                                        )}
                                                        <span>
                                                            {translateCategory(
                                                                item.category,
                                                                language,
                                                            )}{' '}
                                                            ·{' '}
                                                            {formatDate(
                                                                item.publishedAt,
                                                                language,
                                                            )}
                                                        </span>
                                                    </p>
                                                </div>
                                                {item.priority ===
                                                    'important' && (
                                                    <Badge
                                                        variant="destructive"
                                                        className="shrink-0"
                                                    >
                                                        {t(
                                                            'Penting',
                                                            'Important',
                                                        )}
                                                    </Badge>
                                                )}
                                            </div>
                                            {isLatest && (
                                                <div
                                                    className="flex w-7 shrink-0 items-center justify-center bg-gradient-to-b from-amber-300 via-brand-yellow to-amber-500 px-1 py-1.5 shadow-inner sm:w-8"
                                                    aria-label={t(
                                                        'Terbaru',
                                                        'Latest',
                                                    )}
                                                >
                                                    <span
                                                        className="text-[9px] font-extrabold tracking-[0.12em] text-amber-950 uppercase select-none sm:text-[10px]"
                                                        style={{
                                                            writingMode:
                                                                'vertical-rl',
                                                        }}
                                                    >
                                                        {t('TERBARU', 'LATEST')}
                                                    </span>
                                                </div>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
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
                        <ul className="flex flex-col gap-3 sm:gap-4">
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
                                            className="group flex gap-3 rounded-2xl border p-3 transition-shadow hover:shadow-lg hover:shadow-primary/10 sm:gap-4 sm:p-4"
                                        >
                                            <div className="relative flex w-13 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-primary py-1.5 text-primary-foreground sm:w-16 sm:py-2">
                                                <span className="absolute inset-x-0 top-0 h-1 bg-brand-yellow" />
                                                <span className="text-xl leading-none font-extrabold sm:text-2xl">
                                                    {badge.day}
                                                </span>
                                                <span className="mt-0.5 text-[10px] font-semibold uppercase sm:mt-1 sm:text-xs">
                                                    {badge.month}
                                                </span>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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
                                                <p className="mt-1 text-xs leading-snug font-bold transition-colors group-hover:text-primary sm:mt-1.5 sm:text-sm md:text-base">
                                                    {event.title}
                                                </p>
                                                <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground sm:gap-x-3 sm:gap-y-1 sm:text-sm">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="size-3 sm:size-3.5" />
                                                        {formatTime(
                                                            event.startsAt,
                                                            language,
                                                        )}{' '}
                                                        WIB
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="size-3 sm:size-3.5" />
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
            <section className="bg-muted/40 py-8 sm:py-10 md:py-12 dark:bg-neutral-900/60">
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
                    <Reveal delay={0.1} y={24}>
                        <YoutubeEmbed
                            videoId={youtubeVideoId}
                            start={site.profileVideo.start}
                            title={t(
                                `Video Profil ${getFacultyName(language)}`,
                                `${getFacultyName(language)} Profile Video`,
                            )}
                        />
                    </Reveal>
                </div>
            </section>

            {/* Mitra kerja sama */}
            <section className="pt-8 sm:pt-10 md:pt-12">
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
                    <PartnerMarquee partners={resolvedPartners} />
                </Reveal>
            </section>
        </>
    );
}
