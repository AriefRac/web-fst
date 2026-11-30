import {
    DEFAULT_AVATAR_SILHOUETTE,
    programPhotoBgClasses,
} from '@/lib/program-theme';
import type {
    LecturerSummary,
    OrgDivision,
    OrgPositionSlot,
    OrgTier,
} from '@/types/content';

export type OrgProdiGroup = {
    studyProgram: string;
    chair?: OrgPositionSlot;
    secretary?: OrgPositionSlot;
};

export type GroupedOrgStructure = {
    tiers: OrgTier[];
    divisionsByCode: Record<string, OrgDivision>;
    dean?: OrgPositionSlot;
    wd1?: OrgPositionSlot;
    wd2?: OrgPositionSlot;
    prodiGroups: OrgProdiGroup[];
    labHeads: OrgPositionSlot[];
    labSubordinates: OrgPositionSlot[];
    kasubbag?: OrgPositionSlot;
    tuSubordinates: OrgPositionSlot[];
    functionalGroups: OrgPositionSlot[];
};

const prodiOrder = [
    'Fisika',
    'Biologi',
    'Informatika',
    'Matematika',
    'Kimia',
] as const;

/** Mengelompokkan tier, divisi, dan slot jabatan ke struktur hierarki FST. */
export function groupOrgSlots(
    slots: OrgPositionSlot[],
    divisions: OrgDivision[],
    tiers: OrgTier[],
): GroupedOrgStructure {
    const byOrder = (a: OrgPositionSlot, b: OrgPositionSlot) =>
        a.order - b.order;

    const divisionsByCode = Object.fromEntries(
        divisions.map((division) => [division.code, division]),
    );

    const prodiSlots = slots
        .filter((s) => s.divisionCode === 'program-studi' && s.studyProgram)
        .sort(byOrder);

    const prodiGroups: OrgProdiGroup[] = prodiOrder
        .map((studyProgram) => {
            const group = prodiSlots.filter(
                (s) => s.studyProgram === studyProgram,
            );
            return {
                studyProgram,
                chair: group.find((s) => s.prodiRole === 'Ketua'),
                secretary: group.find((s) => s.prodiRole === 'Sekretaris'),
            };
        })
        .filter((g) => g.chair || g.secretary);

    const labSlots = slots
        .filter((s) => s.divisionCode === 'laboratorium')
        .sort(byOrder);

    const tuSlots = slots
        .filter((s) => s.divisionCode === 'tata-usaha')
        .sort(byOrder);

    return {
        tiers: [...tiers].sort((a, b) => a.level - b.level),
        divisionsByCode,
        dean: slots.find((s) => s.slotCode === 'dekan'),
        wd1: slots.find((s) => s.slotCode === 'wd-1'),
        wd2: slots.find((s) => s.slotCode === 'wd-2'),
        prodiGroups,
        labHeads: labSlots.filter((s) => s.tierLevel === 2),
        labSubordinates: labSlots.filter((s) => s.tierLevel >= 3),
        kasubbag: tuSlots.find((s) => s.tierLevel === 2),
        tuSubordinates: tuSlots.filter((s) => s.tierLevel >= 3),
        functionalGroups: slots
            .filter((s) => s.divisionCode === 'jabatan-fungsional')
            .sort(byOrder),
    };
}

/** Mengembalikan foto, warna latar foto, dan nama pemangku slot (aman saat slot masih kosong). */
export function resolveSlotVisual(slot: OrgPositionSlot) {
    const photoSrc = slot.holder?.photo || DEFAULT_AVATAR_SILHOUETTE;
    const isFallbackPhoto = !slot.holder?.photo;
    const holderName = slot.holder?.name ?? 'Belum ditetapkan';
    const photoBgClass = slot.studyProgram
        ? (programPhotoBgClasses[slot.studyProgram] ?? 'bg-primary-soft')
        : 'bg-gradient-to-br from-primary-soft to-primary/15 dark:from-primary/25 dark:to-primary/10';

    return {
        photoSrc,
        isFallbackPhoto,
        holderName,
        photoBgClass,
    };
}

/** Mencocokkan pemangku slot bertipe dosen dengan data direktori dosen jika tersedia. */
export function findLinkedLecturer(
    slot: OrgPositionSlot | null,
    lecturers: LecturerSummary[],
): LecturerSummary | null {
    if (!slot?.holder?.staffId || slot.holder.staffType !== 'dosen') {
        return null;
    }

    return lecturers.find((l) => l.id === slot.holder?.staffId) ?? null;
}
