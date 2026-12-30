import { Link, usePage } from '@inertiajs/react';
import { ExternalLink, Mail, MapPin, Phone, Users } from 'lucide-react';
import { SiteLogo } from '@/components/public/site-logo';
import { resolvePublicNavLinks } from '@/data/navigation';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { useLiveVisitors } from '@/hooks/use-live-visitors';
import { getFacultyName, translateNavLinks } from '@/i18n/core';

export function SiteFooter() {
    const { siteSettings, navStudyPrograms, onlineVisitors } = usePage().props;
    const onlineCount = useLiveVisitors('poll', onlineVisitors ?? 0);
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const navLinks = translateNavLinks(
        resolvePublicNavLinks(siteSettings?.links, navStudyPrograms),
        language,
    );

    const address = siteSettings?.address || site.address;
    const phone = siteSettings?.phone || site.phone;
    const phoneHref = siteSettings?.phoneHref || site.phoneHref;
    const email = siteSettings?.email || site.email;
    const mapsQuery = siteSettings?.mapsQuery || site.mapsQuery;
    const mapsUrl = siteSettings?.mapsUrl || site.mapsUrl;
    const mapsEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapsQuery)}&output=embed`;

    const socialItems = [
        { label: 'Instagram', href: siteSettings?.socials?.instagram },
        { label: 'YouTube', href: siteSettings?.socials?.youtube },
        { label: 'Facebook', href: siteSettings?.socials?.facebook },
        { label: 'TikTok', href: siteSettings?.socials?.tiktok },
    ].filter((s): s is { label: string; href: string } => Boolean(s.href));

    return (
        <footer className="relative mt-8 overflow-hidden border-t border-white/15 bg-[#68429e] text-white sm:mt-10 md:mt-12 dark:bg-[#3d1c63]">
            <img
                src="/images/footer-bg.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover object-[center_65%]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#68429e]/88 via-[#7c53b8]/85 to-[#9068cc]/82 dark:from-[#3d1c63]/90 dark:via-[#4e277a]/88 dark:to-[#5f3591]/85"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-yellow)_18%,transparent)_0%,transparent_70%)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,transparent_70%)]"
            />

            {/* Garis aksen ungu + kuning */}
            <div className="relative z-10 flex h-1">
                <span className="flex-[3] bg-primary" />
                <span className="flex-1 bg-brand-yellow" />
            </div>

            <div className="relative z-10 mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:px-6 sm:py-8 md:py-10 lg:grid-cols-12 lg:gap-8">
                <div className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-5">
                    <SiteLogo inverted />

                    <div className="max-w-md">
                        <div className="mb-1.5 flex items-center justify-between">
                            <p className="text-xs font-bold text-white sm:text-sm">
                                {t('Lokasi Kampus', 'Campus Location')}
                            </p>
                            <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-yellow transition-colors hover:text-brand-yellow/80 sm:text-xs"
                            >
                                {t(
                                    'Buka di Google Maps',
                                    'Open in Google Maps',
                                )}
                                <ExternalLink className="size-3" />
                            </a>
                        </div>
                        <div className="overflow-hidden rounded-xl border border-white/20 bg-card shadow-lg">
                            <iframe
                                src={mapsEmbedSrc}
                                title={t(
                                    `Peta lokasi ${facultyName}`,
                                    `Location map of ${facultyName}`,
                                )}
                                className="h-24 w-full sm:h-28 md:h-32"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                    </div>

                    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] text-white/85 sm:gap-x-4 sm:text-xs md:text-sm">
                        <li className="flex items-center gap-1 sm:gap-1.5">
                            <MapPin className="size-3 shrink-0 text-brand-yellow sm:size-3.5 md:size-4" />
                            <span>{address}</span>
                        </li>
                        <li>
                            <a
                                href={phoneHref}
                                className="flex items-center gap-1 transition-colors hover:text-brand-yellow sm:gap-1.5"
                            >
                                <Phone className="size-3 shrink-0 text-brand-yellow sm:size-3.5 md:size-4" />
                                <span>{phone}</span>
                            </a>
                        </li>
                        <li>
                            <a
                                href={`mailto:${email}`}
                                className="flex items-center gap-1 transition-colors hover:text-brand-yellow sm:gap-1.5"
                            >
                                <Mail className="size-3 shrink-0 text-brand-yellow sm:size-3.5 md:size-4" />
                                <span>{email}</span>
                            </a>
                        </li>
                    </ul>

                    {socialItems.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            {socialItems.map((item) => (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:border-brand-yellow hover:bg-brand-yellow hover:text-brand-yellow-foreground"
                                >
                                    {item.label}
                                    <ExternalLink className="size-3" />
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                <div className="min-w-0 lg:col-span-7">
                    <p className="mb-2 text-xs font-bold text-white sm:mb-2.5 sm:text-sm">
                        {t('Navigasi', 'Navigation')}
                    </p>
                    <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] leading-snug text-white/85 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-1.5 sm:text-xs md:text-sm">
                        {navLinks.map((item) => {
                            const allowWrap = /PMB|Portal Akademik/i.test(
                                item.label,
                            );
                            const linkClasses = allowWrap
                                ? 'transition-colors hover:text-brand-yellow'
                                : 'whitespace-nowrap transition-colors hover:text-brand-yellow';

                            return (
                                <li key={item.href}>
                                    {/^https?:\/\//.test(item.href) ? (
                                        <a
                                            href={item.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={linkClasses}
                                        >
                                            {item.label}
                                        </a>
                                    ) : (
                                        <Link
                                            href={item.href}
                                            className={linkClasses}
                                        >
                                            {item.label}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            <div className="relative z-10 border-t border-white/15">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-3 text-center text-[10px] leading-tight text-white/80 sm:flex-row sm:px-6 sm:py-4 sm:text-left sm:text-xs">
                    <span>
                        © {new Date().getFullYear()} {facultyName},{' '}
                        {site.university}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm lg:hidden">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                        </span>
                        <Users className="size-3.5 text-brand-yellow" />
                        <span>
                            {onlineCount.toLocaleString('id-ID')} Online
                        </span>
                    </span>
                </div>
            </div>
        </footer>
    );
}
