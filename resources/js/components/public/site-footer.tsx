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
        <footer className="mt-24 border-t bg-muted/40 dark:bg-neutral-900/60">
            {/* Garis aksen ungu + kuning */}
            <div className="flex h-1">
                <span className="flex-[3] bg-primary" />
                <span className="flex-1 bg-brand-yellow" />
            </div>

            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:px-6 lg:grid-cols-12 lg:gap-12">
                <div className="space-y-6 lg:col-span-7">
                    <SiteLogo />

                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <p className="text-sm font-bold text-primary-strong">
                                {t('Lokasi Kampus', 'Campus Location')}
                            </p>
                            <a
                                href={site.mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-strong"
                            >
                                {t(
                                    'Buka di Google Maps',
                                    'Open in Google Maps',
                                )}
                                <ExternalLink className="size-3" />
                            </a>
                        </div>
                        <div className="overflow-hidden rounded-xl border bg-card">
                            <iframe
                                src={mapsEmbedSrc}
                                title={t(
                                    `Peta lokasi ${facultyName}`,
                                    `Location map of ${facultyName}`,
                                )}
                                className="h-52 w-full md:h-56"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                    </div>

                    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
                        <li className="flex items-center gap-2">
                            <MapPin className="size-4 shrink-0 text-primary" />
                            {site.address}
                        </li>
                        <li>
                            <a
                                href={site.phoneHref}
                                className="flex items-center gap-2 hover:text-primary"
                            >
                                <Phone className="size-4 shrink-0 text-primary" />
                                {site.phone}
                            </a>
                        </li>
                        <li>
                            <a
                                href={`mailto:${site.email}`}
                                className="flex items-center gap-2 hover:text-primary"
                            >
                                <Mail className="size-4 shrink-0 text-primary" />
                                {site.email}
                            </a>
                        </li>
                    </ul>
                </div>

                <div className="lg:col-span-5">
                    <p className="mb-4 text-sm font-bold text-primary-strong">
                        {t('Navigasi', 'Navigation')}
                    </p>
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
                        {navLinks.map((item) => (
                            <li key={item.href}>
                                {/^https?:\/\//.test(item.href) ? (
                                    <a
                                        href={item.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="transition-colors hover:text-primary"
                                    >
                                        {item.label}
                                    </a>
                                ) : (
                                    <Link
                                        href={item.href}
                                        className="transition-colors hover:text-primary"
                                    >
                                        {item.label}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="border-t py-6 text-center text-xs text-muted-foreground">
                © {new Date().getFullYear()} {facultyName}, {site.university}
            </div>
        </footer>
    );
}
