import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Meteors } from '@/components/ui/meteors';
import { site } from '@/data/site';
import { useLanguage, type Language } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';
import { localizeBanner } from '@/i18n/dummy-content';
import { cn } from '@/lib/utils';
import type { Banner } from '@/types/content';

type HeroSliderProps = {
    banners: Banner[];
    /** Jeda antar slide dalam milidetik (PRD: ±6 detik). */
    interval?: number;
};

type HeroCalendarParts = {
    day: string;
    month: string;
    year: string;
    weekday: string;
};

function parseHeroCalendarDate(
    iso: string,
    language: Language,
): HeroCalendarParts | null {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return null;
    }

    const locale = language === 'en' ? 'en-US' : 'id-ID';
    const tz = 'Asia/Jakarta';

    return {
        day: new Intl.DateTimeFormat(locale, {
            day: '2-digit',
            timeZone: tz,
        }).format(date),
        month: new Intl.DateTimeFormat(locale, {
            month: 'long',
            timeZone: tz,
        })
            .format(date)
            .toUpperCase(),
        year: new Intl.DateTimeFormat(locale, {
            year: 'numeric',
            timeZone: tz,
        }).format(date),
        weekday: new Intl.DateTimeFormat(locale, {
            weekday: 'long',
            timeZone: tz,
        }).format(date),
    };
}

export function HeroSlider({ banners, interval = 6000 }: HeroSliderProps) {
    const { language, t } = useLanguage();
    const reduceMotion = useReducedMotion();
    const [selected, setSelected] = useState(0);
    const [paused, setPaused] = useState(false);
    const touchStartX = useRef<number | null>(null);

    const slideCount = banners.length;
    const activeIndex = slideCount > 0 ? selected % slideCount : 0;

    // Preload gambar slide berikutnya setelah mount agar transisi fade out mulus tanpa jeda
    useEffect(() => {
        for (const [index, banner] of banners.entries()) {
            if (index === 0 || !banner.imageDesktop) {
                continue;
            }
            const img = new Image();
            img.src = banner.imageDesktop;
            if (banner.imageMobile) {
                const mobileImg = new Image();
                mobileImg.src = banner.imageMobile;
            }
        }
    }, [banners]);

    const scrollPrev = useCallback(() => {
        if (slideCount <= 1) {
            return;
        }
        setSelected((prev) => (prev - 1 + slideCount) % slideCount);
    }, [slideCount]);

    const scrollNext = useCallback(() => {
        if (slideCount <= 1) {
            return;
        }
        setSelected((prev) => (prev + 1) % slideCount);
    }, [slideCount]);

    const scrollTo = useCallback(
        (index: number) => {
            if (slideCount === 0) {
                return;
            }
            setSelected(((index % slideCount) + slideCount) % slideCount);
        },
        [slideCount],
    );

    useEffect(() => {
        if (slideCount <= 1 || paused || reduceMotion) {
            return;
        }

        const timer = window.setTimeout(() => {
            setSelected((prev) => (prev + 1) % slideCount);
        }, interval);

        return () => window.clearTimeout(timer);
    }, [activeIndex, interval, paused, reduceMotion, slideCount]);

    if (slideCount === 0) {
        return null;
    }

    const active = localizeBanner(banners[activeIndex], language);
    const calendarParts = active.calendarDate
        ? parseHeroCalendarDate(active.calendarDate, language)
        : null;

    return (
        <section
            className="relative isolate overflow-hidden bg-surface-purple dark:bg-neutral-950"
            aria-roledescription="carousel"
            aria-label={t('Banner utama', 'Main banner')}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
                if (touchStartX.current === null) {
                    return;
                }
                const endX = e.changedTouches[0]?.clientX;
                const deltaX =
                    endX !== undefined ? endX - touchStartX.current : 0;
                touchStartX.current = null;

                if (Math.abs(deltaX) > 40) {
                    if (deltaX < 0) {
                        scrollNext();
                    } else {
                        scrollPrev();
                    }
                }
            }}
        >
            {/* Efek hujan meteor di latar belakang slide khusus dark mode */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden overflow-hidden [contain:layout_paint] dark:block"
            >
                <Meteors number={10} />
            </div>

            <div className="relative z-10 h-[56vh] max-h-[520px] min-h-[360px] overflow-hidden sm:h-[64vh] sm:max-h-[620px] md:h-[70vh] md:max-h-[720px]">
                <AnimatePresence initial={false}>
                    <m.div
                        key={active.id}
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        exit={{
                            opacity: 0,
                            zIndex: 20,
                            transition: {
                                duration: reduceMotion ? 0 : 0.55,
                                ease: 'easeInOut',
                            },
                        }}
                        style={{ zIndex: 10 }}
                        className={cn(
                            'pointer-events-none absolute inset-0 size-full',
                            active.imageFit === 'contain' &&
                                'bg-white dark:bg-transparent',
                        )}
                        aria-roledescription="slide"
                        aria-label={t(
                            `${activeIndex + 1} dari ${slideCount}`,
                            `${activeIndex + 1} of ${slideCount}`,
                        )}
                    >
                        {calendarParts ? (
                            <>
                                {/* Latar gradasi ungu khas FST untuk slide agenda kalender */}
                                <div className="absolute inset-0 bg-gradient-to-br from-surface-purple via-primary to-[#1e0836]" />
                                <div className="absolute -top-24 -right-24 size-96 rounded-full bg-brand-yellow/15 blur-3xl" />
                                <div className="absolute -bottom-24 left-1/3 size-80 rounded-full bg-purple-400/15 blur-3xl" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                                {/* Visual Kalender Tanggal & Bulan: kanan bawah di HP, sisi kanan di Tablet & Desktop */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-4 bottom-[96px] z-10 sm:right-6 sm:bottom-[104px] md:top-1/2 md:right-12 md:bottom-auto md:-translate-y-1/2 lg:right-20 xl:right-28"
                                >
                                    <div className="relative w-[108px] select-none sm:w-[132px] md:w-52 lg:w-64">
                                        {/* Cincin gantungan kalender */}
                                        <div className="absolute -top-2 right-5 left-5 z-20 flex justify-between md:-top-3 md:right-8 md:left-8">
                                            <span className="h-4 w-2 rounded-full bg-white/90 shadow-sm ring-2 ring-surface-purple/60 md:h-6 md:w-3" />
                                            <span className="h-4 w-2 rounded-full bg-white/90 shadow-sm ring-2 ring-surface-purple/60 md:h-6 md:w-3" />
                                        </div>

                                        {/* Lembar kalender */}
                                        <div className="overflow-hidden rounded-2xl border border-white/25 bg-white shadow-2xl shadow-black/40 md:rounded-3xl">
                                            {/* Header bulan berwarna emas */}
                                            <div className="bg-brand-yellow px-2 pt-3 pb-1.5 text-center md:px-4 md:pt-5 md:pb-3">
                                                <p className="truncate text-[10px] font-extrabold tracking-widest text-brand-yellow-foreground sm:text-xs md:text-base lg:text-lg">
                                                    {calendarParts.month}
                                                </p>
                                            </div>

                                            {/* Angka tanggal utama */}
                                            <div className="flex flex-col items-center justify-center bg-white px-2 py-2.5 text-center sm:py-3.5 md:px-5 md:py-6 lg:py-8">
                                                <span className="text-4xl leading-none font-black tracking-tight text-surface-purple sm:text-5xl md:text-7xl lg:text-8xl">
                                                    {calendarParts.day}
                                                </span>
                                                <span className="mt-1 text-[9px] font-bold tracking-wider text-surface-purple/70 uppercase sm:text-[10px] md:mt-2.5 md:text-xs lg:text-sm">
                                                    {calendarParts.weekday} ·{' '}
                                                    {calendarParts.year}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <picture>
                                    {active.imageMobile && (
                                        <source
                                            media="(max-width: 767px)"
                                            srcSet={active.imageMobile}
                                        />
                                    )}
                                    <m.img
                                        src={active.imageDesktop}
                                        alt=""
                                        className={cn(
                                            'absolute inset-0 size-full will-change-transform',
                                            active.imageFit === 'contain'
                                                ? 'object-contain object-right-bottom pb-14 md:pb-16'
                                                : 'object-cover',
                                        )}
                                        initial={{ scale: 1 }}
                                        animate={{
                                            scale:
                                                !reduceMotion &&
                                                active.imageFit !== 'contain'
                                                    ? 1.08
                                                    : 1,
                                        }}
                                        transition={{
                                            duration: interval / 1000 + 1,
                                            ease: 'linear',
                                        }}
                                        // Slide pertama = elemen LCP: muat secepatnya
                                        loading={
                                            activeIndex === 0 ? 'eager' : 'lazy'
                                        }
                                        fetchPriority={
                                            activeIndex === 0 ? 'high' : 'low'
                                        }
                                        decoding={
                                            activeIndex === 0 ? 'sync' : 'async'
                                        }
                                    />
                                </picture>
                                <div
                                    className={cn(
                                        'absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r',
                                        active.imageFit === 'contain'
                                            ? 'from-surface-purple/95 via-surface-purple/55 via-45% to-transparent'
                                            : 'from-surface-purple/90 via-surface-purple/55 to-black/10',
                                    )}
                                />
                                <div
                                    className={cn(
                                        'absolute inset-0 bg-gradient-to-t to-transparent',
                                        active.imageFit === 'contain'
                                            ? 'from-black/25'
                                            : 'from-black/50',
                                    )}
                                />
                            </>
                        )}
                    </m.div>
                </AnimatePresence>
            </div>

            {/* Teks slide aktif, dianimasikan ulang setiap ganti slide */}
            <div className="pointer-events-none absolute inset-0 z-20 flex items-start md:items-center">
                <div className="mx-auto w-full max-w-7xl px-4 pt-8 pb-20 sm:pt-12 sm:pb-28 md:px-6 md:pt-4 md:pb-28">
                    <AnimatePresence mode="wait">
                        <m.div
                            key={active.id}
                            className={cn(
                                'pointer-events-auto text-white',
                                calendarParts
                                    ? 'max-w-3xl md:max-w-xl lg:max-w-2xl'
                                    : 'max-w-3xl',
                            )}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={{
                                hidden: {},
                                visible: {
                                    transition: { staggerChildren: 0.12 },
                                },
                                exit: {
                                    opacity: 0,
                                    transition: { duration: 0.2 },
                                },
                            }}
                        >
                            <m.span
                                variants={fadeUp}
                                className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur sm:mb-4 sm:gap-2 sm:px-3 sm:py-1 sm:text-xs"
                            >
                                <span className="size-1.5 rounded-full bg-brand-yellow" />
                                {getFacultyName(language)}
                            </m.span>
                            <m.h1
                                variants={fadeUp}
                                className="text-2xl leading-tight font-extrabold tracking-tight text-balance sm:text-3xl md:text-4xl lg:text-[42px]"
                            >
                                {active.title}
                            </m.h1>
                            {active.subtitle && (
                                <m.p
                                    variants={fadeUp}
                                    className="mt-1.5 line-clamp-3 max-w-2xl text-[11px] leading-snug whitespace-pre-line text-white/85 sm:mt-3 sm:line-clamp-4 sm:text-sm sm:leading-relaxed md:mt-4 md:text-base"
                                >
                                    {active.subtitle}
                                </m.p>
                            )}
                            {((active.ctaUrl && active.ctaLabel) ||
                                activeIndex === 0) && (
                                <m.div
                                    variants={fadeUp}
                                    className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3 md:mt-8"
                                >
                                    {active.ctaUrl && active.ctaLabel && (
                                        <Button
                                            asChild
                                            size="lg"
                                            className="h-9 rounded-full bg-brand-yellow px-5 text-xs font-bold text-brand-yellow-foreground shadow-lg shadow-black/20 hover:bg-brand-yellow/90 sm:h-11 sm:px-6 sm:text-sm md:h-12 md:px-7"
                                        >
                                            {/^https?:\/\//.test(
                                                active.ctaUrl,
                                            ) ? (
                                                // Tautan ke situs lain (mis. PMB) tidak boleh lewat Inertia
                                                <a
                                                    href={active.ctaUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    {active.ctaLabel}
                                                </a>
                                            ) : active.ctaUrl.startsWith('#') ? (
                                                <a
                                                    href={active.ctaUrl}
                                                    onClick={(e) => {
                                                        const hash =
                                                            active.ctaUrl;
                                                        const target = hash
                                                            ? document.querySelector(
                                                                  hash,
                                                              )
                                                            : null;
                                                        if (target) {
                                                            e.preventDefault();
                                                            target.scrollIntoView(
                                                                {
                                                                    behavior:
                                                                        'smooth',
                                                                },
                                                            );
                                                        }
                                                    }}
                                                >
                                                    {active.ctaLabel}
                                                </a>
                                            ) : (
                                                <Link href={active.ctaUrl}>
                                                    {active.ctaLabel}
                                                </Link>
                                            )}
                                        </Button>
                                    )}
                                    {activeIndex === 0 && (
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="outline"
                                            className="h-9 rounded-full border-white/40 bg-white/10 px-5 text-xs font-bold text-white shadow-lg shadow-black/15 backdrop-blur-sm hover:border-white/70 hover:bg-white/20 hover:text-white sm:h-11 sm:px-6 sm:text-sm md:h-12 md:px-7"
                                        >
                                            <a
                                                href={site.links.pmb}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {t('Daftar PMB', 'Admissions')}
                                                <ExternalLink className="ml-1.5 size-3.5 sm:size-4" />
                                            </a>
                                        </Button>
                                    )}
                                </m.div>
                            )}
                        </m.div>
                    </AnimatePresence>
                </div>
            </div>

            {banners.length > 1 && (
                <>
                    {/* Instruksi geser ringan khusus tampilan mobile: tanpa latar, muncul tiap 5 detik selama 2 detik */}
                    <m.div
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={
                            reduceMotion
                                ? { opacity: 0.9 }
                                : { opacity: [0, 1, 1, 0] }
                        }
                        transition={
                            reduceMotion
                                ? undefined
                                : {
                                      duration: 2,
                                      times: [0, 0.2, 0.8, 1],
                                      repeat: Infinity,
                                      repeatDelay: 5,
                                      ease: 'easeInOut',
                                  }
                        }
                        className="pointer-events-none absolute bottom-[106px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 text-[11px] font-semibold tracking-wide text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] md:hidden"
                    >
                        <m.span
                            animate={
                                reduceMotion ? undefined : { x: [0, -3, 0] }
                            }
                            transition={{
                                repeat: Infinity,
                                duration: 1.2,
                                ease: 'easeInOut',
                            }}
                            className="inline-flex"
                        >
                            <ChevronLeft className="size-3.5 stroke-[2.5]" />
                        </m.span>
                        <span>Slide</span>
                        <m.span
                            animate={
                                reduceMotion ? undefined : { x: [0, 3, 0] }
                            }
                            transition={{
                                repeat: Infinity,
                                duration: 1.2,
                                ease: 'easeInOut',
                            }}
                            className="inline-flex"
                        >
                            <ChevronRight className="size-3.5 stroke-[2.5]" />
                        </m.span>
                    </m.div>

                    <div className="absolute bottom-[82px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 md:bottom-[84px]">
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="hidden size-10 rounded-full bg-transparent text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] transition-all hover:scale-110 hover:bg-transparent hover:text-brand-yellow md:inline-flex"
                            onClick={scrollPrev}
                            aria-label={t('Slide sebelumnya', 'Previous slide')}
                        >
                            <ChevronLeft className="size-6 stroke-[2.75]" />
                        </Button>

                        <div className="flex items-center gap-2 rounded-full border border-white/20 bg-neutral-950/40 px-3 py-2 backdrop-blur-sm">
                            {banners.map((banner, index) => (
                                <button
                                    key={banner.id}
                                    type="button"
                                    onClick={() => scrollTo(index)}
                                    aria-label={t(
                                        `Ke slide ${index + 1}`,
                                        `Go to slide ${index + 1}`,
                                    )}
                                    aria-current={activeIndex === index}
                                    className={cn(
                                        'h-1.5 rounded-full bg-white/55 transition-all duration-300',
                                        activeIndex === index
                                            ? 'w-8 bg-brand-yellow'
                                            : 'w-1.5 hover:bg-white/85',
                                    )}
                                />
                            ))}
                        </div>

                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="hidden size-10 rounded-full bg-transparent text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] transition-all hover:scale-110 hover:bg-transparent hover:text-brand-yellow md:inline-flex"
                            onClick={scrollNext}
                            aria-label={t('Slide berikutnya', 'Next slide')}
                        >
                            <ChevronRight className="size-6 stroke-[2.75]" />
                        </Button>
                    </div>
                </>
            )}
        </section>
    );
}

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
    },
};
