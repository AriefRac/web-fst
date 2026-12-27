import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { site } from '@/data/site';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[oklch(0.22_0.1_300)] px-4 py-10 sm:px-6">
            {/* Background penuh: gedung FST + nuansa ungu */}
            <img
                src="/images/hero/gedung-fst.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 size-full object-cover object-center opacity-30 mix-blend-luminosity"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[oklch(0.22_0.1_300)]/85 via-[oklch(0.2_0.1_300)]/75 to-[oklch(0.14_0.08_300)]/90"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-brand-yellow"
            />

            <div className="relative z-10 w-full max-w-[400px]">
                {/* Identitas FST */}
                <div className="mb-6 flex justify-center">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-3"
                    >
                        <img
                            src={site.logo}
                            srcSet={`${site.logo} 1x, ${site.logo2x} 2x, ${site.logo3x} 3x`}
                            alt={`Logo ${site.university}`}
                            className="h-11 w-auto"
                            width={37}
                            height={44}
                        />
                        <span className="leading-tight">
                            <span className="block text-sm font-bold text-white sm:text-base">
                                {site.facultyName}
                            </span>
                            <span className="block text-xs text-white/75">
                                {site.university}
                            </span>
                        </span>
                    </Link>
                </div>

                {/* Kartu form */}
                <main className="rounded-2xl border border-white/15 bg-background p-6 shadow-2xl shadow-black/30 sm:p-8">
                    {(title || description) && (
                        <div className="mb-6 text-center">
                            {title && (
                                <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                                    {title}
                                </h1>
                            )}
                            {description && (
                                <p className="mt-1.5 text-sm text-muted-foreground">
                                    {description}
                                </p>
                            )}
                        </div>
                    )}

                    {children}

                    <div className="mt-6 border-t border-border pt-4 text-center">
                        <Link
                            href={home()}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke beranda
                        </Link>
                    </div>
                </main>
            </div>
        </div>
    );
}
