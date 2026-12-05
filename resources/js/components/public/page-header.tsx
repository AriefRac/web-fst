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
    eyebrow,
    title,
    description,
    decoration,
    variant = 'default',
    containerClassName,
    children,
}: PageHeaderProps) {
    const isHomeHero = variant === 'home-hero';

    return (
        <section
            className={cn(
                'relative flex min-h-[260px] items-center overflow-hidden py-14 sm:min-h-[300px] md:min-h-[340px] md:py-20',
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
                    className="pointer-events-none absolute right-0 bottom-0 h-[195px] w-auto max-w-none object-contain object-right-bottom opacity-20 select-none sm:h-[245px] sm:opacity-30 md:h-[295px] md:opacity-45 lg:h-[325px] lg:opacity-80 dark:opacity-20 sm:dark:opacity-25 md:dark:opacity-35 lg:dark:opacity-60"
                />
            )}

            {decoration === 'dna-emblem' && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-[260px] opacity-25 select-none sm:w-[340px] sm:opacity-35 md:w-[400px] md:opacity-55 lg:right-4 lg:w-[460px] lg:opacity-85 xl:right-[max(1.5rem,calc((100%-80rem)/2+1.5rem))] dark:opacity-25 sm:dark:opacity-30 md:dark:opacity-45 lg:dark:opacity-75"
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
                {eyebrow && (
                    <p
                        className={cn(
                            'mb-2 text-xs font-bold tracking-[0.18em] uppercase',
                            isHomeHero ? 'text-brand-yellow' : 'text-primary',
                        )}
                    >
                        {eyebrow}
                    </p>
                )}
                <h1
                    className={cn(
                        'text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl',
                        isHomeHero ? 'text-white' : 'text-foreground',
                    )}
                >
                    {title}
                </h1>
                {description && (
                    <p
                        className={cn(
                            'mt-3 max-w-2xl text-xs leading-relaxed font-medium sm:text-sm md:mt-4 md:text-lg md:font-normal',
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
