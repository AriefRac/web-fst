import { Download, ExternalLink, FileText, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useLanguage } from '@/hooks/use-language';
import { parseGDriveUrl } from '@/lib/gdrive';

export type GDriveDocumentItem = {
    id: number;
    title: string;
    description: string | null;
    gdriveUrl: string;
    updatedAt: string | null;
};

type GDriveDocumentViewerProps = {
    document: GDriveDocumentItem | null;
    emptyTitleId: string;
    emptyTitleEn: string;
    emptyDescriptionId: string;
    emptyDescriptionEn: string;
};

export function GDriveDocumentViewer({
    document,
    emptyTitleId,
    emptyTitleEn,
    emptyDescriptionId,
    emptyDescriptionEn,
}: GDriveDocumentViewerProps) {
    const { t } = useLanguage();
    const [isIframeLoaded, setIsIframeLoaded] = useState(false);
    const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

    const parsed = document ? parseGDriveUrl(document.gdriveUrl) : null;

    return (
        <>
            <section className="py-6 sm:py-10 md:py-14">
                <div className="mx-auto max-w-4xl px-4 md:px-6">
                    {document && parsed ? (
                        <Reveal y={16}>
                            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg shadow-primary/5">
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
                                        title={document.title}
                                        onLoad={() => setIsIframeLoaded(true)}
                                        className="relative z-10 h-[60vh] min-h-[400px] w-full border-0 sm:h-[72vh] sm:min-h-[540px] md:h-[78vh]"
                                        allow="autoplay"
                                    />
                                </div>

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
                                    {t(emptyTitleId, emptyTitleEn)}
                                </h2>
                                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                                    {t(emptyDescriptionId, emptyDescriptionEn)}
                                </p>
                            </div>
                        </Reveal>
                    )}
                </div>
            </section>

            {document && parsed && (
                <Dialog
                    open={isFullscreenOpen}
                    onOpenChange={setIsFullscreenOpen}
                >
                    <DialogContent className="flex h-[92vh] max-w-[95vw] flex-col gap-3 p-4 sm:max-w-[95vw]">
                        <DialogHeader className="shrink-0">
                            <DialogTitle className="pr-8">
                                {document.title}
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
                                title={`${document.title} (Fullscreen)`}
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
