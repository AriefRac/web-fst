import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Atom,
    Cpu,
    Dna,
    FlaskConical,
    GraduationCap,
    Sigma,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import { getStudyProgramCoverImage } from '@/data/prodi-illustrations';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { localizeStudyProgram } from '@/i18n/dummy-content';
import { cn } from '@/lib/utils';
import type { StudyProgramSummary } from '@/types/content';

const programIcons: Record<string, LucideIcon> = {
    matematika: Sigma,
    kimia: FlaskConical,
    biologi: Dna,
    fisika: Atom,
    informatika: Cpu,
};

const defaultDesktopOverlayClass =
    'group-hover:bg-purple-700/60 dark:group-hover:bg-purple-800/65';

const desktopOverlayHoverClasses: Record<string, string> = {
    matematika: 'group-hover:bg-[#E04324]/60 dark:group-hover:bg-[#C9381C]/65',
    kimia: 'group-hover:bg-purple-700/60 dark:group-hover:bg-purple-800/65',
    biologi: 'group-hover:bg-teal-600/60 dark:group-hover:bg-teal-700/65',
    fisika: 'group-hover:bg-blue-600/60 dark:group-hover:bg-blue-700/65',
    informatika:
        'group-hover:bg-neutral-800/65 dark:group-hover:bg-neutral-800/70',
};

const defaultMobileHoverClass = 'hover:bg-purple-700 dark:hover:bg-purple-800';

const mobileCardHoverClasses: Record<string, string> = {
    matematika: 'hover:bg-[#E04324] dark:hover:bg-[#C9381C]',
    kimia: 'hover:bg-purple-700 dark:hover:bg-purple-800',
    biologi: 'hover:bg-teal-600 dark:hover:bg-teal-700',
    fisika: 'hover:bg-blue-600 dark:hover:bg-blue-700',
    informatika: 'hover:bg-neutral-700 dark:hover:bg-neutral-700',
};

type StudyProgramsSectionProps = {
    programs: StudyProgramSummary[];
};

/**
 * Navigasi cepat daftar program studi di beranda setelah banner utama.
 * - PC (`md:` ke atas): grid 5 kolom bersekat tipis dengan ikon sudut kanan bawah
 *   berlapis ring konsentris dan badge akreditasi emas.
 * - Mobile (`< md`): daftar tombol ringkas tanpa ikon prodi untuk menghemat ruang.
 */
export function StudyProgramsSection({ programs }: StudyProgramsSectionProps) {
    const { siteSettings } = usePage().props;
    const pmbUrl = siteSettings?.links?.pmb || site.links.pmb;
    const { language, t } = useLanguage();

    if (programs.length === 0) {
        return null;
    }

    const localizedPrograms = programs.map((program) =>
        localizeStudyProgram(program, language),
    );

    return (
        <section
            id="program-studi"
            className="scroll-mt-20 py-7 sm:py-10 md:py-12"
            aria-label={t('Navigasi Program Studi', 'Study Program Navigation')}
        >
            <div className="mx-auto max-w-7xl px-4 md:px-6">
                <Reveal>
                    <div className="mb-4 sm:mb-6">
                        <h2 className="text-xl leading-snug font-extrabold tracking-tight text-amber-600 sm:text-2xl md:text-3xl dark:text-brand-yellow">
                            {t(
                                'Program Studi (S1)',
                                'Undergraduate Study Programs (S1)',
                            )}
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-xs leading-snug text-muted-foreground sm:mt-2 sm:text-sm md:text-base">
                            {t(
                                `Jelajahi pilihan program studi yang ada di ${site.facultyShort} ${site.university}.`,
                                `Explore the study program options available at ${site.facultyShort}, ${site.university}.`,
                            )}
                        </p>
                    </div>
                </Reveal>

                {/* Tampilan PC & Tablet: kotak prodi berjarak dengan nama, akreditasi, dan logo sejajar di bawah */}
                <Reveal delay={0.08} y={18}>
                    <div className="hidden md:grid md:grid-cols-3 md:gap-3 lg:grid-cols-5 lg:gap-4">
                        {localizedPrograms.map((program) => {
                            const Icon =
                                programIcons[program.slug] ?? GraduationCap;

                            const hoverOverlay =
                                desktopOverlayHoverClasses[program.slug] ??
                                defaultDesktopOverlayClass;

                            return (
                                <Link
                                    key={program.id}
                                    href={program.href}
                                    className="group relative flex h-[184px] items-end justify-between gap-2.5 overflow-hidden rounded-none border-2 border-neutral-400/90 bg-neutral-900 p-4 shadow-md shadow-primary/5 transition-shadow duration-300 hover:shadow-lg focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none focus-visible:ring-inset xl:p-5 dark:border-neutral-600"
                                >
                                    <img
                                        src={getStudyProgramCoverImage(
                                            program.coverImage,
                                            program.slug,
                                        )}
                                        alt=""
                                        aria-hidden="true"
                                        loading="lazy"
                                        decoding="async"
                                        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                    />

                                    {/* Gradasi tipis dari bawah agar bagian atas foto tetap cerah & teks bawah terbaca */}
                                    <div
                                        aria-hidden="true"
                                        className={cn(
                                            'absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 via-55% to-transparent transition-colors duration-300',
                                            hoverOverlay,
                                        )}
                                    />

                                    <div className="relative z-10 min-w-0">
                                        <h3 className="text-base font-bold tracking-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)] xl:text-lg">
                                            {program.name}
                                        </h3>
                                    </div>

                                    {/* Kotak ikon/logo prodi tunggal (1 garis kotak) sejajar di kanan bawah */}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none relative z-10 flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-white/65 bg-black/20 text-white backdrop-blur-[2px] transition-colors duration-300 group-hover:border-white xl:size-12"
                                    >
                                        {program.logo ? (
                                            <img
                                                src={program.logo}
                                                alt=""
                                                className="size-8 object-contain transition-transform duration-300 group-hover:scale-110 xl:size-9"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        ) : (
                                            <Icon className="size-5 transition-transform duration-300 group-hover:scale-110 xl:size-6" />
                                        )}
                                    </div>

                                    <span className="absolute inset-x-0 bottom-0 z-10 h-[3px] origin-left scale-x-0 bg-brand-yellow transition-transform duration-300 group-hover:scale-x-100" />
                                </Link>
                            );
                        })}
                    </div>
                </Reveal>

                {/* Tampilan Mobile/HP: 2 kolom ringkas untuk meminimalkan scroll vertikal */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:hidden">
                    {localizedPrograms.map((program) => {
                        const hoverColor =
                            mobileCardHoverClasses[program.slug] ??
                            defaultMobileHoverClass;

                        return (
                            <Link
                                key={program.id}
                                href={program.href}
                                className={cn(
                                    'group relative flex items-center justify-between gap-2 overflow-hidden rounded-none border-2 border-neutral-400/90 bg-card px-3 py-2.5 shadow-xs transition-all duration-300 hover:border-transparent hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:border-neutral-600',
                                    hoverColor,
                                )}
                            >
                                <span className="truncate text-sm font-bold tracking-tight text-foreground transition-colors duration-300 group-hover:text-white">
                                    {program.name}
                                </span>
                                <ArrowRight className="size-3.5 shrink-0 text-muted-foreground transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
                                <span className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-brand-yellow transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        );
                    })}
                </div>

                <Reveal delay={0.12} y={14}>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-3">
                        <Button
                            asChild
                            size="lg"
                            className="h-9 rounded-full bg-brand-yellow px-5 text-xs font-bold text-brand-yellow-foreground shadow-md shadow-primary/10 hover:bg-brand-yellow/90 sm:h-11 sm:px-6 sm:text-sm md:h-12 md:px-7"
                        >
                            <a
                                href={pmbUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {t('Info Pendaftaran', 'Admissions Info')}
                            </a>
                        </Button>

                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="group h-9 rounded-full border-2 border-neutral-300 bg-card px-5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground sm:h-11 sm:px-6 sm:text-sm md:h-12 md:px-7 dark:border-neutral-700"
                        >
                            <Link href="/program-studi">
                                {t('Semua Prodi', 'All Programs')}
                                <ArrowRight className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                            </Link>
                        </Button>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
