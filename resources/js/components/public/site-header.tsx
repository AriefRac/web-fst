import { Link, usePage } from '@inertiajs/react';
import { ArrowUp, Menu } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { NavDropdown } from '@/components/public/nav-dropdown';
import { SiteLogo } from '@/components/public/site-logo';
import {
    LanguageToggleButton,
    ThemeToggleButton,
} from '@/components/public/theme-toggle';
import { Button } from '@/components/ui/button';
import { resolvePublicNav } from '@/data/navigation';
import { useLanguage } from '@/hooks/use-language';
import { useLiveVisitors } from '@/hooks/use-live-visitors';
import { translateNavItems } from '@/i18n/core';
import { isActiveNav as isActive } from '@/lib/nav';
import { cn } from '@/lib/utils';

// Menu mobile + Radix Dialog hanya diunduh saat dibutuhkan
const loadMobileMenu = () => import('@/components/public/mobile-menu');
const MobileMenu = lazy(loadMobileMenu);

export function SiteHeader() {
    const { url, props } = usePage();
    const { language, t } = useLanguage();
    const onlineCount = useLiveVisitors(
        'heartbeat',
        props.onlineVisitors ?? 0,
    );
    const localizedNav = translateNavItems(
        resolvePublicNav(props.siteSettings?.links, props.navStudyPrograms),
        language,
    );
    const [scrolled, setScrolled] = useState(false);
    const [menuMounted, setMenuMounted] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const isHome = url.split('?')[0] === '/';

    useEffect(() => {
        // Listener pasif: tidak menghambat scroll. React mengabaikan setState
        // dengan nilai yang sama, jadi re-render hanya terjadi saat melewati batas.
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <header
            className={cn(
                'sticky top-0 z-50 w-full border-b border-white/10 bg-[oklch(0.22_0.1_300)] transition-shadow duration-300',
                scrolled ? 'shadow-md shadow-primary/5' : 'shadow-none',
            )}
        >
            {/* Animasi lampu berjalan berwarna emas di tepi bawah navbar */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 flex h-3 items-end overflow-hidden [contain:layout_paint]"
            >
                <span className="block h-[2px] w-1/3 animate-border-beam bg-gradient-to-r from-transparent via-brand-yellow to-transparent will-change-transform motion-reduce:hidden" />
            </div>

            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 md:px-6">
                <SiteLogo inverted />

                <div className="hidden items-center gap-2 lg:flex">
                    <nav className="flex items-center gap-1">
                        {localizedNav.map((item, index) => {
                            if (item.children) {
                                return (
                                    <NavDropdown
                                        key={item.label}
                                        label={item.label}
                                        links={item.children}
                                        url={url}
                                        align={
                                            index >= localizedNav.length / 2
                                                ? 'right'
                                                : 'left'
                                        }
                                    />
                                );
                            }

                            const active = isActive(url, item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'relative rounded-md px-3 py-2 text-sm font-semibold transition-colors hover:text-brand-yellow',
                                        active
                                            ? 'text-brand-yellow'
                                            : 'text-white/90',
                                    )}
                                >
                                    {item.label}
                                    {active && (
                                        <span className="absolute inset-x-3 -bottom-[17px] h-[3px] origin-center animate-nav-underline rounded-t-full bg-brand-yellow" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="ml-2 flex items-center gap-1.5">
                        <span
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white"
                            title={t(
                                'Pengunjung online saat ini',
                                'Current online visitors',
                            )}
                        >
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                            </span>
                            <span>
                                {onlineCount.toLocaleString('id-ID')} Online
                            </span>
                        </span>
                        <ThemeToggleButton />
                        <LanguageToggleButton />
                    </div>
                </div>

                <div className="relative lg:hidden">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:bg-white/10 hover:text-brand-yellow"
                        aria-label={t('Buka menu', 'Open menu')}
                        aria-expanded={menuOpen}
                        // Mulai unduh menu saat jari/mouse menyentuh tombol, sebelum klik selesai
                        onPointerDown={loadMobileMenu}
                        onClick={() => {
                            setMenuMounted(true);
                            setMenuOpen(true);
                        }}
                    >
                        <Menu className="size-6" />
                    </Button>
                    {isHome && !menuOpen && (
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 motion-reduce:hidden"
                        >
                            <ArrowUp className="size-5 animate-burger-hint stroke-[2.75] text-brand-yellow drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] will-change-transform" />
                        </span>
                    )}
                </div>
                {menuMounted && (
                    <Suspense fallback={null}>
                        <MobileMenu
                            open={menuOpen}
                            onOpenChange={setMenuOpen}
                            url={url}
                        />
                    </Suspense>
                )}
            </div>
        </header>
    );
}
