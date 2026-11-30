import { resolveSlotVisual, type OrgProdiGroup } from '@/lib/org-structure';
import { programBadgeClasses } from '@/lib/program-theme';
import { cn } from '@/lib/utils';
import type { OrgPositionSlot } from '@/types/content';

type OrgSlotCardProps = {
    slot: OrgPositionSlot;
    variant?: 'directory' | 'chart';
    emphasized?: boolean;
    onSelect?: (slot: OrgPositionSlot) => void;
    className?: string;
};

/** Kartu tunggal pemangku slot jabatan (mendukung mode Direktori maupun node Bagan). */
export function OrgSlotCard({
    slot,
    variant = 'directory',
    emphasized = false,
    onSelect,
    className,
}: OrgSlotCardProps) {
    const { photoSrc, isFallbackPhoto, holderName, photoBgClass } =
        resolveSlotVisual(slot);

    if (variant === 'chart') {
        return (
            <button
                type="button"
                onClick={() => onSelect?.(slot)}
                className={cn(
                    'group flex w-full items-center gap-2.5 rounded-xl border bg-card p-2 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md',
                    emphasized &&
                        'border-primary/40 bg-gradient-to-b from-card to-primary-soft/35 ring-1 ring-primary/15',
                    className,
                )}
            >
                <div
                    className={cn(
                        'size-10 shrink-0 overflow-hidden rounded-lg border border-black/5 dark:border-white/10',
                        photoBgClass,
                    )}
                >
                    <img
                        src={photoSrc}
                        alt={`Foto ${holderName}`}
                        loading="lazy"
                        decoding="async"
                        className={cn(
                            'size-full object-cover',
                            isFallbackPhoto
                                ? 'object-bottom pt-1'
                                : 'object-top',
                        )}
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[10px] leading-tight font-bold tracking-wide text-primary uppercase">
                        {slot.title}
                    </p>
                    <p
                        className={cn(
                            'mt-0.5 line-clamp-2 text-xs leading-snug font-semibold',
                            slot.holder
                                ? 'text-foreground group-hover:text-primary'
                                : 'text-muted-foreground italic',
                        )}
                    >
                        {holderName}
                    </p>
                </div>
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={() => onSelect?.(slot)}
            className={cn(
                'group flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md',
                emphasized &&
                    'border-primary/35 bg-gradient-to-br from-card via-card to-primary-soft/35 p-5 shadow-sm ring-1 ring-primary/15',
                className,
            )}
        >
            <div
                className={cn(
                    'shrink-0 overflow-hidden rounded-xl border border-black/5 shadow-inner dark:border-white/10',
                    emphasized ? 'size-16 sm:size-20' : 'size-14 sm:size-16',
                    photoBgClass,
                )}
            >
                <img
                    src={photoSrc}
                    alt={`Foto ${holderName}`}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                        'size-full object-cover transition-transform duration-300 group-hover:scale-105',
                        isFallbackPhoto ? 'object-bottom pt-1' : 'object-top',
                    )}
                />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-[11px] leading-snug font-bold tracking-wider text-primary uppercase">
                    {slot.title}
                </p>
                <h3
                    className={cn(
                        'mt-1 leading-snug font-bold transition-colors',
                        emphasized
                            ? 'text-base sm:text-lg'
                            : 'text-sm sm:text-base',
                        slot.holder
                            ? 'text-foreground group-hover:text-primary'
                            : 'text-muted-foreground italic',
                    )}
                >
                    {holderName}
                </h3>
            </div>
        </button>
    );
}

type OrgProdiCardProps = {
    group: OrgProdiGroup;
    variant?: 'directory' | 'chart';
    onSelect?: (slot: OrgPositionSlot) => void;
};

/** Kartu terpadu Program Studi berisi slot Ketua dan Sekretaris Prodi dengan warna aksen prodi. */
export function OrgProdiCard({
    group,
    variant = 'directory',
    onSelect,
}: OrgProdiCardProps) {
    const prodiSlots = [group.chair, group.secretary].filter(
        (s): s is OrgPositionSlot => Boolean(s),
    );
    const badgeClass =
        programBadgeClasses[group.studyProgram] ??
        'bg-primary-soft text-primary border-primary/25';

    return (
        <div
            className={cn(
                'flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs',
                variant === 'chart' && 'rounded-xl',
            )}
        >
            <div
                className={cn(
                    'border-b px-3 py-2 text-center font-bold',
                    badgeClass,
                    variant === 'chart' ? 'text-[11px]' : 'text-xs',
                )}
            >
                Program Studi {group.studyProgram}
            </div>

            <div className="flex flex-1 flex-col divide-y">
                {prodiSlots.map((slot) => {
                    const {
                        photoSrc,
                        isFallbackPhoto,
                        holderName,
                        photoBgClass,
                    } = resolveSlotVisual(slot);

                    return (
                        <button
                            key={slot.slotCode}
                            type="button"
                            onClick={() => onSelect?.(slot)}
                            className={cn(
                                'group flex flex-1 items-center gap-2.5 text-left transition-colors hover:bg-muted/40',
                                variant === 'chart' ? 'p-2' : 'p-3',
                            )}
                        >
                            <div
                                className={cn(
                                    'shrink-0 overflow-hidden rounded-lg border border-black/5 dark:border-white/10',
                                    variant === 'chart' ? 'size-9' : 'size-11',
                                    photoBgClass,
                                )}
                            >
                                <img
                                    src={photoSrc}
                                    alt={`Foto ${holderName}`}
                                    loading="lazy"
                                    decoding="async"
                                    className={cn(
                                        'size-full object-cover',
                                        isFallbackPhoto
                                            ? 'object-bottom pt-0.5'
                                            : 'object-top',
                                    )}
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                                    {slot.prodiRole ?? slot.shortTitle}
                                </p>
                                <p
                                    className={cn(
                                        'mt-0.5 line-clamp-2 leading-snug font-semibold',
                                        variant === 'chart'
                                            ? 'text-[11px]'
                                            : 'text-xs',
                                        slot.holder
                                            ? 'text-foreground group-hover:text-primary'
                                            : 'text-muted-foreground italic',
                                    )}
                                >
                                    {holderName}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
