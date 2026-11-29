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
    PostSummary,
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
        ctaUrl: '#program-studi',
    },
    {
        id: 2,
        title: 'Akreditasi Unggul untuk Tiga Program Studi',
        subtitle:
            'Komitmen fakultas terhadap mutu pendidikan diakui secara nasional.',
        imageDesktop: '/images/hero/2.webp',
        imageFit: 'contain',
        ctaLabel: 'Baca Selengkapnya',
        ctaUrl: '/berita',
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
    id: 1,
    title: 'Mahasiswa Fakultas Raih Juara 1 Kompetisi Inovasi Nasional 2026',
    slug: 'juara-1-kompetisi-inovasi-nasional-2026',
    excerpt:
        'Tim beranggotakan empat mahasiswa berhasil mengungguli 120 tim dari seluruh Indonesia lewat prototipe sistem pemantauan kualitas air berbasis IoT.',
    thumbnail: img('headline', 1280, 720),
    category: 'Prestasi',
    publishedAt: '2026-11-14T09:00:00+07:00',
};

export const latestPosts: PostSummary[] = [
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
        accreditation: 'Unggul',
        href: '/program-studi/matematika',
    },
    {
        id: 2,
        name: 'Kimia',
        slug: 'kimia',
        degree: 'S1',
        accreditation: 'Baik Sekali',
        href: '/program-studi/kimia',
    },
    {
        id: 3,
        name: 'Biologi',
        slug: 'biologi',
        degree: 'S1',
        accreditation: 'Unggul',
        href: '/program-studi/biologi',
    },
    {
        id: 4,
        name: 'Fisika',
        slug: 'fisika',
        degree: 'S1',
        accreditation: 'Baik Sekali',
        href: '/program-studi/fisika',
    },
    {
        id: 5,
        name: 'Informatika',
        slug: 'informatika',
        degree: 'S1',
        accreditation: 'Unggul',
        logo: '/images/prodi/informatika.png',
        href: '/program-studi/informatika',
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
