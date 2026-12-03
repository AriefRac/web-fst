import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { translateStudyProgram } from '@/i18n/core';
import { localizeAlumniTestimonial } from '@/i18n/dummy-content';
import {
    DEFAULT_AVATAR_SILHOUETTE,
    programBadgeClasses,
    programPhotoBgClasses,
} from '@/lib/program-theme';
import { cn } from '@/lib/utils';
import type { AlumniTestimonial } from '@/types/content';

type AnimatedTestimonialsProps = {
    items: AlumniTestimonial[];
    activeIndex: number;
    onChangeIndex: (index: number) => void;
    interval?: number;
};

/**
 * Tampilan sorotan testimoni alumni yang saling bergantian secara otomatis
 * dengan kontrol navigasi, jeda saat di-hover, dan aman untuk LazyMotion strict (`m.*`).
 */
export function AnimatedTestimonials({
    items,
    activeIndex,
    onChangeIndex,
    interval = 5500,
}: AnimatedTestimonialsProps) {
    const { language, t } = useLanguage();
    const reduceMotion = useReducedMotion();
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);

    useEffect(() => {
        if (reduceMotion || paused || hovered || items.length <= 1) {
            return;
        }

        const timer = window.setInterval(() => {
            onChangeIndex((activeIndex + 1) % items.length);
        }, interval);

        return () => window.clearInterval(timer);
    }, [
        activeIndex,
        hovered,
        interval,
        items.length,
        onChangeIndex,
        paused,
        reduceMotion,
    ]);

    if (items.length === 0) {
        return null;
    }

    const rawActive = items[activeIndex] ?? items[0];
    const active = localizeAlumniTestimonial(rawActive, language);
    const prevIndex = (activeIndex - 1 + items.length) % items.length;
    const nextIndex = (activeIndex + 1) % items.length;

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="rounded-3xl border-2 border-neutral-300/90 bg-card p-5 shadow-sm sm:p-8 md:p-10 dark:border-neutral-700"
        >
            <div className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
                {/* Foto Alumni (kiri) */}
                <div className="mx-auto w-full max-w-[260px] md:col-span-5 md:max-w-[320px]">
                    <div className="relative aspect-square w-full">
                        {/* Lapisan tumpukan latar belakang agar terasa bergantian */}
                        {items.length > 1 && (
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rotate-3 rounded-2xl border-2 border-neutral-300/70 bg-muted/60 dark:border-neutral-700 dark:bg-neutral-800/70"
                            />
                        )}

                        <AnimatePresence mode="wait">
                            <m.div
                                key={active.id}
                                initial={
                                    reduceMotion
                                        ? { opacity: 1 }
                                        : { opacity: 0, scale: 0.96, y: 8 }
                                }
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={
                                    reduceMotion
                                        ? { opacity: 1 }
                                        : { opacity: 0, scale: 0.96, y: -8 }
                                }
                                transition={{
                                    duration: 0.35,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className={cn(
                                    'relative size-full overflow-hidden rounded-2xl border-2 border-neutral-300/90 shadow-md dark:border-neutral-700',
                                    programPhotoBgClasses[
                                        active.studyProgram
                                    ] ?? 'bg-primary-soft',
                                )}
                            >
                                <img
                                    src={
                                        active.photo ||
                                        DEFAULT_AVATAR_SILHOUETTE
                                    }
                                    alt={active.name}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src =
                                            DEFAULT_AVATAR_SILHOUETTE;
                                    }}
                                    className={cn(
                                        'size-full',
                                        active.photo
                                            ? 'object-cover object-top'
                                            : 'object-contain object-bottom',
                                    )}
                                />
                            </m.div>
                        </AnimatePresence>
                    </div>
                </div>

                {/* Komentar / Pesan & Kesan + Identitas Alumni (kanan) */}
                <div className="flex flex-col justify-between md:col-span-7">
                    <AnimatePresence mode="wait">
                        <m.div
                            key={active.id}
                            initial={
                                reduceMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: 12 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                                reduceMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: -12 }
                            }
                            transition={{
                                duration: 0.3,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                        >
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={cn(
                                        'inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold',
                                        programBadgeClasses[
                                            active.studyProgram
                                        ] ??
                                            'border-border bg-primary-soft text-primary',
                                    )}
                                >
                                    {t(
                                        `Prodi ${active.studyProgram}`,
                                        `${translateStudyProgram(active.studyProgram, language)} Program`,
                                    )}
                                </span>
                                <span className="inline-flex items-center rounded-full bg-brand-yellow px-3 py-0.5 text-xs font-bold text-brand-yellow-foreground tabular-nums">
                                    {t(
                                        `Lulusan ${active.graduationYear}`,
                                        `Class of ${active.graduationYear}`,
                                    )}
                                </span>
                            </div>

                            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                                {active.name}
                            </h2>

                            <div className="relative mt-4">
                                <Quote
                                    aria-hidden="true"
                                    className="mb-2 size-7 text-brand-yellow"
                                />
                                <blockquote className="text-base leading-relaxed text-foreground/85 sm:text-lg">
                                    &ldquo;{active.message}&rdquo;
                                </blockquote>
                            </div>
                        </m.div>
                    </AnimatePresence>

                    {/* Kontrol rotasi & navigasi */}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-5">
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => onChangeIndex(prevIndex)}
                                aria-label={t(
                                    'Testimoni alumni sebelumnya',
                                    'Previous alumni testimonial',
                                )}
                                className="rounded-full border-2 border-neutral-300/90 dark:border-neutral-700"
                            >
                                <ChevronLeft className="size-4" />
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => onChangeIndex(nextIndex)}
                                aria-label={t(
                                    'Testimoni alumni berikutnya',
                                    'Next alumni testimonial',
                                )}
                                className="rounded-full border-2 border-neutral-300/90 dark:border-neutral-700"
                            >
                                <ChevronRight className="size-4" />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setPaused((p) => !p)}
                                aria-label={
                                    paused
                                        ? t(
                                              'Lanjutkan pergantian otomatis',
                                              'Resume auto-play',
                                          )
                                        : t(
                                              'Jeda pergantian otomatis',
                                              'Pause auto-play',
                                          )
                                }
                                className="ml-1 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground"
                            >
                                {paused ? (
                                    <>
                                        <Play className="mr-1.5 size-3.5" />
                                        {t('Putar', 'Play')}
                                    </>
                                ) : (
                                    <>
                                        <Pause className="mr-1.5 size-3.5" />
                                        {t('Jeda', 'Pause')}
                                    </>
                                )}
                            </Button>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden items-center gap-1.5 sm:flex">
                                {items.map((item, idx) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => onChangeIndex(idx)}
                                        aria-label={t(
                                            `Lihat komentar ${item.name}`,
                                            `View testimonial from ${item.name}`,
                                        )}
                                        aria-current={idx === activeIndex}
                                        className={cn(
                                            'h-1.5 rounded-full transition-all duration-300',
                                            idx === activeIndex
                                                ? 'w-6 bg-primary'
                                                : 'w-1.5 bg-neutral-300 hover:bg-primary/50 dark:bg-neutral-700',
                                        )}
                                    />
                                ))}
                            </div>
                            <span className="text-xs font-bold text-muted-foreground tabular-nums">
                                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                                {String(items.length).padStart(2, '0')}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
