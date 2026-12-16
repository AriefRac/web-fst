import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Briefcase,
    Building2,
    CornerDownRight,
    FlaskConical,
    GitFork,
    GraduationCap,
    LayoutGrid,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { OrgChartView } from '@/components/public/org-chart-view';
import { OrgProdiCard, OrgSlotCard } from '@/components/public/org-slot-card';
import { PageHeader } from '@/components/public/page-header';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { lecturers, orgDivisions, orgPositionSlots } from '@/data/dummy';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import {
    getFacultyName,
    translateFunctionalPosition,
    translateStudyProgram,
} from '@/i18n/core';
import {
    localizeLecturer,
    localizeOrgDivision,
    localizeOrgPositionSlot,
} from '@/i18n/dummy-content';
import {
    buildDynamicDirectorySections,
    buildDynamicOrgTree,
    findLinkedLecturer,
    resolveSlotVisual,
    type OrgDirectorySection,
} from '@/lib/org-structure';
import { programBadgeClasses } from '@/lib/program-theme';
import { cn } from '@/lib/utils';
import type { OrgPositionSlot } from '@/types/content';

type ViewMode = 'direktori' | 'bagan';

function scrollToSection(hash: string) {
    const target = document.querySelector(hash);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
    }
}

function DivisionHeading({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                {title}
            </h2>
            {description && (
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
                    {description}
                </p>
            )}
        </div>
    );
}

/** Wadah bersih untuk jabatan pelaksana di bawah naungan pimpinan/divisi terkait. */
function SubordinateSection({
    parentLabel,
    slots,
    onSelect,
}: {
    parentLabel: string;
    slots: OrgPositionSlot[];
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    const { t } = useLanguage();
    if (slots.length === 0) {
        return null;
    }

    const gridClassName =
        slots.length <= 3
            ? 'sm:grid-cols-2 md:grid-cols-3'
            : 'sm:grid-cols-2 lg:grid-cols-4';

    return (
        <div className="mt-8 border-t border-border/70 pt-6">
            <p className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground sm:text-sm">
                <CornerDownRight className="size-3.5 text-primary" />
                <span>
                    {t('Di bawah naungan', 'Under')}{' '}
                    <span className="font-bold text-foreground">
                        {parentLabel}
                    </span>
                </span>
            </p>

            <div className={cn('grid gap-5', gridClassName)}>
                {slots.map((slot) => (
                    <OrgSlotCard
                        key={slot.slotCode}
                        slot={slot}
                        onSelect={onSelect}
                    />
                ))}
            </div>
        </div>
    );
}

/** Merender 1 section divisi secara dinamis pada Versi Direktori. */
function DirectoryDivisionSection({
    section,
    onSelectSlot,
}: {
    section: OrgDirectorySection;
    onSelectSlot: (slot: OrgPositionSlot) => void;
}) {
    const { language, t } = useLanguage();
    const { division, mode, primarySlots, prodiGroups, subordinateGroups } =
        section;
    const sectionId = `div-${division.code}`;

    if (mode === 'prodi-cards') {
        return (
            <div id={sectionId} className="scroll-mt-24">
                <DivisionHeading
                    title={division.name}
                    description={division.taskDescription}
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {prodiGroups.map((group) => (
                        <OrgProdiCard
                            key={group.studyProgram}
                            group={group}
                            onSelect={onSelectSlot}
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (mode === 'functional-links') {
        return (
            <div
                id={sectionId}
                className="scroll-mt-24 border-t border-border/70 pt-12"
            >
                <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                            {division.name}
                        </h2>
                        {division.taskDescription && (
                            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
                                {division.taskDescription}
                            </p>
                        )}
                    </div>

                    <Button asChild className="shrink-0 gap-2">
                        <Link href="/dosen">
                            {t(
                                'Lihat Direktori Dosen',
                                'View Lecturer Directory',
                            )}
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                    {primarySlots.map((kjf) => (
                        <Link
                            key={kjf.slotCode}
                            href="/dosen"
                            className="group flex flex-col justify-between rounded-lg border border-t-[3px] border-border/80 border-t-primary bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                        >
                            <p className="text-xs font-bold text-primary">
                                {kjf.title}
                            </p>
                            {kjf.studyProgram && (
                                <span
                                    className={cn(
                                        'mt-3 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                                        programBadgeClasses[kjf.studyProgram] ??
                                            'border-primary/25 bg-primary-soft text-primary',
                                    )}
                                >
                                    {t(
                                        `Prodi ${kjf.studyProgram}`,
                                        `${translateStudyProgram(kjf.studyProgram, language)} Program`,
                                    )}
                                </span>
                            )}
                        </Link>
                    ))}
                </div>
            </div>
        );
    }

    const primaryGridClass =
        primarySlots.length <= 3
            ? 'sm:grid-cols-2 lg:grid-cols-3'
            : 'sm:grid-cols-2 lg:grid-cols-4';

    return (
        <div id={sectionId} className="scroll-mt-24">
            <DivisionHeading
                title={division.name}
                description={division.taskDescription}
            />

            {primarySlots.length > 0 ? (
                <div className={cn('grid gap-6', primaryGridClass)}>
                    {primarySlots.map((slot) => (
                        <OrgSlotCard
                            key={slot.slotCode}
                            slot={slot}
                            emphasized={
                                slot.slotCode === 'dekan' ||
                                primarySlots.length === 1
                            }
                            onSelect={onSelectSlot}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-sm text-muted-foreground">
                    {t(
                        'Belum ada jabatan terdaftar pada divisi ini.',
                        'No positions registered in this division yet.',
                    )}
                </div>
            )}

            {subordinateGroups.map((subGroup) => (
                <SubordinateSection
                    key={subGroup.parentLabel}
                    parentLabel={subGroup.parentLabel}
                    slots={subGroup.slots}
                    onSelect={onSelectSlot}
                />
            ))}
        </div>
    );
}

export default function StrukturOrganisasi() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [viewMode, setViewMode] = useState<ViewMode>('direktori');
    const [selectedSlotCode, setSelectedSlotCode] = useState<string | null>(
        null,
    );

    const localizedSlots = useMemo(
        () =>
            orgPositionSlots.map((slot) =>
                localizeOrgPositionSlot(slot, language),
            ),
        [language],
    );
    const localizedDivisions = useMemo(
        () => orgDivisions.map((div) => localizeOrgDivision(div, language)),
        [language],
    );

    const { divisionsByCode, sections: directorySections } = useMemo(
        () => buildDynamicDirectorySections(localizedSlots, localizedDivisions),
        [localizedDivisions, localizedSlots],
    );
    const chartTree = useMemo(
        () => buildDynamicOrgTree(localizedSlots, localizedDivisions),
        [localizedDivisions, localizedSlots],
    );

    const selectedSlot = useMemo(
        () =>
            selectedSlotCode
                ? (localizedSlots.find(
                      (s) => s.slotCode === selectedSlotCode,
                  ) ?? null)
                : null,
        [localizedSlots, selectedSlotCode],
    );
    const rawLinkedLecturer = useMemo(
        () => findLinkedLecturer(selectedSlot, lecturers),
        [selectedSlot],
    );
    const linkedLecturer = rawLinkedLecturer
        ? localizeLecturer(rawLinkedLecturer, language)
        : null;

    const selectedVisual = selectedSlot
        ? resolveSlotVisual(selectedSlot, language)
        : null;

    const handleSelectSlot = (slot: OrgPositionSlot) =>
        setSelectedSlotCode(slot.slotCode);

    return (
        <>
            <Head
                title={t('Struktur Organisasi', 'Organizational Structure')}
            />

            {/* Tajuk halaman */}
            <PageHeader
                eyebrow={t('Profil Fakultas', 'Faculty Profile')}
                title={t('Struktur Organisasi', 'Organizational Structure')}
                description={t(
                    `Susunan pimpinan dekanat, pengelola program studi, unit laboratorium, dan layanan administrasi ${facultyName} ${site.university}.`,
                    `Leadership structure of the Dean's Office, study program heads, laboratory units, and administrative services at the ${facultyName}, ${site.university}.`,
                )}
                decoration="building"
            >
                {viewMode === 'direktori' && (
                    <nav
                        aria-label={t(
                            'Navigasi bagian Struktur Organisasi',
                            'Organizational structure section navigation',
                        )}
                        className="mt-6 flex max-w-xl flex-wrap gap-2"
                    >
                        {directorySections.map((section) => (
                            <a
                                key={section.division.code}
                                href={`#div-${section.division.code}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToSection(
                                        `#div-${section.division.code}`,
                                    );
                                }}
                                className="inline-flex items-center rounded-full border border-neutral-300/90 bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-primary/40 hover:bg-primary hover:text-primary-foreground dark:border-neutral-700"
                            >
                                {section.division.name}
                            </a>
                        ))}
                    </nav>
                )}
            </PageHeader>

            {/* Konten Struktur Organisasi */}
            <section className="py-7 sm:py-10 md:py-12">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* Bar Pengalih Mode Tampilan */}
                    <div className="mb-7 flex flex-col gap-4 rounded-xl border bg-muted/25 p-4 sm:mb-9 sm:flex-row sm:items-center sm:justify-between dark:bg-neutral-900/40">
                        <p className="text-sm font-bold text-foreground">
                            {t(
                                'Tampilan Struktur Organisasi',
                                'Organizational Structure View',
                            )}
                        </p>

                        <div
                            role="tablist"
                            aria-label={t(
                                'Pilih versi tampilan struktur organisasi',
                                'Select organizational structure view mode',
                            )}
                            className="inline-flex self-start rounded-lg border bg-card p-1 shadow-xs sm:self-auto"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={viewMode === 'direktori'}
                                onClick={() => setViewMode('direktori')}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors md:text-sm',
                                    viewMode === 'direktori'
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <LayoutGrid className="size-4" />
                                {t('Versi Direktori', 'Directory View')}
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={viewMode === 'bagan'}
                                onClick={() => setViewMode('bagan')}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors md:text-sm',
                                    viewMode === 'bagan'
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <GitFork className="size-4" />
                                {t('Versi Bagan', 'Chart View')}
                            </button>
                        </div>
                    </div>

                    {viewMode === 'bagan' ? (
                        <OrgChartView
                            treeNodes={chartTree}
                            onSelectSlot={handleSelectSlot}
                        />
                    ) : (
                        <div className="space-y-16 md:space-y-20">
                            {directorySections.map((section) => (
                                <DirectoryDivisionSection
                                    key={section.division.code}
                                    section={section}
                                    onSelectSlot={handleSelectSlot}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Modal Detail Slot Jabatan & Pemangku */}
            <Dialog
                open={selectedSlot !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedSlotCode(null);
                    }
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
                    {selectedSlot && selectedVisual && (
                        <>
                            <DialogHeader>
                                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
                                    <div
                                        className={cn(
                                            'size-36 shrink-0 overflow-hidden rounded-2xl border border-black/10 shadow-md sm:size-44 dark:border-white/15',
                                            selectedVisual.photoBgClass,
                                        )}
                                    >
                                        <img
                                            src={selectedVisual.photoSrc}
                                            alt={t(
                                                `Foto ${selectedVisual.holderName}`,
                                                `Photo of ${selectedVisual.holderName}`,
                                            )}
                                            className={cn(
                                                'size-full object-cover',
                                                selectedVisual.isFallbackPhoto
                                                    ? 'object-bottom pt-2'
                                                    : 'object-top',
                                            )}
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                                            {selectedSlot.title}
                                        </span>
                                        <DialogTitle className="mt-2 text-xl leading-snug font-bold">
                                            {selectedVisual.holderName}
                                        </DialogTitle>
                                        <DialogDescription className="mt-1">
                                            {divisionsByCode[
                                                selectedSlot.divisionCode
                                            ]?.name ??
                                                (selectedSlot.studyProgram
                                                    ? t(
                                                          `Program Studi ${selectedSlot.studyProgram}`,
                                                          `${translateStudyProgram(selectedSlot.studyProgram, language)} Study Program`,
                                                      )
                                                    : facultyName)}
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <div className="mt-4 space-y-4">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-1 font-medium text-muted-foreground">
                                        {selectedSlot.branch ===
                                        'laboratorium' ? (
                                            <FlaskConical className="size-3.5 text-primary" />
                                        ) : (
                                            <Building2 className="size-3.5 text-primary" />
                                        )}
                                        {t('Kode Slot', 'Slot Code')}:{' '}
                                        {selectedSlot.slotCode}
                                    </span>
                                    {linkedLecturer && (
                                        <span className="inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-1 font-medium text-muted-foreground">
                                            <Briefcase className="size-3.5 text-primary" />
                                            {translateFunctionalPosition(
                                                linkedLecturer.functionalPosition,
                                                language,
                                            )}
                                        </span>
                                    )}
                                </div>

                                {selectedSlot.slotCode ===
                                    'pranata-lab-pendidikan' && (
                                    <div className="rounded-xl border border-primary/20 bg-primary-soft/40 p-3.5 text-xs leading-relaxed text-foreground">
                                        <p className="font-bold text-primary">
                                            {t(
                                                'Kedudukan & Tugas (PermenPANRB No. 7 Tahun 2019)',
                                                'Role & Duties (PermenPANRB No. 7 of 2019)',
                                            )}
                                        </p>
                                        <p className="mt-1 text-muted-foreground">
                                            {t(
                                                'Berkedudukan sebagai pelaksana teknis fungsional pengelolaan laboratorium pendidikan di bawah koordinasi Kepala Laboratorium dan Pimpinan Fakultas, meliputi perencanaan, pengoperasian peralatan & bahan, pemeliharaan, evaluasi sistem kerja, serta pengembangan kegiatan laboratorium.',
                                                'Serves as a functional technical officer managing educational laboratories under the coordination of the Head of Laboratory and Faculty Leadership, covering planning, operation of equipment and materials, maintenance, system evaluation, and development of laboratory activities.',
                                            )}
                                        </p>
                                    </div>
                                )}

                                {linkedLecturer && (
                                    <>
                                        <div>
                                            <h4 className="mb-2 text-xs font-bold tracking-wider text-primary uppercase">
                                                {t(
                                                    'Bidang Keahlian',
                                                    'Areas of Expertise',
                                                )}
                                            </h4>
                                            <div className="flex flex-wrap gap-1.5">
                                                {linkedLecturer.expertise.map(
                                                    (skill) => (
                                                        <span
                                                            key={skill}
                                                            className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary"
                                                        >
                                                            <BookOpen className="size-3" />
                                                            {skill}
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        </div>

                                        {linkedLecturer.educationHistory
                                            .length > 0 && (
                                            <div>
                                                <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-primary uppercase">
                                                    <GraduationCap className="size-3.5" />
                                                    {t(
                                                        'Riwayat Pendidikan Terakhir',
                                                        'Latest Education',
                                                    )}
                                                </h4>
                                                <div className="rounded-lg border bg-muted/35 p-3">
                                                    <p className="text-sm font-semibold text-foreground">
                                                        {
                                                            linkedLecturer
                                                                .educationHistory[0]
                                                                .degree
                                                        }{' '}
                                                        —{' '}
                                                        {
                                                            linkedLecturer
                                                                .educationHistory[0]
                                                                .field
                                                        }
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {
                                                            linkedLecturer
                                                                .educationHistory[0]
                                                                .institution
                                                        }{' '}
                                                        (
                                                        {
                                                            linkedLecturer
                                                                .educationHistory[0]
                                                                .year
                                                        }
                                                        )
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="pt-1">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="w-full gap-2"
                                            >
                                                <Link href="/dosen">
                                                    {t(
                                                        'Lihat Profil Lengkap di Halaman Dosen',
                                                        'View Full Profile on Lecturers Page',
                                                    )}
                                                    <ArrowRight className="size-3.5" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
