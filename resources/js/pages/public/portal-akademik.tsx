import { Head } from '@inertiajs/react';
import { ArrowRight, ExternalLink, Globe, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { portalTautan } from '@/data/layanan';
import { site } from '@/data/site';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { localizePortalTautan } from '@/i18n/collections';
import { getFacultyName } from '@/i18n/core';
import type { ServicePortalProp } from '@/pages/public/layanan-administrasi';

type Props = {
    portals?: ServicePortalProp[] | null;
};

export default function PortalAkademik({ portals }: Props) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [search, setSearch] = useState('');

    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en' || !portals) return [];
        const entries: AutoTranslateEntry[] = [];
        for (const portal of portals) {
            if (!portal.nameEn) {
                entries.push({
                    key: `portal:${portal.id}:name`,
                    text: portal.name,
                });
            }
            if (!portal.descriptionEn) {
                entries.push({
                    key: `portal:${portal.id}:desc`,
                    text: portal.description,
                });
            }
        }
        return entries;
    }, [language, portals]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    const localizedPortals = portals
        ? portals.map((portal) => ({
              id: portal.id,
              name:
                  language === 'en'
                      ? portal.nameEn ||
                        autoMap[`portal:${portal.id}:name`] ||
                        portal.name
                      : portal.name,
              description:
                  language === 'en'
                      ? portal.descriptionEn ||
                        autoMap[`portal:${portal.id}:desc`] ||
                        portal.description
                      : portal.description,
              url: portal.url,
          }))
        : localizePortalTautan(portalTautan, language).map((portal, idx) => ({
              id: idx + 1,
              name: portal.name,
              description: portal.description,
              url: portal.url,
          }));

    const filteredPortals = localizedPortals.filter((portal) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            portal.name.toLowerCase().includes(q) ||
            portal.description.toLowerCase().includes(q)
        );
    });

    return (
        <>
            <Head
                title={t(
                    'Portal Akademik & Kemahasiswaan - FST UIN Banten',
                    'Academic & Student Portals - FST UIN Banten',
                )}
            />

            <PageHeader
                eyebrow={t('Akademik', 'Academics')}
                title={t(
                    'Portal Akademik & Kemahasiswaan',
                    'Academic & Student Portals',
                )}
                description={t(
                    `Akses terpusat ke berbagai sistem informasi akademik, kemahasiswaan, perpustakaan digital, dan layanan kampus di lingkungan ${facultyName} ${site.university}.`,
                    `Centralized access to academic information systems, student portals, digital library, and campus platforms of ${facultyName}, ${site.university}.`,
                )}
                decoration="dna-emblem"
                variant="home-hero"
            />

            <main className="min-h-[55vh] bg-muted/25 py-7 sm:py-10 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* Kolom Pencarian */}
                    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                            {t(
                                `Menampilkan ${filteredPortals.length} portal layanan`,
                                `Showing ${filteredPortals.length} portals`,
                            )}
                        </p>
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t(
                                    'Cari portal akademik...',
                                    'Search academic portal...',
                                )}
                                className="h-10 w-full rounded-full border border-border bg-card pr-9 pl-10 text-xs text-foreground shadow-xs transition-all outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    {filteredPortals.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
                            <Globe className="mx-auto mb-3 size-12 text-muted-foreground/40" />
                            <h2 className="text-lg font-bold text-foreground">
                                {t(
                                    'Portal tidak ditemukan',
                                    'No portals found',
                                )}
                            </h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t(
                                    'Belum ada portal yang sesuai dengan pencarian Anda.',
                                    'No portals match your search query.',
                                )}
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-3.5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredPortals.map((portal, idx) => (
                                <Reveal
                                    disableOnMobile
                                    key={portal.id}
                                    delay={0.05 * idx}
                                    className="h-full"
                                >
                                    <a
                                        href={portal.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex h-full flex-col justify-between rounded-2xl border border-primary/25 bg-gradient-to-br from-primary-soft to-primary-soft/75 p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:from-primary-soft hover:to-primary/15 hover:shadow-xl hover:shadow-primary/15 sm:p-6 dark:border-primary/35 dark:from-primary/25 dark:to-primary/10"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary sm:text-lg">
                                                    {portal.name}
                                                </h2>
                                                <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                                            </div>
                                            <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground sm:mt-2 sm:text-xs sm:leading-relaxed">
                                                {portal.description}
                                            </p>
                                        </div>
                                        <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-primary">
                                            <span>
                                                {t(
                                                    'Buka Portal',
                                                    'Open Portal',
                                                )}
                                            </span>
                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </a>
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
