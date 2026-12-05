import { Head, Link } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    CheckCircle2,
    ExternalLink,
    FileText,
    ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CountUp } from '@/components/motion/count-up';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { programAccreditations } from '@/data/dummy';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import {
    getFacultyName,
    translateAccreditation,
    translateIndonesianDateLabel,
    translateStudyProgram,
} from '@/i18n/core';
import { cn } from '@/lib/utils';
import type { ProgramAccreditation } from '@/types/content';

const accreditationTextClasses: Record<string, string> = {
    Unggul: 'text-amber-700 dark:text-amber-400',
    'Baik Sekali': 'text-emerald-700 dark:text-emerald-400',
    Baik: 'text-sky-700 dark:text-sky-400',
};

function hasDirectCertificateFile(url?: string | null): url is string {
    return Boolean(url && !url.startsWith('#'));
}

export default function Akreditasi() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [previewItem, setPreviewItem] = useState<ProgramAccreditation | null>(
        null,
    );

    const accreditationStats = useMemo(() => {
        const counts = new Map<string, number>();
        for (const item of programAccreditations) {
            counts.set(
                item.accreditation,
                (counts.get(item.accreditation) ?? 0) + 1,
            );
        }

        const rankOrder = ['Unggul', 'Baik Sekali', 'Baik', 'A', 'B', 'C'];
        const sortedRanks = [...counts.entries()].sort(([a], [b]) => {
            const idxA = rankOrder.indexOf(a);
            const idxB = rankOrder.indexOf(b);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            if (idxA !== -1) return -1;
            if (idxB !== -1) return 1;
            return a.localeCompare(b);
        });

        return [
            {
                key: 'total',
                label: t('Total Program Studi', 'Total Study Programs'),
                value: programAccreditations.length,
                icon: BookOpen,
            },
            ...sortedRanks.map(([rank, total]) => {
                const translatedRank = translateAccreditation(rank, language);
                return {
                    key: rank,
                    label: t(
                        `Akreditasi ${rank}`,
                        `${translatedRank} Accreditation`,
                    ),
                    value: total,
                    icon:
                        rank === 'Unggul' || rank === 'A'
                            ? Award
                            : rank === 'Baik Sekali' || rank === 'B'
                              ? ShieldCheck
                              : CheckCircle2,
                };
            }),
        ];
    }, [language, t]);

    return (
        <>
            <Head title={t('Akreditasi', 'Accreditation')} />

            <PageHeader
                eyebrow={t('Profil Fakultas', 'Faculty Profile')}
                title={t('Akreditasi', 'Accreditation')}
                description={t(
                    `Informasi status akreditasi, masa berlaku, dan dokumen sertifikat resmi seluruh program studi di ${facultyName} ${site.university}.`,
                    `Official accreditation status, validity periods, and certificate documents for all study programs at the ${facultyName}, ${site.university}.`,
                )}
                decoration="building"
            />

            {/* Kartu akumulasi akreditasi menumpang di tepi bawah hero (gaya StatsBand beranda) */}
            <section className="theme-light relative z-20 mx-auto -mt-8 max-w-7xl px-3 sm:px-4 md:-mt-12 md:px-6">
                <Reveal y={24}>
                    <div
                        className={cn(
                            'grid overflow-hidden rounded-2xl border bg-white shadow-xl shadow-primary/10 [&>*+*]:border-l',
                            accreditationStats.length <= 2
                                ? 'grid-cols-2'
                                : accreditationStats.length === 3
                                  ? 'grid-cols-3'
                                  : 'grid-cols-2 md:grid-cols-4 max-md:[&>*:nth-child(3)]:border-l-0 max-md:[&>*:nth-child(n+3)]:border-t',
                        )}
                    >
                        {accreditationStats.map((stat, i) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.key}
                                    className="group relative flex flex-col items-center gap-1.5 p-3.5 text-center sm:gap-2 sm:p-5 md:flex-row md:gap-4 md:p-7 md:text-left"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground md:size-12">
                                        <Icon className="size-5 md:size-6" />
                                    </span>
                                    <div className="min-w-0">
                                        <CountUp
                                            to={stat.value}
                                            duration={1.4 + i * 0.15}
                                            className="block text-2xl font-extrabold tracking-tight text-primary-strong tabular-nums md:text-4xl"
                                        />
                                        <span className="block text-[11px] leading-tight font-medium text-muted-foreground sm:text-xs md:text-sm">
                                            {stat.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Reveal>
            </section>

            {/* Tabel Akreditasi */}
            <section className="py-8 md:py-12">
                <div className="mx-auto max-w-7xl px-2.5 sm:px-4 md:px-6">
                    <div className="overflow-hidden rounded-xl border-2 border-neutral-300/90 bg-card shadow-sm dark:border-neutral-700">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b-2 border-primary-strong/30 bg-primary text-[9px] leading-tight font-bold tracking-normal text-primary-foreground uppercase sm:text-xs sm:tracking-wider md:text-sm">
                                    <th
                                        scope="col"
                                        className="px-2 py-2.5 sm:px-5 sm:py-4 md:px-7"
                                    >
                                        {t('Program Studi', 'Study Program')}
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-1.5 py-2.5 sm:px-5 sm:py-4 md:px-7"
                                    >
                                        {t('Akreditasi', 'Accreditation')}
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-1.5 py-2.5 sm:px-5 sm:py-4 md:px-7"
                                    >
                                        {t('Masa Berlaku', 'Valid Until')}
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-2 py-2.5 text-right sm:px-5 sm:py-4 md:px-7"
                                    >
                                        {t('Sertifikat', 'Certificate')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-primary/15 bg-purple-50/80 dark:divide-primary/25 dark:bg-purple-950/35">
                                {programAccreditations.map((item) => {
                                    const isDirectUrl =
                                        hasDirectCertificateFile(
                                            item.certificateUrl,
                                        );
                                    const programDisplay =
                                        translateStudyProgram(
                                            item.studyProgram,
                                            language,
                                        );
                                    const rankDisplay = translateAccreditation(
                                        item.accreditation,
                                        language,
                                    );
                                    const validUntilDisplay =
                                        translateIndonesianDateLabel(
                                            item.validUntil,
                                            language,
                                        );

                                    return (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/35"
                                        >
                                            <td className="px-2 py-3 align-middle text-[11px] font-semibold text-foreground sm:px-5 sm:py-4 sm:text-sm md:px-7 md:py-5 md:text-base">
                                                {programDisplay}
                                            </td>

                                            <td
                                                className={cn(
                                                    'px-1.5 py-3 align-middle text-[11px] font-bold whitespace-nowrap sm:px-5 sm:py-4 sm:text-sm md:px-7 md:py-5 md:text-base',
                                                    accreditationTextClasses[
                                                        item.accreditation
                                                    ] ?? 'text-primary',
                                                )}
                                            >
                                                {rankDisplay}
                                            </td>

                                            <td className="px-1.5 py-3 align-middle text-[9.5px] font-medium tracking-tight whitespace-nowrap text-foreground/90 sm:px-5 sm:py-4 sm:text-xs sm:tracking-normal md:px-7 md:py-5 md:text-base">
                                                {t(
                                                    `s.d. ${validUntilDisplay}`,
                                                    `Until ${validUntilDisplay}`,
                                                )}
                                            </td>

                                            <td className="px-2 py-3 text-right align-middle sm:px-5 sm:py-4 md:px-7 md:py-5">
                                                {isDirectUrl ? (
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-6 gap-1 px-1.5 text-[10px] sm:h-9 sm:gap-2 sm:px-3.5 sm:text-sm"
                                                    >
                                                        <a
                                                            href={
                                                                item.certificateUrl ??
                                                                '#'
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <FileText className="size-3 text-primary sm:size-4" />
                                                            <span className="sm:hidden">
                                                                {t(
                                                                    'File',
                                                                    'File',
                                                                )}
                                                            </span>
                                                            <span className="hidden sm:inline">
                                                                {t(
                                                                    'Lihat Sertifikat',
                                                                    'View Certificate',
                                                                )}
                                                            </span>
                                                            <ExternalLink className="hidden size-3.5 text-muted-foreground sm:inline" />
                                                        </a>
                                                    </Button>
                                                ) : item.certificateUrl ? (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-6 gap-1 px-1.5 text-[10px] sm:h-9 sm:gap-2 sm:px-3.5 sm:text-sm"
                                                        onClick={() =>
                                                            setPreviewItem(item)
                                                        }
                                                    >
                                                        <FileText className="size-3 text-primary sm:size-4" />
                                                        <span className="sm:hidden">
                                                            File
                                                        </span>
                                                        <span className="hidden sm:inline">
                                                            {t(
                                                                'Lihat Sertifikat',
                                                                'View Certificate',
                                                            )}
                                                        </span>
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-1.5 text-[10px] sm:h-9 sm:px-3.5 sm:text-sm"
                                                        disabled
                                                    >
                                                        {t('Kosong', 'Empty')}
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <p className="mt-4 text-xs text-muted-foreground">
                        {t(
                            'Kumpulan dokumen resmi lainnya juga dapat diakses melalui halaman',
                            'Other official documents can also be accessed via the',
                        )}{' '}
                        <Link
                            href="/dokumen"
                            className="font-semibold text-primary underline-offset-4 hover:underline"
                        >
                            {t('Unduhan & Dokumen', 'Downloads & Documents')}
                        </Link>
                        {t('.', ' page.')}
                    </p>
                </div>
            </section>

            {/* Pratinjau info sertifikat saat tautan PDF belum diisi di CMS */}
            <Dialog
                open={previewItem !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewItem(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    {previewItem && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {t(
                                        `Sertifikat Akreditasi ${previewItem.degree} ${previewItem.studyProgram}`,
                                        `Accreditation Certificate – ${previewItem.degree} ${translateStudyProgram(previewItem.studyProgram, language)}`,
                                    )}
                                </DialogTitle>
                                <DialogDescription>
                                    {t(
                                        `Peringkat ${previewItem.accreditation} · Berlaku s.d. ${previewItem.validUntil}`,
                                        `Rating: ${translateAccreditation(previewItem.accreditation, language)} · Valid until ${translateIndonesianDateLabel(previewItem.validUntil, language)}`,
                                    )}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-3 text-sm">
                                {previewItem.issuer && (
                                    <div className="rounded-lg border bg-muted/35 p-3">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            {t(
                                                'Lembaga Akreditasi',
                                                'Accreditation Body',
                                            )}
                                        </p>
                                        <p className="mt-0.5 font-semibold text-foreground">
                                            {previewItem.issuer}
                                        </p>
                                    </div>
                                )}
                                {previewItem.decreeNumber && (
                                    <div className="rounded-lg border bg-muted/35 p-3">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            {t('Nomor SK', 'Decree Number')}
                                        </p>
                                        <p className="mt-0.5 font-semibold text-foreground">
                                            {previewItem.decreeNumber}
                                        </p>
                                    </div>
                                )}
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    {t(
                                        'Berkas PDF sertifikat akreditasi akan segera ditautkan melalui sistem CMS. Anda dapat memeriksa arsip publik di halaman',
                                        'The accreditation certificate PDF will be linked soon via the CMS. You may browse public archives on the',
                                    )}{' '}
                                    <Link
                                        href="/dokumen"
                                        className="font-semibold text-primary underline-offset-4 hover:underline"
                                    >
                                        {t(
                                            'Unduhan & Dokumen',
                                            'Downloads & Documents',
                                        )}
                                    </Link>
                                    {t('.', ' page.')}
                                </p>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
