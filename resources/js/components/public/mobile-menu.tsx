import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { isSubGroup, resolvePublicNav } from '@/data/navigation';
import { useLanguage } from '@/hooks/use-language';
import { translateNavItems } from '@/i18n/core';
import { isActiveGroup, isActiveNav } from '@/lib/nav';
import { cn } from '@/lib/utils';

type MobileMenuProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    url: string;
};

function linkClass(active: boolean, nested = false): string {
    return cn(
        'rounded-md border-l-[3px] px-3 text-sm hover:bg-primary-soft hover:text-primary',
        nested ? 'py-2 font-medium' : 'py-2.5 font-semibold',
        active
            ? 'border-brand-yellow bg-primary-soft text-primary'
            : 'border-transparent',
    );
}

/**
 * Menu samping untuk layar kecil. File ini (beserta Radix Dialog) dimuat
 * secara lazy oleh SiteHeader saat tombol menu pertama kali disentuh,
 * jadi tidak membebani pengunjung desktop.
 */
export default function MobileMenu({
    open,
    onOpenChange,
    url,
}: MobileMenuProps) {
    const { siteSettings, navStudyPrograms } = usePage().props;
    const { language, t } = useLanguage();
    const resolvedNav = useMemo(
        () => resolvePublicNav(siteSettings?.links, navStudyPrograms),
        [siteSettings?.links, navStudyPrograms],
    );
    const localizedNav = useMemo(
        () => translateNavItems(resolvedNav, language),
        [resolvedNav, language],
    );
    const activeGroupIndex = useMemo(() => {
        const idx = resolvedNav.findIndex(
            (item) => item.children && isActiveGroup(url, item.children),
        );

        return idx >= 0 ? idx : null;
    }, [resolvedNav, url]);

    const [openIndex, setOpenIndex] = useState<number | null>(activeGroupIndex);

    useEffect(() => {
        if (!open) {
            return;
        }
        setOpenIndex(activeGroupIndex);
    }, [open, url, activeGroupIndex]);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-72 bg-background text-foreground"
            >
                <SheetHeader>
                    <SheetTitle className="text-primary">Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 overflow-y-auto px-4">
                    <Link
                        href="/"
                        onClick={() => onOpenChange(false)}
                        className={linkClass(url === '/')}
                    >
                        {t('Beranda', 'Home')}
                    </Link>
                    {localizedNav.map((item, index) => {
                        if (item.children) {
                            const isOpen = openIndex === index;

                            return (
                                <div key={item.label}>
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        onClick={() =>
                                            setOpenIndex(isOpen ? null : index)
                                        }
                                        className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold hover:bg-primary-soft hover:text-primary"
                                    >
                                        <span>{item.label}</span>
                                        <ChevronDown
                                            className={cn(
                                                'size-4 shrink-0 transition-transform duration-200',
                                                isOpen && 'rotate-180',
                                            )}
                                        />
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <m.div
                                                initial={{
                                                    height: 0,
                                                    opacity: 0,
                                                }}
                                                animate={{
                                                    height: 'auto',
                                                    opacity: 1,
                                                }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{
                                                    duration: 0.22,
                                                    ease: 'easeInOut',
                                                }}
                                                className="overflow-hidden"
                                            >
                                                <div className="mt-1 mb-2 ml-3 flex flex-col gap-1 border-l pl-2">
                                                    {item.children.map(
                                                        (child) => {
                                                            if (
                                                                isSubGroup(
                                                                    child,
                                                                )
                                                            ) {
                                                                return (
                                                                    <div
                                                                        key={
                                                                            child.group
                                                                        }
                                                                        className="mt-1 flex flex-col gap-0.5"
                                                                    >
                                                                        <span className="px-3 pt-2 pb-1 text-xs font-extrabold tracking-wide text-primary uppercase">
                                                                            {
                                                                                child.group
                                                                            }
                                                                        </span>
                                                                        {child.links.map(
                                                                            (
                                                                                link,
                                                                            ) =>
                                                                                /^https?:\/\//.test(
                                                                                    link.href,
                                                                                ) ? (
                                                                                    <a
                                                                                        key={
                                                                                            link.href
                                                                                        }
                                                                                        href={
                                                                                            link.href
                                                                                        }
                                                                                        target="_blank"
                                                                                        rel="noopener noreferrer"
                                                                                        onClick={() =>
                                                                                            onOpenChange(
                                                                                                false,
                                                                                            )
                                                                                        }
                                                                                        className={cn(
                                                                                            linkClass(
                                                                                                false,
                                                                                                true,
                                                                                            ),
                                                                                            'flex items-center justify-between gap-2',
                                                                                        )}
                                                                                    >
                                                                                        <span>
                                                                                            {
                                                                                                link.label
                                                                                            }
                                                                                        </span>
                                                                                        <ExternalLink className="size-3.5 shrink-0 opacity-60" />
                                                                                    </a>
                                                                                ) : (
                                                                                    <Link
                                                                                        key={
                                                                                            link.href
                                                                                        }
                                                                                        href={
                                                                                            link.href
                                                                                        }
                                                                                        onClick={() =>
                                                                                            onOpenChange(
                                                                                                false,
                                                                                            )
                                                                                        }
                                                                                        className={linkClass(
                                                                                            isActiveNav(
                                                                                                url,
                                                                                                link.href,
                                                                                            ),
                                                                                            true,
                                                                                        )}
                                                                                    >
                                                                                        {
                                                                                            link.label
                                                                                        }
                                                                                    </Link>
                                                                                ),
                                                                        )}
                                                                    </div>
                                                                );
                                                            }

                                                            return /^https?:\/\//.test(
                                                                child.href,
                                                            ) ? (
                                                                <a
                                                                    key={
                                                                        child.href
                                                                    }
                                                                    href={
                                                                        child.href
                                                                    }
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    onClick={() =>
                                                                        onOpenChange(
                                                                            false,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        linkClass(
                                                                            false,
                                                                            true,
                                                                        ),
                                                                        'flex items-center justify-between gap-2',
                                                                    )}
                                                                >
                                                                    <span>
                                                                        {
                                                                            child.label
                                                                        }
                                                                    </span>
                                                                    <ExternalLink className="size-3.5 shrink-0 opacity-60" />
                                                                </a>
                                                            ) : (
                                                                <Link
                                                                    key={
                                                                        child.href
                                                                    }
                                                                    href={
                                                                        child.href
                                                                    }
                                                                    onClick={() =>
                                                                        onOpenChange(
                                                                            false,
                                                                        )
                                                                    }
                                                                    className={linkClass(
                                                                        isActiveNav(
                                                                            url,
                                                                            child.href,
                                                                        ),
                                                                        true,
                                                                    )}
                                                                >
                                                                    {
                                                                        child.label
                                                                    }
                                                                </Link>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            </m.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => onOpenChange(false)}
                                className={linkClass(
                                    isActiveNav(url, item.href),
                                )}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </SheetContent>
        </Sheet>
    );
}
