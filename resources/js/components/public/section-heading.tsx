import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

type SectionHeadingProps = {
    eyebrow?: string;
    title: string;
    moreHref?: string;
    moreLabel?: string;
    align?: 'left' | 'center';
};

export function SectionHeading({
    eyebrow: _eyebrow,
    title,
    moreHref,
    moreLabel,
    align = 'left',
}: SectionHeadingProps) {
    void _eyebrow;
    const { t } = useLanguage();
    const centered = align === 'center';
    const resolvedMoreLabel = moreLabel ?? t('Lihat semua', 'View all');

    return (
        <div
            className={cn(
                'mb-4 flex items-end gap-3 sm:mb-6 md:gap-4',
                centered ? 'justify-center text-center' : 'justify-between',
            )}
        >
            <div className="min-w-0">
                <h2 className="text-xl leading-snug font-extrabold tracking-tight text-amber-600 sm:text-2xl md:text-3xl dark:text-brand-yellow">
                    {title}
                </h2>
            </div>
            {moreHref && !centered && (
                <Link
                    href={moreHref}
                    className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap text-primary hover:text-primary-strong sm:text-sm"
                >
                    {resolvedMoreLabel}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 sm:size-4" />
                </Link>
            )}
        </div>
    );
}
