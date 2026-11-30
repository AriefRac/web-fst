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
    Sparkles,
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
import {
    lecturers,
    orgDivisions,
    orgPositionSlots,
    orgTiers,
} from '@/data/dummy';
import { site } from '@/data/site';
import {
    findLinkedLecturer,
    groupOrgSlots,
    resolveSlotVisual,
} from '@/lib/org-structure';
import { programBadgeClasses } from '@/lib/program-theme';
import { cn } from '@/lib/utils';
import type { OrgPositionSlot } from '@/types/content';

type ViewMode = 'direktori' | 'bagan';

const sectionAnchors = [
    { href: '#pimpinan', label: 'Pimpinan Fakultas' },
    { href: '#program-studi', label: 'Program Studi' },
    { href: '#laboratorium', label: 'Laboratorium' },
    { href: '#tata-usaha', label: 'Tata Usaha' },
    { href: '#jabatan-fungsional', label: 'Jabatan Fungsional' },
];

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
            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                {title}
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
                {description}
            </p>
        </div>
    );
}

/** Wadah jabatan pelaksana yang berada di bawah naungan pimpinan/divisi terkait. */
function SubordinatePanel({
    parentLabel,
    slots,
    gridClassName,
    onSelect,
}: {
    parentLabel: string;
    slots: OrgPositionSlot[];
    gridClassName: string;
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    if (slots.length === 0) {
        return null;
    }

    return (
        <div className="mt-6 flex flex-col items-center">
            <div aria-hidden="true" className="h-6 w-px bg-primary/35" />
            <div className="w-full rounded-2xl border border-dashed border-primary/30 bg-muted/25 p-4 sm:p-6 dark:bg-neutral-900/35">
                <p className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground sm:text-sm">
                    <CornerDownRight className="size-3.5 text-primary" />
                    <span>
                        Di bawah naungan{' '}
                        <span className="font-bold text-foreground">
                            {parentLabel}
                        </span>
                    </span>
                </p>

                <div className={cn('grid gap-4', gridClassName)}>
                    {slots.map((slot) => (
                        <OrgSlotCard
                            key={slot.slotCode}
                            slot={slot}
                            onSelect={onSelect}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function StrukturOrganisasi() {
    const [viewMode, setViewMode] = useState<ViewMode>('direktori');
    const [selectedSlot, setSelectedSlot] = useState<OrgPositionSlot | null>(
        null,
    );

    const structure = useMemo(
        () => groupOrgSlots(orgPositionSlots, orgDivisions, orgTiers),
        [],
    );
    const linkedLecturer = useMemo(
        () => findLinkedLecturer(selectedSlot, lecturers),
        [selectedSlot],
    );

    const selectedVisual = selectedSlot
        ? resolveSlotVisual(selectedSlot)
        : null;

    const dekanatDiv = structure.divisionsByCode['dekanat'];
    const prodiDiv = structure.divisionsByCode['program-studi'];
    const labDiv = structure.divisionsByCode['laboratorium'];
    const tuDiv = structure.divisionsByCode['tata-usaha'];
    const kjfDiv = structure.divisionsByCode['jabatan-fungsional'];

    return (
        <>
            <Head title="Struktur Organisasi" />

            {/* Tajuk halaman */}
            <PageHeader
                eyebrow="Profil Fakultas"
                title="Struktur Organisasi"
                description={`Susunan pimpinan dekanat, pengelola program studi, unit laboratorium, dan layanan administrasi ${site.facultyName} ${site.university}.`}
                decoration="building"
            >
                {viewMode === 'direktori' && (
                    <nav
                        aria-label="Navigasi bagian Struktur Organisasi"
                        className="mt-7 flex flex-wrap gap-2.5"
                    >
                        {sectionAnchors.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToSection(item.href);
                                }}
                                className="inline-flex items-center rounded-full border-2 border-neutral-300/90 bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-primary/40 hover:bg-primary hover:text-primary-foreground md:text-sm dark:border-neutral-700"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                )}
            </PageHeader>

            {/* Konten Struktur Organisasi + Pengalih Versi Direktori / Bagan */}
            <section className="py-10 md:py-14">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* Bar Pengalih Mode Tampilan */}
                    <div className="mb-10 flex flex-col gap-4 rounded-2xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-neutral-900/40">
                        <div>
                            <p className="text-sm font-bold text-foreground">
                                Tampilan Struktur Organisasi
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Gunakan{' '}
                                <span className="font-semibold text-foreground">
                                    Versi Direktori
                                </span>{' '}
                                untuk tampilan terperinci per divisi atau{' '}
                                <span className="font-semibold text-foreground">
                                    Versi Bagan
                                </span>{' '}
                                untuk melihat alur organisasi secara ringkas.
                            </p>
                        </div>

                        <div
                            role="tablist"
                            aria-label="Pilih versi tampilan struktur organisasi"
                            className="inline-flex self-start rounded-xl border bg-card p-1 shadow-xs sm:self-auto"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={viewMode === 'direktori'}
                                onClick={() => setViewMode('direktori')}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors md:text-sm',
                                    viewMode === 'direktori'
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <LayoutGrid className="size-4" />
                                Versi Direktori
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={viewMode === 'bagan'}
                                onClick={() => setViewMode('bagan')}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors md:text-sm',
                                    viewMode === 'bagan'
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <GitFork className="size-4" />
                                Versi Bagan
                            </button>
                        </div>
                    </div>

                    {viewMode === 'bagan' ? (
                        <OrgChartView
                            structure={structure}
                            onSelectSlot={setSelectedSlot}
                        />
                    ) : (
                        <div className="space-y-16 md:space-y-20">
                            {/* 1. Pimpinan Fakultas (Dekan & Wakil Dekan) */}
                            <div id="pimpinan" className="scroll-mt-24">
                                <DivisionHeading
                                    title={
                                        dekanatDiv?.name ?? 'Pimpinan Fakultas'
                                    }
                                    description={
                                        dekanatDiv?.taskDescription ??
                                        'Memimpin penyelenggaraan pendidikan, penelitian, pengabdian kepada masyarakat, kelembagaan, serta tata kelola administrasi dan keuangan fakultas.'
                                    }
                                />

                                {/* Dekan */}
                                {structure.dean && (
                                    <div className="mx-auto max-w-md">
                                        <OrgSlotCard
                                            slot={structure.dean}
                                            emphasized
                                            onSelect={setSelectedSlot}
                                        />
                                    </div>
                                )}

                                {/* Garis konektor ke 2 Wakil Dekan (desktop) */}
                                <div
                                    aria-hidden="true"
                                    className="mx-auto hidden max-w-2xl flex-col items-center md:flex"
                                >
                                    <div className="h-6 w-px bg-primary/30" />
                                    <div className="h-px w-full bg-primary/30" />
                                    <div className="flex w-full justify-between">
                                        <div className="h-5 w-px bg-primary/30" />
                                        <div className="h-5 w-px bg-primary/30" />
                                    </div>
                                </div>

                                {/* Wakil Dekan I & II */}
                                <div className="mt-4 grid gap-4 md:mt-0 md:grid-cols-2 md:gap-6">
                                    {structure.wd1 && (
                                        <OrgSlotCard
                                            slot={structure.wd1}
                                            emphasized
                                            onSelect={setSelectedSlot}
                                        />
                                    )}
                                    {structure.wd2 && (
                                        <OrgSlotCard
                                            slot={structure.wd2}
                                            emphasized
                                            onSelect={setSelectedSlot}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* 2. Divisi Pengelola Program Studi */}
                            <div id="program-studi" className="scroll-mt-24">
                                <DivisionHeading
                                    title={
                                        prodiDiv?.name ??
                                        'Pengelola Program Studi'
                                    }
                                    description={
                                        prodiDiv?.taskDescription ??
                                        'Merencanakan, melaksanakan, dan mengevaluasi proses pembelajaran serta pengembangan akademik di masing-masing program studi.'
                                    }
                                />
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                                    {structure.prodiGroups.map((group) => (
                                        <OrgProdiCard
                                            key={group.studyProgram}
                                            group={group}
                                            onSelect={setSelectedSlot}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* 3. Unit Laboratorium & Penunjang */}
                            <div id="laboratorium" className="scroll-mt-24">
                                <DivisionHeading
                                    title={
                                        labDiv?.name ??
                                        'Unit Laboratorium & Penunjang'
                                    }
                                    description={
                                        labDiv?.taskDescription ??
                                        'Mengelola fasilitas laboratorium praktikum, riset, kendali mutu akademik, serta pembinaan sumber belajar.'
                                    }
                                />
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {structure.labHeads.map((lab) => (
                                        <OrgSlotCard
                                            key={lab.slotCode}
                                            slot={lab}
                                            onSelect={setSelectedSlot}
                                        />
                                    ))}
                                </div>

                                <SubordinatePanel
                                    parentLabel="Unit Laboratorium & Penunjang"
                                    slots={structure.labSubordinates}
                                    gridClassName="sm:grid-cols-2 lg:grid-cols-3"
                                    onSelect={setSelectedSlot}
                                />
                            </div>

                            {/* 4. Subbagian Tata Usaha & Layanan */}
                            <div id="tata-usaha" className="scroll-mt-24">
                                <DivisionHeading
                                    title={
                                        tuDiv?.name ??
                                        'Subbagian Tata Usaha & Layanan'
                                    }
                                    description={
                                        tuDiv?.taskDescription ??
                                        'Menyelenggarakan layanan administrasi umum, kepegawaian, keuangan, perencanaan, kehumasan, dan sistem informasi fakultas.'
                                    }
                                />

                                {structure.kasubbag && (
                                    <div className="mx-auto max-w-md">
                                        <OrgSlotCard
                                            slot={structure.kasubbag}
                                            emphasized
                                            onSelect={setSelectedSlot}
                                        />
                                    </div>
                                )}

                                <SubordinatePanel
                                    parentLabel={
                                        structure.kasubbag
                                            ? `${structure.kasubbag.title}${structure.kasubbag.holder ? ` (${structure.kasubbag.holder.name})` : ''}`
                                            : 'Kasubbag Umum'
                                    }
                                    slots={structure.tuSubordinates}
                                    gridClassName="sm:grid-cols-2 lg:grid-cols-3"
                                    onSelect={setSelectedSlot}
                                />
                            </div>

                            {/* 5. Kelompok Jabatan Fungsional */}
                            <div
                                id="jabatan-fungsional"
                                className="scroll-mt-24 rounded-2xl border bg-muted/30 p-6 md:p-8 dark:bg-neutral-900/40"
                            >
                                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <h2 className="text-2xl font-bold tracking-tight text-foreground">
                                            {kjfDiv?.name ??
                                                'Kelompok Jabatan Fungsional'}
                                        </h2>
                                        <p className="mt-1.5 text-sm text-muted-foreground">
                                            {kjfDiv?.taskDescription ??
                                                `Melaksanakan tridarma perguruan tinggi berupa pendidikan, penelitian, dan pengabdian kepada masyarakat pada lima program studi di lingkungan ${site.facultyShort}.`}
                                        </p>
                                    </div>

                                    <Button asChild className="shrink-0 gap-2">
                                        <Link href="/dosen">
                                            Lihat Direktori Dosen
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                </div>

                                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                                    {structure.functionalGroups.map((kjf) => (
                                        <Link
                                            key={kjf.slotCode}
                                            href="/dosen"
                                            className="group flex flex-col justify-between rounded-xl border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                                        >
                                            <p className="text-xs font-bold text-primary">
                                                {kjf.title}
                                            </p>
                                            {kjf.studyProgram && (
                                                <span
                                                    className={cn(
                                                        'mt-3 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                                                        programBadgeClasses[
                                                            kjf.studyProgram
                                                        ] ??
                                                            'border-primary/25 bg-primary-soft text-primary',
                                                    )}
                                                >
                                                    Prodi {kjf.studyProgram}
                                                </span>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Modal Detail Slot Jabatan & Pemangku */}
            <Dialog
                open={selectedSlot !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedSlot(null);
                    }
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    {selectedSlot && selectedVisual && (
                        <>
                            <DialogHeader>
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div
                                        className={cn(
                                            'size-20 shrink-0 overflow-hidden rounded-xl border border-black/5 shadow-sm dark:border-white/10',
                                            selectedVisual.photoBgClass,
                                        )}
                                    >
                                        <img
                                            src={selectedVisual.photoSrc}
                                            alt={`Foto ${selectedVisual.holderName}`}
                                            className={cn(
                                                'size-full object-cover',
                                                selectedVisual.isFallbackPhoto
                                                    ? 'object-bottom pt-1'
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
                                            {structure.divisionsByCode[
                                                selectedSlot.divisionCode
                                            ]?.name ??
                                                (selectedSlot.studyProgram
                                                    ? `Program Studi ${selectedSlot.studyProgram}`
                                                    : site.facultyName)}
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
                                        Kode Slot: {selectedSlot.slotCode}
                                    </span>
                                    {linkedLecturer && (
                                        <span className="inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-1 font-medium text-muted-foreground">
                                            <Briefcase className="size-3.5 text-primary" />
                                            {linkedLecturer.functionalPosition}
                                        </span>
                                    )}
                                </div>

                                {linkedLecturer && (
                                    <>
                                        <div>
                                            <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-primary uppercase">
                                                <Sparkles className="size-3.5" />
                                                Bidang Keahlian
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
                                                    Riwayat Pendidikan Terakhir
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
                                                    Lihat Profil Lengkap di
                                                    Halaman Dosen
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
