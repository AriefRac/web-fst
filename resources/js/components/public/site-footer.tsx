import { Link } from '@inertiajs/react';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { SiteLogo } from '@/components/public/site-logo';
import { publicNavLinks } from '@/data/navigation';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateNavLinks } from '@/i18n/core';

const mapsEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed`;

export function SiteFooter() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const navLinks = translateNavLinks(publicNavLinks, language);

    return (
        <footer className="relative mt-16 overflow-hidden border-t border-white/15 bg-gradient-to-br from-[#68429e] via-[#7c53b8] to-[#9068cc] text-white dark:from-[#3d1c63] dark:via-[#4e277a] dark:to-[#5f3591]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/25 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/15 blur-3xl"
            />

            {/* Garis aksen ungu + kuning */}
            <div className="relative z-10 flex h-1">
                <span className="flex-[3] bg-primary" />
                <span className="flex-1 bg-brand-yellow" />
            </div>

            <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 py-8 md:px-6 md:py-10 lg:grid-cols-12 lg:gap-8">
                <div className="space-y-4 lg:col-span-5">
                    <SiteLogo inverted />

                    <div className="max-w-md">
                        <div className="mb-1.5 flex items-center justify-between">
                            <p className="text-sm font-bold text-white">
                                {t('Lokasi Kampus', 'Campus Location')}
                            </p>
                            <a
                                href={site.mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-yellow transition-colors hover:text-brand-yellow/80"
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
                                className="h-28 w-full md:h-32"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                    </div>

                    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
                        <li className="flex items-center gap-2">
                            <MapPin className="size-4 shrink-0 text-brand-yellow" />
                            {site.address}
                        </li>
                        <li>
                            <a
                                href={site.phoneHref}
                                className="flex items-center gap-2 transition-colors hover:text-brand-yellow"
                            >
                                <Phone className="size-4 shrink-0 text-brand-yellow" />
                                {site.phone}
                            </a>
                        </li>
                        <li>
                            <a
                                href={`mailto:${site.email}`}
                                className="flex items-center gap-2 transition-colors hover:text-brand-yellow"
                            >
                                <Mail className="size-4 shrink-0 text-brand-yellow" />
                                {site.email}
                            </a>
                        </li>
                    </ul>
                </div>

                <div className="lg:col-span-7">
                    <p className="mb-2.5 text-sm font-bold text-white">
                        {t('Navigasi', 'Navigation')}
                    </p>
                    <ul className="grid grid-cols-2 gap-x-5 gap-y-1.5 text-sm text-white/85 sm:grid-cols-3">
                        {navLinks.map((item) => (
                            <li key={item.href}>
                                {/^https?:\/\//.test(item.href) ? (
                                    <a
                                        href={item.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="transition-colors hover:text-brand-yellow"
                                    >
                                        {item.label}
                                    </a>
                                ) : (
                                    <Link
                                        href={item.href}
                                        className="transition-colors hover:text-brand-yellow"
                                    >
                                        {item.label}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="relative z-10 border-t border-white/15 py-4 text-center text-xs text-white/75">
                © {new Date().getFullYear()} {facultyName}, {site.university}
            </div>
        </footer>
    );
}
