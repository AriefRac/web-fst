import { Head } from '@inertiajs/react';
import {
    Download,
    ExternalLink,
    FileText,
    Maximize2,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { parseGDriveUrl } from '@/lib/gdrive';

type AcademicGuideItem = {
    id: number;
    title: string;
    description: string | null;
    gdriveUrl: string;
    updatedAt: string | null;
};

type Props = {
    guide: AcademicGuideItem | null;
};

export default function PanduanAkademik({ guide }: Props) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);

    const [isIframeLoaded, setIsIframeLoaded] = useState(false);
    const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

    const parsed = guide ? parseGDriveUrl(guide.gdriveUrl) : null;

    return (
        <>
            <Head title={t('Pedoman Akademik', 'Academic Guide')} />

            <PageHeader
                eyebrow={t('Akademik', 'Academics')}
                title={t('Pedoman Akademik', 'Academic Guide')}
                description={t(
                    `Dokumen resmi pedoman penyelenggaraan akademik di lingkungan ${facultyName} ${site.university} yang dapat dibaca langsung secara daring.`,
                    `Official academic guidelines for the ${facultyName}, ${site.university}, available for live online viewing.`,
                )}
                decoration="dna-emblem"
                variant="home-hero"
            />

            <section className="py-6 sm:py-10 md:py-14">
                <div className="mx-auto max-w-4xl px-4 md:px-6">
                    {/* Penampil Live Dokumen Google Drive */}
                    {guide && parsed ? (
                        <Reveal y={16}>
                            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg shadow-primary/5">
                                {/* Frame Live Preview Google Drive */}
                                <div className="relative bg-neutral-100 dark:bg-neutral-900">
                                    {!isIframeLoaded && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                                            <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                            <span>
                                                {t(
                                                    'Memuat pratinjau dokumen dari Google Drive...',
                                                    'Loading live document preview from Google Drive...',
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    <iframe
                                        key={parsed.previewUrl}
                                        src={parsed.previewUrl}
                                        title={guide.title}
                                        onLoad={() => setIsIframeLoaded(true)}
                                        className="relative z-10 h-[72vh] min-h-[540px] w-full border-0 md:h-[78vh]"
                                        allow="autoplay"
                                    />
                                </div>

                                {/* Toolbar Aksi di Kanan Bawah Penampil */}
                                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/35 px-4 py-3 md:px-5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setIsFullscreenOpen(true)
                                        }
                                    >
                                        <Maximize2 className="mr-1.5 size-3.5" />
                                        {t('Layar Penuh', 'Fullscreen')}
                                    </Button>
                                    <Button asChild size="sm" variant="outline">
                                        <a
                                            href={parsed.downloadUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Download className="mr-1.5 size-3.5" />
                                            {t('Unduh', 'Download')}
                                        </a>
                                    </Button>
                                    <Button asChild size="sm">
                                        <a
                                            href={parsed.viewUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <ExternalLink className="mr-1.5 size-3.5" />
                                            {t(
                                                'Buka di Google Drive',
                                                'Open in Google Drive',
                                            )}
                                        </a>
                                    </Button>
                                </div>
                            </div>
                        </Reveal>
                    ) : (
                        <Reveal>
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                                    <FileText className="size-6" />
                                </span>
                                <h2 className="mt-4 text-lg font-bold text-foreground">
                                    {t(
                                        'Dokumen Pedoman Akademik Belum Tersedia',
                                        'Academic Guide Document Not Yet Available',
                                    )}
                                </h2>
                                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                                    {t(
                                        'Dokumen Pedoman Akademik saat ini belum tersedia. Silakan periksa kembali secara berkala atau hubungi layanan akademik fakultas.',
                                        'The Academic Guide document is not available yet. Please check back later or contact faculty academic services.',
                                    )}
                                </p>
                            </div>
                        </Reveal>
                    )}
                </div>
            </section>

            {/* Dialog Layar Penuh */}
            {guide && parsed && (
                <Dialog
                    open={isFullscreenOpen}
                    onOpenChange={setIsFullscreenOpen}
                >
                    <DialogContent className="flex h-[92vh] max-w-[95vw] flex-col gap-3 p-4 sm:max-w-[95vw]">
                        <DialogHeader className="shrink-0">
                            <DialogTitle className="pr-8">
                                {guide.title}
                            </DialogTitle>
                            <DialogDescription>
                                {t(
                                    'Tampilan layar penuh pratinjau Google Drive.',
                                    'Fullscreen Google Drive live preview.',
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-border bg-neutral-100 dark:bg-neutral-900">
                            <iframe
                                src={parsed.previewUrl}
                                title={`${guide.title} (Fullscreen)`}
                                className="size-full border-0"
                                allow="autoplay"
                            />
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
