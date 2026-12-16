export type LayananItem = {
    id: string;
    title: string;
    category: 'akademik' | 'alumni' | 'sarana' | 'dosen';
    description: string;
    requirements: string[];
    processTime: string;
    targetUrl?: string;
    ctaLabel: string;
    isExternal?: boolean;
    badge?: string;
};

export const portalTautan = [
    {
        name: 'Neo-SIAKAD UIN Banten',
        description:
            'Sistem Informasi Akademik untuk pengisian KRS, KHS, jadwal kuliah, dan transkrip nilai mahasiswa.',
        url: 'https://neosiakad.uinbanten.ac.id',
        badge: 'Akademik Utama',
        icon: 'GraduationCap',
    },
    {
        name: 'PMB Mandiri UIN Banten',
        description:
            'Portal pendaftaran penerimaan mahasiswa baru jalur mandiri dan informasi program studi FST.',
        url: 'https://pmb.uinbanten.ac.id/',
        badge: 'Pendaftaran',
        icon: 'UserPlus',
    },
    {
        name: 'Perpustakaan Digital UIN',
        description:
            'Akses repository skripsi, jurnal ilmiah, dan e-book perpustakaan pusat universitas.',
        url: 'https://pustaka.uinbanten.ac.id',
        badge: 'Referensi',
        icon: 'BookOpen',
    },
];

export const daftarLayanan: LayananItem[] = [
    {
        id: 'surat-aktif-kuliah',
        title: 'Surat Keterangan Aktif Kuliah',
        category: 'akademik',
        description:
            'Layanan penerbitan surat resmi yang menyatakan mahasiswa aktif terdaftar pada semester berjalan untuk keperluan beasiswa, tunjangan gaji orang tua, atau BPJS.',
        requirements: [
            'Bukti pembayaran UKT semester berjalan',
            'Kartu Rencana Studi (KRS) yang telah divalidasi pembimbing akademik',
            'Kartu Tanda Mahasiswa (KTM) aktif',
        ],
        processTime: '1 Hari Kerja',
        targetUrl: 'https://forms.gle/layanan-aktif-kuliah-fst',
        ctaLabel: 'Ajukan Surat Online',
        isExternal: true,
        badge: 'Paling Sering Digunakan',
    },
    {
        id: 'surat-izin-penelitian',
        title: 'Surat Pengantar Izin Penelitian & Observasi',
        category: 'akademik',
        description:
            'Surat permohonan izin pengambilan data penelitian skripsi/tugas akhir atau observasi mata kuliah ke instansi/lembaga mitra.',
        requirements: [
            'Proposal penelitian yang telah disetujui Dosen Pembimbing',
            'Nama instansi tujuan, alamat lengkap, dan narahubung instansi',
            'KRS yang memuat mata kuliah Skripsi / Metodologi Penelitian',
        ],
        processTime: '1-2 Hari Kerja',
        targetUrl: 'https://forms.gle/izin-penelitian-fst',
        ctaLabel: 'Ajukan Pengantar Riset',
        isExternal: true,
    },
    {
        id: 'surat-pengantar-magang',
        title: 'Surat Pengantar Kerja Praktik (KP) & Magang MBKM',
        category: 'akademik',
        description:
            'Surat rekomendasi fakultas untuk mahasiswa yang mengajukan magang atau kerja praktik di perusahaan industri dan instansi pemerintah.',
        requirements: [
            'Telah menempuh minimal 80 SKS',
            'Formulir pendaftaran KP yang disetujui Ketua Program Studi',
            'Profil perusahaan/instansi yang dituju',
        ],
        processTime: '2 Hari Kerja',
        targetUrl: 'https://forms.gle/magang-mbkm-fst',
        ctaLabel: 'Ajukan Surat Magang',
        isExternal: true,
    },
    {
        id: 'legalisir-ijazah-digital',
        title: 'Legalisir Ijazah & Transkrip Nilai (Online / Offline)',
        category: 'alumni',
        description:
            'Pengesahan fotokopi ijazah dan transkrip nilai alumni oleh pejabat berwenang Dekanat FST untuk keperluan melamar kerja atau studi lanjut.',
        requirements: [
            'Scan ijazah dan transkrip nilai asli berwarna (resolusi tinggi)',
            'Bukti bebas tanggungan perpustakaan dan fakultas',
            'Alamat pengiriman pos (jika memilih opsi pengiriman berkas)',
        ],
        processTime: '2-3 Hari Kerja',
        targetUrl: 'https://forms.gle/legalisir-alumni-fst',
        ctaLabel: 'Permohonan Legalisir',
        isExternal: true,
    },
    {
        id: 'pengajuan-cuti-akademik',
        title: 'Permohonan Cuti Akademik',
        category: 'akademik',
        description:
            'Pengajuan penghentian studi sementara dengan alasan tertentu (kesehatan, pekerjaan, dll.) tanpa kehilangan status kemahasiswaan.',
        requirements: [
            'Telah menempuh minimal 2 semester berturut-turut',
            'Surat permohonan yang ditandatangani orang tua / wali',
            'Surat persetujuan Dosen Penasihat Akademik dan Ketua Prodi',
        ],
        processTime: '3 Hari Kerja',
        targetUrl: 'https://forms.gle/cuti-akademik-fst',
        ctaLabel: 'Formulir Cuti Akademik',
        isExternal: true,
    },
    {
        id: 'peminjaman-lab-sarana',
        title: 'Izin Penggunaan Laboratorium & Fasilitas FST',
        category: 'sarana',
        description:
            'Permohonan izin pemakaian ruang laboratorium, peralatan riset presisi, atau auditorium FST di luar jadwal perkuliahan reguler.',
        requirements: [
            'Proposal kegiatan / jadwal eksperimen riset yang disetujui dosen pembimbing',
            'Surat rekomendasi Kepala Laboratorium terkait',
            'Komitmen menaati SOP K3 keselamatan kerja laboratorium',
        ],
        processTime: '1 Hari Kerja',
        targetUrl: 'https://forms.gle/peminjaman-sarana-fst',
        ctaLabel: 'Booking Fasilitas Lab',
        isExternal: true,
    },
];

export const alurLayanan = [
    {
        step: 1,
        title: 'Pengajuan & Unggah Berkas',
        desc: 'Pemohon mengisi formulir online dan mengunggah dokumen persyaratan dalam format PDF/JPG yang jelas.',
    },
    {
        step: 2,
        title: 'Verifikasi Staf Tata Usaha',
        desc: 'Petugas Subbagian Layanan Akademik memverifikasi keabsahan data dan kelengkapan dokumen persyaratan.',
    },
    {
        step: 3,
        title: 'Tanda Tangan Pimpinan',
        desc: 'Penerbitan surat resmi dengan tanda tangan elektronik (TTE) Dekan / Wakil Dekan atau stempel basah fakultas.',
    },
    {
        step: 4,
        title: 'Surat Terbit & Diterima',
        desc: 'Dokumen digital dikirimkan langsung ke email pemohon, atau berkas fisik dapat diambil di Front Desk TU FST.',
    },
];

export const standarMutu = [
    {
        id: 'spmi-pendidikan-kurikulum',
        title: 'Standar Mutu Pendidikan & Kurikulum',
        desc: 'Pedoman pelaksanaan kurikulum berbasis Outcome-Based Education (OBE), RPS terstandar, dan evaluasi hasil belajar.',
        documentUrl: null as string | null,
    },
    {
        id: 'spmi-penelitian-publikasi',
        title: 'Standar Mutu Penelitian & Publikasi',
        desc: 'Panduan tata kelola hibah riset fakultas, etika penelitian, dan insentif publikasi internasional bereputasi.',
        documentUrl: null as string | null,
    },
    {
        id: 'spmi-pelayanan-minimum',
        title: 'Standar Pelayanan Minimum (SPM) Tata Usaha',
        desc: 'Batas waktu respon layanan administrasi mahasiswa, kepastian prosedur, dan transparansi proses perizinan.',
        documentUrl: null as string | null,
    },
    {
        id: 'spmi-survei-kepuasan',
        title: 'Laporan Survei Indeks Kepuasan Layanan 2026',
        desc: 'Hasil rekapitulasi penilaian kepuasan mahasiswa dan dosen terhadap sarana, pembelajaran, dan layanan birokrasi.',
        documentUrl: null as string | null,
    },
];

export const pilarZonaIntegritas = [
    {
        number: '01',
        title: 'Manajemen Perubahan',
        desc: 'Membangun budaya kerja profesional, disiplin, berintegritas tinggi, dan responsif terhadap kebutuhan civitas akademika.',
    },
    {
        number: '02',
        title: 'Penataan Tatalaksana',
        desc: 'Digitalisasi seluruh alur birokrasi, penerapan e-office persuratan, dan penyederhanaan Standard Operating Procedure (SOP).',
    },
    {
        number: '03',
        title: 'Penataan Sistem Manajemen SDM',
        desc: 'Pengembangan kompetensi tenaga kependidikan dan dosen berbasis kinerja, reward & punishment yang transparan.',
    },
    {
        number: '04',
        title: 'Penguatan Akuntabilitas',
        desc: 'Penyusunan laporan kinerja yang terukur, pelaporan target capaian berkala, dan transparansi anggaran berbasis DIPA.',
    },
    {
        number: '05',
        title: 'Penguatan Pengawasan (Anti-Pungli)',
        desc: 'Penerapan Whistleblowing System (WBS), pengendalian gratifikasi, dan monitoring ketat terhadap potensi pungli.',
    },
    {
        number: '06',
        title: 'Peningkatan Kualitas Pelayanan Publik',
        desc: 'Penyediaan fasilitas pelayanan terpadu satu pintu (PTSP), ruang laktasi, akses disabilitas, dan survei kepuasan real-time.',
    },
];
