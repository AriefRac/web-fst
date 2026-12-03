import type { Language } from '@/hooks/use-language';
import {
    DEFAULT_AVATAR_SILHOUETTE,
    programPhotoBgClasses,
} from '@/lib/program-theme';
import type {
    LecturerSummary,
    OrgChartThemeKey,
    OrgDivision,
    OrgPositionSlot,
} from '@/types/content';

export type OrgProdiGroup = {
    studyProgram: string;
    chair?: OrgPositionSlot;
    secretary?: OrgPositionSlot;
};

export type ChartThemeKey = OrgChartThemeKey;

export type OrgDirectorySubGroup = {
    parentLabel: string;
    slots: OrgPositionSlot[];
};

export type OrgDirectorySection = {
    division: OrgDivision;
    themeKey: ChartThemeKey;
    mode: 'prodi-cards' | 'functional-links' | 'slot-cards';
    primarySlots: OrgPositionSlot[];
    prodiGroups: OrgProdiGroup[];
    subordinateGroups: OrgDirectorySubGroup[];
};

export type OrgChartTreeNode =
    | {
          kind: 'slot';
          id: string;
          slot: OrgPositionSlot;
          themeKey: ChartThemeKey;
          badge?: string;
          childrenLayout: 'horizontal' | 'vertical-spine';
          children: OrgChartTreeNode[];
      }
    | {
          kind: 'division';
          id: string;
          division: OrgDivision;
          themeKey: ChartThemeKey;
          badge?: string;
          childrenLayout: 'horizontal' | 'vertical-spine';
          children: OrgChartTreeNode[];
      }
    | {
          kind: 'prodi-pair';
          id: string;
          studyProgram: string;
          chair?: OrgPositionSlot;
          secretary?: OrgPositionSlot;
          themeKey: ChartThemeKey;
          badge?: string;
          childrenLayout: 'horizontal' | 'vertical-spine';
          children: OrgChartTreeNode[];
      };

const prodiOrder = [
    'Fisika',
    'Biologi',
    'Informatika',
    'Matematika',
    'Kimia',
] as const;

const themeRotation: ChartThemeKey[] = [
    'blue',
    'rose',
    'violet',
    'teal',
    'amber',
];

const defaultDivisionThemeMap: Record<string, ChartThemeKey> = {
    dekanat: 'amber',
    'program-studi': 'blue',
    laboratorium: 'rose',
    'tata-usaha': 'violet',
    'jabatan-fungsional': 'amber',
};

function resolveDivisionTheme(
    division: OrgDivision | undefined,
    fallbackIndex = 0,
): ChartThemeKey {
    if (!division) {
        return themeRotation[fallbackIndex % themeRotation.length];
    }
    if (division.themeColor) {
        return division.themeColor;
    }
    if (defaultDivisionThemeMap[division.code]) {
        return defaultDivisionThemeMap[division.code];
    }
    return themeRotation[
        Math.max(0, division.order - 1 + fallbackIndex) % themeRotation.length
    ];
}

function resolveThemeForSlot(
    slot: OrgPositionSlot,
    divisionsByCode: Record<string, OrgDivision>,
): ChartThemeKey {
    if (slot.slotCode === 'dekan') return 'amber';
    if (slot.slotCode === 'wd-1') return 'blue';
    if (slot.slotCode === 'wd-2') return 'violet';
    if (slot.slotCode === 'kasubbag-umum') return 'teal';
    if (slot.slotCode === 'pranata-lab-pendidikan') return 'teal';
    return resolveDivisionTheme(divisionsByCode[slot.divisionCode]);
}

function groupProdiSlots(prodiSlots: OrgPositionSlot[]): OrgProdiGroup[] {
    const byOrder = (a: OrgPositionSlot, b: OrgPositionSlot) =>
        a.order - b.order;
    const sorted = [...prodiSlots].sort(byOrder);

    // Pertahankan urutan baku prodi bila ada, lalu tambahkan prodi baru secara dinamis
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
 * Mengelompokkan seluruh divisi dan jabatan secara 100% dinamis untuk Versi Direktori.
 * Penambahan/pengurangan divisi, prodi, maupun jabatan (beserta bawahannya) otomatis tampil.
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

    // Sertakan pula slot yang memakai divisionCode yang belum terdaftar di master divisi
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

    const sortedDivisions = [...allDivisions].sort((a, b) =>
        a.tierLevel !== b.tierLevel
            ? a.tierLevel - b.tierLevel
            : a.order - b.order,
    );

    const sections: OrgDirectorySection[] = sortedDivisions.map(
        (division, index) => {
            const divSlots = slots
                .filter((s) => s.divisionCode === division.code)
                .sort(byOrder);
            const themeKey = resolveDivisionTheme(division, index);

            const isProdiDivision =
                divSlots.length > 0 &&
                divSlots.every((s) => s.prodiRole && s.studyProgram);

            if (isProdiDivision) {
                return {
                    division,
                    themeKey,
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
                    themeKey,
                    mode: 'functional-links',
                    primarySlots: divSlots,
                    prodiGroups: [],
                    subordinateGroups: [],
                };
            }

            if (divSlots.length === 0) {
                return {
                    division,
                    themeKey,
                    mode: 'slot-cards',
                    primarySlots: [],
                    prodiGroups: [],
                    subordinateGroups: [],
                };
            }

            const baseTier = Math.min(...divSlots.map((s) => s.tierLevel));
            const primarySlots = divSlots.filter(
                (s) => s.tierLevel === baseTier,
            );
            const secondarySlots = divSlots.filter(
                (s) => s.tierLevel > baseTier,
            );

            // Kelompokkan bawahan berdasarkan atasannya agar jelas berada di bawah naungan siapa
            const subBuckets = new Map<string, OrgPositionSlot[]>();
            for (const sub of secondarySlots) {
                const parentInSameDiv =
                    sub.parentSlotCode &&
                    slotsByCode[sub.parentSlotCode]?.divisionCode ===
                        division.code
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
                themeKey,
                mode: 'slot-cards',
                primarySlots,
                prodiGroups: [],
                subordinateGroups,
            };
        },
    );

    return { divisionsByCode, sections };
}

/**
 * Membangun pohon bagan dinamis langsung dari relasi `parentSlotCode`, `divisionCode`, dan `tierLevel`.
 * Penambahan divisi (termasuk divisi kosong), jabatan baru, atau pemindahan atasan otomatis menyesuaikan sambungan bagan.
 */
export function buildDynamicOrgTree(
    slots: OrgPositionSlot[],
    divisions: OrgDivision[],
): OrgChartTreeNode[] {
    const divisionsByCode = Object.fromEntries(
        divisions.map((d) => [d.code, d]),
    );
    const byOrder = (a: OrgPositionSlot, b: OrgPositionSlot) =>
        a.order - b.order;
    const slotCodes = new Set(slots.map((s) => s.slotCode));
    const representedDivisionCodes = new Set<string>();

    const buildProdiChildren = (
        prodiSlots: OrgPositionSlot[],
        themeKey: ChartThemeKey,
    ): OrgChartTreeNode[] => {
        return groupProdiSlots(prodiSlots).map((group, idx) => {
            const items = [group.chair, group.secretary].filter(
                (s): s is OrgPositionSlot => Boolean(s),
            );
            const subChildren = items.flatMap((i) => buildChildrenForSlot(i));

            return {
                kind: 'prodi-pair',
                id: `prodi-${group.studyProgram}`,
                studyProgram: group.studyProgram,
                chair: group.chair,
                secretary: group.secretary,
                themeKey,
                badge: String.fromCharCode(65 + idx),
                childrenLayout: 'vertical-spine',
                children: subChildren,
            };
        });
    };

    const buildSlotNode = (
        slot: OrgPositionSlot,
        badge?: string,
    ): OrgChartTreeNode => {
        representedDivisionCodes.add(slot.divisionCode);
        const children = buildChildrenForSlot(slot);
        const hasHorizontalSub = children.some(
            (c) => c.kind === 'division' || c.children.length > 0,
        );

        return {
            kind: 'slot',
            id: slot.slotCode,
            slot,
            themeKey: resolveThemeForSlot(slot, divisionsByCode),
            badge,
            childrenLayout:
                hasHorizontalSub || slot.tierLevel === 1
                    ? 'horizontal'
                    : 'vertical-spine',
            children,
        };
    };

    const buildChildrenForSlot = (
        parentSlot: OrgPositionSlot,
    ): OrgChartTreeNode[] => {
        const directChildren = slots
            .filter((s) => s.parentSlotCode === parentSlot.slotCode)
            .sort(byOrder);

        const emptyChildDivisions = divisions.filter(
            (div) =>
                div.parentSlotCode === parentSlot.slotCode &&
                !slots.some((s) => s.divisionCode === div.code),
        );

        if (directChildren.length === 0 && emptyChildDivisions.length === 0) {
            return [];
        }

        const result: OrgChartTreeNode[] = [];
        const divisionBuckets = new Map<string, OrgPositionSlot[]>();

        for (const child of directChildren) {
            if (child.divisionCode === parentSlot.divisionCode) {
                result.push(buildSlotNode(child));
                continue;
            }

            const list = divisionBuckets.get(child.divisionCode) ?? [];
            list.push(child);
            divisionBuckets.set(child.divisionCode, list);
        }

        for (const emptyDiv of emptyChildDivisions) {
            if (!divisionBuckets.has(emptyDiv.code)) {
                divisionBuckets.set(emptyDiv.code, []);
            }
        }

        const sortedDivEntries = [...divisionBuckets.entries()].sort(
            ([codeA], [codeB]) =>
                (divisionsByCode[codeA]?.order ?? 99) -
                (divisionsByCode[codeB]?.order ?? 99),
        );

        for (const [
            idx,
            [divisionCode, divSlots],
        ] of sortedDivEntries.entries()) {
            representedDivisionCodes.add(divisionCode);
            const division = divisionsByCode[divisionCode];

            const tier2Leader =
                divSlots.length === 1 &&
                slots.some((s) => s.parentSlotCode === divSlots[0].slotCode);

            if (!division || tier2Leader) {
                for (const s of divSlots) {
                    result.push(buildSlotNode(s));
                }
                continue;
            }

            const themeKey = resolveDivisionTheme(division, idx);

            if (divSlots.length === 0) {
                result.push({
                    kind: 'division',
                    id: `div-${divisionCode}`,
                    division,
                    themeKey,
                    childrenLayout: 'vertical-spine',
                    children: [],
                });
                continue;
            }

            if (
                divisionCode === 'program-studi' ||
                divSlots.every((s) => s.prodiRole)
            ) {
                result.push({
                    kind: 'division',
                    id: `div-${divisionCode}`,
                    division,
                    themeKey,
                    childrenLayout: 'vertical-spine',
                    children: buildProdiChildren(divSlots, themeKey),
                });
                continue;
            }

            const baseTier = Math.min(...divSlots.map((s) => s.tierLevel));
            const primarySlots = divSlots.filter(
                (s) => s.tierLevel === baseTier,
            );
            const subordinateSlots = divSlots.filter(
                (s) => s.tierLevel > baseTier,
            );

            const divisionChildren: OrgChartTreeNode[] = primarySlots.map(
                (s, i) => buildSlotNode(s, String.fromCharCode(65 + i)),
            );

            for (const sub of subordinateSlots) {
                divisionChildren.push(
                    buildSlotNode(
                        sub,
                        sub.slotCode === 'pranata-lab-pendidikan'
                            ? 'PLP'
                            : undefined,
                    ),
                );
            }

            result.push({
                kind: 'division',
                id: `div-${divisionCode}`,
                division,
                themeKey,
                childrenLayout: 'vertical-spine',
                children: divisionChildren,
            });
        }

        return result;
    };

    const roots = slots
        .filter((s) => !s.parentSlotCode || !slotCodes.has(s.parentSlotCode))
        .sort(byOrder);

    const tree = roots.map((root) => buildSlotNode(root));

    // Sertakan divisi baru yang belum terikat ke slot mana pun agar tetap terlihat di bagan
    for (const [idx, div] of divisions.entries()) {
        if (!representedDivisionCodes.has(div.code)) {
            tree.push({
                kind: 'division',
                id: `div-${div.code}`,
                division: div,
                themeKey: resolveDivisionTheme(div, idx),
                childrenLayout: 'vertical-spine',
                children: [],
            });
        }
    }

    return tree;
}

/** Mengembalikan foto, warna latar foto, dan nama pemangku slot (aman saat slot masih kosong). */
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
