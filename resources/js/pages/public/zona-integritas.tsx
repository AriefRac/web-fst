import { Head } from '@inertiajs/react';
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { pilarZonaIntegritas } from '@/data/layanan';
import { useLanguage } from '@/hooks/use-language';
import { localizePilarZonaIntegritas } from '@/i18n/collections';
import { getFacultyName } from '@/i18n/core';

export default function ZonaIntegritas() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const localizedPilars = localizePilarZonaIntegritas(
        pilarZonaIntegritas,
        language,
    );

    return (
        <>
            <Head
                title={t(
                    `Zona Integritas - ${facultyName}`,
                    `Integrity Zone - ${facultyName}`,
                )}
            />

            <PageHeader
                eyebrow={t('Tata Kelola', 'Governance')}
                title={t('Zona Integritas', 'Integrity Zone')}
                description={t(
                    `Komitmen ${facultyName} UIN Sultan Maulana Hasanuddin Banten dalam mewujudkan tata kelola pemerintahan yang bersih, transparan, akuntabel, dan bebas dari praktik korupsi.`,
                    `The commitment of ${facultyName}, UIN Sultan Maulana Hasanuddin Banten to realizing clean, transparent, accountable, and corruption-free institutional governance.`,
                )}
                decoration="building"
            />

            <main className="bg-muted/25 py-12 md:py-20 dark:bg-background">
                <div className="mx-auto max-w-7xl space-y-16 px-4 md:px-6">
                    {/* Maklumat Pelayanan */}
                    <Reveal>
                        <div className="rounded-3xl border-2 border-brand-yellow/30 bg-gradient-to-br from-amber-500/10 via-card to-primary-soft/30 p-8 text-center shadow-sm md:p-12">
                            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-yellow text-brand-yellow-foreground shadow-md">
                                <Award className="size-7" />
                            </div>
                            <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                {t(
                                    'Komitmen Bersama Dekanat FST',
                                    'Joint Commitment of FST Leadership',
                                )}
                            </span>
                            <h2 className="mt-2 text-2xl font-black text-foreground md:text-3xl">
                                {t(
                                    `Maklumat Pelayanan ${facultyName}`,
                                    `Public Service Charter – ${facultyName}`,
                                )}
                            </h2>
                            <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-foreground/80 italic md:text-base">
                                &ldquo;
                                {t(
                                    'Dengan ini, kami pimpinan dan seluruh civitas akademika Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten menyatakan sanggup menyelenggarakan pelayanan publik sesuai standar pelayanan yang telah ditetapkan, dan apabila tidak menepati janji ini, kami siap menerima sanksi sesuai ketentuan peraturan perundang-undangan.',
                                    'We, the leadership and entire academic community of the Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten, hereby pledge to deliver public services in accordance with established service standards, and should we fail to uphold this commitment, we stand ready to accept sanctions pursuant to applicable laws and regulations.',
                                )}
                                &rdquo;
                            </p>
                            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-xs font-bold text-primary shadow-sm">
                                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                <span>
                                    {t(
                                        'Dekan & Jajaran Pimpinan FST UIN Banten',
                                        'Dean & Leadership Board, FST UIN Banten',
                                    )}
                                </span>
                            </div>
                        </div>
                    </Reveal>

                    {/* 6 Pilar Area Perubahan */}
                    <section>
                        <Reveal>
                            <div className="mb-6">
                                <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                    {t(
                                        'Reformasi Birokrasi',
                                        'Bureaucratic Reform',
                                    )}
                                </p>
                                <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                    {t(
                                        '6 Area Perubahan Zona Integritas',
                                        '6 Integrity Zone Change Areas',
                                    )}
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                    {t(
                                        'Pilar penguatan tata kelola institusi dalam rangka mewujudkan birokrasi yang bersih, akuntabel, dan melayani.',
                                        'Core pillars strengthening institutional governance toward a clean, accountable, and service-oriented bureaucracy.',
                                    )}
                                </p>
                            </div>
                        </Reveal>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {localizedPilars.map((pilar, idx) => (
                                <Reveal key={pilar.number} delay={0.05 * idx}>
                                    <div className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:shadow-lg">
                                        <div className="flex items-center justify-between border-b border-border/70 pb-3">
                                            <span className="font-mono text-xl font-black text-primary">
                                                {pilar.number}
                                            </span>
                                            <ShieldCheck className="size-5 text-brand-yellow" />
                                        </div>
                                        <h3 className="mt-3 text-base font-bold text-foreground">
                                            {pilar.title}
                                        </h3>
                                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                            {pilar.desc}
                                        </p>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
