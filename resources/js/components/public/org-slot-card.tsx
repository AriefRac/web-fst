import { useLanguage } from '@/hooks/use-language';
import { translateStudyProgram } from '@/i18n/core';
import { resolveSlotVisual, type OrgProdiGroup } from '@/lib/org-structure';
import { cn } from '@/lib/utils';
import type { OrgPositionSlot } from '@/types/content';

const prodiTopBorderClasses: Record<string, string> = {
    Matematika: 'border-t-[#E04324]',
    Kimia: 'border-t-purple-600',
    Biologi: 'border-t-teal-600',
    Fisika: 'border-t-blue-600',
    Informatika: 'border-t-neutral-700 dark:border-t-neutral-400',
};

const prodiTextClasses: Record<string, string> = {
    Matematika: 'text-[#C8371D] dark:text-[#ff8a73]',
    Kimia: 'text-purple-700 dark:text-purple-300',
    Biologi: 'text-teal-700 dark:text-teal-300',
    Fisika: 'text-blue-700 dark:text-blue-300',
    Informatika: 'text-neutral-700 dark:text-neutral-300',
};

type OrgSlotCardProps = {
    slot: OrgPositionSlot;
    emphasized?: boolean;
    onSelect?: (slot: OrgPositionSlot) => void;
    className?: string;
};

/** Kartu direktori bergaya clean & simple: foto persegi 1:1 di atas, lalu jabatan & nama di bawah. */
export function OrgSlotCard({
    slot,
    emphasized = false,
    onSelect,
    className,
}: OrgSlotCardProps) {
    const { language, t } = useLanguage();
    const { photoSrc, isFallbackPhoto, holderName, photoBgClass } =
        resolveSlotVisual(slot, language);

    return (
        <button
            type="button"
            onClick={() => onSelect?.(slot)}
            className={cn(
                'group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border/80 bg-card text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md',
                emphasized && 'border-t-[3px] border-t-primary',
                className,
            )}
        >
            <div
                className={cn(
                    'aspect-square w-full overflow-hidden border-b border-border/50',
                    photoBgClass,
                )}
            >
                <img
                    src={photoSrc}
                    alt={t(`Foto ${holderName}`, `Photo of ${holderName}`)}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                        'size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]',
                        isFallbackPhoto ? 'object-bottom pt-4' : 'object-top',
                    )}
                />
            </div>

            <div className="flex flex-1 flex-col justify-start p-4 sm:p-5">
                <p className="text-[11px] leading-snug font-bold tracking-wider text-primary uppercase">
                    {slot.title}
                </p>
                <h3
                    className={cn(
                        'mt-1.5 leading-snug font-bold transition-colors',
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
    onSelect?: (slot: OrgPositionSlot) => void;
};

/** Kartu Program Studi bergaya clean dengan aksen warna prodi dan foto 1:1 Ketua & Sekretaris. */
export function OrgProdiCard({ group, onSelect }: OrgProdiCardProps) {
    const { language, t } = useLanguage();
    const prodiSlots = [group.chair, group.secretary].filter(
        (s): s is OrgPositionSlot => Boolean(s),
    );
    const topBorder =
        prodiTopBorderClasses[group.studyProgram] ?? 'border-t-primary';
    const labelText = prodiTextClasses[group.studyProgram] ?? 'text-primary';

    return (
        <div
            className={cn(
                'flex flex-col overflow-hidden rounded-lg border border-t-[3px] border-border/80 bg-card',
                topBorder,
            )}
        >
            <div className="border-b border-border/60 px-4 py-3">
                <h3 className={cn('text-sm font-bold', labelText)}>
                    {t(
                        `Program Studi ${group.studyProgram}`,
                        `${translateStudyProgram(group.studyProgram, language)} Study Program`,
                    )}
                </h3>
            </div>

            <div className="flex flex-1 flex-col divide-y divide-border/60">
                {prodiSlots.map((slot) => {
                    const {
                        photoSrc,
                        isFallbackPhoto,
                        holderName,
                        photoBgClass,
                    } = resolveSlotVisual(slot, language);

                    return (
                        <button
                            key={slot.slotCode}
                            type="button"
                            onClick={() => onSelect?.(slot)}
                            className="group flex flex-1 items-center gap-3.5 p-3.5 text-left transition-colors hover:bg-muted/35"
                        >
                            <div
                                className={cn(
                                    'size-14 shrink-0 overflow-hidden rounded-md border border-black/5 dark:border-white/10',
                                    photoBgClass,
                                )}
                            >
                                <img
                                    src={photoSrc}
                                    alt={t(
                                        `Foto ${holderName}`,
                                        `Photo of ${holderName}`,
                                    )}
                                    loading="lazy"
                                    decoding="async"
                                    className={cn(
                                        'size-full object-cover transition-transform duration-300 group-hover:scale-105',
                                        isFallbackPhoto
                                            ? 'object-bottom pt-1'
                                            : 'object-top',
                                    )}
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p
                                    className={cn(
                                        'text-[10px] font-bold tracking-wider uppercase',
                                        labelText,
                                    )}
                                >
                                    {slot.prodiRole ?? slot.shortTitle}
                                </p>
                                <p
                                    className={cn(
                                        'mt-0.5 line-clamp-2 text-xs leading-snug font-bold sm:text-sm',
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
