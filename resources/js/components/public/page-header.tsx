import type { ReactNode } from 'react';
import { DnaAtomEmblem } from '@/components/public/dna-atom-emblem';
import { cn } from '@/lib/utils';

export type PageHeaderDecoration = 'building' | 'dna-emblem';
export type PageHeaderVariant = 'default' | 'home-hero';

type PageHeaderProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    decoration?: PageHeaderDecoration;
    variant?: PageHeaderVariant;
    containerClassName?: string;
    children?: ReactNode;
};

/** Tajuk halaman publik dengan dekorasi gradasi lembut bawaan dan opsional ilustrasi gedung FST atau emblem 3D. */
export function PageHeader({
    eyebrow: _eyebrow,
    title,
    description,
    decoration,
    variant = 'default',
    containerClassName,
    children,
}: PageHeaderProps) {
    void _eyebrow;
    const isHomeHero = variant === 'home-hero';

    return (
        <section
            className={cn(
                'relative flex min-h-[176px] items-center overflow-hidden py-7 sm:min-h-[230px] sm:py-10 md:min-h-[280px] md:py-14 lg:min-h-[336px] lg:py-16',
                isHomeHero
                    ? 'bg-[oklch(0.3_0.13_300)] text-white'
                    : 'bg-muted/30 dark:bg-neutral-900/40',
            )}
        >
            {isHomeHero ? (
                <>
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[oklch(0.3_0.13_300)]/95 via-[#3d1c6d]/85 to-[#5b3296]/80 md:bg-gradient-to-r"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"
                    />
                </>
            ) : (
                <>
                    <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[radial-gradient(circle,var(--primary-soft)_0%,transparent_70%)]" />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-yellow)_18%,transparent)_0%,transparent_70%)]" />
                </>
            )}

            {decoration === 'building' && (
                <img
                    src="/images/hero/1.webp"
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="async"
                    className="pointer-events-none absolute right-0 bottom-0 h-[145px] max-h-[calc(100%-0.75rem)] w-auto max-w-none object-contain object-right-bottom opacity-20 select-none sm:h-[195px] sm:opacity-30 md:h-[245px] md:opacity-45 lg:h-[295px] lg:opacity-80 dark:opacity-20 sm:dark:opacity-25 md:dark:opacity-35 lg:dark:opacity-60"
                />
            )}

            {decoration === 'dna-emblem' && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-[190px] opacity-25 select-none sm:w-[300px] sm:opacity-35 md:w-[390px] md:opacity-55 lg:right-4 lg:w-[460px] lg:opacity-85 xl:right-[max(1.5rem,calc((100%-80rem)/2+1.5rem))] dark:opacity-25 sm:dark:opacity-30 md:dark:opacity-45 lg:dark:opacity-75"
                >
                    <DnaAtomEmblem
                        decorative
                        className="size-full max-w-none"
                        stageClassName="size-full"
                    />
                </div>
            )}

            <div
                className={cn(
                    'relative z-10 mx-auto w-full max-w-7xl px-4 md:px-6',
                    containerClassName,
                )}
            >
                <h1
                    className={cn(
                        'text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl md:text-4xl lg:text-5xl',
                        isHomeHero ? 'text-white' : 'text-foreground',
                    )}
                >
                    {title}
                </h1>
                {description && (
                    <p
                        className={cn(
                            'mt-1.5 max-w-2xl text-[11px] leading-snug font-medium sm:mt-3 sm:text-sm sm:leading-relaxed md:mt-4 md:text-lg md:font-normal',
                            isHomeHero
                                ? 'text-white/85'
                                : 'text-foreground/85 md:text-foreground/75',
                        )}
                    >
                        {description}
                    </p>
                )}
                {children}
            </div>
        </section>
    );
}
