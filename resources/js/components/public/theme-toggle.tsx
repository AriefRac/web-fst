import { Check, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { type Language, useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

function LanguageFlagIcon({
    language,
    className,
}: {
    language: Language;
    className?: string;
}) {
    if (language === 'id') {
        return (
            <svg
                viewBox="0 0 24 16"
                aria-hidden="true"
                className={cn(
                    'shrink-0 overflow-hidden rounded-[2px]',
                    className,
                )}
            >
                <rect width="24" height="8" y="0" fill="#CE1126" />
                <rect width="24" height="8" y="8" fill="#FFFFFF" />
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 24 16"
            aria-hidden="true"
            className={cn('shrink-0 overflow-hidden rounded-[2px]', className)}
        >
            <rect width="24" height="16" fill="#012169" />
            <path
                d="M0 0L24 16M24 0L0 16"
                stroke="#FFFFFF"
                strokeWidth="3.2"
            />
            <path
                d="M0 0L24 16M24 0L0 16"
                stroke="#C8102E"
                strokeWidth="1.6"
            />
            <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5.2" />
            <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
        </svg>
    );
}

/**
 * Tombol pengalih Dark/Light mode di pojok kanan atas navbar untuk tampilan PC.
 */
export function ThemeToggleButton({ className }: { className?: string }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const { t } = useLanguage();
    const isDark = resolvedAppearance === 'dark';

    const toggleTheme = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={
                isDark
                    ? t('Aktifkan mode terang', 'Switch to light mode')
                    : t('Aktifkan mode gelap', 'Switch to dark mode')
            }
            title={
                isDark
                    ? t('Ganti ke Light Mode', 'Switch to Light Mode')
                    : t('Ganti ke Dark Mode', 'Switch to Dark Mode')
            }
            className={cn(
                'size-9 rounded-full border-white/25 bg-white/10 text-white transition-colors hover:border-brand-yellow/70 hover:bg-white/20 hover:text-brand-yellow',
                className,
            )}
        >
            {isDark ? (
                <Sun className="size-4 text-brand-yellow" />
            ) : (
                <Moon className="size-4 text-white" />
            )}
        </Button>
    );
}

/**
 * Tombol pengalih bahasa (ID / EN) di sebelah kanan tombol Dark/Light mode untuk tampilan PC.
 */
export function LanguageToggleButton({ className }: { className?: string }) {
    const { language, toggleLanguage, t } = useLanguage();
    const label = t(
        'Alih bahasa ke Bahasa Inggris (EN)',
        'Switch language to Indonesian (ID)',
    );

    return (
        <Button
            type="button"
            variant="outline"
            onClick={toggleLanguage}
            aria-label={label}
            title={label}
            className={cn(
                'h-9 gap-1.5 rounded-full border-white/25 bg-white/10 px-2.5 text-xs font-bold tracking-wide text-white transition-colors hover:border-brand-yellow/70 hover:bg-white/20 hover:text-brand-yellow',
                className,
            )}
        >
            <LanguageFlagIcon
                language={language}
                className="h-3.5 w-5 shrink-0"
            />
            <span>{language.toUpperCase()}</span>
        </Button>
    );
}

/**
 * Kontrol mengambang ringkas di pojok kanan bawah untuk tampilan mobile/HP:
 * tombol Dark/Light mode di atas (ukuran diperkecil) dan tombol alih bahasa tepat di bawahnya.
 */
export function MobileThemePopup() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const { language, toggleLanguage, t } = useLanguage();
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const isDark = resolvedAppearance === 'dark';

    useEffect(() => {
        if (!open) {
            return;
        }

        const handlePointerDown = (event: MouseEvent | TouchEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const languageAriaLabel = t(
        'Alih bahasa ke Bahasa Inggris (EN)',
        'Switch language to Indonesian (ID)',
    );

    return (
        <div
            ref={containerRef}
            className="fixed right-3.5 bottom-3.5 z-50 flex flex-col items-end gap-1.5 lg:hidden"
        >
            {open && (
                <div
                    role="dialog"
                    aria-label={t(
                        'Pengaturan tema tampilan',
                        'Display theme settings',
                    )}
                    className="mb-1 w-36 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl shadow-black/20"
                >
                    <p className="px-2 py-1 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                        {t('Tema Tampilan', 'Theme')}
                    </p>
                    <div className="mt-0.5 flex flex-col gap-1">
                        <button
                            type="button"
                            onClick={() => {
                                updateAppearance('light');
                                setOpen(false);
                            }}
                            className={cn(
                                'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors',
                                !isDark
                                    ? 'bg-primary-soft text-primary'
                                    : 'text-foreground/80 hover:bg-muted',
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                <Sun className="size-3.5 text-amber-500" />
                                Light Mode
                            </span>
                            {!isDark && <Check className="size-3.5" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                updateAppearance('dark');
                                setOpen(false);
                            }}
                            className={cn(
                                'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors',
                                isDark
                                    ? 'bg-primary-soft text-primary'
                                    : 'text-foreground/80 hover:bg-muted',
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                <Moon className="size-3.5 text-primary" />
                                Dark Mode
                            </span>
                            {isDark && <Check className="size-3.5" />}
                        </button>
                    </div>
                </div>
            )}

            {/* Tombol Dark/Light mode (atas, diperkecil agar ringkas) */}
            <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-label={t(
                    'Pengaturan tema Dark dan Light mode',
                    'Dark and Light theme settings',
                )}
                className="size-8 rounded-lg border-border bg-card/95 text-foreground shadow-md shadow-black/15 backdrop-blur-md hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
            >
                {isDark ? (
                    <Moon className="size-4 text-primary" />
                ) : (
                    <Sun className="size-4 text-amber-500" />
                )}
            </Button>

            {/* Tombol alih bahasa tepat di bawah tombol Dark/Light mode */}
            <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => {
                    setOpen(false);
                    toggleLanguage();
                }}
                aria-label={languageAriaLabel}
                title={languageAriaLabel}
                className="size-8 rounded-lg border-white/15 bg-[oklch(0.22_0.1_300)] text-white shadow-md shadow-black/20 hover:border-brand-yellow/70 hover:bg-[oklch(0.28_0.12_300)] [&_svg]:!h-3.5 [&_svg]:!w-5"
            >
                <LanguageFlagIcon language={language} />
            </Button>
        </div>
    );
}
