import { Link } from '@inertiajs/react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { OrgProdiCard, OrgSlotCard } from '@/components/public/org-slot-card';
import { Button } from '@/components/ui/button';
import type { GroupedOrgStructure } from '@/lib/org-structure';
import { programBadgeClasses } from '@/lib/program-theme';
import { cn } from '@/lib/utils';
import type { OrgPositionSlot } from '@/types/content';

type OrgChartViewProps = {
    structure: GroupedOrgStructure;
    onSelectSlot: (slot: OrgPositionSlot) => void;
};

/** Versi Bagan ringkas yang memvisualisasikan seluruh hierarki struktur organisasi FST dalam satu pandangan. */
export function OrgChartView({ structure, onSelectSlot }: OrgChartViewProps) {
    const [compactZoom, setCompactZoom] = useState(false);

    return (
        <div className="overflow-hidden rounded-2xl border bg-muted/25 shadow-xs dark:bg-neutral-900/40">
            {/* Bar kontrol bagan */}
            <div className="flex items-center justify-end border-b bg-card px-4 py-3">
                <Button
                    type="button"
                    variant={compactZoom ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCompactZoom((prev) => !prev)}
                    className="h-8 gap-1.5 text-xs"
                >
                    {compactZoom ? (
                        <>
                            <ZoomIn className="size-3.5" />
                            Perbesar 100%
                        </>
                    ) : (
                        <>
                            <ZoomOut className="size-3.5" />
                            Perkecil 80%
                        </>
                    )}
                </Button>
            </div>

            {/* Area bagan hierarki penuh */}
            <div className="overflow-x-auto p-6 md:p-8">
                <div
                    className={cn(
                        'mx-auto min-w-[1140px] origin-top-left transition-transform duration-300',
                        compactZoom && 'scale-[0.8] lg:origin-top',
                    )}
                >
                    {/* Pimpinan Tertinggi: Dekan */}
                    {structure.dean && (
                        <div className="flex flex-col items-center">
                            <div className="w-[330px]">
                                <OrgSlotCard
                                    slot={structure.dean}
                                    variant="chart"
                                    emphasized
                                    onSelect={onSelectSlot}
                                />
                            </div>
                            <div className="h-6 w-px bg-primary/35" />
                        </div>
                    )}

                    {/* Cabang Wakil Dekan I & II */}
                    <div className="relative grid grid-cols-12 gap-6">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-[20.8333%] left-[29.1667%] h-px bg-primary/35"
                        />

                        {/* Jalur Kiri: Wakil Dekan I -> 5 Prodi -> 4 Kepala Lab -> Sub-unit Lab */}
                        <div className="col-span-7 flex flex-col items-center">
                            <div className="h-5 w-px bg-primary/35" />
                            {structure.wd1 && (
                                <div className="w-full max-w-[380px]">
                                    <OrgSlotCard
                                        slot={structure.wd1}
                                        variant="chart"
                                        emphasized
                                        onSelect={onSelectSlot}
                                    />
                                </div>
                            )}

                            {/* 5 Program Studi */}
                            <div className="h-5 w-px bg-primary/35" />
                            <div className="relative w-full">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-0 right-[10%] left-[10%] h-px bg-primary/30"
                                />
                                <div className="grid grid-cols-5 gap-2">
                                    {structure.prodiGroups.map((group) => (
                                        <div
                                            key={group.studyProgram}
                                            className="flex flex-col items-center"
                                        >
                                            <div className="h-4 w-px bg-primary/30" />
                                            <div className="w-full flex-1">
                                                <OrgProdiCard
                                                    group={group}
                                                    variant="chart"
                                                    onSelect={onSelectSlot}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* 4 Kepala Laboratorium */}
                            <div className="h-6 w-px bg-primary/30" />
                            <div className="relative w-full">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-0 right-[12.5%] left-[12.5%] h-px bg-primary/30"
                                />
                                <div className="grid grid-cols-4 gap-2">
                                    {structure.labHeads.map((lab) => (
                                        <div
                                            key={lab.slotCode}
                                            className="flex flex-col items-center"
                                        >
                                            <div className="h-4 w-px bg-primary/30" />
                                            <OrgSlotCard
                                                slot={lab}
                                                variant="chart"
                                                onSelect={onSelectSlot}
                                                className="h-full"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Jabatan pelaksana di bawah Unit Laboratorium */}
                            {structure.labSubordinates.length > 0 && (
                                <>
                                    <div className="h-5 w-px bg-primary/30" />
                                    <div className="flex flex-wrap justify-center gap-2">
                                        {structure.labSubordinates.map(
                                            (sub) => (
                                                <div
                                                    key={sub.slotCode}
                                                    className="w-64"
                                                >
                                                    <OrgSlotCard
                                                        slot={sub}
                                                        variant="chart"
                                                        onSelect={onSelectSlot}
                                                    />
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Jalur Kanan: Wakil Dekan II -> Kasubbag Umum -> Pelaksana TU */}
                        <div className="col-span-5 flex flex-col items-center">
                            <div className="h-5 w-px bg-primary/35" />
                            {structure.wd2 && (
                                <div className="w-full max-w-[380px]">
                                    <OrgSlotCard
                                        slot={structure.wd2}
                                        variant="chart"
                                        emphasized
                                        onSelect={onSelectSlot}
                                    />
                                </div>
                            )}

                            {structure.kasubbag && (
                                <>
                                    <div className="h-6 w-px bg-primary/35" />
                                    <div className="w-full max-w-[300px]">
                                        <OrgSlotCard
                                            slot={structure.kasubbag}
                                            variant="chart"
                                            emphasized
                                            onSelect={onSelectSlot}
                                        />
                                    </div>
                                </>
                            )}

                            {/* Wadah staf di bawah naungan Kasubbag Umum */}
                            {structure.tuSubordinates.length > 0 && (
                                <>
                                    <div className="h-5 w-px bg-primary/30" />
                                    <div className="w-full rounded-xl border border-dashed border-primary/30 bg-card/60 p-3">
                                        <p className="mb-2 text-center text-[10px] font-semibold text-muted-foreground">
                                            Di bawah naungan{' '}
                                            {structure.kasubbag?.title ??
                                                'Kasubbag Umum'}
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {structure.tuSubordinates.map(
                                                (staff) => (
                                                    <OrgSlotCard
                                                        key={staff.slotCode}
                                                        slot={staff}
                                                        variant="chart"
                                                        onSelect={onSelectSlot}
                                                        className="h-full"
                                                    />
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Kelompok Jabatan Fungsional */}
                    {structure.functionalGroups.length > 0 && (
                        <div className="mt-8 border-t border-dashed border-primary/25 pt-6">
                            <div className="grid grid-cols-5 gap-3">
                                {structure.functionalGroups.map((kjf) => (
                                    <Link
                                        key={kjf.slotCode}
                                        href="/dosen"
                                        className="group flex flex-col items-center justify-center rounded-xl border border-primary/25 bg-card px-3 py-3 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
                                    >
                                        <p className="text-[11px] font-bold tracking-wide text-primary uppercase">
                                            {kjf.title}
                                        </p>
                                        {kjf.studyProgram && (
                                            <span
                                                className={cn(
                                                    'mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                                    programBadgeClasses[
                                                        kjf.studyProgram
                                                    ] ??
                                                        'border-primary/25 bg-primary-soft text-primary',
                                                )}
                                            >
                                                Rumpun {kjf.studyProgram}
                                            </span>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
