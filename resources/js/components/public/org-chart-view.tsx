import { Link } from '@inertiajs/react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { translateStudyProgram } from '@/i18n/core';
import {
    resolveSlotVisual,
    type ChartThemeKey,
    type OrgChartTreeNode,
} from '@/lib/org-structure';
import { cn } from '@/lib/utils';
import type { OrgPositionSlot } from '@/types/content';

type ColorTheme = {
    ringBg: string;
    pillBg: string;
    pillText: string;
    cardBg: string;
    dotBg: string;
};

const themes: Record<ChartThemeKey, ColorTheme> = {
    amber: {
        ringBg: 'bg-gradient-to-br from-amber-400 to-orange-500',
        pillBg: 'bg-gradient-to-r from-amber-500 to-orange-500',
        pillText: 'text-amber-600 dark:text-amber-400',
        cardBg: 'bg-gradient-to-r from-amber-500 to-orange-500',
        dotBg: 'bg-amber-500',
    },
    blue: {
        ringBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
        pillBg: 'bg-gradient-to-r from-blue-600 to-indigo-600',
        pillText: 'text-blue-600 dark:text-blue-400',
        cardBg: 'bg-gradient-to-r from-blue-600 to-indigo-600',
        dotBg: 'bg-blue-600',
    },
    rose: {
        ringBg: 'bg-gradient-to-br from-pink-500 to-rose-600',
        pillBg: 'bg-gradient-to-r from-pink-500 to-rose-600',
        pillText: 'text-rose-600 dark:text-rose-400',
        cardBg: 'bg-gradient-to-r from-pink-500 to-rose-600',
        dotBg: 'bg-rose-500',
    },
    violet: {
        ringBg: 'bg-gradient-to-br from-purple-600 to-violet-700',
        pillBg: 'bg-gradient-to-r from-purple-600 to-violet-700',
        pillText: 'text-purple-700 dark:text-purple-400',
        cardBg: 'bg-gradient-to-r from-purple-600 to-violet-700',
        dotBg: 'bg-purple-600',
    },
    teal: {
        ringBg: 'bg-gradient-to-br from-teal-500 to-emerald-600',
        pillBg: 'bg-gradient-to-r from-teal-600 to-emerald-600',
        pillText: 'text-teal-700 dark:text-teal-400',
        cardBg: 'bg-gradient-to-r from-teal-600 to-emerald-600',
        dotBg: 'bg-teal-600',
    },
};

function JunctionDot({
    dotBg,
    className,
}: {
    dotBg: string;
    className?: string;
}) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'relative z-20 size-4 shrink-0 rounded-full border-[3px] border-white shadow-xs dark:border-neutral-800',
                dotBg,
                className,
            )}
        />
    );
}

/** Kapsul putih dengan aksen nama berwarna untuk pimpinan / kepala unit berhirarki ke bawah. */
function ParentCapsuleNode({
    slot,
    theme,
    badge,
    onSelect,
}: {
    slot: OrgPositionSlot;
    theme: ColorTheme;
    badge?: string;
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    const { language, t } = useLanguage();
    const { photoSrc, isFallbackPhoto, holderName } = resolveSlotVisual(
        slot,
        language,
    );

    return (
        <button
            type="button"
            onClick={() => onSelect(slot)}
            className="group relative flex w-full items-center text-left transition-transform duration-200 hover:-translate-y-0.5"
        >
            <div
                className={cn(
                    'relative z-10 size-14 shrink-0 overflow-hidden rounded-full border-4 border-white shadow-md dark:border-neutral-800',
                    theme.ringBg,
                )}
            >
                <img
                    src={photoSrc}
                    alt={t(`Foto ${holderName}`, `Photo of ${holderName}`)}
                    className={cn(
                        'size-full object-cover',
                        isFallbackPhoto
                            ? 'object-bottom pt-1.5 opacity-95'
                            : 'object-top',
                    )}
                />
            </div>

            <div className="relative -ml-6 flex min-h-[68px] flex-1 flex-col justify-center rounded-r-full bg-white py-2 pr-6 pl-8 shadow-md ring-1 ring-black/5 dark:bg-neutral-800 dark:ring-white/10">
                <span
                    className={cn(
                        'inline-block w-fit max-w-full truncate rounded-full px-3 py-0.5 text-xs font-bold text-white shadow-xs',
                        theme.pillBg,
                    )}
                >
                    {holderName}
                </span>
                <p
                    className={cn(
                        'mt-1 line-clamp-2 text-[10px] leading-tight font-extrabold tracking-wide uppercase',
                        theme.pillText,
                    )}
                >
                    {slot.title}
                </p>

                {badge && (
                    <span
                        className={cn(
                            'absolute -top-1.5 right-2 flex size-6 items-center justify-center rounded-full border-2 border-white text-[11px] font-extrabold text-white shadow-sm dark:border-neutral-800',
                            theme.dotBg,
                        )}
                    >
                        {badge}
                    </span>
                )}
            </div>
        </button>
    );
}

/** Kapsul berwarna penuh untuk unit/pelaksana pada tulang cabang vertikal. */
function LeafCapsuleNode({
    slot,
    theme,
    badge,
    onSelect,
}: {
    slot: OrgPositionSlot;
    theme: ColorTheme;
    badge?: string;
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    const { language, t } = useLanguage();
    const { photoSrc, isFallbackPhoto, holderName } = resolveSlotVisual(
        slot,
        language,
    );

    if (slot.divisionCode === 'jabatan-fungsional') {
        const prodiDisplay = slot.studyProgram
            ? translateStudyProgram(slot.studyProgram, language)
            : '';
        return (
            <Link
                href="/dosen"
                className="group relative flex w-full items-center text-left transition-transform duration-200 hover:translate-x-0.5"
            >
                <div
                    className={cn(
                        'relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] border-white text-[11px] font-extrabold text-white shadow-md dark:border-neutral-800',
                        theme.ringBg,
                    )}
                >
                    {prodiDisplay
                        ? prodiDisplay.slice(0, 3).toUpperCase()
                        : 'KJF'}
                </div>

                <div
                    className={cn(
                        'relative -ml-4 flex min-h-[50px] flex-1 flex-col justify-center rounded-r-full py-1.5 pr-5 pl-6 shadow-md',
                        theme.cardBg,
                    )}
                >
                    <span
                        className={cn(
                            'inline-block w-fit rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold shadow-xs',
                            theme.pillText,
                        )}
                    >
                        {t(
                            `Prodi ${slot.studyProgram}`,
                            `${prodiDisplay} Program`,
                        )}
                    </span>
                    <p className="mt-0.5 text-[10px] font-semibold text-white/95">
                        {slot.title}
                    </p>
                </div>
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={() => onSelect(slot)}
            className="group relative flex w-full items-center text-left transition-transform duration-200 hover:translate-x-0.5"
        >
            <div
                className={cn(
                    'relative z-10 size-11 shrink-0 overflow-hidden rounded-full border-[3px] border-white shadow-md dark:border-neutral-800',
                    theme.ringBg,
                )}
            >
                <img
                    src={photoSrc}
                    alt={t(`Foto ${holderName}`, `Photo of ${holderName}`)}
                    className={cn(
                        'size-full object-cover',
                        isFallbackPhoto
                            ? 'object-bottom pt-1 opacity-95'
                            : 'object-top',
                    )}
                />
            </div>

            <div
                className={cn(
                    'relative -ml-5 flex min-h-[54px] flex-1 flex-col justify-center rounded-r-full py-1.5 pr-8 pl-7 shadow-md',
                    theme.cardBg,
                )}
            >
                <span
                    className={cn(
                        'inline-block w-fit max-w-full truncate rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold shadow-xs',
                        theme.pillText,
                    )}
                >
                    {holderName}
                </span>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-tight font-semibold text-white/95">
                    {slot.title}
                </p>

                {badge && (
                    <span
                        className={cn(
                            'absolute top-1.5 right-2 flex size-5 items-center justify-center rounded-full bg-white text-[10px] font-extrabold shadow-xs',
                            theme.pillText,
                        )}
                    >
                        {badge}
                    </span>
                )}
            </div>
        </button>
    );
}

/** Kartu grup Program Studi (Ketua + Sekretaris) pada tulang cabang biru. */
function ProdiPairCapsuleNode({
    node,
    onSelect,
}: {
    node: Extract<OrgChartTreeNode, { kind: 'prodi-pair' }>;
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    const { language, t } = useLanguage();
    const slots = [node.chair, node.secretary].filter(
        (s): s is OrgPositionSlot => Boolean(s),
    );

    return (
        <div className="relative rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-2.5 pr-7 text-white shadow-md">
            {node.badge && (
                <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-blue-600 shadow-xs">
                    {node.badge}
                </span>
            )}
            <p className="mb-1.5 text-[10px] font-extrabold tracking-wide uppercase">
                {t(
                    `Prodi ${node.studyProgram}`,
                    `${translateStudyProgram(node.studyProgram, language)} Program`,
                )}
            </p>
            <div className="space-y-1">
                {slots.map((slot) => {
                    const visual = resolveSlotVisual(slot, language);
                    return (
                        <button
                            key={slot.slotCode}
                            type="button"
                            onClick={() => onSelect(slot)}
                            className="flex w-full items-center gap-2 rounded-full bg-white/95 px-2 py-1 text-left transition-colors hover:bg-white dark:bg-neutral-900/90"
                        >
                            <img
                                src={visual.photoSrc}
                                alt=""
                                className="size-6 shrink-0 rounded-full bg-blue-100 object-cover object-top"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-bold text-blue-700 dark:text-blue-400">
                                    {visual.holderName}
                                </p>
                                <p className="text-[9px] font-semibold text-muted-foreground uppercase">
                                    {slot.prodiRole ?? slot.title}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/** Merender kotak/kapsul untuk sebuah node pohon tanpa bagian anak-anaknya. */
function TreeNodeCard({
    node,
    isLeafStyle,
    onSelect,
}: {
    node: OrgChartTreeNode;
    isLeafStyle: boolean;
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    if (node.kind === 'prodi-pair') {
        return <ProdiPairCapsuleNode node={node} onSelect={onSelect} />;
    }

    if (node.kind === 'division') {
        const theme = themes[node.themeKey];
        return (
            <div className="flex min-h-[56px] w-full flex-col justify-center rounded-full bg-white px-5 py-2.5 text-center shadow-md ring-1 ring-black/5 dark:bg-neutral-800 dark:ring-white/10">
                <span
                    className={cn(
                        'inline-block rounded-full px-3 py-0.5 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-xs',
                        theme.pillBg,
                    )}
                >
                    {node.division.name}
                </span>
            </div>
        );
    }

    const theme = themes[node.themeKey];
    if (isLeafStyle && node.children.length === 0) {
        return (
            <LeafCapsuleNode
                slot={node.slot}
                theme={theme}
                badge={node.badge}
                onSelect={onSelect}
            />
        );
    }

    return (
        <ParentCapsuleNode
            slot={node.slot}
            theme={theme}
            badge={node.badge}
            onSelect={onSelect}
        />
    );
}

/** Renderer pohon rekursif: otomatis menyambungkan setiap anak tepat ke tengah/tulang atasannya. */
function RecursiveTreeBranch({
    node,
    isLeafStyle = false,
    onSelect,
}: {
    node: OrgChartTreeNode;
    isLeafStyle?: boolean;
    onSelect: (slot: OrgPositionSlot) => void;
}) {
    const hasChildren = node.children.length > 0;
    const theme = themes[node.themeKey];

    return (
        <div className="flex flex-col items-center">
            <div
                className={cn(
                    isLeafStyle
                        ? 'w-full'
                        : node.kind === 'slot' && node.slot.slotCode === 'dekan'
                          ? 'w-[340px]'
                          : 'w-[295px]',
                )}
            >
                <TreeNodeCard
                    node={node}
                    isLeafStyle={isLeafStyle}
                    onSelect={onSelect}
                />
            </div>

            {hasChildren && node.childrenLayout === 'horizontal' && (
                <>
                    {/* Batang vertikal turun dari pusat atasan */}
                    <div className="h-6 w-[4px] bg-white shadow-xs dark:bg-neutral-600" />

                    {/* Cabang horizontal dengan rel per-anak agar selalu presisi di tengah setiap cabang */}
                    <div className="flex items-start justify-center">
                        {node.children.map((child, idx) => {
                            const isFirst = idx === 0;
                            const isLast = idx === node.children.length - 1;
                            const childTheme = themes[child.themeKey];

                            return (
                                <div
                                    key={child.id}
                                    className="relative flex flex-col items-center px-3 pt-6"
                                >
                                    {/* Rel horizontal presisi per-anak */}
                                    {node.children.length > 1 && (
                                        <div
                                            aria-hidden="true"
                                            className={cn(
                                                'pointer-events-none absolute top-0 h-[4px] bg-white shadow-xs dark:bg-neutral-600',
                                                isFirst &&
                                                    'right-0 left-1/2 rounded-l-full',
                                                isLast &&
                                                    'right-1/2 left-0 rounded-r-full',
                                                !isFirst &&
                                                    !isLast &&
                                                    'inset-x-0',
                                            )}
                                        />
                                    )}

                                    {/* Titik simpang + garis turun ke node anak */}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center"
                                    >
                                        <JunctionDot
                                            dotBg={childTheme.dotBg}
                                            className="-mt-[6px]"
                                        />
                                        <div className="h-[22px] w-[4px] bg-white shadow-xs dark:bg-neutral-600" />
                                    </div>

                                    <RecursiveTreeBranch
                                        node={child}
                                        onSelect={onSelect}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {hasChildren && node.childrenLayout === 'vertical-spine' && (
                <div className="w-[295px] pl-6">
                    {/* Sambungan vertikal dari atasan menuju daftar tulang vertikal */}
                    <div className="h-3 w-[4px] bg-white shadow-xs dark:bg-neutral-600" />

                    <div className="flex flex-col">
                        {node.children.map((child, idx) => {
                            const isLast = idx === node.children.length - 1;
                            const childTheme = themes[child.themeKey];

                            return (
                                <div
                                    key={child.id}
                                    className="relative py-1.5 pl-6"
                                >
                                    {/* Segmen tulang vertikal: berhenti tepat di tengah dot anak terakhir */}
                                    <div
                                        aria-hidden="true"
                                        className={cn(
                                            'pointer-events-none absolute top-0 left-0 w-[4px] bg-white shadow-xs dark:bg-neutral-600',
                                            isLast
                                                ? 'h-1/2 rounded-b-full'
                                                : 'bottom-0',
                                        )}
                                    />

                                    {/* Titik simpang + cabang horizontal ke kapsul anak */}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-1/2 left-0 flex -translate-y-1/2 items-center"
                                    >
                                        <JunctionDot
                                            dotBg={
                                                childTheme.dotBg ?? theme.dotBg
                                            }
                                            className="-ml-[6px]"
                                        />
                                        <span className="h-[4px] w-4 rounded-r-full bg-white shadow-xs dark:bg-neutral-600" />
                                    </div>

                                    <RecursiveTreeBranch
                                        node={child}
                                        isLeafStyle
                                        onSelect={onSelect}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

type OrgChartViewProps = {
    treeNodes: OrgChartTreeNode[];
    onSelectSlot: (slot: OrgPositionSlot) => void;
};

/** Versi Bagan dinamis bergaya Color-Coded Hierarchy: garis sambung otomatis mengikuti struktur organisasi. */
export function OrgChartView({ treeNodes, onSelectSlot }: OrgChartViewProps) {
    const { t } = useLanguage();
    const [compactZoom, setCompactZoom] = useState(false);

    return (
        <div className="overflow-hidden rounded-2xl border bg-muted/25 shadow-xs dark:bg-neutral-900/40">
            {/* Kontrol Zoom */}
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
                            {t('Perbesar 100%', 'Zoom 100%')}
                        </>
                    ) : (
                        <>
                            <ZoomOut className="size-3.5" />
                            {t('Perkecil 80%', 'Zoom 80%')}
                        </>
                    )}
                </Button>
            </div>

            {/* Kanvas Bagan Berlatar Titik Halus */}
            <div className="overflow-x-auto bg-[#eceef2] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] p-6 md:p-10 dark:bg-neutral-950 dark:bg-[radial-gradient(#262626_1px,transparent_1px)]">
                <div
                    className={cn(
                        'mx-auto flex w-fit min-w-full origin-top-left flex-col items-center gap-10 transition-transform duration-300',
                        compactZoom && 'scale-[0.8] lg:origin-top',
                    )}
                >
                    {treeNodes.map((rootNode) => (
                        <RecursiveTreeBranch
                            key={rootNode.id}
                            node={rootNode}
                            onSelect={onSelectSlot}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
