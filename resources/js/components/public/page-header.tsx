import type { ReactNode } from 'react';
import { DnaAtomEmblem } from '@/components/public/dna-atom-emblem';
import { cn } from '@/lib/utils';

export type PageHeaderDecoration = 'building' | 'dna-emblem';

type PageHeaderProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    decoration?: PageHeaderDecoration;
    containerClassName?: string;
    children?: ReactNode;
};

/** Tajuk halaman publik dengan dekorasi gradasi lembut bawaan dan opsional ilustrasi gedung FST atau emblem 3D. */
export function PageHeader({
    eyebrow,
    title,
    description,
    decoration,
    containerClassName,
    children,
}: PageHeaderProps) {
    return (
        <section className="relative flex min-h-[260px] items-center overflow-hidden bg-muted/30 py-14 sm:min-h-[300px] md:min-h-[340px] md:py-20 dark:bg-neutral-900/40">
            <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[radial-gradient(circle,var(--primary-soft)_0%,transparent_70%)]" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-yellow)_18%,transparent)_0%,transparent_70%)]" />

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
                    <p className="mb-2 text-xs font-bold tracking-[0.18em] text-primary uppercase">
                        {eyebrow}
                    </p>
                )}
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-3 max-w-2xl text-xs leading-relaxed font-medium text-foreground/85 sm:text-sm md:mt-4 md:text-lg md:font-normal md:text-foreground/75">
                        {description}
                    </p>
                )}
                {children}
            </div>
        </section>
    );
}
