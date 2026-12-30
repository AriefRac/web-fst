export type DocumentItem = {
    id: number;
    title: string;
    titleEn?: string | null;
    category:
        | 'Formulir'
        | 'Panduan & Pedoman'
        | 'SK & Peraturan'
        | 'Akreditasi';
    fileType: 'PDF' | 'DOCX' | 'XLSX' | 'LINK';
    fileSize: string;
    downloadCount: number;
    updatedAt: string;
    description: string;
    descriptionEn?: string | null;
    downloadUrl: string;
    isExternal?: boolean;
};

export const allDocuments: DocumentItem[] = [
    {
        id: 1,
        title: 'Buku Pedoman Penulisan Skripsi & Karya Tulis Ilmiah FST Edisi 2026',
        category: 'Panduan & Pedoman',
        fileType: 'PDF',
        fileSize: '3.4 MB',
        downloadCount: 2450,
        updatedAt: '2026-10-15',
        description:
            'Format baku tata tulis, sistematika bab, format sitasi IEEE dan APA, serta lampiran template tugas akhir mahasiswa FST.',
        downloadUrl: '#unduh-pedoman-skripsi',
    },
    {
        id: 2,
        title: 'Formulir Pengajuan Judul & Dosen Pembimbing Skripsi',
        category: 'Formulir',
        fileType: 'DOCX',
        fileSize: '124 KB',
        downloadCount: 1890,
        updatedAt: '2026-11-01',
        description:
            'Formulir pendaftaran judul penelitian tugas akhir dan persetujuan calon dosen pembimbing 1 dan 2.',
        downloadUrl: '#unduh-form-judul',
    },
    {
        id: 3,
        title: 'Buku Panduan Magang Industri & Kerja Praktik (KP) Kurikulum OBE',
        category: 'Panduan & Pedoman',
        fileType: 'PDF',
        fileSize: '2.1 MB',
        downloadCount: 1540,
        updatedAt: '2026-09-20',
        description:
            'Pedoman pelaksanaan magang kerja praktik, format logbook mingguan, serta lembar penilaian pembimbing lapangan industri.',
        downloadUrl: '#unduh-panduan-kp',
    },
    {
        id: 4,
        title: 'SK Rektor tentang Kalender Akademik Resmi Tahun 2026/2027',
        category: 'SK & Peraturan',
        fileType: 'PDF',
        fileSize: '1.8 MB',
        downloadCount: 3120,
        updatedAt: '2026-08-10',
        description:
            'Jadwal perkuliahan semester ganjil dan genap, jadwal UTS/UAS, libur nasional, dan agenda wisuda universitas.',
        downloadUrl: '#unduh-kalender-akademik',
    },
    {
        id: 5,
        title: 'Sertifikat Akreditasi Program Studi Teknik Informatika (Unggul)',
        category: 'Akreditasi',
        fileType: 'PDF',
        fileSize: '890 KB',
        downloadCount: 940,
        updatedAt: '2026-06-12',
        description:
            'Salinan resmi sertifikat akreditasi peringkat UNGGUL dari LAM-INFOKOM untuk Prodi Teknik Informatika FST.',
        downloadUrl: '#unduh-akreditasi-ti',
    },
    {
        id: 6,
        title: 'Formulir Permohonan Cuti Kuliah & Penghentian Studi Sementara',
        category: 'Formulir',
        fileType: 'DOCX',
        fileSize: '95 KB',
        downloadCount: 680,
        updatedAt: '2026-07-04',
        description:
            'Formulir resmi permohonan cuti akademik yang harus disetujui orang tua/wali dan dosen penasihat akademik.',
        downloadUrl: '#unduh-form-cuti',
    },
    {
        id: 7,
        title: 'Peraturan Dekan tentang Kode Etik Mahasiswa & Tata Tertib Laboratorium',
        category: 'SK & Peraturan',
        fileType: 'PDF',
        fileSize: '1.5 MB',
        downloadCount: 1120,
        updatedAt: '2026-05-18',
        description:
            'Peraturan hak, kewajiban, larangan, serta sanksi disipliner mahasiswa di lingkungan kampus dan laboratorium FST.',
        downloadUrl: '#unduh-kode-etik',
    },
    {
        id: 8,
        title: 'Formulir Pendaftaran Seminar Proposal & Sidang Munaqasyah',
        category: 'Formulir',
        fileType: 'DOCX',
        fileSize: '142 KB',
        downloadCount: 2210,
        updatedAt: '2026-11-05',
        description:
            'Checklist syarat kelengkapan berkas pendaftaran sempro dan sidang skripsi di Subbagian Akademik.',
        downloadUrl: '#unduh-form-sidang',
    },
    {
        id: 9,
        title: 'Sertifikat Akreditasi Program Studi Kimia, Fisika, Biologi, & Matematika',
        category: 'Akreditasi',
        fileType: 'PDF',
        fileSize: '2.8 MB',
        downloadCount: 1350,
        updatedAt: '2026-08-15',
        description:
            'Kumpulan salinan sertifikat akreditasi BAN-PT dan LAMSAMA untuk program studi sains dasar FST.',
        downloadUrl: '#unduh-akreditasi-sains',
    },
];

export const documentCategoriesList = [
    'Semua',
    'Formulir',
    'Panduan & Pedoman',
    'SK & Peraturan',
    'Akreditasi',
];
