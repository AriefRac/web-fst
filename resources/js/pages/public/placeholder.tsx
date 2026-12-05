import { Head } from '@inertiajs/react';
import { Reveal } from '@/components/motion/reveal';
import {
    PageHeader,
    type PageHeaderDecoration,
    type PageHeaderVariant,
} from '@/components/public/page-header';
import { useLanguage } from '@/hooks/use-language';
import { translateNavLabel, translatePlaceholderTitle } from '@/i18n/core';

type PlaceholderProps = {
    title: string;
    eyebrow?: string;
    decoration?: PageHeaderDecoration;
    variant?: PageHeaderVariant;
};

/** Halaman sementara untuk menu publik yang belum dibuat. */
export default function Placeholder({
    title,
    eyebrow,
    decoration,
    variant,
}: PlaceholderProps) {
    const { language, t } = useLanguage();
    const localizedTitle = translatePlaceholderTitle(title, language);
    const localizedEyebrow = eyebrow
        ? translateNavLabel(eyebrow, language)
        : undefined;
    const description = t(
        'Halaman ini sedang dikerjakan.',
        'This page is currently under construction.',
    );

    if (decoration) {
        return (
            <>
                <Head title={localizedTitle} />
                <PageHeader
                    eyebrow={localizedEyebrow}
                    title={localizedTitle}
                    description={description}
                    decoration={decoration}
                    variant={variant}
                />
            </>
        );
    }

    return (
        <>
            <Head title={localizedTitle} />
            <section className="mx-auto max-w-7xl px-4 py-24 md:px-6">
                <Reveal>
                    <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                        {localizedTitle}
                    </h1>
                    <p className="mt-4 text-muted-foreground">{description}</p>
                </Reveal>
            </section>
        </>
    );
}
