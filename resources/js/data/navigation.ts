import { studyPrograms } from '@/data/dummy';
import { site } from '@/data/site';

export type NavLink = {
    label: string;
    href: string;
    children?: NavLink[];
};

export type NavSubGroup = {
    group: string;
    links: NavLink[];
};

export type NavChildren = NavLink[] | NavSubGroup[];

/** Menu utama: berupa link tunggal, atau grup dropdown berisi link langsung atau sub-kategori. */
export type NavItem =
    | (NavLink & { children?: never })
    | { label: string; href?: never; children: NavChildren };

/**
 * Beranda sengaja tidak ada di menu: logo fakultas di header sudah menuju beranda.
 */
export const publicNav: NavItem[] = [
    {
        label: 'Profil & Sivitas',
        children: [
            {
                group: 'Profil',
                links: [
                    {
                        label: 'Sambutan Dekan',
                        href: '/profil/sambutan-dekan',
                    },
                    { label: 'Sekilas FST', href: '/profil/sekilas-fst' },
                    {
                        label: 'Struktur Organisasi',
                        href: '/struktur-organisasi',
                    },
                    { label: 'Akreditasi', href: '/akreditasi' },
                ],
            },
            {
                group: 'Sivitas',
                links: [
                    {
                        label: 'Sumber Daya Manusia',
                        href: '/sumber-daya-manusia',
                    },
                    { label: 'Alumni', href: '/alumni' },
                ],
            },
            {
                group: 'Tata Kelola',
                links: [
                    { label: 'Fasilitas', href: '/fasilitas' },
                    { label: 'Zona Integritas', href: '/zona-integritas' },
                ],
            },
        ],
    },
    {
        label: 'Akademik',
        children: [
            {
                label: 'Program Studi',
                href: '/program-studi',
                children: studyPrograms.map((program) => ({
                    label: program.name,
                    href: program.href,
                })),
            },
            { label: 'Kalender Akademik', href: '/kalender' },
            { label: 'Panduan Akademik', href: '/panduan-akademik' },
            { label: 'Beasiswa', href: '/beasiswa' },
            {
                label: 'Portal Akademik & Kemahasiswaan',
                href: '/portal-akademik',
            },
            {
                label: 'Penerimaan Mahasiswa Baru (PMB)',
                href: site.links.pmb,
            },
        ],
    },
    {
        label: 'Penelitian',
        children: [
            { label: 'Matematika', href: '/matematika' },
            { label: 'Fisika', href: '/fisika' },
            { label: 'Kimia', href: '/kimia' },
            { label: 'Biologi', href: '/biologi' },
            { label: 'Informatika', href: '/informatika' },
        ],
    },
    {
        label: 'Informasi & Layanan',
        children: [
            {
                group: 'Layanan Pendidikan & Administrasi',
                links: [
                    { label: 'Dokumen', href: '/dokumen' },
                    {
                        label: 'Layanan Administrasi',
                        href: '/layanan-administrasi',
                    },
                    { label: 'PPID', href: site.links.ppid },
                ],
            },
            {
                group: 'Informasi & Pengaduan',
                links: [
                    { label: 'Berita', href: '/berita' },
                    { label: 'Pengumuman', href: '/pengumuman' },
                    { label: 'Agenda', href: '/agenda' },
                    { label: 'Kritik & Saran', href: '/kritik-saran' },
                ],
            },
        ],
    },
];

/** Fungsi helper untuk memeriksa apakah item adalah subgroup */
export function isSubGroup(item: NavLink | NavSubGroup): item is NavSubGroup {
    return 'group' in item && Array.isArray(item.links);
}

/** Semua link dalam satu daftar datar (untuk footer). */
export const publicNavLinks: NavLink[] = publicNav.flatMap((item) => {
    if (!item.children) return [item];
    return item.children.flatMap((child) =>
        isSubGroup(child) ? child.links : [child],
    );
});

export type NavStudyProgramItem = {
    name: string;
    slug: string;
    href: string;
};

const legacyResearchSlugs = new Set([
    'matematika',
    'fisika',
    'kimia',
    'biologi',
    'informatika',
]);

function researchHrefForSlug(slug: string): string {
    return legacyResearchSlugs.has(slug) ? `/${slug}` : `/penelitian/${slug}`;
}

function replaceDynamicLinkHref(
    href: string,
    links?: { pmb?: string; ppid?: string },
): string {
    if (href === site.links.pmb && links?.pmb) {
        return links.pmb;
    }
    if (href === site.links.ppid && links?.ppid) {
        return links.ppid;
    }
    return href;
}

function mapNavLink(
    link: NavLink,
    links?: { pmb?: string; ppid?: string },
    navStudyPrograms?: NavStudyProgramItem[] | null,
): NavLink {
    if (
        link.href === '/program-studi' &&
        navStudyPrograms &&
        navStudyPrograms.length > 0
    ) {
        return {
            ...link,
            children: navStudyPrograms.map((program) => ({
                label: program.name,
                href: program.href,
            })),
        };
    }

    return {
        ...link,
        href: replaceDynamicLinkHref(link.href, links),
        children: link.children?.map((child) =>
            mapNavLink(child, links, navStudyPrograms),
        ),
    };
}

/** Mengganti tautan eksternal PMB & PPID serta daftar Program Studi dengan data terbaru dari CMS. */
export function resolvePublicNav(
    links?: {
        pmb?: string;
        ppid?: string;
    },
    navStudyPrograms?: NavStudyProgramItem[] | null,
): NavItem[] {
    const hasPrograms = Boolean(
        navStudyPrograms && navStudyPrograms.length > 0,
    );
    if (!links?.pmb && !links?.ppid && !hasPrograms) {
        return publicNav;
    }

    return publicNav.map((item): NavItem => {
        if (!item.children) {
            return {
                label: item.label,
                href: replaceDynamicLinkHref(item.href, links),
            };
        }

        if (item.label === 'Penelitian' && hasPrograms && navStudyPrograms) {
            return {
                label: item.label,
                children: navStudyPrograms.map((program) => ({
                    label: program.name,
                    href: researchHrefForSlug(program.slug),
                })),
            };
        }

        if (item.children.some((child) => isSubGroup(child))) {
            return {
                label: item.label,
                children: (item.children as NavSubGroup[]).map((group) => ({
                    ...group,
                    links: group.links.map((link) =>
                        mapNavLink(link, links, navStudyPrograms),
                    ),
                })),
            };
        }

        return {
            label: item.label,
            children: (item.children as NavLink[]).map((link) =>
                mapNavLink(link, links, navStudyPrograms),
            ),
        };
    });
}

export function resolvePublicNavLinks(
    links?: {
        pmb?: string;
        ppid?: string;
    },
    navStudyPrograms?: NavStudyProgramItem[] | null,
): NavLink[] {
    return resolvePublicNav(links, navStudyPrograms).flatMap((item) => {
        if (!item.children) return [item];
        return item.children.flatMap((child) =>
            isSubGroup(child) ? child.links : [child],
        );
    });
}
