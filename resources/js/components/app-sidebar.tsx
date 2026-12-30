import { Link, usePage } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    Building2,
    Calendar,
    ExternalLink,
    FileText,
    FlaskConical,
    GitFork,
    Globe,
    GraduationCap,
    Image,
    LayoutGrid,
    Megaphone,
    MessageSquareWarning,
    Newspaper,
    ScrollText,
    Settings,
    ShieldCheck,
    UserCog,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard, home } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import type { UserRole } from '@/types/auth';

type SidebarItem = {
    title: string;
    href?: string;
    icon: LucideIcon;
};

type SidebarSection = {
    label: string;
    items: SidebarItem[];
};

function getSectionsForRole(role?: UserRole): SidebarSection[] {
    if (role === 'admin_humas') {
        return [
            {
                label: 'Utama',
                items: [
                    {
                        title: 'Ringkasan',
                        href: dashboard().url,
                        icon: LayoutGrid,
                    },
                ],
            },
            {
                label: 'Publikasi & Informasi',
                items: [
                    { title: 'Berita', href: '/cms/berita', icon: Newspaper },
                    { title: 'Beasiswa', href: '/cms/beasiswa', icon: Award },
                    { title: 'Agenda', href: '/cms/agenda', icon: Calendar },
                    {
                        title: 'Pengumuman',
                        href: '/cms/pengumuman',
                        icon: Megaphone,
                    },
                    {
                        title: 'Dokumen',
                        href: '/cms/dokumen',
                        icon: FileText,
                    },
                ],
            },
            {
                label: 'Sistem',
                items: [
                    {
                        title: 'Pengaturan Akun',
                        href: editProfile().url,
                        icon: Settings,
                    },
                ],
            },
        ];
    }

    if (role === 'admin_prodi') {
        return [
            {
                label: 'Utama',
                items: [
                    {
                        title: 'Ringkasan',
                        href: dashboard().url,
                        icon: LayoutGrid,
                    },
                ],
            },
            {
                label: 'Publikasi',
                items: [
                    {
                        title: 'Ajuan Berita',
                        href: '/cms/berita',
                        icon: Newspaper,
                    },
                ],
            },
            {
                label: 'Program Studi',
                items: [
                    {
                        title: 'Kartu Prodi',
                        href: '/cms/program-studi',
                        icon: GraduationCap,
                    },
                    {
                        title: 'Jurnal & Artikel',
                        href: '/cms/penelitian',
                        icon: FlaskConical,
                    },
                ],
            },
            {
                label: 'Sistem',
                items: [
                    {
                        title: 'Pengaturan Akun',
                        href: editProfile().url,
                        icon: Settings,
                    },
                ],
            },
        ];
    }

    return [
        {
            label: 'Utama',
            items: [
                {
                    title: 'Ringkasan',
                    href: dashboard().url,
                    icon: LayoutGrid,
                },
            ],
        },
        {
            label: 'Publikasi & Informasi',
            items: [
                { title: 'Berita', href: '/cms/berita', icon: Newspaper },
                { title: 'Beasiswa', href: '/cms/beasiswa', icon: Award },
                { title: 'Agenda', href: '/cms/agenda', icon: Calendar },
                {
                    title: 'Pengumuman',
                    href: '/cms/pengumuman',
                    icon: Megaphone,
                },
                { title: 'Dokumen', href: '/cms/dokumen', icon: FileText },
                { title: 'Banner Beranda', href: '/cms/banner', icon: Image },
            ],
        },
        {
            label: 'Akademik & Riset',
            items: [
                {
                    title: 'Program Studi',
                    href: '/cms/program-studi',
                    icon: GraduationCap,
                },
                {
                    title: 'Jurnal & Artikel',
                    href: '/cms/penelitian',
                    icon: FlaskConical,
                },
                { title: 'Akreditasi', href: '/cms/akreditasi', icon: Award },
                {
                    title: 'Panduan & Kalender',
                    href: '/cms/panduan-kalender',
                    icon: BookOpen,
                },
                {
                    title: 'Portal Akademik',
                    href: '/cms/portal-akademik',
                    icon: Globe,
                },
            ],
        },
        {
            label: 'Layanan & Profil',
            items: [
                {
                    title: 'Layanan Administrasi',
                    href: '/cms/layanan-administrasi',
                    icon: ScrollText,
                },
                {
                    title: 'Zona Integritas',
                    href: '/cms/zona-integritas',
                    icon: ShieldCheck,
                },
                {
                    title: 'Sumber Daya Manusia',
                    href: '/cms/sdm',
                    icon: Users,
                },
                {
                    title: 'Alumni',
                    href: '/cms/alumni',
                    icon: GraduationCap,
                },
                {
                    title: 'Struktur Organisasi',
                    href: '/cms/struktur-organisasi',
                    icon: GitFork,
                },
                {
                    title: 'Profil Fakultas',
                    href: '/cms/profil-fakultas',
                    icon: Building2,
                },
                {
                    title: 'Kritik & Saran',
                    href: '/cms/kritik-saran',
                    icon: MessageSquareWarning,
                },
            ],
        },
        {
            label: 'Sistem',
            items: [
                {
                    title: 'Manajemen Akun',
                    href: '/cms/pengguna',
                    icon: UserCog,
                },
                {
                    title: 'Pengaturan Akun',
                    href: editProfile().url,
                    icon: Settings,
                },
            ],
        },
    ];
}

export function AppSidebar() {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();

    const sections = getSectionsForRole(auth.user?.role);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-sidebar-border/60 pb-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-1 py-2">
                {sections.map((section) => (
                    <SidebarGroup key={section.label} className="px-2 py-1.5">
                        <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider text-sidebar-foreground/65 uppercase">
                            {section.label}
                        </SidebarGroupLabel>
                        <SidebarMenu>
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                if (!item.href) {
                                    return (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                disabled
                                                tooltip={{
                                                    children: `${item.title} (tahap berikutnya)`,
                                                }}
                                                className="cursor-default text-sidebar-foreground/45 opacity-65 hover:bg-transparent hover:text-sidebar-foreground/45"
                                            >
                                                <Icon />
                                                <span>{item.title}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                }

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isCurrentUrl(item.href)}
                                            tooltip={{ children: item.title }}
                                            className="data-[active=true]:bg-sidebar-primary data-[active=true]:font-semibold data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-xs data-[active=true]:hover:bg-sidebar-primary data-[active=true]:hover:text-sidebar-primary-foreground"
                                        >
                                            <Link href={item.href} prefetch>
                                                <Icon />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/60 pt-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip={{ children: 'Lihat Website' }}
                            className="text-sidebar-foreground/80 hover:text-sidebar-foreground"
                        >
                            <a
                                href={home().url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Globe />
                                <span>Lihat Website</span>
                                <ExternalLink className="ml-auto size-3.5 opacity-60" />
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
