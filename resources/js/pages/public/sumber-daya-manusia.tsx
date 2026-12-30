import { Head } from '@inertiajs/react';
import { GraduationCap, Mail, Users } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/public/page-header';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { DEFAULT_AVATAR_SILHOUETTE } from '@/lib/program-theme';
import { DosenDirectorySection } from '@/pages/public/dosen';
import type { LecturerSummary, StaffMemberSummary } from '@/types/content';

type TabType = 'dosen' | 'tenaga-kependidikan';

type Props = {
    initialTab?: TabType;
    lecturers?: LecturerSummary[] | null;
    staffMembers?: StaffMemberSummary[];
    studyPrograms?: string[] | null;
};

export default function SumberDayaManusia({
    initialTab = 'dosen',
    lecturers,
    staffMembers = [],
    studyPrograms,
}: Props) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [activeTab, setActiveTab] = useState<TabType>(initialTab);

    return (
        <>
            <Head
                title={t(
                    `Sumber Daya Manusia - ${site.facultyShort} UIN Banten`,
                    `Human Resources - ${site.facultyShort} UIN Banten`,
                )}
            />

            <PageHeader
                eyebrow={t('Sivitas Akademika', 'Academic Community')}
                title={t('Sumber Daya Manusia', 'Human Resources')}
                description={t(
                    `Dosen dan tenaga kependidikan di ${facultyName} ${site.university}.`,
                    `Lecturers and educational staff at the ${facultyName}, ${site.university}.`,
                )}
                decoration="building"
            />

            {/* Navigasi Subhalaman Sticky */}
            <div className="sticky top-0 z-20 border-b border-border bg-background shadow-sm">
                <div className="no-scrollbar mx-auto flex max-w-7xl items-center justify-center overflow-x-auto px-4 py-3 md:px-6">
                    <div
                        role="tablist"
                        aria-label={t(
                            'Subhalaman Sumber Daya Manusia',
                            'Human Resources Subpages',
                        )}
                        className="flex items-center gap-2"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'dosen'}
                            onClick={() => setActiveTab('dosen')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'dosen'
                                    ? 'scale-105 bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-muted text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <GraduationCap className="size-4" />
                            <span>{t('Dosen', 'Lecturers')}</span>
                        </button>

                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'tenaga-kependidikan'}
                            onClick={() => setActiveTab('tenaga-kependidikan')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'tenaga-kependidikan'
                                    ? 'scale-105 bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-muted text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <Users className="size-4" />
                            <span>
                                {t('Tenaga Kependidikan', 'Educational Staff')}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            <main className="min-h-[55vh]">
                {activeTab === 'dosen' && (
                    <DosenDirectorySection
                        lecturers={lecturers}
                        studyPrograms={studyPrograms}
                    />
                )}
                {activeTab === 'tenaga-kependidikan' && (
                    <section
                        aria-label={t(
                            'Tenaga Kependidikan',
                            'Educational Staff',
                        )}
                        className="mx-auto max-w-7xl px-4 py-10 md:px-6"
                    >
                        {staffMembers.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-border bg-muted/25 px-6 py-14 text-center text-sm text-muted-foreground">
                                {t(
                                    'Data tenaga kependidikan belum tersedia.',
                                    'Educational staff directory is not yet available.',
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                                {staffMembers.map((staff) => (
                                    <article
                                        key={staff.id}
                                        className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                                    >
                                        <div className="aspect-[4/4.3] bg-gradient-to-b from-white to-primary-soft dark:from-neutral-900 dark:to-primary/25">
                                            <img
                                                src={
                                                    staff.photo ||
                                                    DEFAULT_AVATAR_SILHOUETTE
                                                }
                                                alt={staff.name}
                                                loading="lazy"
                                                className="size-full object-cover object-top"
                                            />
                                        </div>
                                        <div className="p-4">
                                            <p className="text-[11px] font-bold tracking-wide text-primary uppercase">
                                                {staff.unit}
                                            </p>
                                            <h3 className="mt-1 text-sm font-bold text-foreground sm:text-base">
                                                {staff.name}
                                            </h3>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {staff.position}
                                            </p>
                                            {staff.email && (
                                                <a
                                                    href={`mailto:${staff.email}`}
                                                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    <Mail className="size-3" />
                                                    <span className="truncate">
                                                        {staff.email}
                                                    </span>
                                                </a>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </>
    );
}
