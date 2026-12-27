import { Head } from '@inertiajs/react';
import { GraduationCap, Users } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/public/page-header';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { DosenDirectorySection } from '@/pages/public/dosen';

type TabType = 'dosen' | 'tenaga-kependidikan';

type Props = {
    initialTab?: TabType;
};

export default function SumberDayaManusia({ initialTab = 'dosen' }: Props) {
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
                {activeTab === 'dosen' && <DosenDirectorySection />}
                {activeTab === 'tenaga-kependidikan' && (
                    <section
                        aria-label={t(
                            'Tenaga Kependidikan',
                            'Educational Staff',
                        )}
                        className="py-12"
                    />
                )}
            </main>
        </>
    );
}
