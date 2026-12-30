import { Head } from '@inertiajs/react';
import {
    BookOpen,
    FlaskConical,
    Globe2,
    GraduationCap,
    ShieldCheck,
    Target,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMemo } from 'react';
import { PageHeader } from '@/components/public/page-header';
import { SectionHeading } from '@/components/public/section-heading';
import { sekilasFst } from '@/data/dummy';
import { site } from '@/data/site';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { localizeSekilasFst } from '@/i18n/dummy-content';

const objectiveIcons: LucideIcon[] = [
    GraduationCap,
    FlaskConical,
    BookOpen,
    Globe2,
    ShieldCheck,
];

function scrollToSection(hash: string) {
    const target = document.querySelector(hash);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
    }
}

type AboutProfileProp = {
    history: string;
    vision: string;
    missions: string[];
    objectives: string[];
    timeline: { year: string; title: string; description: string }[];
    strategicTargets?: string[];
};

export default function SekilasFst({
    aboutProfile,
}: {
    aboutProfile?: AboutProfileProp | null;
}) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const baseContent = localizeSekilasFst(sekilasFst, language);
    const dbParagraphs = useMemo(
        () =>
            aboutProfile?.history
                ? aboutProfile.history
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean)
                : [],
        [aboutProfile?.history],
    );

    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en' || !aboutProfile) return [];
        const entries: AutoTranslateEntry[] = [];
        dbParagraphs.forEach((p, idx) =>
            entries.push({ key: `about:hist:${idx}`, text: p }),
        );
        if (aboutProfile.vision) {
            entries.push({ key: 'about:vision', text: aboutProfile.vision });
        }
        aboutProfile.missions.forEach((m, idx) =>
            entries.push({ key: `about:mis:${idx}`, text: m }),
        );
        aboutProfile.objectives.forEach((o, idx) =>
            entries.push({ key: `about:obj:${idx}`, text: o }),
        );
        aboutProfile.timeline.forEach((item, idx) => {
            entries.push({ key: `about:tl_t:${idx}`, text: item.title });
            if (item.description) {
                entries.push({
                    key: `about:tl_d:${idx}`,
                    text: item.description,
                });
            }
        });
        (aboutProfile.strategicTargets ?? []).forEach((s, idx) =>
            entries.push({ key: `about:st:${idx}`, text: s }),
        );
        return entries;
    }, [aboutProfile, dbParagraphs, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    const content = aboutProfile
        ? {
              ...baseContent,
              historyParagraphs:
                  dbParagraphs.length > 0
                      ? dbParagraphs.map((p, idx) =>
                            language === 'en'
                                ? (autoMap[`about:hist:${idx}`] ?? p)
                                : p,
                        )
                      : baseContent.historyParagraphs,
              vision: aboutProfile.vision
                  ? language === 'en'
                      ? (autoMap['about:vision'] ?? aboutProfile.vision)
                      : aboutProfile.vision
                  : baseContent.vision,
              missions:
                  aboutProfile.missions.length > 0
                      ? aboutProfile.missions.map((m, idx) =>
                            language === 'en'
                                ? (autoMap[`about:mis:${idx}`] ?? m)
                                : m,
                        )
                      : baseContent.missions,
              objectives:
                  aboutProfile.objectives.length > 0
                      ? aboutProfile.objectives.map((o, idx) =>
                            language === 'en'
                                ? (autoMap[`about:obj:${idx}`] ?? o)
                                : o,
                        )
                      : baseContent.objectives,
              timeline:
                  aboutProfile.timeline.length > 0
                      ? aboutProfile.timeline.map((item, idx) => ({
                            ...item,
                            title:
                                language === 'en'
                                    ? (autoMap[`about:tl_t:${idx}`] ??
                                      item.title)
                                    : item.title,
                            description:
                                language === 'en' && item.description
                                    ? (autoMap[`about:tl_d:${idx}`] ??
                                      item.description)
                                    : item.description,
                        }))
                      : baseContent.timeline,
              strategicTargets:
                  aboutProfile.strategicTargets &&
                  aboutProfile.strategicTargets.length > 0
                      ? aboutProfile.strategicTargets.map((s, idx) =>
                            language === 'en'
                                ? (autoMap[`about:st:${idx}`] ?? s)
                                : s,
                        )
                      : baseContent.strategicTargets,
          }
        : baseContent;

    const sectionAnchors = [
        {
            href: '#sejarah',
            label: t('Timeline & Sejarah', 'Timeline & History'),
        },
        { href: '#visi-misi', label: t('Visi & Misi', 'Vision & Mission') },
        { href: '#tujuan', label: t('Tujuan FST', 'FST Objectives') },
        {
            href: '#sasaran-strategis',
            label: t('Sasaran Strategis', 'Strategic Targets'),
        },
    ];

    return (
        <>
            <Head title={t('Sekilas FST', 'About FST')} />

            {/* Tajuk halaman & navigasi cepat antar bagian */}
            <PageHeader
                eyebrow={t('Profil Fakultas', 'Faculty Profile')}
                title={t(
                    `Sekilas ${site.facultyShort}`,
                    `About ${site.facultyShort}`,
                )}
                description={t(
                    `Mengenal perjalanan sejarah, tonggak perkembangan, visi dan misi, tujuan, serta sasaran strategis ${facultyName} ${site.university}.`,
                    `Discover the historical journey, key milestones, vision and mission, objectives, and strategic targets of the ${facultyName}, ${site.university}.`,
                )}
                containerClassName="max-w-6xl"
                decoration="building"
            >
                <nav
                    aria-label={t(
                        'Navigasi bagian Sekilas FST',
                        'About FST section navigation',
                    )}
                    className="mt-4 flex flex-wrap gap-1.5 sm:mt-7 sm:gap-2.5"
                >
                    {sectionAnchors.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToSection(item.href);
                            }}
                            className="inline-flex items-center rounded-full border-2 border-neutral-300/90 bg-card px-3 py-1 text-[11px] font-semibold text-foreground shadow-xs transition-colors hover:border-primary/40 hover:bg-primary hover:text-primary-foreground sm:px-4 sm:py-2 sm:text-xs md:text-sm dark:border-neutral-700"
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>
            </PageHeader>

            {/* 1. Timeline ringkas (kiri, ~42% lebar) + Sejarah FST (kanan, ~58% lebar) */}
            <section id="sejarah" className="scroll-mt-20 py-7 sm:py-10 md:py-12">
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                    <div className="grid gap-5 sm:gap-7 lg:grid-cols-12 lg:items-stretch lg:gap-8">
                        {/* Timeline Sejarah FST ringkas poin-poin di kiri (5/12 kolom) */}
                        <div className="lg:col-span-5">
                            <div className="h-full rounded-2xl border-2 border-neutral-300/90 bg-muted/30 p-4 md:p-6 lg:min-h-[380px] dark:border-neutral-700 dark:bg-neutral-900/60">
                                <div className="border-b-2 border-neutral-300/90 pb-3 sm:pb-4 dark:border-neutral-700">
                                    <h2 className="text-lg font-bold tracking-tight text-amber-600 sm:text-xl md:text-2xl dark:text-brand-yellow">
                                        {t(
                                            'Timeline Sejarah FST',
                                            'FST Historical Timeline',
                                        )}
                                    </h2>
                                </div>

                                <ol className="relative mt-4 space-y-2.5 before:absolute before:top-2 before:bottom-3 before:left-[7px] before:w-0.5 before:bg-primary/40 sm:mt-5 sm:space-y-3.5">
                                    {content.timeline.map((item, idx) => (
                                        <li
                                            key={`${item.year}-${idx}`}
                                            className="relative flex items-start gap-2.5 pl-6 sm:gap-3"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="absolute top-1.5 left-0 size-4 rounded-full bg-primary ring-4 ring-background"
                                            />
                                            <div className="min-w-0">
                                                <span className="inline-block rounded-full bg-brand-yellow px-2 py-0.5 text-[10px] leading-none font-bold text-brand-yellow-foreground tabular-nums sm:text-[11px]">
                                                    {item.year}
                                                </span>
                                                <p className="mt-0.5 text-xs leading-snug font-medium text-foreground/90 sm:mt-1 sm:text-sm">
                                                    {item.title}
                                                </p>
                                                {item.description && (
                                                    <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground sm:text-xs">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </div>

                        {/* Narasi sejarah dalam scroll area di kanan (7/12 kolom): di PC tingginya mengikuti card Timeline */}
                        <div className="lg:relative lg:col-span-7">
                            <div className="flex flex-col rounded-2xl border-2 border-neutral-300/90 bg-card p-4 md:p-6 lg:absolute lg:inset-0 dark:border-neutral-700">
                                <div className="shrink-0 border-b-2 border-neutral-300/90 pb-3 sm:pb-4 dark:border-neutral-700">
                                    <h2 className="inline-flex max-w-full flex-col">
                                        <span className="text-base font-bold tracking-tight text-amber-600 sm:text-xl md:text-2xl dark:text-brand-yellow">
                                            {facultyName}
                                        </span>
                                        <span className="mt-0.5 text-[11px] font-semibold tracking-tight text-muted-foreground [text-align-last:justify] sm:text-[14px] md:text-[17px]">
                                            {site.university}
                                        </span>
                                    </h2>
                                </div>

                                <div
                                    tabIndex={0}
                                    aria-label={t(
                                        'Naskah Sejarah Fakultas Sains dan Teknologi',
                                        'History of the Faculty of Science and Technology',
                                    )}
                                    className="mt-3 max-h-48 min-h-0 flex-1 [scrollbar-width:thin] space-y-2.5 overflow-y-auto pr-2 text-xs leading-relaxed text-foreground/85 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:mt-4 sm:max-h-64 sm:space-y-3.5 sm:text-sm md:text-base lg:max-h-none"
                                >
                                    {content.historyParagraphs.map(
                                        (paragraph, idx) => (
                                            <p key={idx}>{paragraph}</p>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Visi & Misi FST */}
            <section
                id="visi-misi"
                className="scroll-mt-20 bg-muted/40 py-8 sm:py-10 md:py-12 dark:bg-neutral-900/60"
            >
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                    <SectionHeading
                        eyebrow={t('Arah & Komitmen', 'Direction & Commitment')}
                        title={t('Visi & Misi FST', 'FST Vision & Mission')}
                    />

                    {/* Kartu Visi (rata tengah, tanpa ikon) */}
                    <div className="relative overflow-hidden rounded-2xl border-2 border-brand-yellow/60 bg-surface-purple px-4 py-5 text-center text-white shadow-md sm:px-6 sm:py-7 md:px-10 md:py-8">
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-brand-yellow"
                        />

                        <p className="mx-auto max-w-4xl text-base leading-snug font-bold text-balance sm:text-xl md:text-2xl">
                            &ldquo;{content.vision}&rdquo;
                        </p>
                    </div>

                    {/* Daftar Misi */}
                    <div className="mt-6 sm:mt-8">
                        <h3 className="mb-3 text-base font-bold tracking-tight text-foreground sm:mb-5 sm:text-lg md:text-xl">
                            {t('Misi Fakultas', 'Faculty Mission')}
                        </h3>

                        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {content.missions.map((mission, idx) => (
                                <div
                                    key={idx}
                                    className="flex h-full flex-col rounded-2xl border-2 border-neutral-300/90 bg-card p-4 sm:p-6 dark:border-neutral-700"
                                >
                                    <span className="inline-flex w-fit items-center justify-center rounded-lg bg-primary-soft px-2 py-0.5 text-[11px] font-extrabold text-primary tabular-nums sm:px-2.5 sm:py-1 sm:text-xs">
                                        {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <p className="mt-2.5 text-xs leading-snug text-foreground/85 sm:mt-4 sm:text-sm sm:leading-relaxed md:text-base">
                                        {mission}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Tujuan FST */}
            <section id="tujuan" className="scroll-mt-20 py-8 sm:py-10 md:py-12">
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                    <div className="grid gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-12">
                        {/* Pengantar kiri (sticky di desktop) */}
                        <div className="lg:col-span-4">
                            <div className="lg:sticky lg:top-28">
                                <SectionHeading
                                    eyebrow={t('Arah Tujuan', 'Core Goals')}
                                    title={t('Tujuan FST', 'FST Objectives')}
                                />
                                <p className="-mt-2 text-xs leading-snug text-muted-foreground sm:-mt-4 sm:text-sm sm:leading-relaxed md:text-base">
                                    {t(
                                        `Lima tujuan utama penyelenggaraan pendidikan, penelitian, pengabdian kepada masyarakat, kerja sama, dan tata kelola di ${facultyName}.`,
                                        `Five core objectives guiding education, research, community service, partnerships, and governance at the ${facultyName}.`,
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* 5 Poin Tujuan FST */}
                        <ol className="space-y-4 lg:col-span-8">
                            {content.objectives.map((objective, idx) => {
                                const Icon = objectiveIcons[idx] ?? Target;

                                return (
                                    <li key={idx}>
                                        <div className="flex items-start gap-4 rounded-2xl border-2 border-neutral-300/90 bg-card p-5 md:p-6 dark:border-neutral-700">
                                            <div className="flex shrink-0 flex-col items-center gap-1.5">
                                                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                                    <Icon className="size-5" />
                                                </span>
                                                <span className="text-[11px] font-extrabold text-muted-foreground tabular-nums">
                                                    {String(idx + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                            </div>

                                            <p className="pt-0.5 text-sm leading-relaxed text-foreground/90 md:text-base">
                                                {objective}
                                            </p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </div>
            </section>

            {/* 4. Sasaran Strategis FST */}
            <section
                id="sasaran-strategis"
                className="scroll-mt-20 bg-muted/40 py-8 sm:py-10 md:py-12 dark:bg-neutral-900/60"
            >
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                    <SectionHeading
                        eyebrow={t('Target Capaian', 'Performance Targets')}
                        title={t(
                            'Sasaran Strategis FST',
                            'FST Strategic Targets',
                        )}
                    />

                    <ol className="grid gap-4 md:grid-cols-2">
                        {content.strategicTargets.map((target, idx) => (
                            <li key={idx}>
                                <div className="flex h-full items-start gap-4 rounded-2xl border-2 border-neutral-300/90 bg-card p-5 md:p-6 dark:border-neutral-700">
                                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-xs font-extrabold text-primary tabular-nums">
                                        {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <p className="pt-1 text-sm leading-relaxed text-foreground/90 md:text-base">
                                        {target}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        </>
    );
}
