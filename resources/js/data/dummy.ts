/**
 * Data contoh untuk membangun tampilan sebelum backend siap.
 * Hapus file ini setelah halaman menerima props dari controller.
 */
import type {
    AlumniTestimonial,
    AnnouncementSummary,
    Banner,
    DocumentCategoryLink,
    EventSummary,
    LecturerSummary,
    OrgDivision,
    OrgPositionSlot,
    OrgTier,
    PostSummary,
    ProgramAccreditation,
    ScholarshipSummary,
    SekilasFstContent,
    StudyProgramSummary,
} from '@/types/content';

const img = (seed: string, w: number, h: number) =>
    `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const banners: Banner[] = [
    {
        id: 1,
        title: 'Sains Unggul, Teknologi Inovatif, Berkarakter Islami',
        subtitle:
            'Mencetak lulusan unggul berwawasan global melalui riset inovatif, pengabdian bernilai keislaman, kemitraan strategis, dan tata kelola unggul.',
        imageDesktop: '/images/hero/1.webp',
        imageFit: 'contain',
        ctaLabel: 'Jelajahi Program Studi',
        ctaUrl: '/program-studi',
    },
    {
        id: 2,
        title: 'Seluruh Program Studi Terakreditasi Resmi Nasional',
        subtitle:
            'Lima program sarjana telah terakreditasi resmi secara nasional dengan komitmen peningkatan mutu berkelanjutan.',
        imageDesktop: '/images/hero/2.webp',
        imageFit: 'contain',
        ctaLabel: 'Lihat Akreditasi',
        ctaUrl: '/akreditasi',
    },
    {
        id: 3,
        title: 'Seminar Nasional Teknologi & Masyarakat',
        subtitle: '5 Desember 2026 · Aula Utama Lt. 3 · Terbuka untuk umum',
        imageDesktop: img('fakultas-3', 1920, 800),
        ctaLabel: 'Lihat Agenda',
        ctaUrl: '/agenda',
    },
];

export const headlinePost: PostSummary = {
    id: 9,
    title: 'Fakultas Sains dan Teknologi Resmikan Smart Integrated Research Center untuk Inovasi Digital',
    slug: 'peresmian-smart-integrated-research-center',
    excerpt:
        'Pusat riset terintegrasi berteknologi mutakhir resmi beroperasi untuk memacu kolaborasi multidisiplin, komputasi berkinerja tinggi, dan riset sains terapan.',
    thumbnail: img('smart-research-center', 1280, 720),
    category: 'Inovasi',
    publishedAt: '2026-11-26T09:30:00+07:00',
};

export const latestPosts: PostSummary[] = [
    {
        id: 1,
        title: 'Mahasiswa Fakultas Raih Juara 1 Kompetisi Inovasi Nasional 2026',
        slug: 'juara-1-kompetisi-inovasi-nasional-2026',
        excerpt:
            'Tim beranggotakan empat mahasiswa berhasil mengungguli 120 tim dari seluruh Indonesia lewat prototipe sistem pemantauan kualitas air berbasis IoT.',
        thumbnail: img('headline', 800, 450),
        category: 'Prestasi',
        publishedAt: '2026-11-14T09:00:00+07:00',
    },
    {
        id: 2,
        title: 'Kuliah Umum Bersama Praktisi Industri Digital',
        slug: 'kuliah-umum-praktisi-industri-digital',
        excerpt:
            'Ratusan mahasiswa mengikuti kuliah umum tentang tren karier di era kecerdasan buatan.',
        thumbnail: img('post-2', 800, 450),
        category: 'Kegiatan',
        publishedAt: '2026-11-12T10:00:00+07:00',
    },
    {
        id: 3,
        title: 'Fakultas Jalin Kerja Sama dengan Tiga Universitas Mitra',
        slug: 'kerja-sama-tiga-universitas-mitra',
        excerpt:
            'Penandatanganan nota kesepahaman mencakup pertukaran mahasiswa dan riset bersama.',
        thumbnail: img('post-3', 800, 450),
        category: 'Kerja Sama',
        publishedAt: '2026-11-10T13:30:00+07:00',
    },
    {
        id: 4,
        title: 'Pengabdian Masyarakat di Desa Binaan Berlanjut',
        slug: 'pengabdian-masyarakat-desa-binaan',
        excerpt:
            'Dosen dan mahasiswa memberikan pelatihan literasi digital bagi pelaku UMKM desa.',
        thumbnail: img('post-4', 800, 450),
        category: 'Pengabdian',
        publishedAt: '2026-11-07T08:00:00+07:00',
    },
];

export const announcements: AnnouncementSummary[] = [
    {
        id: 1,
        title: 'Perpanjangan Batas Pengisian KRS Semester Genap',
        slug: 'perpanjangan-krs-semester-genap',
        category: 'Akademik',
        priority: 'important',
        isPinned: true,
        publishedAt: '2026-11-15T08:00:00+07:00',
    },
    {
        id: 2,
        title: 'Pembukaan Beasiswa Prestasi Tahun 2027',
        slug: 'beasiswa-prestasi-2027',
        category: 'Beasiswa',
        priority: 'normal',
        isPinned: true,
        publishedAt: '2026-11-13T08:00:00+07:00',
    },
    {
        id: 3,
        title: 'Jadwal Ujian Akhir Semester Ganjil 2026/2027',
        slug: 'jadwal-uas-ganjil-2026',
        category: 'Akademik',
        priority: 'normal',
        isPinned: false,
        publishedAt: '2026-11-11T08:00:00+07:00',
    },
    {
        id: 4,
        title: 'Rekrutmen Asisten Laboratorium',
        slug: 'rekrutmen-asisten-laboratorium',
        category: 'Kemahasiswaan',
        priority: 'normal',
        isPinned: false,
        publishedAt: '2026-11-09T08:00:00+07:00',
    },
];

export const upcomingEvents: EventSummary[] = [
    {
        id: 1,
        title: 'Seminar Nasional Teknologi & Masyarakat',
        slug: 'seminar-nasional-teknologi-masyarakat',
        category: 'Seminar',
        startsAt: '2026-12-05T08:00:00+07:00',
        endsAt: '2026-12-05T15:00:00+07:00',
        locationType: 'hybrid',
        venue: 'Aula Utama Lt. 3',
        executionStatus: 'scheduled',
    },
    {
        id: 2,
        title: 'Workshop Penulisan Artikel Ilmiah',
        slug: 'workshop-penulisan-artikel-ilmiah',
        category: 'Workshop',
        startsAt: '2026-11-25T09:00:00+07:00',
        endsAt: '2026-11-25T12:00:00+07:00',
        locationType: 'online',
        venue: 'Zoom Meeting',
        executionStatus: 'scheduled',
    },
    {
        id: 3,
        title: 'Yudisium Periode Desember 2026',
        slug: 'yudisium-desember-2026',
        category: 'Akademik',
        startsAt: '2026-12-12T08:00:00+07:00',
        endsAt: '2026-12-12T11:00:00+07:00',
        locationType: 'offline',
        venue: 'Gedung Serbaguna',
        executionStatus: 'postponed',
    },
];

export const lecturers: LecturerSummary[] = [
    // Matematika (4 dosen)
    {
        id: 1,
        name: 'Dr. Asep Saefurohman, M.Si.',
        slug: 'asep-saefurohman',
        studyProgram: 'Matematika',
        functionalPosition: 'Lektor Kepala',
        expertise: [
            'Matematika Terapan',
            'Pemodelan Sistem Dinamis',
            'Optimasi',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Matematika',
                institution: 'Institut Teknologi Bandung',
                year: '2016',
            },
            {
                degree: 'S2',
                field: 'Matematika Terapan',
                institution: 'Institut Pertanian Bogor',
                year: '2009',
            },
            {
                degree: 'S1',
                field: 'Matematika',
                institution: 'Universitas Padjadjaran',
                year: '2005',
            },
        ],
        positionsHeld: [
            {
                role: 'Dekan Fakultas Sains',
                unit: 'UIN SMH Banten',
                period: '2021–2025',
            },
            {
                role: 'Wakil Dekan Bidang Akademik dan Kemahasiswaan',
                unit: 'Fakultas Sains UIN SMH Banten',
                period: '2020–2021',
            },
        ],
    },
    {
        id: 2,
        name: 'Nadia Larasati, S.Si., M.Si.',
        slug: 'nadia-larasati',
        studyProgram: 'Matematika',
        functionalPosition: 'Lektor',
        expertise: [
            'Statistika Terapan',
            'Analisis Deret Waktu',
            'Ekonometrika',
        ],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Statistika',
                institution: 'Institut Teknologi Sepuluh Nopember',
                year: '2018',
            },
            {
                degree: 'S1',
                field: 'Matematika',
                institution: 'Universitas Diponegoro',
                year: '2015',
            },
        ],
        positionsHeld: [
            {
                role: 'Ketua Program Studi Matematika',
                unit: 'FST UIN SMH Banten',
                period: '2024–sekarang',
            },
            {
                role: 'Koordinator Lab Komputasi & Statistika',
                unit: 'Prodi Matematika',
                period: '2023–2024',
            },
        ],
    },
    {
        id: 3,
        name: 'Fajar Ramadhan, M.Sc.',
        slug: 'fajar-ramadhan',
        studyProgram: 'Matematika',
        functionalPosition: 'Lektor',
        expertise: ['Aljabar Abstrak', 'Kriptografi', 'Teori Graf'],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Matematika',
                institution: 'Universitas Gadjah Mada',
                year: '2017',
            },
            {
                degree: 'S1',
                field: 'Matematika',
                institution: 'Universitas Negeri Semarang',
                year: '2014',
            },
        ],
        positionsHeld: [
            {
                role: 'Sekretaris Program Studi Matematika',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
            {
                role: 'Pembina Himpunan Mahasiswa Matematika',
                unit: 'FST UIN SMH Banten',
                period: '2022–2024',
            },
        ],
    },
    {
        id: 4,
        name: 'Siti Nurhaliza, M.Stat.',
        slug: 'siti-nurhaliza',
        studyProgram: 'Matematika',
        functionalPosition: 'Asisten Ahli',
        expertise: ['Aktuaria', 'Matematika Keuangan', 'Data Mining'],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Ilmu Aktuaria & Statistika',
                institution: 'Universitas Indonesia',
                year: '2021',
            },
            {
                degree: 'S1',
                field: 'Matematika',
                institution: 'UIN Syarif Hidayatullah Jakarta',
                year: '2018',
            },
        ],
        positionsHeld: [
            {
                role: 'Anggota Gugus Kendali Mutu Prodi',
                unit: 'Prodi Matematika FST',
                period: '2023–sekarang',
            },
        ],
    },

    // Kimia (4 dosen)
    {
        id: 5,
        name: 'Dr. Eko Wahyu Wibowo, M.M.',
        slug: 'eko-wahyu-wibowo',
        studyProgram: 'Kimia',
        functionalPosition: 'Lektor Kepala',
        expertise: [
            'Manajemen Laboratorium Kimia',
            'Kimia Industri',
            'Kewirausahaan Sains',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Ilmu Manajemen',
                institution: 'Universitas Negeri Jakarta',
                year: '2018',
            },
            {
                degree: 'S2',
                field: 'Magister Manajemen',
                institution: 'Universitas Sultan Ageng Tirtayasa',
                year: '2011',
            },
            {
                degree: 'S1',
                field: 'Kimia',
                institution: 'Universitas Indonesia',
                year: '2006',
            },
        ],
        positionsHeld: [
            {
                role: 'Wakil Dekan Bidang Akademik dan Kemahasiswaan',
                unit: 'FST UIN SMH Banten',
                period: '2021–sekarang',
            },
            {
                role: 'Ketua Pusat Pengabdian Masyarakat',
                unit: 'LP2M UIN SMH Banten',
                period: '2019–2021',
            },
        ],
    },
    {
        id: 6,
        name: 'Dr. Ratna Dewi Puspita, M.Si.',
        slug: 'ratna-dewi-puspita',
        studyProgram: 'Kimia',
        functionalPosition: 'Lektor',
        expertise: [
            'Kimia Organik Bahan Alam',
            'Fitokimia',
            'Sintesis Senyawa Bioaktif',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Kimia Organik',
                institution: 'Institut Teknologi Bandung',
                year: '2020',
            },
            {
                degree: 'S2',
                field: 'Kimia',
                institution: 'Institut Teknologi Bandung',
                year: '2014',
            },
            {
                degree: 'S1',
                field: 'Kimia',
                institution: 'Universitas Pendidikan Indonesia',
                year: '2011',
            },
        ],
        positionsHeld: [
            {
                role: 'Ketua Program Studi Kimia',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
            {
                role: 'Tim Penyusun Borang Akreditasi Prodi Kimia',
                unit: 'FST UIN SMH Banten',
                period: '2023–2024',
            },
        ],
    },
    {
        id: 7,
        name: 'Hendra Wijaya, S.Si., M.Sc.',
        slug: 'hendra-wijaya',
        studyProgram: 'Kimia',
        functionalPosition: 'Lektor',
        expertise: [
            'Kimia Analitik',
            'Kromatografi & Spektroskopi',
            'Kimia Lingkungan',
        ],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Kimia Analitik',
                institution: 'Universitas Gadjah Mada',
                year: '2018',
            },
            {
                degree: 'S1',
                field: 'Kimia',
                institution: 'Universitas Brawijaya',
                year: '2015',
            },
        ],
        positionsHeld: [
            {
                role: 'Kepala Laboratorium Kimia Terpadu',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
        ],
    },
    {
        id: 8,
        name: 'Ayu Lestari, M.Si.',
        slug: 'ayu-lestari',
        studyProgram: 'Kimia',
        functionalPosition: 'Asisten Ahli',
        expertise: ['Biokimia', 'Enzimologi', 'Analisis Halal'],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Biokimia',
                institution: 'Institut Pertanian Bogor',
                year: '2021',
            },
            {
                degree: 'S1',
                field: 'Kimia',
                institution: 'UIN Sunan Gunung Djati Bandung',
                year: '2018',
            },
        ],
        positionsHeld: [
            {
                role: 'Auditor & Peneliti Pendamping Pusat Halal',
                unit: 'UIN SMH Banten',
                period: '2023–sekarang',
            },
        ],
    },

    // Biologi (4 dosen)
    {
        id: 9,
        name: 'Prof. Dr. Hidayatullah, M.Pd.',
        slug: 'hidayatullah',
        studyProgram: 'Biologi',
        functionalPosition: 'Guru Besar',
        expertise: [
            'Ekologi & Konservasi',
            'Pendidikan Biologi',
            'Integrasi Sains & Islam',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Ilmu Lingkungan & Biologi',
                institution: 'Universitas Indonesia',
                year: '2012',
            },
            {
                degree: 'S2',
                field: 'Pendidikan Biologi',
                institution: 'Universitas Pendidikan Indonesia',
                year: '2004',
            },
            {
                degree: 'S1',
                field: 'Biologi',
                institution: 'IKIP Jakarta',
                year: '1998',
            },
        ],
        positionsHeld: [
            {
                role: 'Dekan Fakultas Sains dan Teknologi',
                unit: 'UIN SMH Banten',
                period: '2025–sekarang',
            },
            {
                role: 'Dekan Fakultas Sains (Periode Perdana)',
                unit: 'UIN SMH Banten',
                period: '2020–2021',
            },
        ],
    },
    {
        id: 10,
        name: 'Dr. Rini Anggraini, M.Si.',
        slug: 'rini-anggraini',
        studyProgram: 'Biologi',
        functionalPosition: 'Lektor Kepala',
        expertise: [
            'Mikrobiologi Terapan',
            'Bioteknologi Pangan',
            'Fermentasi',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Mikrobiologi',
                institution: 'Institut Pertanian Bogor',
                year: '2019',
            },
            {
                degree: 'S2',
                field: 'Biologi',
                institution: 'Universitas Indonesia',
                year: '2012',
            },
            {
                degree: 'S1',
                field: 'Biologi',
                institution: 'Universitas Jenderal Soedirman',
                year: '2008',
            },
        ],
        positionsHeld: [
            {
                role: 'Ketua Program Studi Biologi',
                unit: 'FST UIN SMH Banten',
                period: '2022–sekarang',
            },
            {
                role: 'Koordinator Riset Bioteknologi',
                unit: 'Prodi Biologi',
                period: '2019–2022',
            },
        ],
    },
    {
        id: 11,
        name: 'Ahmad Fauzi, S.Si., M.Sc.',
        slug: 'ahmad-fauzi',
        studyProgram: 'Biologi',
        functionalPosition: 'Lektor',
        expertise: [
            'Zoologi & Biodiversitas',
            'Ekologi Pesisir',
            'Taksonomi Hewan',
        ],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Biologi Konservasi',
                institution: 'Universitas Gadjah Mada',
                year: '2017',
            },
            {
                degree: 'S1',
                field: 'Biologi',
                institution: 'Universitas Lampung',
                year: '2014',
            },
        ],
        positionsHeld: [
            {
                role: 'Kepala Laboratorium Biologi',
                unit: 'FST UIN SMH Banten',
                period: '2021–sekarang',
            },
        ],
    },
    {
        id: 12,
        name: 'Putri Wulandari, M.Si.',
        slug: 'putri-wulandari',
        studyProgram: 'Biologi',
        functionalPosition: 'Asisten Ahli',
        expertise: [
            'Botani & Fisiologi Tumbuhan',
            'Kultur Jaringan',
            'Etnobotani Banten',
        ],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Biologi Tumbuhan',
                institution: 'Institut Pertanian Bogor',
                year: '2020',
            },
            {
                degree: 'S1',
                field: 'Biologi',
                institution: 'UIN Sunan Kalijaga Yogyakarta',
                year: '2017',
            },
        ],
        positionsHeld: [
            {
                role: 'Sekretaris Program Studi Biologi',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
        ],
    },

    // Fisika (4 dosen)
    {
        id: 13,
        name: 'Dr. Bagus Prasetyo, M.Si.',
        slug: 'bagus-prasetyo',
        studyProgram: 'Fisika',
        functionalPosition: 'Lektor Kepala',
        expertise: [
            'Fisika Material',
            'Nanomaterial & Semikonduktor',
            'Sel Surya',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Fisika Material',
                institution: 'Institut Teknologi Bandung',
                year: '2018',
            },
            {
                degree: 'S2',
                field: 'Ilmu Material',
                institution: 'Universitas Indonesia',
                year: '2011',
            },
            {
                degree: 'S1',
                field: 'Fisika',
                institution: 'Universitas Airlangga',
                year: '2007',
            },
        ],
        positionsHeld: [
            {
                role: 'Ketua Program Studi Fisika',
                unit: 'FST UIN SMH Banten',
                period: '2021–sekarang',
            },
            {
                role: 'Ketua Senat Akademik Fakultas',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
        ],
    },
    {
        id: 14,
        name: 'Dian Permatasari, S.Si., M.Sc.',
        slug: 'dian-permatasari',
        studyProgram: 'Fisika',
        functionalPosition: 'Lektor',
        expertise: [
            'Geofisika',
            'Mitigasi Bencana Geologi',
            'Penginderaan Jauh',
        ],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Geofisika Terapan',
                institution: 'Universitas Gadjah Mada',
                year: '2016',
            },
            {
                degree: 'S1',
                field: 'Fisika',
                institution: 'Universitas Sebelas Maret',
                year: '2013',
            },
        ],
        positionsHeld: [
            {
                role: 'Sekretaris Program Studi Fisika',
                unit: 'FST UIN SMH Banten',
                period: '2021–sekarang',
            },
            {
                role: 'Koordinator KKN Tematik Kebencanaan',
                unit: 'UIN SMH Banten',
                period: '2022–2024',
            },
        ],
    },
    {
        id: 15,
        name: 'Rizky Maulana, M.T.',
        slug: 'rizky-maulana',
        studyProgram: 'Fisika',
        functionalPosition: 'Lektor',
        expertise: [
            'Instrumentasi Fisika',
            'Elektronika & Sensor',
            'Energi Terbarukan',
        ],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Teknik Fisika',
                institution: 'Institut Teknologi Bandung',
                year: '2018',
            },
            {
                degree: 'S1',
                field: 'Fisika',
                institution: 'Universitas Padjadjaran',
                year: '2015',
            },
        ],
        positionsHeld: [
            {
                role: 'Kepala Laboratorium Fisika & Instrumentasi',
                unit: 'FST UIN SMH Banten',
                period: '2020–sekarang',
            },
        ],
    },
    {
        id: 16,
        name: 'Farah Salsabila, M.Si.',
        slug: 'farah-salsabila',
        studyProgram: 'Fisika',
        functionalPosition: 'Asisten Ahli',
        expertise: ['Fisika Medis', 'Optika & Fotonika', 'Biofisika'],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Fisika Medis',
                institution: 'Universitas Indonesia',
                year: '2021',
            },
            {
                degree: 'S1',
                field: 'Fisika',
                institution: 'UIN Syarif Hidayatullah Jakarta',
                year: '2018',
            },
        ],
        positionsHeld: [
            {
                role: 'Koordinator Pengabdian Masyarakat Prodi Fisika',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
        ],
    },

    // Informatika (4 dosen)
    {
        id: 17,
        name: 'Dr. Aan Anshori, M.Kom.',
        slug: 'aan-anshori',
        studyProgram: 'Informatika',
        functionalPosition: 'Lektor Kepala',
        expertise: [
            'Sistem Informasi Manajemen',
            'Tata Kelola TI',
            'Rekayasa Perangkat Lunak',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Ilmu Komputer',
                institution: 'Universitas Budi Luhur',
                year: '2020',
            },
            {
                degree: 'S2',
                field: 'Ilmu Komputer',
                institution: 'Universitas Budi Luhur',
                year: '2012',
            },
            {
                degree: 'S1',
                field: 'Teknik Informatika',
                institution: 'UIN Syarif Hidayatullah Jakarta',
                year: '2007',
            },
        ],
        positionsHeld: [
            {
                role: 'Wakil Dekan Bidang Administrasi Umum, Perencanaan & Keuangan',
                unit: 'FST UIN SMH Banten',
                period: '2025–sekarang',
            },
            {
                role: 'Kepala Pusat Teknologi Informasi dan Pangkalan Data',
                unit: 'UIN SMH Banten',
                period: '2021–2025',
            },
        ],
    },
    {
        id: 18,
        name: 'Dr. Shobri, S.Kom., M.M.',
        slug: 'shobri',
        studyProgram: 'Informatika',
        functionalPosition: 'Lektor Kepala',
        expertise: [
            'Arsitektur Enterprise',
            'Transformasi Digital',
            'Manajemen Proyek TI',
        ],
        educationHistory: [
            {
                degree: 'S3',
                field: 'Manajemen Pendidikan & Teknologi',
                institution: 'Universitas Negeri Jakarta',
                year: '2019',
            },
            {
                degree: 'S2',
                field: 'Magister Manajemen',
                institution: 'Universitas Pancasila',
                year: '2011',
            },
            {
                degree: 'S1',
                field: 'Sistem Informasi',
                institution: 'STMIK Jakarta',
                year: '2005',
            },
        ],
        positionsHeld: [
            {
                role: 'Wakil Dekan Bidang Administrasi Umum, Perencanaan & Keuangan',
                unit: 'Fakultas Sains UIN SMH Banten',
                period: '2021–2025',
            },
            {
                role: 'Ketua Program Studi Informatika',
                unit: 'FST UIN SMH Banten',
                period: '2025–sekarang',
            },
        ],
    },
    {
        id: 19,
        name: 'Ilham Pratama, S.Kom., M.Kom.',
        slug: 'ilham-pratama',
        studyProgram: 'Informatika',
        functionalPosition: 'Lektor',
        expertise: ['Kecerdasan Buatan', 'Computer Vision', 'Machine Learning'],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Ilmu Komputer',
                institution: 'Institut Pertanian Bogor',
                year: '2019',
            },
            {
                degree: 'S1',
                field: 'Teknik Informatika',
                institution: 'Universitas Pendidikan Indonesia',
                year: '2016',
            },
        ],
        positionsHeld: [
            {
                role: 'Kepala Laboratorium Komputasi & AI',
                unit: 'Prodi Informatika FST',
                period: '2023–sekarang',
            },
            {
                role: 'Pembina Komunitas Riset AI Mahasiswa',
                unit: 'FST UIN SMH Banten',
                period: '2023–sekarang',
            },
        ],
    },
    {
        id: 20,
        name: 'Tania Maharani, S.T., M.Cs.',
        slug: 'tania-maharani',
        studyProgram: 'Informatika',
        functionalPosition: 'Asisten Ahli',
        expertise: ['Keamanan Siber', 'Jaringan Komputer', 'Cloud Computing'],
        educationHistory: [
            {
                degree: 'S2',
                field: 'Ilmu Komputer',
                institution: 'Universitas Gadjah Mada',
                year: '2021',
            },
            {
                degree: 'S1',
                field: 'Informatika',
                institution: 'Telkom University',
                year: '2018',
            },
        ],
        positionsHeld: [
            {
                role: 'Sekretaris Program Studi Informatika',
                unit: 'FST UIN SMH Banten',
                period: '2024–sekarang',
            },
        ],
    },
];

export const documentCategories: DocumentCategoryLink[] = [
    { label: 'Akademik', count: 24, href: '/dokumen?kategori=akademik' },
    { label: 'Formulir', count: 18, href: '/dokumen?kategori=formulir' },
    { label: 'SK & Peraturan', count: 12, href: '/dokumen?kategori=sk' },
    { label: 'Panduan', count: 9, href: '/dokumen?kategori=panduan' },
];

export const studyPrograms: StudyProgramSummary[] = [
    {
        id: 1,
        name: 'Matematika',
        slug: 'matematika',
        degree: 'S1',
        accreditation: 'Baik',
        description:
            'Mengembangkan fondasi matematika murni, komputasi, statistika, serta pemodelan analitis untuk pemecahan masalah sains dan industri.',
        href: 'https://matematika-uinbanten.id/',
    },
    {
        id: 2,
        name: 'Kimia',
        slug: 'kimia',
        degree: 'S1',
        accreditation: 'Baik',
        description:
            'Mempelajari struktur materi, sintesis senyawa, kimia analisis, dan riset laboratorium terapan berwawasan lingkungan dan halal.',
        href: 'https://kimia-uinbanten.id/',
    },
    {
        id: 3,
        name: 'Biologi',
        slug: 'biologi',
        degree: 'S1',
        accreditation: 'Baik Sekali',
        description:
            'Mengkaji keanekaragaman hayati, bioteknologi, ekologi, dan konservasi sumber daya alam melalui riset lapangan dan laboratorium.',
        href: 'https://biologi-v2.fsainsuinbanten.my.id/',
    },
    {
        id: 4,
        name: 'Fisika',
        slug: 'fisika',
        degree: 'S1',
        accreditation: 'Baik',
        description:
            'Mendalami fisika teoretis, material, instrumentasi, dan energi terbarukan untuk inovasi teknologi berbasis prinsip fisis.',
        href: 'https://fisika.fsainsuinbanten.my.id/',
    },
    {
        id: 5,
        name: 'Informatika',
        slug: 'informatika',
        degree: 'S1',
        accreditation: 'Baik',
        description:
            'Pendidikan bidang rekayasa perangkat lunak, kecerdasan buatan, sistem informasi, dan keamanan siber untuk solusi teknologi modern.',
        logo: '/images/prodi/informatika.png',
        href: 'https://informatika.fsainsuinbanten.my.id/',
    },
];

export const programAccreditations: ProgramAccreditation[] = [
    {
        id: 1,
        studyProgram: 'Matematika',
        degree: 'S1',
        accreditation: 'Baik',
        validUntil: '11 Maret 2031',
        decreeNumber: 'SK LAMSAMA No. 074/SK/LAMSAMA/Akred/S/III/2026',
        issuer: 'LAMSAMA',
        certificateUrl: null,
    },
    {
        id: 2,
        studyProgram: 'Kimia',
        degree: 'S1',
        accreditation: 'Baik',
        validUntil: '29 April 2031',
        decreeNumber: 'SK LAMSAMA No. 118/SK/LAMSAMA/Akred/S/IV/2026',
        issuer: 'LAMSAMA',
        certificateUrl: null,
    },
    {
        id: 3,
        studyProgram: 'Biologi',
        degree: 'S1',
        accreditation: 'Baik Sekali',
        validUntil: '29 April 2031',
        decreeNumber: 'SK LAMSAMA No. 119/SK/LAMSAMA/Akred/S/IV/2026',
        issuer: 'LAMSAMA',
        certificateUrl: null,
    },
    {
        id: 4,
        studyProgram: 'Fisika',
        degree: 'S1',
        accreditation: 'Baik',
        validUntil: '12 Juli 2027',
        decreeNumber: 'SK BAN-PT No. 4354/SK/BAN-PT/Akred/S/VII/2022',
        issuer: 'BAN-PT',
        certificateUrl: null,
    },
    {
        id: 5,
        studyProgram: 'Informatika',
        degree: 'S1',
        accreditation: 'Baik',
        validUntil: '31 Agustus 2026',
        decreeNumber: 'SK LAM-INFOKOM No. 117/SK/LAM-INFOKOM/Ak.S/S/III/2026',
        issuer: 'LAM-INFOKOM',
        certificateUrl: null,
    },
];

export const scholarships: ScholarshipSummary[] = [
    {
        id: 1,
        title: 'Beasiswa KIP Kuliah Merdeka 2026',
        provider: 'Kemendikbudristek & Kemenag RI',
        shortDescription:
            'Bantuan biaya pendidikan UKT penuh serta subsidi biaya hidup setiap semester bagi mahasiswa baru berprestasi dari keluarga kurang mampu.',
        poster: img('beasiswa-kip', 800, 1000),
        registrationStart: '2026-11-01',
        registrationEnd: '2026-12-31',
        registrationUrl: 'https://kip-kuliah.kemdikbud.go.id/',
    },
    {
        id: 2,
        title: 'Beasiswa Bank Indonesia (GenBI) 2026',
        provider: 'Bank Indonesia KPw Provinsi Banten',
        shortDescription:
            'Program beasiswa dan pembinaan kepemimpinan bagi mahasiswa S1 FST berprestasi aktif berorganisasi untuk bergabung di komunitas Generasi Baru Indonesia.',
        poster: img('beasiswa-genbi', 800, 1000),
        registrationStart: '2026-11-15',
        registrationEnd: '2026-12-20',
        registrationUrl: 'https://www.bi.go.id/',
    },
    {
        id: 3,
        title: 'Beasiswa Cendekia BAZNAS (BCB)',
        provider: 'BAZNAS Republik Indonesia',
        shortDescription:
            'Subsidi UKT dan pendampingan pengembangan diri bagi mahasiswa aktif semester 5 seluruh program studi sains dan teknologi yang memiliki komitmen riset dan dakwah.',
        poster: img('beasiswa-baznas', 800, 1000),
        registrationStart: '2027-01-10',
        registrationEnd: '2027-02-20',
        registrationUrl: 'https://baznas.go.id/pendayagunaan/beasiswa',
    },
    {
        id: 4,
        title: 'Beasiswa Prestasi Akademik & Tahfidz UIN SMH Banten',
        provider: 'UIN Sultan Maulana Hasanuddin Banten',
        shortDescription:
            'Apresiasi keringanan UKT hingga 100% bagi mahasiswa FST peraih juara kompetisi sains/teknologi tingkat nasional maupun penghafal Al-Qur’an minimal 10 juz.',
        poster: img('beasiswa-tahfidz', 800, 1000),
        registrationStart: '2026-10-01',
        registrationEnd: '2026-11-25',
        registrationUrl: 'https://uinbanten.ac.id/',
    },
    {
        id: 5,
        title: 'Beasiswa Riset & Inovasi Sains Teknologi Mitra Industri',
        provider: 'Konsorsium Mitra Industri Banten',
        shortDescription:
            'Dukungan dana tugas akhir dan bantuan biaya kuliah bagi mahasiswa tingkat akhir yang meneliti bidang energi terbarukan, bioteknologi, material, atau AI.',
        poster: img('beasiswa-riset', 800, 1000),
        registrationStart: '2026-12-15',
        registrationEnd: '2027-01-31',
        registrationUrl: 'https://pmb.uinbanten.ac.id/',
    },
];

/**
 * Konten contoh halaman Sekilas FST (ganti dengan naskah resmi fakultas / data database).
 */
export const sekilasFst: SekilasFstContent = {
    historyTitle:
        'Sejarah Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
    historyParagraphs: [
        'Lahirnya Fakultas Sains berawal dari terbitnya Peraturan Presiden Nomor 39 Tahun 2017 tentang UIN Sultan Maulana Hasanuddin Banten, yang memandatkan perluasan kajian keilmuan—tidak lagi terbatas pada ilmu-ilmu keagamaan dan sosial, melainkan turut mengemban kewajiban mengembangkan keilmuan umum lainnya. Mandat tersebut kemudian diwujudkan secara kelembagaan melalui Peraturan Menteri Agama Nomor 39 Tahun 2019 tentang perubahan organisasi dan tata kerja UIN Sultan Maulana Hasanuddin Banten yang menandai berdirinya Fakultas Sains.',
        'Jauh sebelum fakultas ini resmi berdiri, cikal bakalnya telah dimulai ketika Program Studi Fisika dan Program Studi Biologi memperoleh izin operasional pada 27 Desember 2018 berdasarkan Keputusan Menristekdikti RI Nomor 1177/KPT/I/2018, dan langsung membuka penerimaan mahasiswa baru pada tahun akademik 2019–2020 di bawah naungan Fakultas Tarbiyah dan Keguruan. Kepemimpinan perdana Fakultas Sains kemudian resmi ditetapkan lewat SK Rektor Nomor 169/Un.17/B.III.2/KP.07.6/02/2020 tertanggal 5 Februari 2020 dengan Dr. Hidayatullah, M.Pd. sebagai Dekan, didampingi Dr. Asep Saefurrohman, M.Si. sebagai Wakil Dekan Bidang Akademik dan Kemahasiswaan serta Dr. Hj. Fitri Hilmiyati, M.Ed. sebagai Wakil Dekan Bidang Administrasi Umum, Perencanaan, dan Keuangan.',
        'Memasuki periode 2021 hingga 2025, tongkat estafet kepemimpinan beralih berdasarkan SK Rektor UIN Sultan Maulana Hasanuddin Banten Nomor 874/Un.17/BA.III.2/KP.07.6/08/2021. Pada masa ini, Fakultas Sains dipimpin oleh Dr. Asep Saefurohman, M.Si. selaku Dekan bersama Dr. Eko Wahyu Wibowo, M.M. sebagai Wakil Dekan Bidang Akademik dan Kemahasiswaan serta Dr. Shobri, S.Kom., M.M. sebagai Wakil Dekan Bidang Administrasi Umum, Perencanaan, dan Keuangan.',
        'Momentum ekspansi besar terjadi pada tahun 2023 saat Fakultas Sains meraih tiga izin operasional program studi baru sekaligus, yakni Informatika, Matematika, dan Kimia. Kehadiran ketiganya menggenapkan jumlah program studi di bawah naungan Fakultas Sains menjadi lima program studi yang terus didorong bertumbuh menuju akreditasi unggul.',
        'Seiring pergantian Rektor pada tahun 2025, jajaran pimpinan Fakultas Sains kembali mengalami pembaruan melalui SK Rektor UIN Sultan Maulana Hasanuddin Banten Nomor 383/Un.17/BA.III.2/KP.07.6/8/2025. Fakultas ini kini dipimpin kembali oleh Prof. Dr. Hidayatullah, M.Pd. sebagai Dekan, bersama Dr. Eko Wahyu Wibowo, M.M. sebagai Wakil Dekan Bidang Akademik dan Kemahasiswaan dan Dr. Aan Anshori, M.Kom. sebagai Wakil Dekan Bidang Administrasi Umum, Perencanaan, dan Keuangan.',
    ],
    timeline: [
        {
            year: '2017',
            title: 'Mandat perluasan keilmuan UIN SMH Banten (Perpres No. 39/2017)',
        },
        {
            year: '2018',
            title: 'Izin operasional Prodi Fisika & Biologi (27 Desember 2018)',
        },
        {
            year: '2019',
            title: 'Pendirian Fakultas Sains (PMA No. 39/2019) & PMB perdana',
        },
        {
            year: '2020',
            title: 'Pelantikan pimpinan perdana Fakultas Sains (5 Februari 2020)',
        },
        {
            year: '2021',
            title: 'Kepemimpinan periode 2021–2025 (SK Rektor No. 874/2021)',
        },
        {
            year: '2023',
            title: 'Penambahan 3 prodi baru: Informatika, Matematika & Kimia',
        },
        {
            year: '2025',
            title: 'Pembaruan pimpinan fakultas (SK Rektor No. 383/2025)',
        },
    ],
    vision: 'Menjadi Fakultas Sains dan Teknologi Yang Unggul dan Berkarakter Dalam Pengembangan Keilmuan Bidang Sains dan Teknologi.',
    missions: [
        'Melaksanakan pendidikan akademik dan non akademik secara profesional.',
        'Melaksanakan penelitian yang inovatif dan integratif dalam bidang sains dan teknologi.',
        'Melaksanakan pengabdian masyarakat dalam bidang sains dan teknologi, sesuai dengan nilai-nilai keislaman dan peradaban.',
        'Melaksanakan kerjasama yang produktif dan berkelanjutan.',
        'Melaksanakan tata kelola yang baik dan akuntabel.',
    ],
    objectives: [
        'Tercapainya lulusan yang unggul pada bidang sains dan teknologi dengan terintegrasi pada nilai-nilai keislaman yang berkualitas dan berwawasan global.',
        'Terlaksananya penelitian yang inovatif dan integratif pada bidang sains dan teknologi dengan terintegrasi pada nilai-nilai keislaman yang berkualitas.',
        'Terlaksananya pengabdian kepada masyarakat dengan transformasi masyarakat pada bidang sains dan teknologi dengan terintegrasi pada nilai-nilai keislaman.',
        'Terwujudnya kerjasama yang produktif dan keberlanjutan dengan lembaga baik di dalam negeri maupun di luar negeri dalam kegiatan tri dharma perguruan tinggi.',
        'Terwujudnya tata kelola good university governance.',
    ],
    strategicTargets: [
        'Lulusan yang kompetitif dan berdaya saing dalam bidang sains dan teknologi.',
        'Akreditasi nasional dengan kriteria unggul, serta melaksanakan persiapan akreditasi internasional.',
        'Pendidikan kualitas global/internasional. Peningkatan atmosfer akademik untuk menghasilkan lulusan berdaya saing, berkarakter, bermartabat, berjiwa kepeloporan dan memiliki integritas.',
        'Penelitian dan pengabdian kepada masyarakat sebagai penguatan Fakultas Sains UIN SMH Banten dalam mendukung UIN SMH Banten unggul dalam integrasi keilmuan berwawasan global.',
        'Kolaborasi industri. Peningkatan peran kepeloporan Fakultas Sains UIN SMH Banten dalam memberikan kontribusi terbaik bagi bangsa dan negara.',
        'Manajemen islami dan modern/inovasi dalam pengelolaan Pendidikan dengan kampus merdeka.',
        'Peningkatan efektivitas sistem dan operasi pengelolaan organisasi dan kapasitas layanan kelembagaan.',
        'Sumber daya produktif. Peningkatan produktivitas sumber daya insani yang mampu berkarya di tingkat nasional dan internasional, penguatan kapasitas sarana dan prasarana, dan peningkatan sumber serta kapasitas pendanaan.',
    ],
};

export const alumniTestimonials: AlumniTestimonial[] = [
    {
        id: 1,
        name: 'Muhammad Rizki Pratama, S.Kom.',
        graduationYear: '2024',
        studyProgram: 'Informatika',
        message:
            'Belajar di Prodi Informatika FST UIN Banten memberi saya fondasi kuat di bidang rekayasa perangkat lunak sekaligus etika profesional. Tugas proyek kolaboratif dan bimbingan dosen membuat saya siap terjun langsung ke industri teknologi.',
    },
    {
        id: 2,
        name: 'Siti Nurjanah, S.Si.',
        graduationYear: '2023',
        studyProgram: 'Biologi',
        message:
            'Pengalaman praktikum lapangan dan riset konservasi di Biologi FST sangat berkesan. Dosen-dosennya selalu terbuka berdiskusi dan membimbing mahasiswa hingga mampu mempublikasikan hasil penelitian skripsi.',
    },
    {
        id: 3,
        name: 'Ahmad Fauzan Hakim, S.Si.',
        graduationYear: '2024',
        studyProgram: 'Fisika',
        message:
            'Lingkungan akademik di Fisika FST mendorong kami berpikir kritis dan eksperimental. Fasilitas instrumentasi serta dukungan dosen pembimbing membantu saya menyelesaikan riset energi terbarukan tepat waktu.',
    },
    {
        id: 4,
        name: 'Nabila Putri Rahayu, S.Mat.',
        graduationYear: '2025',
        studyProgram: 'Matematika',
        message:
            'Kuliah di Matematika melatih logika pemecahan masalah yang sangat berguna di dunia kerja, khususnya analisis data dan aktuaria. Suasana kekeluargaan di FST membuat masa studi terasa hangat dan penuh dukungan.',
    },
    {
        id: 5,
        name: 'Rendra Kusuma Wijaya, S.Si.',
        graduationYear: '2024',
        studyProgram: 'Kimia',
        message:
            'Praktikum kimia analitik dan riset bahan alam di FST melatih ketelitian sekaligus kemandirian saya di laboratorium. Nilai keislaman yang terintegrasi dalam perkuliahan menjadi bekal karakter yang selalu saya bawa.',
    },
    {
        id: 6,
        name: 'Dinda Ayu Lestari, S.Kom.',
        graduationYear: '2025',
        studyProgram: 'Informatika',
        message:
            'Melalui komunitas riset dan lomba inovasi mahasiswa di FST, saya belajar bekerja dalam tim lintas disiplin. Kampus ini memberi ruang luas bagi mahasiswa untuk berinovasi dan mengasah kepemimpinan.',
    },
    {
        id: 7,
        name: 'Fajar Maulana Malik, S.Si.',
        graduationYear: '2023',
        studyProgram: 'Biologi',
        message:
            'Selama kuliah di Biologi, saya tidak hanya belajar teori di kelas, tetapi juga terjun langsung dalam pengabdian masyarakat berbasis bioteknologi pangan. Pengalaman tersebut membentuk kepekaan sosial saya.',
    },
    {
        id: 8,
        name: 'Tia Anggraini, S.Si.',
        graduationYear: '2024',
        studyProgram: 'Fisika',
        message:
            'Pembelajaran geofisika dan mitigasi kebencanaan di Prodi Fisika membuka wawasan saya tentang peran sains untuk masyarakat Banten. Bimbingan intensif dari para dosen sangat membantu persiapan karier saya.',
    },
    {
        id: 9,
        name: 'Bagas Adi Nugroho, S.Mat.',
        graduationYear: '2024',
        studyProgram: 'Matematika',
        message:
            'Mata kuliah statistika dan pemodelan komputasi di Matematika FST relevan sekali dengan kebutuhan industri saat ini. Terima kasih kepada seluruh dosen dan tenaga kependidikan yang selalu mendukung kelancaran studi.',
    },
    {
        id: 10,
        name: 'Fitriani Azzahra, S.Si.',
        graduationYear: '2025',
        studyProgram: 'Kimia',
        message:
            'Riset biokimia dan kajian analisis halal menjadi pengalaman paling berharga selama kuliah di Kimia FST. Semoga FST UIN SMH Banten terus melahirkan lulusan yang unggul, profesional, dan berintegritas.',
    },
    {
        id: 11,
        name: 'Rizaldy Darmawan, S.Kom.',
        graduationYear: '2025',
        studyProgram: 'Informatika',
        message:
            'Kurikulum Informatika yang adaptif dengan perkembangan kecerdasan buatan dan keamanan siber membuat saya percaya diri menghadapi rekrutmen kerja. Dukungan kampus pada tugas akhir berbasis produk nyata sangat luar biasa.',
    },
    {
        id: 12,
        name: 'Anisa Kurniawati, S.Si.',
        graduationYear: '2024',
        studyProgram: 'Biologi',
        message:
            'Empat tahun di FST mengajarkan keseimbangan antara kesungguhan ilmiah dan akhlak mulia. Kebersamaan dengan teman-teman himpunan serta asisten laboratorium menjadi kenangan yang tak terlupakan.',
    },
    {
        id: 13,
        name: 'Ilham Akbar Syahputra, S.Si.',
        graduationYear: '2023',
        studyProgram: 'Fisika',
        message:
            'Kesempatan menjadi asisten laboratorium di Fisika FST melatih kemampuan komunikasi ilmiah dan manajemen waktu saya. Ilmu elektronika serta sensor yang saya pelajari langsung terpakai di tempat kerja sekarang.',
    },
    {
        id: 14,
        name: 'Maya Puspitasari, S.Mat.',
        graduationYear: '2025',
        studyProgram: 'Matematika',
        message:
            'Suasana diskusi di kelas Matematika terasa hidup dan memacu rasa ingin tahu. Saya bangga menjadi bagian dari keluarga besar Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
    },
    {
        id: 15,
        name: 'Galih Permana Putra, S.Si.',
        graduationYear: '2024',
        studyProgram: 'Kimia',
        message:
            'Kedisiplinan standar laboratorium dan budaya menulis karya ilmiah yang ditanamkan di Prodi Kimia menjadi modal utama saya melanjutkan studi pascasarjana. Semoga FST semakin jaya dan berprestasi di tingkat global.',
    },
];

/**
 * Definisi tier hierarki jabatan (saat ini 3 tier dummy, dinamis melalui CMS Admin).
 * Admin dapat menambah tier baru atau mengubah level/posisi jabatan antar-tier dengan drag & drop.
 */
export const orgTiers: OrgTier[] = [
    {
        level: 1,
        name: 'Tier 1 — Pimpinan Fakultas (Dekanat)',
        description:
            'Pimpinan tertinggi fakultas yang mengarahkan kebijakan akademik, kelembagaan, kemahasiswaan, administrasi, dan keuangan.',
    },
    {
        level: 2,
        name: 'Tier 2 — Divisi di Bawah Dekanat',
        description:
            'Pimpinan unit kerja dan divisi pelaksana utama di bawah koordinasi langsung Dekanat.',
    },
    {
        level: 3,
        name: 'Tier 3 — Pelaksana di Bawah Divisi',
        description:
            'Jabatan fungsional umum dan teknis yang bertugas di bawah naungan pimpinan divisi Tier 2.',
    },
];

/**
 * Master divisi organisasi per tier (siap dikustomisasi/ditambah via CMS Admin).
 */
export const orgDivisions: OrgDivision[] = [
    {
        code: 'dekanat',
        name: 'Pimpinan Fakultas',
        taskDescription:
            'Memimpin penyelenggaraan pendidikan, penelitian, pengabdian kepada masyarakat, kelembagaan, serta tata kelola administrasi dan keuangan fakultas.',
        tierLevel: 1,
        parentDivisionCode: null,
        order: 1,
    },
    {
        code: 'program-studi',
        name: 'Pengelola Program Studi',
        taskDescription:
            'Merencanakan, melaksanakan, dan mengevaluasi proses pembelajaran serta pengembangan akademik di masing-masing program studi.',
        tierLevel: 2,
        parentDivisionCode: 'dekanat',
        order: 1,
    },
    {
        code: 'laboratorium',
        name: 'Unit Laboratorium & Penunjang',
        taskDescription:
            'Mengelola fasilitas laboratorium praktikum, riset, kendali mutu akademik, serta pembinaan sumber belajar.',
        tierLevel: 2,
        parentDivisionCode: 'dekanat',
        order: 2,
    },
    {
        code: 'tata-usaha',
        name: 'Subbagian Tata Usaha & Layanan',
        taskDescription:
            'Menyelenggarakan layanan administrasi umum, kepegawaian, keuangan, perencanaan, kehumasan, dan sistem informasi fakultas.',
        tierLevel: 2,
        parentDivisionCode: 'dekanat',
        order: 3,
    },
    {
        code: 'jabatan-fungsional',
        name: 'Kelompok Jabatan Fungsional',
        taskDescription:
            'Melaksanakan tridarma perguruan tinggi berupa pendidikan, penelitian, dan pengabdian kepada masyarakat pada lima program studi di lingkungan FST.',
        tierLevel: 2,
        parentDivisionCode: 'dekanat',
        order: 4,
    },
];

/**
 * Slot jabatan tetap Struktur Organisasi FST berdasarkan Tier & Divisi (data dummy pemangku jabatan).
 * Nantinya setiap `holder` diisi/diubah admin lewat fitur drag & drop master SDM (Dosen & Tendik),
 * dan posisi `tierLevel` / `parentSlotCode` slot dapat digeser antar-tier di CMS Admin.
 */
export const orgPositionSlots: OrgPositionSlot[] = [
    // Tier 1: Pimpinan Fakultas / Dekanat
    {
        slotCode: 'dekan',
        title: 'Dekan',
        tierLevel: 1,
        divisionCode: 'dekanat',
        branch: 'dekan',
        parentSlotCode: null,
        order: 1,
        holder: {
            staffId: 9,
            staffType: 'dosen',
            name: 'Prof. Dr. H. Hidayatullah, M.Pd.',
            photo: '/images/dekan.webp',
            unitDetail: 'Fakultas Sains dan Teknologi',
        },
    },
    {
        slotCode: 'wd-1',
        title: 'Wakil Dekan Bid. Akademik, Kelembagaan dan Kemahasiswaan',
        shortTitle: 'Wakil Dekan I',
        tierLevel: 1,
        divisionCode: 'dekanat',
        branch: 'wakil-dekan',
        parentSlotCode: 'dekan',
        order: 1,
        holder: {
            staffId: 5,
            staffType: 'dosen',
            name: 'Dr. Eko Wahyu Wibowo, M.Si.',
            unitDetail: 'Bidang Akademik, Kelembagaan & Kemahasiswaan',
        },
    },
    {
        slotCode: 'wd-2',
        title: 'Wakil Dekan Bid. Administrasi Umum, Perencanaan & Keuangan',
        shortTitle: 'Wakil Dekan II',
        tierLevel: 1,
        divisionCode: 'dekanat',
        branch: 'wakil-dekan',
        parentSlotCode: 'dekan',
        order: 2,
        holder: {
            staffId: 17,
            staffType: 'dosen',
            name: 'Dr. Aan Ansori, M.M., M.Kom.',
            unitDetail: 'Bidang Administrasi Umum, Perencanaan & Keuangan',
        },
    },

    // Tier 2: Divisi Pengelola Program Studi (di bawah naungan Dekanat)
    {
        slotCode: 'kaprodi-fisika',
        title: 'Ketua Program Studi Fisika',
        shortTitle: 'Ketua',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Fisika',
        prodiRole: 'Ketua',
        order: 1,
        holder: {
            staffId: 13,
            staffType: 'dosen',
            name: 'Dr. Bagus Prasetyo, M.Si.',
        },
    },
    {
        slotCode: 'sekprodi-fisika',
        title: 'Sekretaris Program Studi Fisika',
        shortTitle: 'Sekretaris',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Fisika',
        prodiRole: 'Sekretaris',
        order: 2,
        holder: {
            staffId: 14,
            staffType: 'dosen',
            name: 'Dian Permatasari, S.Si., M.Sc.',
        },
    },
    {
        slotCode: 'kaprodi-biologi',
        title: 'Ketua Program Studi Biologi',
        shortTitle: 'Ketua',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Biologi',
        prodiRole: 'Ketua',
        order: 3,
        holder: {
            staffId: 10,
            staffType: 'dosen',
            name: 'Dr. Rini Anggraini, M.Si.',
        },
    },
    {
        slotCode: 'sekprodi-biologi',
        title: 'Sekretaris Program Studi Biologi',
        shortTitle: 'Sekretaris',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Biologi',
        prodiRole: 'Sekretaris',
        order: 4,
        holder: {
            staffId: 12,
            staffType: 'dosen',
            name: 'Putri Wulandari, M.Si.',
        },
    },
    {
        slotCode: 'kaprodi-informatika',
        title: 'Ketua Program Studi Informatika',
        shortTitle: 'Ketua',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Informatika',
        prodiRole: 'Ketua',
        order: 5,
        holder: {
            staffId: 18,
            staffType: 'dosen',
            name: 'Dr. Shobri, S.Kom., M.M.',
        },
    },
    {
        slotCode: 'sekprodi-informatika',
        title: 'Sekretaris Program Studi Informatika',
        shortTitle: 'Sekretaris',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Informatika',
        prodiRole: 'Sekretaris',
        order: 6,
        holder: {
            staffId: 20,
            staffType: 'dosen',
            name: 'Tania Maharani, S.T., M.Cs.',
        },
    },
    {
        slotCode: 'kaprodi-matematika',
        title: 'Ketua Program Studi Matematika',
        shortTitle: 'Ketua',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Matematika',
        prodiRole: 'Ketua',
        order: 7,
        holder: {
            staffId: 2,
            staffType: 'dosen',
            name: 'Nadia Larasati, S.Si., M.Si.',
        },
    },
    {
        slotCode: 'sekprodi-matematika',
        title: 'Sekretaris Program Studi Matematika',
        shortTitle: 'Sekretaris',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Matematika',
        prodiRole: 'Sekretaris',
        order: 8,
        holder: {
            staffId: 3,
            staffType: 'dosen',
            name: 'Fajar Ramadhan, M.Sc.',
        },
    },
    {
        slotCode: 'kaprodi-kimia',
        title: 'Ketua Program Studi Ilmu Kimia',
        shortTitle: 'Ketua',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Kimia',
        prodiRole: 'Ketua',
        order: 9,
        holder: {
            staffId: 6,
            staffType: 'dosen',
            name: 'Dr. Ratna Dewi Puspita, M.Si.',
        },
    },
    {
        slotCode: 'sekprodi-kimia',
        title: 'Sekretaris Program Studi Ilmu Kimia',
        shortTitle: 'Sekretaris',
        tierLevel: 2,
        divisionCode: 'program-studi',
        branch: 'prodi',
        parentSlotCode: 'wd-1',
        studyProgram: 'Kimia',
        prodiRole: 'Sekretaris',
        order: 10,
        holder: {
            staffId: 8,
            staffType: 'dosen',
            name: 'Ayu Lestari, M.Si.',
        },
    },

    // Tier 2: Divisi Unit Laboratorium & Penunjang (Kepala Lab)
    {
        slotCode: 'kalab-kendali-mutu',
        title: 'Kepala Lab. Penunjang Akademik dan Kendali Mutu',
        tierLevel: 2,
        divisionCode: 'laboratorium',
        branch: 'laboratorium',
        parentSlotCode: 'wd-1',
        order: 1,
        holder: {
            staffId: 15,
            staffType: 'dosen',
            name: 'Rizky Maulana, M.T.',
            unitDetail: 'Penunjang Akademik & Kendali Mutu',
        },
    },
    {
        slotCode: 'kalab-fisika-komputasi',
        title: 'Kepala Lab. Fisika Komputasi',
        tierLevel: 2,
        divisionCode: 'laboratorium',
        branch: 'laboratorium',
        parentSlotCode: 'wd-1',
        order: 2,
        holder: {
            staffId: 19,
            staffType: 'dosen',
            name: 'Ilham Pratama, S.Kom., M.Kom.',
            unitDetail: 'Laboratorium Fisika Komputasi',
        },
    },
    {
        slotCode: 'kalab-biokimia',
        title: 'Kepala Lab. Biokimia',
        tierLevel: 2,
        divisionCode: 'laboratorium',
        branch: 'laboratorium',
        parentSlotCode: 'wd-1',
        order: 3,
        holder: {
            staffId: 7,
            staffType: 'dosen',
            name: 'Hendra Wijaya, S.Si., M.Sc.',
            unitDetail: 'Laboratorium Biokimia & Kimia Terpadu',
        },
    },
    {
        slotCode: 'kalab-psb-keagamaan',
        title: 'Kepala Lab. Pusat Sumber Belajar dan Pembinaan Keagamaan',
        tierLevel: 2,
        divisionCode: 'laboratorium',
        branch: 'laboratorium',
        parentSlotCode: 'wd-1',
        order: 4,
        holder: {
            staffId: 11,
            staffType: 'dosen',
            name: 'Ahmad Fauzi, S.Si., M.Sc.',
            unitDetail: 'Pusat Sumber Belajar & Pembinaan Keagamaan',
        },
    },

    // Tier 3: Pelaksana Teknis Fungsional di bawah Unit Laboratorium (PermenPANRB No. 7 Tahun 2019)
    {
        slotCode: 'pranata-lab-pendidikan',
        title: 'Pranata Laboratorium Pendidikan',
        tierLevel: 3,
        divisionCode: 'laboratorium',
        branch: 'laboratorium',
        parentSlotCode: 'wd-1',
        order: 5,
        holder: {
            staffId: 101,
            staffType: 'tendik',
            name: 'M. Dzaky Alfawwaz, S.Si.',
            unitDetail:
                'Pelaksana Teknis Fungsional Pengelolaan Laboratorium Pendidikan',
        },
    },

    // Tier 2: Divisi Subbagian Tata Usaha & Layanan (Kasubbag Umum)
    {
        slotCode: 'kasubbag-umum',
        title: 'Kasubbag Umum',
        tierLevel: 2,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'wd-2',
        order: 1,
        holder: {
            staffId: 102,
            staffType: 'tendik',
            name: 'Lilis, S.E.',
            unitDetail: 'Subbagian Tata Usaha & Umum',
        },
    },

    // Tier 3: Pelaksana di bawah naungan Kasubbag Umum
    {
        slotCode: 'tu-layanan-kebijakan',
        title: 'Penelaah Teknis Kebijakan',
        tierLevel: 3,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'kasubbag-umum',
        order: 2,
        holder: {
            staffId: 103,
            staffType: 'tendik',
            name: 'Mardianto, S.E.',
            unitDetail: 'Administrasi Perencanaan & Kebijakan',
        },
    },
    {
        slotCode: 'tu-penata-operasional',
        title: 'Penata Layanan Operasional',
        tierLevel: 3,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'kasubbag-umum',
        order: 3,
        holder: {
            staffId: 104,
            staffType: 'tendik',
            name: 'Hendra Gunawan, S.Sos., M.Si.',
            unitDetail: 'Layanan Operasional Akademik',
        },
    },
    {
        slotCode: 'tu-pengolah-data',
        title: 'Pengolah Data dan Informasi',
        tierLevel: 3,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'kasubbag-umum',
        order: 4,
        holder: {
            staffId: 105,
            staffType: 'tendik',
            name: 'Maman Suherman, S.E., M.Ap.',
            unitDetail: 'Data Akademik & Kepegawaian',
        },
    },
    {
        slotCode: 'tu-pranata-humas',
        title: 'Pranata Humas',
        tierLevel: 3,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'kasubbag-umum',
        order: 5,
        holder: {
            staffId: 106,
            staffType: 'tendik',
            name: 'Dian Hardiyanti, S.A.P.',
            unitDetail: 'Hubungan Masyarakat & Publikasi',
        },
    },
    {
        slotCode: 'tu-pranata-komputer',
        title: 'Pranata Komputer',
        tierLevel: 3,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'kasubbag-umum',
        order: 6,
        holder: {
            staffId: 107,
            staffType: 'tendik',
            name: 'Triningsih Yuniarti, S.Kom.',
            unitDetail: 'Sistem Informasi & Infrastruktur TI',
        },
    },
    {
        slotCode: 'tu-operator-operasional',
        title: 'Operator Layanan Operasional',
        tierLevel: 3,
        divisionCode: 'tata-usaha',
        branch: 'tata-usaha',
        parentSlotCode: 'kasubbag-umum',
        order: 7,
        holder: {
            staffId: 108,
            staffType: 'tendik',
            name: 'Sadikin',
            unitDetail: 'Layanan Umum & Perlengkapan',
        },
    },

    // Tier 2: Kelompok Jabatan Fungsional (di bawah naungan Dekanat)
    {
        slotCode: 'kjf-fisika',
        title: 'Kelompok Jabatan Fungsional',
        tierLevel: 2,
        divisionCode: 'jabatan-fungsional',
        branch: 'fungsional',
        parentSlotCode: 'dekan',
        studyProgram: 'Fisika',
        order: 1,
        holder: {
            staffType: 'dosen',
            name: 'Rumpun Dosen Fisika',
            unitDetail: 'Tenaga Pendidik & Peneliti Fungsional',
        },
    },
    {
        slotCode: 'kjf-biologi',
        title: 'Kelompok Jabatan Fungsional',
        tierLevel: 2,
        divisionCode: 'jabatan-fungsional',
        branch: 'fungsional',
        parentSlotCode: 'dekan',
        studyProgram: 'Biologi',
        order: 2,
        holder: {
            staffType: 'dosen',
            name: 'Rumpun Dosen Biologi',
            unitDetail: 'Tenaga Pendidik & Peneliti Fungsional',
        },
    },
    {
        slotCode: 'kjf-informatika',
        title: 'Kelompok Jabatan Fungsional',
        tierLevel: 2,
        divisionCode: 'jabatan-fungsional',
        branch: 'fungsional',
        parentSlotCode: 'dekan',
        studyProgram: 'Informatika',
        order: 3,
        holder: {
            staffType: 'dosen',
            name: 'Rumpun Dosen Informatika',
            unitDetail: 'Tenaga Pendidik & Peneliti Fungsional',
        },
    },
    {
        slotCode: 'kjf-matematika',
        title: 'Kelompok Jabatan Fungsional',
        tierLevel: 2,
        divisionCode: 'jabatan-fungsional',
        branch: 'fungsional',
        parentSlotCode: 'dekan',
        studyProgram: 'Matematika',
        order: 4,
        holder: {
            staffType: 'dosen',
            name: 'Rumpun Dosen Matematika',
            unitDetail: 'Tenaga Pendidik & Peneliti Fungsional',
        },
    },
    {
        slotCode: 'kjf-kimia',
        title: 'Kelompok Jabatan Fungsional',
        tierLevel: 2,
        divisionCode: 'jabatan-fungsional',
        branch: 'fungsional',
        parentSlotCode: 'dekan',
        studyProgram: 'Kimia',
        order: 5,
        holder: {
            staffType: 'dosen',
            name: 'Rumpun Dosen Kimia',
            unitDetail: 'Tenaga Pendidik & Peneliti Fungsional',
        },
    },
];
