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
 * Halaman yang belum dibuat masih memakai halaman placeholder (routes/web.php).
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
