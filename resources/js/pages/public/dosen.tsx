import { Head } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    Briefcase,
    ExternalLink,
    GraduationCap,
    Search,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/public/page-header';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { lecturers as dummyLecturers } from '@/data/dummy';
import type { LecturerSummary } from '@/types/content';
import { site } from '@/data/site';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName, translateStudyProgram } from '@/i18n/core';
import { localizeLecturer } from '@/i18n/dummy-content';
import {
    DEFAULT_AVATAR_SILHOUETTE as DEFAULT_LECTURER_PHOTO,
    programBadgeClasses,
    programPhotoBgClasses,
} from '@/lib/program-theme';
import { cn } from '@/lib/utils';

const studyProgramFilters = [
    'Semua',
    'Matematika',
    'Kimia',
    'Biologi',
    'Fisika',
    'Informatika',
    'Tenaga Pengajar',
] as const;

export function DosenDirectorySection({
    lecturers: dbLecturers,
}: {
    lecturers?: LecturerSummary[] | null;
} = {}) {
    const sourceLecturers =
        dbLecturers && dbLecturers.length > 0 ? dbLecturers : dummyLecturers;
    const { language, t } = useLanguage();
    const [activeProdi, setActiveProdi] = useState<string>('Semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLecturerId, setSelectedLecturerId] = useState<number | null>(
        null,
    );

    const localizedLecturers = sourceLecturers.map((lecturer) => ({
        ...localizeLecturer(lecturer, language),
        sintaUrl: lecturer.sintaUrl,
        scholarUrl: lecturer.scholarUrl,
        scopusUrl: lecturer.scopusUrl,
    }));

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredLecturers = localizedLecturers.filter((lecturer, idx) => {
        const rawLecturer = sourceLecturers[idx];
        const matchesProdi =
            activeProdi === 'Semua' || lecturer.studyProgram === activeProdi;

        if (!matchesProdi) {
            return false;
        }

        if (!normalizedQuery) {
            return true;
        }

        const translatedProdi = translateStudyProgram(
            lecturer.studyProgram,
            language,
        );

        return (
            lecturer.name.toLowerCase().includes(normalizedQuery) ||
            lecturer.studyProgram.toLowerCase().includes(normalizedQuery) ||
            translatedProdi.toLowerCase().includes(normalizedQuery) ||
            lecturer.expertise.some((skill) =>
                skill.toLowerCase().includes(normalizedQuery),
            ) ||
            rawLecturer.expertise.some((skill) =>
                skill.toLowerCase().includes(normalizedQuery),
            )
        );
    });

    const selectedLecturer =
        selectedLecturerId !== null
            ? (localizedLecturers.find((l) => l.id === selectedLecturerId) ??
                null)
            : null;

    return (
        <>
            {/* Filter Prodi & Pencarian + Katalog Foto Dosen */}
            <section className="py-7 sm:py-10 md:py-12">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* Bar filter prodi + kolom pencarian */}
                    <div className="mb-5 flex flex-col gap-3 sm:mb-8 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div
                            role="tablist"
                            aria-label={t(
                                'Filter berdasarkan Program Studi',
                                'Filter by Study Program',
                            )}
                            className="flex flex-wrap gap-1.5 sm:gap-2"
                        >
                            {studyProgramFilters.map((prodi) => {
                                const count =
                                    prodi === 'Semua'
                                        ? sourceLecturers.length
                                        : sourceLecturers.filter(
                                            (item) =>
                                                item.studyProgram === prodi,
                                        ).length;
                                const isActive = activeProdi === prodi;

                                return (
                                    <button
                                        key={prodi}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveProdi(prodi)}
                                        className={cn(
                                            'inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-4 sm:py-1.5 sm:text-xs md:text-sm',
                                            isActive
                                                ? 'border-primary bg-primary text-primary-foreground'
                                                : 'border-neutral-300/90 bg-card text-foreground hover:border-primary/40 hover:text-primary dark:border-neutral-700',
                                        )}
                                    >
                                        <span>
                                            {translateStudyProgram(
                                                prodi,
                                                language,
                                            )}
                                        </span>
                                        <span
                                            className={cn(
                                                'rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums',
                                                isActive
                                                    ? 'bg-brand-yellow text-brand-yellow-foreground'
                                                    : 'bg-muted text-muted-foreground',
                                            )}
                                        >
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full lg:w-72">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t(
                                    'Cari nama atau keahlian...',
                                    'Search name or expertise...',
                                )}
                                aria-label={t(
                                    'Cari nama dosen atau keahlian',
                                    'Search lecturer name or expertise',
                                )}
                                className="h-10 w-full rounded-full border-2 border-neutral-300/90 bg-card pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:border-neutral-700"
                            />
                        </div>
                    </div>

                    {/* Grid Katalog Foto Dosen */}
                    {filteredLecturers.length === 0 ? (
                        <div className="rounded-2xl border-2 border-dashed border-neutral-300/90 p-12 text-center dark:border-neutral-700">
                            <UserRound className="mx-auto size-10 text-muted-foreground" />
                            <p className="mt-3 text-base font-semibold text-foreground">
                                {t(
                                    'Tidak ada data dosen yang sesuai',
                                    'No matching lecturers found',
                                )}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {t(
                                    'Coba ubah filter program studi atau kata kunci pencarian.',
                                    'Try changing the study program filter or search keywords.',
                                )}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
                            {filteredLecturers.map((lecturer) => {
                                const prodiLabel = translateStudyProgram(
                                    lecturer.studyProgram,
                                    language,
                                );

                                return (
                                    <article
                                        key={lecturer.id}
                                        className="group flex flex-col overflow-hidden rounded-2xl border-2 border-neutral-300/90 bg-card transition-colors duration-200 hover:border-primary/50 dark:border-neutral-700"
                                    >
                                        {/* Foto dosen yang dapat diklik untuk membuka popup detail */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedLecturerId(
                                                    lecturer.id,
                                                )
                                            }
                                            aria-label={t(
                                                `Lihat detail ${lecturer.name}`,
                                                `View details for ${lecturer.name}`,
                                            )}
                                            className={cn(
                                                'relative block aspect-square w-full cursor-pointer overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none focus-visible:ring-inset',
                                                programPhotoBgClasses[
                                                lecturer.studyProgram
                                                ] ?? 'bg-primary-soft',
                                            )}
                                        >
                                            <img
                                                src={
                                                    lecturer.photo ||
                                                    DEFAULT_LECTURER_PHOTO
                                                }
                                                alt={lecturer.name}
                                                loading="lazy"
                                                decoding="async"
                                                onError={(e) => {
                                                    e.currentTarget.onerror =
                                                        null;
                                                    e.currentTarget.src =
                                                        DEFAULT_LECTURER_PHOTO;
                                                }}
                                                className={cn(
                                                    'size-full transition-transform duration-300 group-hover:scale-105',
                                                    lecturer.photo
                                                        ? 'object-cover object-top'
                                                        : 'object-contain object-bottom',
                                                )}
                                            />
                                            <div
                                                aria-hidden="true"
                                                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 via-transparent to-transparent"
                                            />
                                            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-brand-yellow px-2 py-0.5 text-[10px] font-bold text-brand-yellow-foreground shadow-sm sm:right-3 sm:bottom-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
                                                {t(
                                                    'Lihat Profil',
                                                    'View Profile',
                                                )}
                                            </span>
                                        </button>

                                        {/* Info ringkas: Prodi, Jabatan Fungsional, Nama & Gelar */}
                                        <div className="flex flex-1 flex-col p-3 sm:p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold sm:px-2.5 sm:text-[11px]',
                                                        programBadgeClasses[
                                                        lecturer
                                                            .studyProgram
                                                        ] ??
                                                        'border-border bg-primary-soft text-primary',
                                                    )}
                                                >
                                                    {prodiLabel}
                                                </span>
                                                <span className="text-[10px] font-semibold text-muted-foreground sm:text-[11px]">
                                                    {
                                                        lecturer.functionalPosition
                                                    }
                                                </span>
                                            </div>

                                            <h2 className="mt-2 text-xs leading-snug font-bold tracking-tight text-foreground sm:mt-2.5 sm:text-sm md:text-base">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedLecturerId(
                                                            lecturer.id,
                                                        )
                                                    }
                                                    className="cursor-pointer text-left transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                                                >
                                                    {lecturer.name}
                                                </button>
                                            </h2>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Popup Detail Dosen: Riwayat Pendidikan & Jabatan */}
            <Dialog
                open={selectedLecturer !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedLecturerId(null);
                    }
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-neutral-300/90 p-0 sm:max-w-2xl dark:border-neutral-700">
                    {selectedLecturer && (
                        <div>
                            {/* Header profil dalam modal */}
                            <div className="flex flex-col gap-5 border-b-2 border-neutral-200 bg-muted/30 p-6 sm:flex-row sm:items-center dark:border-neutral-800 dark:bg-neutral-900/60">
                                <div
                                    className={cn(
                                        'w-28 shrink-0 overflow-hidden rounded-xl border-2 border-neutral-300 sm:w-32 dark:border-neutral-700',
                                        programPhotoBgClasses[
                                        selectedLecturer.studyProgram
                                        ] ?? 'bg-primary-soft',
                                    )}
                                >
                                    <img
                                        src={
                                            selectedLecturer.photo ||
                                            DEFAULT_LECTURER_PHOTO
                                        }
                                        alt={selectedLecturer.name}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src =
                                                DEFAULT_LECTURER_PHOTO;
                                        }}
                                        className={cn(
                                            'aspect-square w-full',
                                            selectedLecturer.photo
                                                ? 'object-cover object-top'
                                                : 'object-contain object-bottom',
                                        )}
                                    />
                                </div>

                                <DialogHeader className="min-w-0 flex-1 text-left">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={cn(
                                                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold',
                                                programBadgeClasses[
                                                selectedLecturer
                                                    .studyProgram
                                                ] ??
                                                'border-border bg-primary-soft text-primary',
                                            )}
                                        >
                                            {t(
                                                `Program Studi ${selectedLecturer.studyProgram}`,
                                                `${translateStudyProgram(selectedLecturer.studyProgram, language)} Study Program`,
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-yellow px-2.5 py-0.5 text-xs font-bold text-brand-yellow-foreground">
                                            <Award className="size-3" />
                                            {
                                                selectedLecturer.functionalPosition
                                            }
                                        </span>
                                    </div>

                                    <DialogTitle className="mt-2 text-xl font-extrabold tracking-tight text-foreground md:text-2xl">
                                        {selectedLecturer.name}
                                    </DialogTitle>

                                    <DialogDescription className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                        <BookOpen className="size-3.5 shrink-0 text-primary" />
                                        {t(
                                            `Penanggung jawab pengajaran & riset di Prodi ${selectedLecturer.studyProgram}`,
                                            `Teaching & research lead in ${translateStudyProgram(selectedLecturer.studyProgram, language)}`,
                                        )}
                                    </DialogDescription>

                                    <div className="mt-3 flex flex-wrap gap-1.5">
                                        {selectedLecturer.expertise.map(
                                            (skill) => (
                                                <span
                                                    key={skill}
                                                    className="inline-flex items-center rounded-md border bg-card px-2 py-0.5 text-xs font-medium text-foreground"
                                                >
                                                    {skill}
                                                </span>
                                            ),
                                        )}
                                    </div>

                                    {(selectedLecturer.sintaUrl ||
                                        selectedLecturer.scholarUrl ||
                                        selectedLecturer.scopusUrl) && (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {selectedLecturer.sintaUrl && (
                                                <a
                                                    href={
                                                        selectedLecturer.sintaUrl
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                                                >
                                                    SINTA
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )}
                                            {selectedLecturer.scholarUrl && (
                                                <a
                                                    href={
                                                        selectedLecturer.scholarUrl
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                                                >
                                                    Google Scholar
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )}
                                            {selectedLecturer.scopusUrl && (
                                                <a
                                                    href={
                                                        selectedLecturer.scopusUrl
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                                                >
                                                    Scopus
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </DialogHeader>
                            </div>

                            {/* Riwayat Pendidikan & Amanah Jabatan */}
                            <div className="space-y-6 p-6">
                                {/* Riwayat Pendidikan */}
                                <div>
                                    <h3 className="flex items-center gap-2 text-sm font-bold tracking-wide text-primary uppercase">
                                        <GraduationCap className="size-4" />
                                        {t(
                                            'Riwayat Pendidikan',
                                            'Education History',
                                        )}
                                    </h3>

                                    <ol className="mt-3 space-y-2.5">
                                        {selectedLecturer.educationHistory.map(
                                            (edu, idx) => (
                                                <li
                                                    key={`${edu.degree}-${idx}`}
                                                    className="flex items-start justify-between gap-3 rounded-xl border-2 border-neutral-200 bg-card p-3.5 dark:border-neutral-800"
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary">
                                                            {edu.degree}
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-bold text-foreground">
                                                                {edu.field}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    edu.institution
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
                                                        {edu.year}
                                                    </span>
                                                </li>
                                            ),
                                        )}
                                    </ol>
                                </div>

                                {/* Jabatan yang pernah diamanahkan */}
                                <div>
                                    <h3 className="flex items-center gap-2 text-sm font-bold tracking-wide text-primary uppercase">
                                        <Briefcase className="size-4" />
                                        {t(
                                            'Riwayat Amanah Jabatan',
                                            'Academic & Leadership Roles',
                                        )}
                                    </h3>

                                    <ul className="mt-3 space-y-2.5">
                                        {selectedLecturer.positionsHeld.map(
                                            (pos, idx) => (
                                                <li
                                                    key={`${pos.role}-${idx}`}
                                                    className="flex items-start justify-between gap-3 rounded-xl border-2 border-neutral-200 bg-card p-3.5 dark:border-neutral-800"
                                                >
                                                    <div>
                                                        <p className="text-sm font-bold text-foreground">
                                                            {pos.role}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {pos.unit}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 rounded-full bg-brand-yellow px-2.5 py-0.5 text-[11px] font-bold text-brand-yellow-foreground tabular-nums">
                                                        {pos.period}
                                                    </span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

export default function Dosen() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);

    return (
        <>
            <Head title={t('Dosen', 'Lecturers')} />

            <PageHeader
                eyebrow={t('Sivitas Akademika', 'Academic Community')}
                title={t(
                    `Direktori Dosen ${site.facultyShort}`,
                    `${site.facultyShort} Lecturer Directory`,
                )}
                description={t(
                    `Tenaga pendidik dan peneliti di ${facultyName} ${site.university}.`,
                    `Educators and researchers at the ${facultyName}, ${site.university}.`,
                )}
                decoration="building"
            />

            <DosenDirectorySection />
        </>
    );
}
