import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { useId, useState } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';
import { isSubGroup } from '@/data/navigation';
import type { NavChildren, NavLink } from '@/data/navigation';
import { isActiveGroup, isActiveNav } from '@/lib/nav';
import { cn } from '@/lib/utils';

type NavDropdownProps = {
    label: string;
    links: NavChildren;
    url: string;
    /** Sisi tempat panel menempel; menu di sebelah kanan pakai 'right' agar tidak keluar layar. */
    align?: 'left' | 'right';
};

/**
 * Dropdown menu desktop, dibuat tanpa library (cukup state + CSS transition)
 * supaya tidak menambah bundle. Terbuka saat hover, klik, atau fokus keyboard;
 * tertutup dengan Escape, klik link, atau saat fokus keluar.
 */
export function NavDropdown({
    label,
    links,
    url,
    align = 'left',
}: NavDropdownProps) {
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const active = isActiveGroup(url, links);
    const hasSubgroups = links.some((item) => isSubGroup(item));

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            setOpen(false);
        }
    };

    const renderLink = (link: NavLink) => {
        const isExternal = /^https?:\/\//.test(link.href);
        const hasNested = Boolean(link.children && link.children.length > 0);
        const linkActive =
            !isExternal &&
            (isActiveNav(url, link.href) ||
                Boolean(
                    link.children?.some((sub) => isActiveNav(url, sub.href)),
                ));
        const classes = cn(
            'flex items-center justify-between gap-2 rounded-lg border-l-[3px] px-3 py-2 text-sm font-medium transition-colors hover:bg-primary-soft hover:text-primary',
            linkActive
                ? 'border-brand-yellow bg-primary-soft text-primary'
                : 'border-transparent text-foreground/80',
        );

        return (
            <li key={link.href} className={hasNested ? 'group/sub relative' : undefined}>
                {isExternal ? (
                    <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className={classes}
                    >
                        <span>{link.label}</span>
                        <ExternalLink className="size-3.5 shrink-0 opacity-60" />
                    </a>
                ) : (
                    <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={classes}
                    >
                        <span>{link.label}</span>
                        {hasNested && (
                            <ChevronRight className="size-3.5 shrink-0 opacity-60 transition-transform duration-150 group-hover/sub:translate-x-0.5" />
                        )}
                    </Link>
                )}

                {hasNested && link.children && (
                    <div className="pointer-events-none invisible absolute top-0 left-full z-50 -translate-x-1 pl-2 opacity-0 transition duration-150 group-focus-within/sub:pointer-events-auto group-focus-within/sub:visible group-focus-within/sub:translate-x-0 group-focus-within/sub:opacity-100 group-hover/sub:pointer-events-auto group-hover/sub:visible group-hover/sub:translate-x-0 group-hover/sub:opacity-100">
                        <div className="w-52 overflow-hidden rounded-xl border bg-popover p-2 text-popover-foreground shadow-xl shadow-primary/10">
                            <ul className="flex flex-col gap-0.5">
                                {link.children.map((sub) => {
                                    const subExternal = /^https?:\/\//.test(
                                        sub.href,
                                    );
                                    const subActive =
                                        !subExternal &&
                                        isActiveNav(url, sub.href);
                                    const subClasses = cn(
                                        'flex items-center justify-between gap-2 rounded-lg border-l-[3px] px-3 py-2 text-sm font-medium transition-colors hover:bg-primary-soft hover:text-primary',
                                        subActive
                                            ? 'border-brand-yellow bg-primary-soft text-primary'
                                            : 'border-transparent text-foreground/80',
                                    );

                                    return (
                                        <li key={sub.href}>
                                            {subExternal ? (
                                                <a
                                                    href={sub.href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() =>
                                                        setOpen(false)
                                                    }
                                                    className={subClasses}
                                                >
                                                    <span>{sub.label}</span>
                                                    <ExternalLink className="size-3.5 shrink-0 opacity-60" />
                                                </a>
                                            ) : (
                                                <Link
                                                    href={sub.href}
                                                    onClick={() =>
                                                        setOpen(false)
                                                    }
                                                    className={subClasses}
                                                >
                                                    {sub.label}
                                                </Link>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>
                )}
            </li>
        );
    };

    return (
        <div
            className="relative"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
        >
            <button
                type="button"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((value) => !value)}
                className={cn(
                    'relative flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors hover:text-brand-yellow',
                    active || open ? 'text-brand-yellow' : 'text-white/90',
                )}
            >
                {label}
                <ChevronDown
                    className={cn(
                        'size-4 transition-transform duration-200',
                        open && 'rotate-180',
                    )}
                />
                {active && (
                    <span className="absolute inset-x-3 -bottom-[17px] h-[3px] origin-center animate-nav-underline rounded-t-full bg-brand-yellow" />
                )}
            </button>

            {/* pt-4 = jembatan tak terlihat agar hover tidak putus saat mouse turun ke panel */}
            <div
                id={menuId}
                className={cn(
                    'absolute top-full z-50 pt-4 transition duration-200',
                    align === 'right' ? 'right-0' : 'left-0',
                    open
                        ? 'visible translate-y-0 opacity-100'
                        : 'pointer-events-none invisible -translate-y-1 opacity-0',
                )}
            >
                <div
                    className={cn(
                        'rounded-xl border bg-popover p-3 text-popover-foreground shadow-xl shadow-primary/10',
                        hasSubgroups
                            ? links.length >= 3
                                ? 'w-[680px]'
                                : 'w-[520px]'
                            : 'w-60',
                    )}
                >
                    {/* Garis aksen di atas panel */}
                    <div
                        aria-hidden
                        className="-mx-3 -mt-3 mb-3 flex h-1 overflow-hidden rounded-t-xl"
                    >
                        <span className="flex-[3] bg-primary" />
                        <span className="flex-1 bg-brand-yellow" />
                    </div>

                    {hasSubgroups ? (
                        <div
                            className={cn(
                                'grid divide-x divide-border',
                                links.length >= 3
                                    ? 'grid-cols-3'
                                    : 'grid-cols-2',
                            )}
                        >
                            {links.map((item, idx) => {
                                if (isSubGroup(item)) {
                                    return (
                                        <div
                                            key={item.group}
                                            className={cn(
                                                'flex flex-col gap-1.5',
                                                idx > 0 && 'pl-3',
                                                idx < links.length - 1 &&
                                                    'pr-3',
                                            )}
                                        >
                                            <div className="mb-1 border-b border-border px-3 pt-1 pb-2 text-xs font-extrabold tracking-wide text-primary uppercase">
                                                {item.group}
                                            </div>
                                            <ul className="flex flex-col gap-0.5">
                                                {item.links.map(renderLink)}
                                            </ul>
                                        </div>
                                    );
                                }
                                return <ul key={idx}>{renderLink(item)}</ul>;
                            })}
                        </div>
                    ) : (
                        <ul className="flex flex-col gap-0.5">
                            {links.map((link) => renderLink(link as NavLink))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
