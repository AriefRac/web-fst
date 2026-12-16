import { Head } from '@inertiajs/react';
import {
    GDriveDocumentViewer,
    type GDriveDocumentItem,
} from '@/components/public/gdrive-document-viewer';
import { PageHeader } from '@/components/public/page-header';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';

type Props = {
    calendar: GDriveDocumentItem | null;
};

export default function KalenderAkademik({ calendar }: Props) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);

    return (
        <>
            <Head title={t('Kalender Akademik', 'Academic Calendar')} />

            <PageHeader
                eyebrow={t('Akademik', 'Academics')}
                title={t('Kalender Akademik', 'Academic Calendar')}
                description={t(
                    `Jadwal resmi kegiatan akademik di lingkungan ${facultyName} ${site.university} yang dapat dibaca langsung secara daring.`,
                    `Official academic calendar for the ${facultyName}, ${site.university}, available for live online viewing.`,
                )}
                decoration="dna-emblem"
                variant="home-hero"
            />

            <GDriveDocumentViewer
                document={calendar}
                emptyTitleId="Dokumen Kalender Akademik Belum Tersedia"
                emptyTitleEn="Academic Calendar Document Not Yet Available"
                emptyDescriptionId="Dokumen Kalender Akademik saat ini belum tersedia. Silakan periksa kembali secara berkala atau hubungi layanan akademik fakultas."
                emptyDescriptionEn="The Academic Calendar document is not available yet. Please check back later or contact faculty academic services."
            />
        </>
    );
}
