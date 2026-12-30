import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { AnimatedTestimonials } from '@/components/public/animated-testimonials';
import { PageHeader } from '@/components/public/page-header';
import { alumniTestimonials as dummyAlumni } from '@/data/dummy';
import { site } from '@/data/site';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { translateStudyProgram } from '@/i18n/core';
import { cn } from '@/lib/utils';
import type { AlumniTestimonial } from '@/types/content';

const defaultStudyProgramFilters = [
    'Matematika',
    'Kimia',
    'Biologi',
    'Fisika',
    'Informatika',
] as const;

export default function Alumni({
    testimonials,
    studyPrograms,
}: {
    testimonials?: AlumniTestimonial[] | null;
    studyPrograms?: string[] | null;
}) {
    const sourceTestimonials =
        testimonials && testimonials.length > 0 ? testimonials : dummyAlumni;
    const basePrograms =
        studyPrograms && studyPrograms.length > 0
            ? studyPrograms
            : [...defaultStudyProgramFilters];
    const studyProgramFilters = useMemo(
        () => [
            'Semua',
            ...Array.from(
                new Set([
                    ...basePrograms,
                    ...sourceTestimonials
                        .map((item) => item.studyProgram)
                        .filter(Boolean),
                ]),
            ),
        ],
        [basePrograms, sourceTestimonials],
    );
    const { language, t } = useLanguage();
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        return sourceTestimonials.map((item) => ({
            key: `alumni:${item.id}:msg`,
            text: item.message,
        }));
    }, [language, sourceTestimonials]);
    const autoMap = useAutoTranslateEntries(pendingEntries, language);
    const alumniTestimonials = useMemo(
        () =>
            sourceTestimonials.map((item) => ({
                ...item,
                message:
                    language === 'en'
                        ? (autoMap[`alumni:${item.id}:msg`] ?? item.message)
                        : item.message,
            })),
        [autoMap, language, sourceTestimonials],
    );
    const [activeProdi, setActiveProdi] = useState<string>('Semua');
    const [activeIndex, setActiveIndex] = useState(0);

    const visibleItems =
        activeProdi === 'Semua'
            ? alumniTestimonials
            : alumniTestimonials.filter(
                  (item) => item.studyProgram === activeProdi,
              );

    const handleFilterChange = (prodi: string) => {
        setActiveProdi(prodi);
        setActiveIndex(0);
    };

    return (
        <>
            <Head title="Alumni" />

            {/* Tajuk halaman */}
            <PageHeader
                eyebrow={t('Sivitas & Lulusan', 'Community & Graduates')}
                title={`Alumni ${site.facultyShort}`}
                description={t(
                    `Pandangan mereka tentang ${site.facultyShort} ${site.university}`,
                    `Their perspectives on ${site.facultyShort}, ${site.university}`,
                )}
                decoration="building"
            />

            {/* Filter Prodi + Slide Testimoni Alumni */}
            <section className="py-7 sm:py-10 md:py-12">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* Filter Program Studi */}
                    <div
                        role="tablist"
                        aria-label={t(
                            'Filter testimoni alumni berdasarkan Program Studi',
                            'Filter alumni testimonials by Study Program',
                        )}
                        className="mb-5 flex flex-wrap justify-center gap-1.5 sm:mb-8 sm:gap-2"
                    >
                        {studyProgramFilters.map((prodi) => {
                            const count =
                                prodi === 'Semua'
                                    ? alumniTestimonials.length
                                    : alumniTestimonials.filter(
                                          (item) => item.studyProgram === prodi,
                                      ).length;
                            const isSelected = activeProdi === prodi;

                            return (
                                <button
                                    key={prodi}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => handleFilterChange(prodi)}
                                    className={cn(
                                        'inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-4 sm:py-1.5 sm:text-xs md:text-sm',
                                        isSelected
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-neutral-300/90 bg-card text-foreground hover:border-primary/40 hover:text-primary dark:border-neutral-700',
                                    )}
                                >
                                    <span>
                                        {translateStudyProgram(prodi, language)}
                                    </span>
                                    <span
                                        className={cn(
                                            'rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums',
                                            isSelected
                                                ? 'bg-brand-yellow text-brand-yellow-foreground'
                                                : 'bg-muted text-muted-foreground',
                                        )}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Kartu Testimoni Bergantian */}
                    <AnimatedTestimonials
                        items={visibleItems}
                        activeIndex={activeIndex}
                        onChangeIndex={setActiveIndex}
                    />
                </div>
            </section>
        </>
    );
}
