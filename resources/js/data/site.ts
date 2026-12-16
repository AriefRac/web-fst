/**
 * Identitas situs. Nanti dipindah ke tabel `settings` (PRD 4.10)
 * dan dikirim sebagai shared props Inertia.
 */
export const site = {
    facultyName: 'Fakultas Sains dan Teknologi',
    facultyShort: 'FST',
    university: 'UIN Sultan Maulana Hasanuddin Banten',
    logo: '/images/logo-uin.webp',
    logo2x: '/images/logo-uin@2x.webp',
    logo3x: '/images/logo-uin@3x.webp',
    /** PNG resolusi tinggi untuk favicon / gambar share (Open Graph) */
    logoPng: '/images/logo-uin.png',

    // TODO: lengkapi alamat resmi
    address: 'Kota Serang, Banten',
    phone: '(0254) 200323',
    phoneHref: 'tel:+62254200323',
    email: 'fsains@uinbanten.ac.id',

    /** Tautan eksternal di top bar */
    links: {
        portalAkademik: 'https://neosiakad.uinbanten.ac.id',
        pmb: 'https://pmb.uinbanten.ac.id/',
        ppid: 'https://fsaintek-ppid.uinbanten.ac.id/',
    },

    /** Jumlah mahasiswa aktif (diinput oleh admin nanti melalui CMS) */
    studentCount: 0,

    dean: {
        name: 'Prof. Dr. H. Hidayatullah, M.Pd.',
        photo: '/images/dekan.webp',
        photo2x: '/images/dekan@2x.webp',
    },

    /** Video profil fakultas (section terpisah dari sambutan dekan) */
    profileVideo: {
        youtubeId: 'YEbLl6_FOqE',
        start: 2,
    },

    /** Dipakai untuk embed Google Maps di footer (tanpa API key) */
    mapsQuery:
        'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
    mapsUrl: 'https://share.google/ELDpOFNkel8rPCJvH',
} as const;
