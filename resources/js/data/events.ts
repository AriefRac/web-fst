import type { EventExecutionStatus, EventLocationType } from '@/types/content';

export type EventItem = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    category: string;
    startsAt: string;
    endsAt: string;
    locationType: EventLocationType;
    venue: string;
    venueEn?: string | null;
    executionStatus: EventExecutionStatus;
    speaker?: string;
    organizer: string;
    organizerEn?: string | null;
    description: string;
    descriptionEn?: string | null;
    registrationUrl?: string;
    isFeatured?: boolean;
};

export const allEvents: EventItem[] = [
    {
        id: 1,
        title: 'Seminar Nasional Teknologi & Masyarakat (SNTM 2026)',
        slug: 'seminar-nasional-teknologi-masyarakat',
        category: 'Seminar',
        startsAt: '2026-12-05T08:30:00+07:00',
        endsAt: '2026-12-05T15:30:00+07:00',
        locationType: 'hybrid',
        venue: 'Aula Utama Lt. 3 FST & Zoom Webinar',
        executionStatus: 'scheduled',
        speaker: 'Dr. Eng. Haryanto & Tim Peneliti Komputasi',
        organizer: 'Fakultas Sains dan Teknologi',
        description:
            'Seminar nasional tahunan yang membahas konvergensi kecerdasan buatan, etika teknologi, dan kemaslahatan masyarakat modern. Terbuka bagi akademisi, mahasiswa, dan praktisi industri.',
        registrationUrl: 'https://seminar.uinbanten.ac.id/sntm2026',
        isFeatured: true,
    },
    {
        id: 2,
        title: 'Workshop Penulisan Artikel Ilmiah Menembus Jurnal Terindeks Scopus',
        slug: 'workshop-penulisan-artikel-ilmiah',
        category: 'Workshop',
        startsAt: '2026-12-10T09:00:00+07:00',
        endsAt: '2026-12-10T12:30:00+07:00',
        locationType: 'online',
        venue: 'Zoom Meeting Interaktif',
        executionStatus: 'scheduled',
        speaker: 'Prof. Dr. Bambang Priyono, M.Si.',
        organizer: 'Gugus Riset & Publikasi FST',
        description:
            'Bedah naskah dan strategi merespon review editor jurnal Q1/Q2 Scopus, ditujukan khusus bagi dosen muda dan mahasiswa tingkat akhir yang sedang menyelesaikan riset tugas akhir.',
        registrationUrl: 'https://forms.gle/workshop-scopus-fst',
    },
    {
        id: 3,
        title: 'Yudisium Sarjana Sains & Teknik Periode Semester Ganjil 2026',
        slug: 'yudisium-desember-2026',
        category: 'Akademik',
        startsAt: '2026-12-18T08:00:00+07:00',
        endsAt: '2026-12-18T11:30:00+07:00',
        locationType: 'offline',
        venue: 'Auditorium Utama UIN Sultan Maulana Hasanuddin Banten',
        executionStatus: 'scheduled',
        organizer: 'Bagian Akademik Dekanat FST',
        description:
            'Upacara pelepasan dan pengukuhan kelulusan calon wisudawan Program Studi Matematika, Fisika, Kimia, Biologi, dan Informatika.',
    },
    {
        id: 4,
        title: 'Kuliah Tamu: Transformasi Cloud Computing & AI di Perbankan Syariah',
        slug: 'kuliah-tamu-cloud-ai-syariah',
        category: 'Kuliah Umum',
        startsAt: '2026-12-22T13:30:00+07:00',
        endsAt: '2026-12-22T16:00:00+07:00',
        locationType: 'offline',
        venue: 'Ruang Teater Lt. 2 FST',
        executionStatus: 'scheduled',
        speaker: 'Ir. Hendra Wijaya (VP Technology Bank Syariah Indonesia)',
        organizer: 'Himpunan Mahasiswa Informatika',
        description:
            'Menelaah studi kasus penerapan arsitektur microservices dan machine learning dalam mendeteksi fraud finansial pada perbankan syariah nasional.',
    },
    {
        id: 5,
        title: 'Pelatihan Sertifikasi Mikrotik MTCNA Mahasiswa FST',
        slug: 'pelatihan-sertifikasi-mikrotik',
        category: 'Pelatihan',
        startsAt: '2026-11-20T08:30:00+07:00',
        endsAt: '2026-11-21T16:30:00+07:00',
        locationType: 'offline',
        venue: 'Laboratorium Jaringan Komputer FST',
        executionStatus: 'scheduled',
        organizer: 'MikroTik Academy FST UIN Banten',
        description:
            'Pelatihan intensif 2 hari dan ujian sertifikasi internasional jaringan komputer Mikrotik bagi mahasiswa semester 5 dan 7.',
    },
    {
        id: 6,
        title: 'Expo Inovasi Sains & Gelar Karya Mahasiswa 2026',
        slug: 'expo-inovasi-sains-2026',
        category: 'Pameran',
        startsAt: '2026-11-05T09:00:00+07:00',
        endsAt: '2026-11-06T17:00:00+07:00',
        locationType: 'offline',
        venue: 'Plaza Gedung Dekanat FST',
        executionStatus: 'scheduled',
        organizer: 'Dewan Eksekutif Mahasiswa (DEMA) FST',
        description:
            'Pameran lebih dari 50 karya prototipe IoT, formulasi produk pangan halal, dan poster penelitian tugas akhir mahasiswa FST.',
    },
];

export const eventCategories = [
    'Semua',
    'Seminar',
    'Workshop',
    'Akademik',
    'Kuliah Umum',
    'Pelatihan',
    'Pameran',
];
