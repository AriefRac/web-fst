import { Head, Link } from '@inertiajs/react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { Button } from '@/components/ui/button';
import { studyPrograms } from '@/data/dummy';
import { getStudyProgramCoverImage } from '@/data/prodi-illustrations';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { localizeStudyProgram } from '@/i18n/dummy-content';

export default function ProgramStudi() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const localizedPrograms = studyPrograms.map((program) =>
        localizeStudyProgram(program, language),
    );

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

            <section className="py-12 md:py-16">
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                    {/* Tajuk pengantar 2 kolom sesuai referensi */}
                    <Reveal>
                        <div className="mb-10 grid gap-6 md:mb-12 md:grid-cols-12 md:items-start md:gap-10">
                            <div className="md:col-span-5">
                                <p className="mb-2 text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                    {t(
                                        'Program Pendidikan',
                                        'Academic Programs',
                                    )}
                                </p>
                                <h2 className="text-2xl leading-tight font-extrabold tracking-tight text-foreground sm:text-3xl md:text-[34px]">
                                    {t(
                                        'Temukan bidang yang sesuai dengan minat dan tujuan',
                                        'Find the field that matches your interests and goals',
                                    )}
                                </h2>
                            </div>

                            <div className="space-y-2.5 text-xs leading-relaxed font-medium text-foreground/85 sm:text-sm md:col-span-7 md:space-y-3 md:pt-1 md:text-base md:font-normal md:text-foreground/75">
                                <p>
                                    {t(
                                        `${facultyName} menyelenggarakan ${studyPrograms.length} program sarjana yang mencakup matematika, kimia, biologi, fisika, dan informatika.`,
                                        `The ${facultyName} offers ${studyPrograms.length} undergraduate programs encompassing mathematics, chemistry, biology, physics, and informatics.`,
                                    )}
                                </p>
                                <p>
                                    {t(
                                        'Setiap program memadukan fondasi keilmuan, praktik laboratorium dan rekayasa, serta pengalaman belajar melalui riset, proyek, dan kolaborasi bernilai keislaman.',
                                        'Each program integrates scientific foundations, laboratory and engineering practice, and experiential learning through research, projects, and Islamic-grounded collaboration.',
                                    )}
                                </p>
                            </div>
                        </div>
                    </Reveal>

                    {/* Grid kartu program studi dengan foto atau ilustrasi 3D default dan gradasi emas */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                        {localizedPrograms.map((program, index) => (
                            <Reveal
                                key={program.id}
                                delay={index * 0.05}
                                y={16}
                            >
                                <Link
                                    href={program.href}
                                    className="group relative block aspect-[4/4.2] overflow-hidden rounded-xl border border-amber-500/25 bg-neutral-900 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/60 hover:shadow-xl hover:shadow-amber-900/15 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                >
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

                                    <div className="relative z-10 flex size-full flex-col justify-end p-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] sm:p-6">
                                        <p className="text-[10px] font-bold tracking-[0.16em] text-amber-200 uppercase sm:text-[11px]">
                                            {t(
                                                'Program Sarjana',
                                                'Undergraduate Program',
                                            )}
                                        </p>
                                        <h3 className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                                            {program.name}
                                        </h3>
                                        {program.description && (
                                            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/90 sm:text-sm">
                                                {program.description}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            </Reveal>
                        ))}
                    </div>

                    {/* Panel informasi penerimaan mahasiswa baru */}
                    <Reveal delay={0.1}>
                        <div className="mt-10 flex flex-col gap-5 rounded-none border-2 border-l-4 border-neutral-300/90 border-l-primary bg-muted/45 p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between md:mt-12 md:p-7 dark:border-neutral-700 dark:border-l-primary dark:bg-neutral-900/50">
                            <div className="max-w-2xl">
                                <h3 className="text-base font-bold text-foreground md:text-lg">
                                    {t(
                                        'Informasi penerimaan mahasiswa',
                                        'Student admissions information',
                                    )}
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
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
                                    href={site.links.pmb}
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
