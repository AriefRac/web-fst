export type AnnouncementItem = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    category: 'Akademik' | 'Beasiswa' | 'Kemahasiswaan' | 'Keuangan' | 'Umum';
    priority: 'normal' | 'important';
    isPinned: boolean;
    publishedAt: string;
    validUntil?: string;
    summary: string;
    summaryEn?: string | null;
    content: string;
    contentEn?: string | null;
    attachmentName?: string;
    attachmentSize?: string;
    issuer: string;
    issuerEn?: string | null;
};

export const allAnnouncements: AnnouncementItem[] = [
    {
        id: 1,
        title: 'Perpanjangan Batas Akhir Pembayaran UKT & Pengisian KRS Semester Genap 2026/2027',
        slug: 'perpanjangan-krs-semester-genap',
        category: 'Akademik',
        priority: 'important',
        isPinned: true,
        publishedAt: '2026-11-25T08:00:00+07:00',
        validUntil: '2026-12-15T23:59:00+07:00',
        summary:
            'Batas akhir pembayaran Uang Kuliah Tunggal (UKT) dan pengisian KRS online di Neo-SIAKAD diperpanjang hingga tanggal 15 Desember 2026 pukul 23.59 WIB.',
        content: `
<p>Diberitahukan kepada seluruh mahasiswa Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten, sehubungan dengan adanya kendala teknis perbankan dan permohonan dari perwakilan mahasiswa, Dekanat memutuskan memberikan perpanjangan waktu pengurusan administrasi akademik sebagai berikut:</p>
<ul>
<li><strong>Batas Akhir Pembayaran UKT</strong>: 15 Desember 2026.</li>
<li><strong>Batas Akhir Pengisian KRS Online di Neo-SIAKAD</strong>: 18 Desember 2026.</li>
<li><strong>Batas Akhir Konsultasi & Persetujuan Dosen Wali</strong>: 20 Desember 2026.</li>
</ul>
<p>Mahasiswa yang tidak melakukan pembayaran dan pengisian KRS hingga tenggat waktu tersebut akan otomatis berstatus non-aktif (cuti akademik) pada semester genap mendatang.</p>
        `,
        attachmentName: 'Surat_Edaran_Perpanjangan_KRS_Genap_2026.pdf',
        attachmentSize: '412 KB',
        issuer: 'Wakil Dekan Bidang Akademik',
    },
    {
        id: 2,
        title: 'Pembukaan Pendaftaran Beasiswa Bantuan Riset & Prestasi Akademik 2027',
        slug: 'beasiswa-prestasi-2027',
        category: 'Beasiswa',
        priority: 'important',
        isPinned: true,
        publishedAt: '2026-11-20T09:00:00+07:00',
        validUntil: '2027-01-10T17:00:00+07:00',
        summary:
            'Tersedia kuota beasiswa bantuan biaya riset skripsi dan insentif mahasiswa berprestasi nasional bagi mahasiswa FST semester 5 dan 7.',
        content: `
<p>Fakultas Sains dan Teknologi membuka kesempatan bagi mahasiswa berprestasi dan mahasiswa yang sedang menyelesaikan tugas akhir untuk mengajukan Program Beasiswa Prestasi dan Bantuan Riset Fakultas Tahun Anggaran 2027.</p>
<p><strong>Syarat Ketentuan:</strong></p>
<ol>
<li>Indeks Prestasi Kumulatif (IPK) minimal 3.40.</li>
<li>Sedang menyusun proposal skripsi atau memiliki sertifikat juara kompetisi sains/teknologi minimal tingkat provinsi.</li>
<li>Tidak sedang menerima beasiswa penuh dari instansi pemerintah lain (seperti KIP Kuliah).</li>
</ol>
<p>Berkas diserahkan ke Ruang Bagian Kemahasiswaan FST atau diunggah melalui formulir digital sebelum tanggal 10 Januari 2027.</p>
        `,
        attachmentName: 'Panduan_Syarat_Beasiswa_Riset_2027.pdf',
        attachmentSize: '780 KB',
        issuer: 'Wakil Dekan Bidang Kemahasiswaan',
    },
    {
        id: 3,
        title: 'Jadwal & Tata Tertib Pelaksanaan Ujian Akhir Semester (UAS) Ganjil 2026/2027',
        slug: 'jadwal-uas-ganjil-2026',
        category: 'Akademik',
        priority: 'normal',
        isPinned: false,
        publishedAt: '2026-11-18T10:00:00+07:00',
        validUntil: '2026-12-28T17:00:00+07:00',
        summary:
            'Ujian Akhir Semester (UAS) Ganjil akan dilaksanakan secara luring pada tanggal 14 – 24 Desember 2026. Pastikan telah mencetak Kartu Ujian di SIAKAD.',
        content: `
<p>Pelaksanaan Ujian Akhir Semester (UAS) Semester Ganjil Tahun Akademik 2026/2027 akan diselenggarakan pada tanggal 14 hingga 24 Desember 2026 bertempat di gedung perkuliahan FST.</p>
<p><strong>Tata Tertib Penting:</strong></p>
<ul>
<li>Wajib membawa Kartu Ujian resmi yang telah dicetak dari portal Neo-SIAKAD dan mengenakan pakaian rapi berkerah.</li>
<li>Kehadiran kuliah minimal 75% sebagai syarat mutlak mengikuti ujian mata kuliah terkait.</li>
<li>Keterlambatan hadir lebih dari 15 menit tidak diperkenankan mengikuti ujian tanpa izin khusus dari Ketua Jurusan.</li>
</ul>
        `,
        attachmentName: 'Jadwal_Lengkap_Ruangan_UAS_Ganjil_2026.pdf',
        attachmentSize: '1.2 MB',
        issuer: 'Bagian Akademik Dekanat FST',
    },
    {
        id: 4,
        title: 'Rekrutmen Terbuka Asisten Laboratorium & Praktikum Semester Genap 2026/2027',
        slug: 'rekrutmen-asisten-laboratorium',
        category: 'Kemahasiswaan',
        priority: 'normal',
        isPinned: false,
        publishedAt: '2026-11-15T08:30:00+07:00',
        validUntil: '2026-12-05T16:00:00+07:00',
        summary:
            'Laboratorium Komputer, Lab Kimia Halal, Lab Fisika Material, dan Lab Biologi membuka kesempatan bagi mahasiswa semester 5 ke atas menjadi asisten praktikum.',
        content: `
<p>Kepala Laboratorium Terpadu Fakultas Sains dan Teknologi mengundang mahasiswa berdedikasi tinggi untuk bergabung sebagai Asisten Laboratorium dan Praktikum periode Semester Genap 2026/2027.</p>
<p>Posisi dibuka untuk praktikum: Pemrograman Berorientasi Objek, Jaringan Komputer, Kimia Analitik, Fisika Dasar, Bioteknologi Molekuler, dan Kalkulus Lanjut.</p>
<p>Pendaftaran ditutup pada 5 Desember 2026 melalui kantor kepala lab masing-masing prodi.</p>
        `,
        attachmentName: 'Formulir_Pendaftaran_Asisten_Lab.pdf',
        attachmentSize: '320 KB',
        issuer: 'Kepala Laboratorium Terpadu FST',
    },
    {
        id: 5,
        title: 'Sosialisasi Program Pertukaran Mahasiswa Merdeka (PMM) Kemendikbudristek Angkatan 6',
        slug: 'sosialisasi-pmm-angkatan-6',
        category: 'Kemahasiswaan',
        priority: 'normal',
        isPinned: false,
        publishedAt: '2026-11-10T13:00:00+07:00',
        summary:
            'Peluang studi satu semester di perguruan tinggi terkemuka luar pulau Jawa dengan rekognisi 20 SKS penuh dan bantuan biaya hidup bulanan.',
        content: `
<p>Fakultas Sains dan Teknologi mengundang seluruh mahasiswa semester 4 dan 6 untuk mengikuti sesi sosialisasi program Pertukaran Mahasiswa Merdeka (PMM) Angkatan 6 yang akan diselenggarakan secara daring via Zoom.</p>
<p>Program ini memberikan pengalaman belajar lintas kampus, wawasan kebhinekaan nusantara, serta jaminan konversi 20 SKS mata kuliah relevan.</p>
        `,
        attachmentName: 'Panduan_PMM_Kemendikbud_FST.pdf',
        attachmentSize: '2.1 MB',
        issuer: 'Koordinator MBKM FST',
    },
];

export const announcementCategories = [
    'Semua',
    'Akademik',
    'Beasiswa',
    'Kemahasiswaan',
    'Keuangan',
    'Umum',
];
