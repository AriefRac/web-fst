import { site } from '@/data/site';

export default function AppLogo() {
    return (
        <>
            <img
                src={site.logo}
                srcSet={`${site.logo} 1x, ${site.logo2x} 2x, ${site.logo3x} 3x`}
                alt={`Logo ${site.university}`}
                className="h-8 w-auto shrink-0"
                width={27}
                height={32}
            />
            <div className="ml-1 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-bold text-sidebar-foreground">
                    FST UIN Banten
                </span>
                <span className="truncate text-[11px] text-sidebar-foreground/65">
                    Panel Admin
                </span>
            </div>
        </>
    );
}
