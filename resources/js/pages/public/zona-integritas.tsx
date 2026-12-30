import { Head } from '@inertiajs/react';
import { ScrollText, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { pilarZonaIntegritas } from '@/data/layanan';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { localizePilarZonaIntegritas } from '@/i18n/collections';
import { getFacultyName } from '@/i18n/core';
import { parseGDriveUrl } from '@/lib/gdrive';
import { cn } from '@/lib/utils';

export type IntegrityZoneCharterProp = {
    title: string;
    titleEn?: string | null;
    content: string;
    contentEn?: string | null;
    signatory: string;
    signatoryEn?: string | null;
    documentUrl?: string | null;
};

export type IntegrityZonePillarProp = {
    id?: number;
    number: string;
    title: string;
    titleEn?: string | null;
    desc: string;
    descEn?: string | null;
};

type ZonaIntegritasProps = {
    charter?: IntegrityZoneCharterProp | null;
    pillars?: IntegrityZonePillarProp[] | null;
};

export default function ZonaIntegritas({
    charter,
    pillars,
}: ZonaIntegritasProps) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [isCharterModalOpen, setIsCharterModalOpen] = useState(false);

    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];

        if (charter) {
            if (!charter.titleEn && charter.title) {
                entries.push({ key: 'iz:charter:title', text: charter.title });
            }
            if (!charter.contentEn && charter.content) {
                entries.push({
                    key: 'iz:charter:content',
                    text: charter.content,
                });
            }
            if (!charter.signatoryEn && charter.signatory) {
                entries.push({
                    key: 'iz:charter:signatory',
                    text: charter.signatory,
                });
            }
        }

        if (pillars) {
            for (const pillar of pillars) {
                const k = pillar.id ?? pillar.number;
                if (!pillar.titleEn && pillar.title) {
                    entries.push({
                        key: `iz:pillar:${k}:title`,
                        text: pillar.title,
                    });
                }
                if (!pillar.descEn && pillar.desc) {
                    entries.push({
                        key: `iz:pillar:${k}:desc`,
                        text: pillar.desc,
                    });
                }
            }
        }

        return entries;
    }, [charter, language, pillars]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    const localizedPilars = pillars
        ? pillars.map((pillar) => {
              const k = pillar.id ?? pillar.number;
              return {
                  number: pillar.number,
                  title:
                      language === 'en'
                          ? pillar.titleEn ||
                            autoMap[`iz:pillar:${k}:title`] ||
                            pillar.title
                          : pillar.title,
                  desc:
                      language === 'en'
                          ? pillar.descEn ||
                            autoMap[`iz:pillar:${k}:desc`] ||
                            pillar.desc
                          : pillar.desc,
              };
          })
        : localizePilarZonaIntegritas(pilarZonaIntegritas, language);

    const charterTitle = charter
        ? language === 'en'
            ? charter.titleEn || autoMap['iz:charter:title'] || charter.title
            : charter.title
        : t(
              `Maklumat Pelayanan ${facultyName}`,
              `Public Service Charter – ${facultyName}`,
          );

    const charterContent = charter
        ? language === 'en'
            ? charter.contentEn ||
              autoMap['iz:charter:content'] ||
              charter.content
            : charter.content
        : t(
              'Dengan ini, kami pimpinan dan seluruh civitas akademika Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten menyatakan sanggup menyelenggarakan pelayanan publik sesuai standar pelayanan yang telah ditetapkan, dan apabila tidak menepati janji ini, kami siap menerima sanksi sesuai ketentuan peraturan perundang-undangan.',
              'We, the leadership and entire academic community of the Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten, hereby pledge to deliver public services in accordance with established service standards, and should we fail to uphold this commitment, we stand ready to accept sanctions pursuant to applicable laws and regulations.',
          );

    const charterSignatory = charter
        ? language === 'en'
            ? charter.signatoryEn ||
              autoMap['iz:charter:signatory'] ||
              charter.signatory
            : charter.signatory
        : t(
              'Dekan & Jajaran Pimpinan FST UIN Banten',
              'Dean & Leadership Board, FST UIN Banten',
          );

    const charterDocumentUrl = charter?.documentUrl?.trim() || null;
    const gdriveParsed = charterDocumentUrl
        ? parseGDriveUrl(charterDocumentUrl)
        : null;
    const isPdfDocument = charterDocumentUrl
        ? /\.pdf($|\?)/i.test(charterDocumentUrl)
        : false;

    return (
        <>
            <Head
                title={t(
                    `Zona Integritas - ${facultyName}`,
                    `Integrity Zone - ${facultyName}`,
                )}
            />

            <PageHeader
                eyebrow={t('Tata Kelola', 'Governance')}
                title={t('Zona Integritas', 'Integrity Zone')}
                description={t(
                    `Komitmen ${facultyName} UIN Sultan Maulana Hasanuddin Banten dalam mewujudkan tata kelola pemerintahan yang bersih, transparan, akuntabel, dan bebas dari praktik korupsi.`,
                    `The commitment of ${facultyName}, UIN Sultan Maulana Hasanuddin Banten to realizing clean, transparent, accountable, and corruption-free institutional governance.`,
                )}
                decoration="building"
            />

            <main className="bg-muted/25 py-7 sm:py-9 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-7xl space-y-7 px-4 sm:space-y-9 md:px-6">
                    {/* Maklumat Pelayanan */}
                    <Reveal>
                        <div
                            className={cn(
                                'relative rounded-2xl border border-border border-t-4 border-t-brand-yellow bg-card p-4 text-center shadow-sm sm:p-6 md:p-8',
                                charterDocumentUrl && 'pb-12 sm:pb-10',
                            )}
                        >
                            <h2 className="text-lg leading-snug font-black text-amber-600 sm:text-2xl md:text-3xl dark:text-brand-yellow">
                                {charterTitle}
                            </h2>
                            <p className="mx-auto mt-2.5 max-w-3xl text-xs leading-relaxed text-foreground/80 italic sm:mt-4 sm:text-sm md:text-base">
                                &ldquo;{charterContent}&rdquo;
                            </p>
                            <p className="mt-3 text-[11px] font-bold text-primary sm:mt-5 sm:text-xs">
                                {charterSignatory}
                            </p>

                            {charterDocumentUrl && (
                                <button
                                    type="button"
                                    onClick={() => setIsCharterModalOpen(true)}
                                    title={t(
                                        'Lihat Surat Maklumat Dekan',
                                        "View Dean's Charter Letter",
                                    )}
                                    aria-label={t(
                                        'Lihat Surat Maklumat Dekan',
                                        "View Dean's Charter Letter",
                                    )}
                                    className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-xl border border-primary/25 bg-primary-soft text-primary shadow-xs transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:right-5 sm:bottom-5 sm:size-10"
                                >
                                    <ScrollText className="size-4 sm:size-5" />
                                </button>
                            )}
                        </div>
                    </Reveal>

                    {/* 6 Pilar Area Perubahan */}
                    <section>
                        <Reveal>
                            <div className="mb-4 sm:mb-6">
                                <h2 className="text-xl leading-snug font-extrabold tracking-tight text-amber-600 sm:text-2xl md:text-3xl dark:text-brand-yellow">
                                    {t(
                                        '6 Area Perubahan Zona Integritas',
                                        '6 Integrity Zone Change Areas',
                                    )}
                                </h2>
                                <p className="mt-1 text-[11px] leading-snug text-muted-foreground sm:text-sm">
                                    {t(
                                        'Pilar penguatan tata kelola institusi dalam rangka mewujudkan birokrasi yang bersih, akuntabel, dan melayani.',
                                        'Core pillars strengthening institutional governance toward a clean, accountable, and service-oriented bureaucracy.',
                                    )}
                                </p>
                            </div>
                        </Reveal>

                        <div className="grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-3">
                            {localizedPilars.map((pilar, idx) => (
                                <Reveal key={pilar.number} delay={0.05 * idx}>
                                    <div className="flex h-full flex-col rounded-xl border border-border/80 bg-card p-3.5 shadow-sm transition-all hover:shadow-lg sm:rounded-2xl sm:p-6">
                                        <div className="flex items-center justify-between border-b border-border/70 pb-2 sm:pb-3">
                                            <span className="font-mono text-base font-black text-primary sm:text-xl">
                                                {pilar.number}
                                            </span>
                                            <ShieldCheck className="size-4 text-brand-yellow sm:size-5" />
                                        </div>
                                        <h3 className="mt-2 text-xs leading-snug font-bold text-foreground sm:mt-3 sm:text-base">
                                            {pilar.title}
                                        </h3>
                                        <p className="mt-1 text-[11px] leading-snug text-muted-foreground sm:mt-2 sm:text-xs sm:leading-relaxed">
                                            {pilar.desc}
                                        </p>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

            {/* Popup Gambar / PDF Surat Maklumat Dekan */}
            {charterDocumentUrl && (
                <Dialog
                    open={isCharterModalOpen}
                    onOpenChange={setIsCharterModalOpen}
                >
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                        <DialogHeader className="text-left">
                            <DialogTitle className="text-base font-bold sm:text-lg">
                                {charterTitle}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                {charterSignatory}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-2 overflow-hidden rounded-xl border border-border bg-muted/20">
                            {gdriveParsed ? (
                                <iframe
                                    src={gdriveParsed.previewUrl}
                                    title={charterTitle}
                                    className="h-[72vh] w-full border-0"
                                    allow="autoplay"
                                />
                            ) : isPdfDocument ? (
                                <iframe
                                    src={charterDocumentUrl}
                                    title={charterTitle}
                                    className="h-[72vh] w-full border-0"
                                />
                            ) : (
                                <img
                                    src={charterDocumentUrl}
                                    alt={charterTitle}
                                    className="max-h-[75vh] w-full object-contain"
                                />
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
