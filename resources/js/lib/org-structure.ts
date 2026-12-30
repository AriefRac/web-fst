import type { Language } from '@/hooks/use-language';
import {
    DEFAULT_AVATAR_SILHOUETTE,
    programPhotoBgClasses,
} from '@/lib/program-theme';
import type {
    LecturerSummary,
    OrgDivision,
    OrgPositionSlot,
} from '@/types/content';

export type OrgProdiGroup = {
    studyProgram: string;
    chair?: OrgPositionSlot;
    secretary?: OrgPositionSlot;
};

export type OrgDirectorySubGroup = {
    parentLabel: string;
    slots: OrgPositionSlot[];
};

export type OrgDirectorySection = {
    division: OrgDivision;
    mode: 'prodi-cards' | 'functional-links' | 'slot-cards';
    primarySlots: OrgPositionSlot[];
    prodiGroups: OrgProdiGroup[];
    subordinateGroups: OrgDirectorySubGroup[];
};

const prodiOrder = [
    'Fisika',
    'Biologi',
    'Informatika',
    'Matematika',
    'Kimia',
] as const;

function groupProdiSlots(prodiSlots: OrgPositionSlot[]): OrgProdiGroup[] {
    const byOrder = (a: OrgPositionSlot, b: OrgPositionSlot) =>
        a.order - b.order;
    const sorted = [...prodiSlots].sort(byOrder);

    const seen = new Set<string>();
    const orderedNames: string[] = [];

    for (const name of prodiOrder) {
        if (sorted.some((s) => s.studyProgram === name)) {
            seen.add(name);
            orderedNames.push(name);
        }
    }
    for (const slot of sorted) {
        if (slot.studyProgram && !seen.has(slot.studyProgram)) {
            seen.add(slot.studyProgram);
            orderedNames.push(slot.studyProgram);
        }
    }

    return orderedNames
        .map((studyProgram) => {
            const group = sorted.filter((s) => s.studyProgram === studyProgram);
            return {
                studyProgram,
                chair: group.find((s) => s.prodiRole === 'Ketua') ?? group[0],
                secretary: group.find((s) => s.prodiRole === 'Sekretaris'),
            };
        })
        .filter((g) => g.chair || g.secretary);
}

/**
 * Mengelompokkan seluruh divisi dan jabatan secara dinamis untuk tampilan Direktori Struktur Organisasi.
 */
export function buildDynamicDirectorySections(
    slots: OrgPositionSlot[],
    divisions: OrgDivision[],
): {
    divisionsByCode: Record<string, OrgDivision>;
    sections: OrgDirectorySection[];
} {
    const byOrder = (a: OrgPositionSlot, b: OrgPositionSlot) =>
        a.order - b.order;

    const divisionsByCode = Object.fromEntries(
        divisions.map((d) => [d.code, d]),
    );
    const slotsByCode = Object.fromEntries(slots.map((s) => [s.slotCode, s]));

    const allDivisions: OrgDivision[] = [...divisions];
    for (const slot of slots) {
        if (!divisionsByCode[slot.divisionCode]) {
            const fallbackDiv: OrgDivision = {
                code: slot.divisionCode,
                name: slot.divisionCode,
                taskDescription: '',
                tierLevel: slot.tierLevel,
                order: 99,
            };
            divisionsByCode[slot.divisionCode] = fallbackDiv;
            allDivisions.push(fallbackDiv);
        }
    }

    const sortedDivisions = [...allDivisions].sort((a, b) => a.order - b.order);

    const sections: OrgDirectorySection[] = sortedDivisions.map((division) => {
        const divSlots = slots
            .filter((s) => s.divisionCode === division.code)
            .sort(byOrder);

        const isProdiDivision =
            divSlots.length > 0 &&
            divSlots.every((s) => s.prodiRole && s.studyProgram);

        if (isProdiDivision) {
            return {
                division,
                mode: 'prodi-cards',
                primarySlots: [],
                prodiGroups: groupProdiSlots(divSlots),
                subordinateGroups: [],
            };
        }

        if (
            division.code === 'jabatan-fungsional' ||
            (divSlots.length > 0 &&
                divSlots.every((s) => s.branch === 'fungsional'))
        ) {
            return {
                division,
                mode: 'functional-links',
                primarySlots: divSlots,
                prodiGroups: [],
                subordinateGroups: [],
            };
        }

        if (divSlots.length === 0) {
            return {
                division,
                mode: 'slot-cards',
                primarySlots: [],
                prodiGroups: [],
                subordinateGroups: [],
            };
        }

        const primarySlots = divSlots.filter(
            (s) =>
                !s.parentSlotCode ||
                slotsByCode[s.parentSlotCode]?.divisionCode !== division.code,
        );
        const secondarySlots = divSlots.filter(
            (s) =>
                Boolean(s.parentSlotCode) &&
                slotsByCode[s.parentSlotCode!]?.divisionCode === division.code,
        );

        const subBuckets = new Map<string, OrgPositionSlot[]>();
        for (const sub of secondarySlots) {
            const parentInSameDiv = sub.parentSlotCode
                ? slotsByCode[sub.parentSlotCode]
                : null;

            const parentLabel = parentInSameDiv
                ? `${parentInSameDiv.title}${parentInSameDiv.holder ? ` (${parentInSameDiv.holder.name})` : ''}`
                : division.name;

            const existing = subBuckets.get(parentLabel) ?? [];
            existing.push(sub);
            subBuckets.set(parentLabel, existing);
        }

        const subordinateGroups: OrgDirectorySubGroup[] = [
            ...subBuckets.entries(),
        ].map(([parentLabel, groupSlots]) => ({
            parentLabel,
            slots: groupSlots,
        }));

        return {
            division,
            mode: 'slot-cards',
            primarySlots,
            prodiGroups: [],
            subordinateGroups,
        };
    });

    return { divisionsByCode, sections };
}

/** Mengembalikan foto, warna latar foto, dan nama pemangku slot. */
export function resolveSlotVisual(
    slot: OrgPositionSlot,
    lang: Language = 'id',
) {
    const photoSrc = slot.holder?.photo || DEFAULT_AVATAR_SILHOUETTE;
    const isFallbackPhoto = !slot.holder?.photo;
    const holderName =
        slot.holder?.name ??
        (lang === 'en' ? 'Unassigned' : 'Belum ditetapkan');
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
