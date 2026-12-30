import { BookOpen, GraduationCap, Handshake, UsersRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CountUp } from '@/components/motion/count-up';
import { Reveal } from '@/components/motion/reveal';
import { lecturers, studyPrograms } from '@/data/dummy';
import { partners } from '@/data/partners';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { translateStatLabel } from '@/i18n/core';

const icons: Record<string, LucideIcon> = {
    Dosen: UsersRound,
    Mahasiswa: GraduationCap,
    'Program Studi': BookOpen,
    'Perjanjian Kerja Sama': Handshake,
};

type StatsBandProps = {
    lecturerCount?: number;
    studentCount?: number;
    studyProgramCount?: number;
    partnerCount?: number;
};

/**
 * Kartu statistik yang "menumpang" di tepi bawah hero (margin negatif),
 * jadi tetap putih dan tidak menambah area ungu yang luas.
 */
export function StatsBand({
    lecturerCount = lecturers.length,
    studentCount = site.studentCount,
    studyProgramCount = studyPrograms.length,
    partnerCount = partners.length,
}: StatsBandProps) {
    const { language } = useLanguage();

    const stats = [
        { label: 'Dosen', value: lecturerCount, suffix: '' },
        { label: 'Mahasiswa', value: studentCount, suffix: '±' },
        { label: 'Program Studi', value: studyProgramCount, suffix: '' },
        { label: 'Perjanjian Kerja Sama', value: partnerCount, suffix: '' },
    ];

    return (
        <section className="theme-light relative z-10 mx-auto -mt-10 max-w-6xl px-3 sm:-mt-12 sm:px-4 md:-mt-16 md:px-6">
            <Reveal y={32}>
                <div className="grid grid-cols-4 overflow-hidden rounded-xl border bg-white shadow-xl shadow-primary/10 sm:rounded-2xl">
                    {stats.map((stat, i) => {
                        const Icon = icons[stat.label] ?? UsersRound;

                        return (
                            <div
                                key={stat.label}
                                className="group relative flex flex-col items-center gap-1 px-1.5 py-3 text-center sm:gap-2 sm:p-4 md:flex-row md:gap-4 md:p-7 md:text-left [&:not(:first-child)]:border-l"
                            >
                                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:size-9 md:size-12 md:rounded-xl">
                                    <Icon className="size-3.5 sm:size-4 md:size-6" />
                                </span>
                                <div className="min-w-0">
                                    <CountUp
                                        to={stat.value}
                                        duration={1.8 + i * 0.15}
                                        suffix={stat.suffix}
                                        className="block text-lg font-extrabold tracking-tight text-primary-strong tabular-nums sm:text-2xl md:text-4xl"
                                    />
                                    <span className="block text-[10px] leading-tight font-medium text-muted-foreground sm:text-xs md:text-sm">
                                        {translateStatLabel(
                                            stat.label,
                                            language,
                                        )}
                                    </span>
                                </div>
                                <span className="absolute inset-x-2 bottom-0 h-[3px] origin-center scale-x-0 rounded-t-full bg-brand-yellow transition-transform duration-300 group-hover:scale-x-100 md:inset-x-6" />
                            </div>
                        );
                    })}
                </div>
            </Reveal>
        </section>
    );
}
