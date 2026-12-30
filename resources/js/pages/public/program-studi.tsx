import { Head, Link, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { Button } from '@/components/ui/button';
import { studyPrograms } from '@/data/dummy';
import { getStudyProgramCoverImage } from '@/data/prodi-illustrations';
import { site } from '@/data/site';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateStudyProgram } from '@/i18n/core';
import { localizeStudyProgram } from '@/i18n/dummy-content';
import type { StudyProgramSummary } from '@/types/content';

export default function ProgramStudi({
    programs,
}: {
    programs?: StudyProgramSummary[] | null;
}) {
    const { siteSettings } = usePage().props;
    const pmbUrl = siteSettings?.links?.pmb || site.links.pmb;
    const resolvedPrograms =
        programs && programs.length > 0 ? programs : studyPrograms;
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];

        for (const program of resolvedPrograms) {
            if (translateStudyProgram(program.name, 'en') === program.name) {
                entries.push({
                    key: `prodi:${program.id}:name`,
                    text: program.name,
                });
            }

            const dummyMatch = studyPrograms.find(
                (item) => item.slug === program.slug,
            );
            const staticLocalized = localizeStudyProgram(program, 'en');
            const isCustomizedDesc =
                Boolean(program.description) &&
                program.description !== dummyMatch?.description;

            if (
                program.description &&
                (isCustomizedDesc ||
                    staticLocalized.description === program.description)
            ) {
                entries.push({
                    key: `prodi:${program.id}:desc`,
                    text: program.description,
                });
            }
        }

        return entries;
    }, [language, resolvedPrograms]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    const localizedPrograms = useMemo(
        () =>
            resolvedPrograms.map((program) => {
                const base = localizeStudyProgram(program, language);
                if (language !== 'en') {
                    return base;
                }
                const dummyMatch = studyPrograms.find(
                    (item) => item.slug === program.slug,
                );
                const isCustomizedDesc =
                    Boolean(program.description) &&
                    program.description !== dummyMatch?.description;

                return {
                    ...base,
                    name: autoMap[`prodi:${program.id}:name`] ?? base.name,
                    description: isCustomizedDesc
                        ? (autoMap[`prodi:${program.id}:desc`] ??
                          program.description)
                        : (autoMap[`prodi:${program.id}:desc`] ??
                          base.description),
                };
            }),
        [autoMap, language, resolvedPrograms],
    );

    const programNamesText = (() => {
        const names = localizedPrograms.map((program) =>
            program.name.toLowerCase(),
        );
        if (names.length === 0) return '';
        if (names.length === 1) return names[0];
        if (names.length === 2) {
            return `${names[0]} ${language === 'en' ? 'and' : 'dan'} ${names[1]}`;
        }
        return `${names.slice(0, -1).join(', ')}, ${language === 'en' ? 'and' : 'dan'} ${names[names.length - 1]}`;
    })();

    return (
        <>
            <Head title={t('Program Studi', 'Study Programs')} />

            <PageHeader
                eyebrow={t('Akademik', 'Academics')}
                title={t('Program Studi', 'Study Programs')}
                description={t(
                    `Pilihan program sarjana di ${facultyName} ${site.university} yang memadukan ilmu sains, teknologi, riset, dan nilai keislaman.`,
                    `Undergraduate degree options at the ${facultyName}, ${site.university}, blending science, technology, research, and Islamic values.`,
                )}
                decoration="dna-emblem"
                variant="home-hero"
            />

            <section className="py-7 sm:py-10 md:py-12">
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                    {/* Tajuk pengantar */}
                    <Reveal>
                        <div className="mb-5 max-w-2xl sm:mb-7 md:mb-8">
                            <h2 className="text-xl leading-snug font-extrabold tracking-tight text-amber-600 sm:text-3xl md:text-[34px] dark:text-brand-yellow">
                                {t(
                                    'Temukan bidang yang sesuai dengan minat dan tujuan',
                                    'Find the field that matches your interests and goals',
                                )}
                            </h2>
                            <p className="mt-1.5 text-[11px] leading-snug font-medium text-foreground/80 sm:mt-3 sm:text-sm sm:leading-relaxed md:text-base md:font-normal md:text-foreground/75">
                                {t(
                                    `${facultyName} menyelenggarakan ${resolvedPrograms.length} program sarjana yang mencakup ${programNamesText}.`,
                                    `The ${facultyName} offers ${resolvedPrograms.length} undergraduate programs encompassing ${programNamesText}.`,
                                )}
                            </p>
                        </div>
                    </Reveal>

                    {/* Grid kartu program studi dengan foto atau ilustrasi 3D default dan gradasi emas */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                        {localizedPrograms.map((program, index) => {
                            const isExternal = /^https?:\/\//.test(
                                program.href,
                            );
                            const cardClassName =
                                'group relative block aspect-[4/4.2] overflow-hidden rounded-xl border border-amber-500/25 bg-neutral-900 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/60 hover:shadow-xl hover:shadow-amber-900/15 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none';
                            const cardInner = (
                                <>
                                    <img
                                        src={getStudyProgramCoverImage(
                                            program.coverImage,
                                            program.slug,
                                        )}
                                        alt={t(
                                            `Program Studi ${program.name}`,
                                            `${program.name} Study Program`,
                                        )}
                                        loading="lazy"
                                        decoding="async"
                                        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                    />

                                    {/* Overlay gradasi emas lembut dari bawah agar gambar tetap dominan dan teks terbaca */}
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-gradient-to-t from-[#5C3D02]/85 via-[#9E7009]/42 via-40% to-transparent transition-opacity duration-300 group-hover:from-[#4E3301]/88 group-hover:via-[#8F6406]/50"
                                    />

                                    <div className="relative z-10 flex size-full flex-col justify-end p-3 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] sm:p-5 md:p-6">
                                        <p className="text-[9px] font-bold tracking-[0.14em] text-amber-200 uppercase sm:text-[11px] sm:tracking-[0.16em]">
                                            {t(
                                                'Program Sarjana',
                                                'Undergraduate Program',
                                            )}
                                        </p>
                                        <h3 className="mt-0.5 text-base leading-snug font-extrabold tracking-tight text-white sm:mt-1 sm:text-xl md:text-2xl">
                                            {program.name}
                                        </h3>
                                        {program.description && (
                                            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-white/90 sm:mt-2 sm:line-clamp-3 sm:text-sm sm:leading-relaxed">
                                                {program.description}
                                            </p>
                                        )}
                                    </div>
                                </>
                            );

                            return (
                                <Reveal
                                    key={program.id}
                                    delay={index * 0.05}
                                    y={16}
                                >
                                    {isExternal ? (
                                        <a
                                            href={program.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cardClassName}
                                        >
                                            {cardInner}
                                        </a>
                                    ) : (
                                        <Link
                                            href={program.href}
                                            className={cardClassName}
                                        >
                                            {cardInner}
                                        </Link>
                                    )}
                                </Reveal>
                            );
                        })}
                    </div>

                    {/* Panel informasi penerimaan mahasiswa baru */}
                    <Reveal delay={0.1}>
                        <div className="mt-7 flex flex-col gap-3.5 rounded-none border-2 border-l-4 border-neutral-300/90 border-l-primary bg-muted/45 p-4 shadow-xs sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-6 md:mt-10 md:p-7 dark:border-neutral-700 dark:border-l-primary dark:bg-neutral-900/50">
                            <div className="max-w-2xl">
                                <h3 className="text-sm font-bold text-foreground sm:text-base md:text-lg">
                                    {t(
                                        'Informasi penerimaan mahasiswa',
                                        'Student admissions information',
                                    )}
                                </h3>
                                <p className="mt-1 text-[11px] leading-snug text-muted-foreground sm:mt-1.5 sm:text-sm sm:leading-relaxed">
                                    {t(
                                        `Temukan informasi resmi mengenai jalur penerimaan, persyaratan, serta proses pendaftaran program sarjana di ${facultyName} ${site.university}.`,
                                        `Find official details on admission pathways, requirements, and undergraduate registration at the ${facultyName}, ${site.university}.`,
                                    )}
                                </p>
                            </div>

                            <Button
                                asChild
                                className="shrink-0 rounded-none font-semibold"
                            >
                                <a
                                    href={pmbUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {t(
                                        'Informasi Penerimaan',
                                        'Admissions Info',
                                    )}
                                </a>
                            </Button>
                        </div>
                    </Reveal>
                </div>
            </section>
        </>
    );
}
