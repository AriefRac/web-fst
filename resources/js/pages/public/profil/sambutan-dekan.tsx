import { Head } from '@inertiajs/react';
import { Quote, UserRound } from 'lucide-react';
import { useMemo } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { SectionHeading } from '@/components/public/section-heading';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { site } from '@/data/site';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';

type DeanProfileProp = {
    name: string;
    photo: string | null;
    greeting: string;
    greetingEn: string;
};

export default function SambutanDekan({
    deanProfile,
}: {
    deanProfile?: DeanProfileProp | null;
}) {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const deanName = deanProfile?.name || site.dean.name;
    const deanPhoto = deanProfile?.photo || site.dean.photo;
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (
            language !== 'en' ||
            deanProfile?.greetingEn ||
            !deanProfile?.greeting
        ) {
            return [];
        }
        return [{ key: 'dean:greeting', text: deanProfile.greeting }];
    }, [deanProfile?.greeting, deanProfile?.greetingEn, language]);
    const autoMap = useAutoTranslateEntries(pendingEntries, language);
    const greetingRaw =
        language === 'en'
            ? deanProfile?.greetingEn ||
              autoMap['dean:greeting'] ||
              deanProfile?.greeting
            : deanProfile?.greeting;
    const greetingParagraphs = greetingRaw
        ? greetingRaw
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean)
        : [];

    return (
        <>
            <Head title={t('Sambutan Dekan', "Dean's Welcome")} />

            <section className="relative overflow-hidden py-7 sm:py-10 md:py-12">
                {/* Dekorasi lembut latar belakang (radial-gradient ringan tanpa blur-3xl) */}
                <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[radial-gradient(circle,var(--primary-soft)_0%,transparent_70%)]" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-yellow)_18%,transparent)_0%,transparent_70%)]" />

                <div className="relative mx-auto max-w-6xl px-4 md:px-6">
                    <Reveal>
                        <SectionHeading
                            eyebrow={t('Profil Fakultas', 'Faculty Profile')}
                            title={t('Sambutan Dekan', "Dean's Welcome")}
                        />
                    </Reveal>

                    <div className="mt-4 grid items-center gap-6 sm:mt-8 md:grid-cols-5 md:gap-12 lg:gap-16">
                        {/* Foto & Identitas Dekan */}
                        <Reveal className="md:col-span-2" y={32}>
                            <div className="flex flex-col items-center">
                                <CardContainer className="inter-var w-full">
                                    <CardBody className="group/card relative h-auto w-full rounded-2xl border border-primary/10 bg-white p-3 shadow-xl shadow-primary/5 transition-shadow hover:shadow-2xl hover:shadow-primary/10 dark:border-white/[0.2] dark:bg-neutral-900">
                                        <CardItem
                                            translateZ="80"
                                            className="w-full"
                                        >
                                            <div className="relative overflow-hidden rounded-xl bg-primary-soft shadow-inner">
                                                {deanPhoto ? (
                                                    <img
                                                        src={deanPhoto}
                                                        alt={t(
                                                            `Foto ${deanName}`,
                                                            `Photo of ${deanName}`,
                                                        )}
                                                        width={600}
                                                        height={750}
                                                        loading="lazy"
                                                        className="aspect-[4/5] w-full object-cover object-top transition-transform duration-500 group-hover/card:scale-105"
                                                    />
                                                ) : (
                                                    <div className="flex aspect-[4/5] w-full items-center justify-center bg-primary-soft/60 text-primary/45">
                                                        <UserRound className="size-24" />
                                                    </div>
                                                )}
                                            </div>
                                        </CardItem>
                                    </CardBody>
                                </CardContainer>

                                {/* Keterangan Dekan di Bawah Foto */}
                                <div className="mt-3 text-center sm:mt-4">
                                    <h3 className="text-base font-bold text-foreground sm:text-lg">
                                        {deanName}
                                    </h3>
                                    <p className="mt-0.5 text-xs font-semibold text-primary sm:mt-1 sm:text-sm">
                                        {t(
                                            `Dekan ${facultyName}`,
                                            `Dean, ${facultyName}`,
                                        )}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
                                        {site.university}
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Naskah Sambutan Dekan */}
                        <Reveal className="md:col-span-3" delay={0.15}>
                            <div className="relative">
                                <Quote className="absolute -top-2 -left-1 size-8 text-brand-yellow/40 sm:-top-3 sm:-left-2 sm:size-12" />
                                <div className="relative space-y-3 pl-5 text-xs leading-relaxed text-foreground/85 sm:space-y-5 sm:pl-8 sm:text-base md:text-lg">
                                    <p className="font-semibold text-primary">
                                        Assalamu&apos;alaikum warahmatullahi
                                        wabarakatuh.
                                    </p>
                                    {greetingParagraphs.length > 0 ? (
                                        greetingParagraphs.map((para, idx) => (
                                            <p key={idx}>{para}</p>
                                        ))
                                    ) : (
                                        <>
                                            <p>
                                                {t(
                                                    `Selamat datang di ${facultyName} ${site.university}. Kami berkomitmen menghadirkan pendidikan sains dan teknologi yang unggul, inovatif, dan berdaya saing serta berlandaskan nilai-nilai keislaman.`,
                                                    `Welcome to the ${facultyName}, ${site.university}. We are committed to delivering excellent, innovative, and competitive science and technology education grounded in Islamic values.`,
                                                )}
                                            </p>
                                            <p>
                                                {t(
                                                    'Melalui portal ini, kami menyajikan informasi program studi, riset, dan kegiatan akademik secara transparan bagi sivitas akademika maupun masyarakat. Mari bersama memajukan bangsa melalui sains dan teknologi.',
                                                    'Through this portal, we transparently present information on study programs, research, and academic activities for the academic community and the public. Let us advance the nation together through science and technology.',
                                                )}
                                            </p>
                                        </>
                                    )}
                                    <p className="pt-2 font-semibold text-primary">
                                        Wassalamu&apos;alaikum warahmatullahi
                                        wabarakatuh.
                                    </p>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>
        </>
    );
}
