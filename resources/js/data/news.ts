/**
 * Data dummy berita lengkap untuk halaman /berita dan /berita/:slug
 * Hapus file ini setelah halaman menerima props dari controller Laravel.
 */
import type { PostSummary } from '@/types/content';

const img = (seed: string, w: number, h: number) =>
    `https://picsum.photos/seed/${seed}/${w}/${h}`;

export type PostDetail = PostSummary & {
    author: string;
    readingTime: number; // menit
    content: string; // HTML string
    contentEn?: string | null;
    tags: string[];
    tagsEn?: string[] | null;
    relatedSlugs?: string[];
};

export const allPosts: PostDetail[] = [
    {
        id: 9,
        title: 'Fakultas Sains dan Teknologi Resmikan Smart Integrated Research Center untuk Inovasi Digital',
        slug: 'peresmian-smart-integrated-research-center',
        excerpt:
            'Pusat riset terintegrasi berteknologi mutakhir resmi beroperasi untuk memacu kolaborasi multidisiplin, komputasi berkinerja tinggi, dan riset sains terapan.',
        thumbnail: img('smart-research-center', 1280, 720),
        category: 'Inovasi',
        publishedAt: '2026-11-26T09:30:00+07:00',
        author: 'Humas Fakultas',
        readingTime: 4,
        tags: ['Pusat Riset', 'Inovasi', 'Fasilitas', 'AI', 'Kolaborasi'],
        content: `
<p>Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten secara resmi meluncurkan fasilitas baru berupa <strong>Smart Integrated Research Center (SIRC)</strong> pada Kamis, 26 November 2026. Fasilitas terpadu ini diresmikan langsung oleh jajaran pimpinan universitas bersama dekanat FST dan perwakilan mitra strategis industri teknologi.</p>

<p>Gedung pusat riset terpadu ini didesain sebagai ekosistem kolaboratif lintas program studi yang memfasilitasi riset mutakhir dalam bidang kecerdasan buatan, sains terapan, komputasi awan, internet of things (IoT), dan sains halal modern.</p>

<h2>Integrasi Riset Lintas Disiplin</h2>
<p>SIRC dilengkapi dengan 4 laboratorium fokus utama:</p>
<ul>
<li><strong>Artificial Intelligence & Data Analytics Hub</strong>: Fasilitas komputasi berkecepatan tinggi untuk pemodelan data saintifik dan pengembangan model AI lokal.</li>
<li><strong>IoT & Smart Sensors Workshop</strong>: Area pengujian dan purwarupa perangkat keras pintar untuk pertanian presisi, pemantauan lingkungan, dan otomasi.</li>
<li><strong>Advanced Halal Science & Biotechnology Lab</strong>: Laboratorium pengujian biokimia terakreditasi untuk riset produk halal dan bioteknologi terapan.</li>
<li><strong>Collaborative Innovation Space</strong>: Ruang interaktif untuk kolaborasi dosen, mahasiswa, dan inkubasi startup teknologi mahasiswa.</li>
</ul>

<blockquote><p>"Peresmian SIRC merupakan tonggak penting transformasi riset di lingkungan FST. Kami ingin memastikan setiap penelitian yang lahir di kampus ini tidak hanya berhenti sebagai publikasi, tetapi juga memberikan solusi konkrit bagi kemajuan masyarakat dan bangsa," tegas Dekan FST dalam sambutannya.</p></blockquote>

<h2>Dukungan Kemitraan Industri</h2>
<p>Pembangunan SIRC didukung oleh kemitraan strategis dengan konsorsium industri teknologi nasional dan hibah sarana riset pendidikan tinggi. Melalui fasilitas ini, mahasiswa tingkat sarjana maupun pascasarjana akan mendapatkan akses penuh untuk mengerjakan proyek riset tugas akhir yang terhubung langsung dengan studi kasus di industri.</p>

<p>Dengan hadirnya SIRC, FST optimis mampu melipatgandakan publikasi internasional bereputasi serta hilirisasi produk inovasi berbasis sains dan teknologi yang ramah lingkungan dan bernilai manfaat tinggi.</p>
        `,
        relatedSlugs: [
            'lab-komputasi-generasi-baru',
            'juara-1-kompetisi-inovasi-nasional-2026',
            'kerja-sama-tiga-universitas-mitra',
        ],
    },
    {
        id: 1,
        title: 'Mahasiswa Fakultas Raih Juara 1 Kompetisi Inovasi Nasional 2026',
        slug: 'juara-1-kompetisi-inovasi-nasional-2026',
        excerpt:
            'Tim beranggotakan empat mahasiswa berhasil mengungguli 120 tim dari seluruh Indonesia lewat prototipe sistem pemantauan kualitas air berbasis IoT.',
        thumbnail: img('headline', 1280, 720),
        category: 'Prestasi',
        publishedAt: '2026-11-14T09:00:00+07:00',
        author: 'Humas Fakultas',
        readingTime: 4,
        tags: ['Prestasi', 'IoT', 'Inovasi', 'Mahasiswa'],
        content: `
<p>Tim mahasiswa Fakultas Sains dan Teknologi berhasil meraih Juara 1 dalam Kompetisi Inovasi Nasional 2026 yang diselenggarakan oleh Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi di Jakarta, 10–13 November 2026.</p>

<p>Tim yang terdiri dari empat mahasiswa Program Studi Teknik Informatika ini mengusung prototipe sistem pemantauan kualitas air berbasis <em>Internet of Things</em> (IoT) yang mampu mendeteksi kadar pH, turbiditas, dan kandungan logam berat secara real-time menggunakan sensor nirkabel bertenaga surya.</p>

<h2>Keunggulan Prototipe</h2>
<p>Sistem yang diberi nama <strong>AquaGuard</strong> ini dirancang khusus untuk memantau kondisi sungai di kawasan industri. Data dari sensor dikirimkan ke cloud dan dapat diakses melalui aplikasi mobile maupun dashboard web, memungkinkan instansi terkait mengambil tindakan preventif sebelum pencemaran meluas.</p>

<blockquote><p>"Kami ingin menciptakan solusi nyata untuk permasalahan lingkungan di sekitar kita. Alhamdulillah, karya ini bisa diakui di tingkat nasional," ujar Ketua Tim, Farid Alamsyah.</p></blockquote>

<h2>Proses yang Panjang</h2>
<p>Tim ini memulai riset sejak semester 5 di bawah bimbingan dosen pembimbing Dr. Ahmad Fauzi, M.Kom. Mereka harus melalui tiga tahap seleksi ketat sebelum akhirnya lolos ke babak final bersama 20 tim terbaik dari perguruan tinggi seluruh Indonesia.</p>

<p>Rektor UIN Banten menyampaikan apresiasinya atas pencapaian luar biasa ini dan berjanji akan memberikan dukungan penuh agar karya inovasi ini dapat diimplementasikan secara nyata bekerja sama dengan Pemerintah Daerah.</p>
        `,
        relatedSlugs: [
            'kuliah-umum-praktisi-industri-digital',
            'kerja-sama-tiga-universitas-mitra',
        ],
    },
    {
        id: 2,
        title: 'Kuliah Umum Bersama Praktisi Industri Digital',
        slug: 'kuliah-umum-praktisi-industri-digital',
        excerpt:
            'Ratusan mahasiswa mengikuti kuliah umum tentang tren karier di era kecerdasan buatan.',
        thumbnail: img('post-2', 1280, 720),
        category: 'Kegiatan',
        publishedAt: '2026-11-12T10:00:00+07:00',
        author: 'Tim Akademik',
        readingTime: 3,
        tags: ['Kuliah Umum', 'Kecerdasan Buatan', 'Karier'],
        content: `
<p>Fakultas Sains dan Teknologi menyelenggarakan kuliah umum bertema <strong>"Peluang dan Tantangan Karier di Era Kecerdasan Buatan"</strong> pada Rabu, 12 November 2026. Acara yang berlangsung di Aula Utama ini dihadiri oleh lebih dari 400 mahasiswa dari seluruh program studi.</p>

<p>Pembicara utama adalah Ir. Reza Mahendra, Head of AI Engineering di salah satu perusahaan teknologi terkemuka di Indonesia. Beliau membagikan pengalamannya selama lebih dari 15 tahun di industri digital dan memberikan gambaran konkret tentang skill yang paling dibutuhkan saat ini.</p>

<h2>Poin Utama Kuliah Umum</h2>
<p>Beberapa poin penting yang disampaikan antara lain:</p>
<ul>
<li>Kemampuan <em>prompt engineering</em> dan pemahaman tentang Large Language Models (LLM) menjadi keahlian yang sangat dicari.</li>
<li>Soft skill seperti kemampuan komunikasi dan kolaborasi tetap tidak tergantikan oleh AI.</li>
<li>Mahasiswa dianjurkan aktif membangun portofolio proyek nyata sejak dini.</li>
</ul>

<p>Dekan FST, dalam sambutannya, menyatakan bahwa kuliah umum seperti ini merupakan bagian dari program memperkuat jembatan antara dunia akademik dan industri yang akan terus diintensifkan ke depannya.</p>
        `,
        relatedSlugs: [
            'juara-1-kompetisi-inovasi-nasional-2026',
            'pengabdian-masyarakat-desa-binaan',
        ],
    },
    {
        id: 3,
        title: 'Fakultas Jalin Kerja Sama dengan Tiga Universitas Mitra',
        slug: 'kerja-sama-tiga-universitas-mitra',
        excerpt:
            'Penandatanganan nota kesepahaman mencakup pertukaran mahasiswa dan riset bersama.',
        thumbnail: img('post-3', 1280, 720),
        category: 'Kerja Sama',
        publishedAt: '2026-11-10T13:30:00+07:00',
        author: 'Humas Fakultas',
        readingTime: 3,
        tags: ['MoU', 'Kerja Sama', 'Internasional'],
        content: `
<p>Fakultas Sains dan Teknologi resmi menandatangani Nota Kesepahaman (MoU) dengan tiga universitas mitra, yaitu Universitas Gadjah Mada (UGM), Universiti Teknologi Malaysia (UTM), dan Chiang Mai University (CMU) Thailand, pada Senin, 10 November 2026.</p>

<p>Penandatanganan dilakukan dalam sebuah upacara resmi di Ruang Rapat Dekanat yang dihadiri oleh pimpinan universitas, dekan, dan wakil dari masing-masing institusi mitra.</p>

<h2>Ruang Lingkup Kerja Sama</h2>
<p>Kerja sama ini mencakup beberapa bidang strategis:</p>
<ul>
<li><strong>Pertukaran mahasiswa</strong>: Program student exchange satu semester mulai 2027.</li>
<li><strong>Riset bersama</strong>: Kolaborasi penelitian di bidang komputasi, material sains, dan bioteknologi.</li>
<li><strong>Publikasi ilmiah</strong>: Penerbitan karya tulis bersama di jurnal internasional bereputasi.</li>
<li><strong>Dosen tamu</strong>: Program visiting lecturer untuk memperkaya perspektif akademik.</li>
</ul>

<p>Dekan FST menyatakan optimismenya bahwa kemitraan ini akan membuka wawasan global bagi civitas akademika dan meningkatkan daya saing lulusan di kancah internasional.</p>
        `,
        relatedSlugs: [
            'juara-1-kompetisi-inovasi-nasional-2026',
            'seminar-nasional-energi-terbarukan',
        ],
    },
    {
        id: 4,
        title: 'Pengabdian Masyarakat di Desa Binaan Berlanjut',
        slug: 'pengabdian-masyarakat-desa-binaan',
        excerpt:
            'Dosen dan mahasiswa memberikan pelatihan literasi digital bagi pelaku UMKM desa.',
        thumbnail: img('post-4', 1280, 720),
        category: 'Pengabdian',
        publishedAt: '2026-11-07T08:00:00+07:00',
        author: 'Tim Pengabdian Masyarakat',
        readingTime: 4,
        tags: ['Pengabdian', 'UMKM', 'Literasi Digital', 'Desa'],
        content: `
<p>Program pengabdian kepada masyarakat (PkM) Fakultas Sains dan Teknologi kembali hadir di Desa Sukamaju, Kabupaten Serang, pada 5–6 November 2026. Kegiatan ini merupakan kelanjutan dari program rutin tahunan yang telah berjalan sejak 2023.</p>

<p>Tahun ini, tema yang diangkat adalah <strong>"Literasi Digital untuk Ketahanan Ekonomi UMKM Desa"</strong>. Tim yang terdiri dari 8 dosen dan 20 mahasiswa relawan memberikan pelatihan intensif kepada lebih dari 60 pelaku usaha mikro di desa tersebut.</p>

<h2>Materi Pelatihan</h2>
<p>Peserta mendapatkan pelatihan praktis meliputi:</p>
<ul>
<li>Membuat dan mengelola toko online di marketplace (Tokopedia, Shopee)</li>
<li>Strategi pemasaran media sosial (Instagram, TikTok) untuk produk lokal</li>
<li>Pembukuan digital menggunakan aplikasi akuntansi sederhana</li>
<li>Fotografi produk menggunakan smartphone untuk konten pemasaran</li>
</ul>

<p>Ketua pelaksana kegiatan, Dr. Nurul Izzati, mengungkapkan bahwa antusiasme warga sangat tinggi. "Banyak peserta yang langsung mempraktikkan materi dan berhasil membuat akun marketplace dalam satu hari pelatihan," tuturnya.</p>

<p>Program PkM ini didanai oleh DIPA Lembaga Penelitian dan Pengabdian Masyarakat (LPPM) universitas dan mendapat sambutan hangat dari Kepala Desa Sukamaju.</p>
        `,
        relatedSlugs: [
            'kuliah-umum-praktisi-industri-digital',
            'kerja-sama-tiga-universitas-mitra',
        ],
    },
    {
        id: 5,
        title: 'Seminar Nasional Energi Terbarukan: Menuju Kampus Hijau 2030',
        slug: 'seminar-nasional-energi-terbarukan',
        excerpt:
            'Pakar energi dari dalam dan luar negeri berkumpul membahas strategi transisi energi di lingkungan perguruan tinggi.',
        thumbnail: img('energi', 1280, 720),
        category: 'Akademik',
        publishedAt: '2026-10-28T08:00:00+07:00',
        author: 'Panitia Seminar',
        readingTime: 5,
        tags: ['Seminar', 'Energi Terbarukan', 'Kampus Hijau'],
        content: `
<p>Fakultas Sains dan Teknologi sukses menyelenggarakan Seminar Nasional bertema <strong>"Energi Terbarukan: Strategi Menuju Kampus Hijau 2030"</strong> pada 28 Oktober 2026. Seminar yang berlangsung secara hybrid ini diikuti oleh lebih dari 500 peserta dari 45 perguruan tinggi.</p>

<p>Pembicara utama meliputi Prof. Dr. Bambang Priyono dari Departemen Fisika FST, Dr. Lena Kühn dari Karlsruhe Institute of Technology Jerman, dan Ir. Dimas Prasetyo, Direktur Energi Baru Terbarukan dari Kementerian ESDM.</p>

<h2>Rekomendasi Seminar</h2>
<p>Seminar menghasilkan beberapa rekomendasi penting yang akan disampaikan kepada pimpinan universitas, antara lain:</p>
<ul>
<li>Pemasangan panel surya atap di seluruh gedung fakultas dengan target kapasitas 200 kWp.</li>
<li>Penerapan sistem manajemen energi gedung (Building Energy Management System) berbasis IoT.</li>
<li>Pembentukan Tim Satgas Kampus Hijau yang melibatkan mahasiswa, dosen, dan tenaga kependidikan.</li>
<li>Integrasi kurikulum keberlanjutan lingkungan ke dalam mata kuliah wajib seluruh program studi.</li>
</ul>
        `,
        relatedSlugs: [
            'juara-1-kompetisi-inovasi-nasional-2026',
            'kerja-sama-tiga-universitas-mitra',
        ],
    },
    {
        id: 6,
        title: 'Lab Komputasi Generasi Baru Resmi Dibuka',
        slug: 'lab-komputasi-generasi-baru',
        excerpt:
            'Fasilitas laboratorium berkapasitas 60 workstation dengan GPU terbaru siap mendukung riset AI dan machine learning.',
        thumbnail: img('lab-komputer', 1280, 720),
        category: 'Fasilitas',
        publishedAt: '2026-10-20T10:00:00+07:00',
        author: 'Humas Fakultas',
        readingTime: 3,
        tags: ['Laboratorium', 'Fasilitas', 'AI', 'Infrastruktur'],
        content: `
<p>Fakultas Sains dan Teknologi resmi membuka Laboratorium Komputasi Generasi Baru pada Senin, 20 Oktober 2026. Peresmian ditandai dengan pemotongan pita oleh Rektor UIN Banten didampingi Dekan FST dan perwakilan dari mitra industri yang mendukung pembangunan laboratorium ini.</p>

<p>Laboratorium seluas 250 m² ini dilengkapi dengan 60 workstation bertenaga tinggi yang masing-masing dilengkapi GPU NVIDIA RTX 4080, memori RAM 64GB, dan penyimpanan NVMe 2TB. Fasilitas ini dirancang khusus untuk mendukung penelitian dan pembelajaran di bidang kecerdasan buatan, machine learning, dan pemrosesan data besar.</p>

<h2>Fasilitas Unggulan</h2>
<ul>
<li>Server GPU cluster dengan total 8x NVIDIA A100 untuk komputasi paralel skala besar.</li>
<li>Koneksi jaringan 10Gbps antar-workstation dengan akses ke internet kecepatan tinggi 1Gbps.</li>
<li>Sistem pendingin presisi untuk menjaga suhu optimal perangkat komputasi.</li>
<li>Area diskusi dan presentasi terintegrasi dengan layar interaktif 85 inci.</li>
</ul>

<p>Laboratorium ini akan dapat digunakan oleh mahasiswa S1, S2, dan peneliti dosen mulai semester genap 2026/2027. Jadwal penggunaan dan prosedur booking dapat diakses melalui portal akademik.</p>
        `,
        relatedSlugs: [
            'kuliah-umum-praktisi-industri-digital',
            'juara-1-kompetisi-inovasi-nasional-2026',
        ],
    },
    {
        id: 7,
        title: 'Dosen FST Raih Penghargaan Peneliti Terbaik Tingkat Nasional',
        slug: 'dosen-raih-penghargaan-peneliti-terbaik',
        excerpt:
            'Dr. Ahmad Fauzi dinobatkan sebagai Peneliti Muda Terbaik Nasional oleh Badan Riset dan Inovasi Nasional (BRIN).',
        thumbnail: img('award-dosen', 1280, 720),
        category: 'Prestasi',
        publishedAt: '2026-10-15T14:00:00+07:00',
        author: 'Humas Fakultas',
        readingTime: 3,
        tags: ['Prestasi', 'Penelitian', 'Dosen', 'BRIN'],
        content: `
<p>Dr. Ahmad Fauzi, M.Kom., dosen Program Studi Teknik Informatika, berhasil meraih penghargaan bergengsi sebagai <strong>Peneliti Muda Terbaik Nasional</strong> dalam bidang Kecerdasan Buatan dan Komputasi dari Badan Riset dan Inovasi Nasional (BRIN) pada acara Malam Anugerah Riset Nasional 2026, Kamis, 14 Oktober 2026.</p>

<p>Penghargaan ini diberikan atas serangkaian kontribusi riset Dr. Ahmad dalam 3 tahun terakhir, termasuk 12 publikasi di jurnal internasional bereputasi Q1–Q2 Scopus, 3 paten yang sudah terdaftar, dan dampak implementasi teknologi deteksi penyakit tanaman berbasis AI yang kini digunakan oleh lebih dari 5.000 petani di Jawa dan Bali.</p>

<blockquote><p>"Penghargaan ini saya dedikasikan untuk seluruh mahasiswa bimbingan saya yang telah bekerja keras, dan untuk FST yang selalu mendukung iklim riset yang kondusif," ujar Dr. Ahmad saat menerima penghargaan.</p></blockquote>

<p>Dekan FST menyampaikan kebanggaannya atas pencapaian Dr. Ahmad dan berharap hal ini akan menginspirasi dosen-dosen lain untuk terus meningkatkan produktivitas riset.</p>
        `,
        relatedSlugs: [
            'juara-1-kompetisi-inovasi-nasional-2026',
            'seminar-nasional-energi-terbarukan',
        ],
    },
    {
        id: 8,
        title: 'Mahasiswa FST Ikuti Program Magang MBKM di Perusahaan Teknologi Global',
        slug: 'mahasiswa-magang-mbkm-teknologi-global',
        excerpt:
            'Sebanyak 35 mahasiswa FST berhasil lolos seleksi program magang Merdeka Belajar Kampus Merdeka di berbagai perusahaan teknologi ternama.',
        thumbnail: img('magang-mbkm', 1280, 720),
        category: 'Kemahasiswaan',
        publishedAt: '2026-10-05T09:00:00+07:00',
        author: 'Wakil Dekan Kemahasiswaan',
        readingTime: 4,
        tags: ['MBKM', 'Magang', 'Mahasiswa', 'Industri'],
        content: `
<p>Sebanyak 35 mahasiswa Fakultas Sains dan Teknologi berhasil lolos seleksi dan resmi mengikuti Program Magang Merdeka Belajar Kampus Merdeka (MBKM) periode Oktober 2026 – Februari 2027 di sejumlah perusahaan teknologi ternama.</p>

<p>Perusahaan mitra yang menerima mahasiswa FST antara lain Google Indonesia, Gojek, Tokopedia, Telkom Indonesia Digital, dan beberapa startup unicorn teknologi. Ini merupakan jumlah mahasiswa MBKM terbesar yang berhasil ditempatkan oleh FST sepanjang sejarahnya.</p>

<h2>Pesan Dekan</h2>
<p>Dekan FST berpesan kepada seluruh mahasiswa yang berangkat magang agar memanfaatkan kesempatan emas ini sebaik-baiknya. "Jadilah duta terbaik FST. Tunjukkan bahwa lulusan FST tidak hanya cerdas secara akademik, tetapi juga memiliki karakter profesional yang kuat," pesannya dalam acara pelepasan.</p>

<p>Program MBKM magang ini dikonversi sebagai 20 SKS sesuai ketentuan kurikulum yang berlaku. Mahasiswa akan mendapatkan pendampingan dari dosen pembimbing akademik dan mentor dari perusahaan secara rutin setiap dua minggu.</p>
        `,
        relatedSlugs: [
            'kuliah-umum-praktisi-industri-digital',
            'lab-komputasi-generasi-baru',
        ],
    },
    {
        id: 10,
        title: 'Pelepasan Kontingen Mahasiswa FST di Ajang POMDA Banten 2026',
        slug: 'pelepasan-kontingen-pomda-banten-2026',
        excerpt:
            'Dekanat FST secara resmi melepas 28 atlet mahasiswa yang akan bertanding membawa nama universitas pada Pekan Olahraga Mahasiswa Daerah.',
        thumbnail: img('pomda-banten', 1280, 720),
        category: 'Kemahasiswaan',
        publishedAt: '2026-09-28T08:30:00+07:00',
        author: 'BEM FST',
        readingTime: 3,
        tags: ['Olahraga', 'POMDA', 'Prestasi', 'Mahasiswa'],
        content: `
<p>Fakultas Sains dan Teknologi menyelenggarakan upacara pelepasan kontingen atlet mahasiswa untuk Pekan Olahraga Mahasiswa Daerah (POMDA) Provinsi Banten 2026 pada Senin, 28 September 2026 di halaman depan Gedung Dekanat FST.</p>

<p>Kontingen FST tahun ini mengirimkan 28 atlet yang akan bertanding di 5 cabang olahraga unggulan, meliputi bulu tangkis, tenis meja, catur, futsal, dan pencak silat.</p>

<p>Wakil Dekan Bidang Kemahasiswaan menyampaikan apresiasi tinggi atas dedikasi dan semangat para atlet. "Kami bangga mahasiswa FST tidak hanya berprestasi di laboratorium dan kompetisi akademik, tetapi juga berjiwa ksatria dan berprestasi di bidang olahraga," ujarnya saat memimpin apel pelepasan.</p>
        `,
        relatedSlugs: [
            'mahasiswa-magang-mbkm-teknologi-global',
            'juara-1-kompetisi-inovasi-nasional-2026',
        ],
    },
    {
        id: 11,
        title: 'Fakultas Selenggarakan Lokakarya Kurikulum Berbasis Outcome-Based Education (OBE)',
        slug: 'lokakarya-kurikulum-berbasis-obe',
        excerpt:
            'Penyelarasan kurikulum seluruh prodi dengan standar akreditasi internasional dan kebutuhan industri masa depan.',
        thumbnail: img('lokakarya-obe', 1280, 720),
        category: 'Akademik',
        publishedAt: '2026-09-18T09:00:00+07:00',
        author: 'Gugus Penjaminan Mutu',
        readingTime: 4,
        tags: ['Kurikulum', 'OBE', 'Akademik', 'Mutu'],
        content: `
<p>Dalam rangka mempercepat capaian akreditasi internasional dan meningkatkan daya saing lulusan, Fakultas Sains dan Teknologi menyelenggarakan <strong>Lokakarya Kurikulum Outcome-Based Education (OBE)</strong> selama dua hari, 17–18 September 2026 di Auditorium Utama.</p>

<p>Acara ini menghadirkan pakar kurikulum perguruan tinggi nasional dan perwakilan asosiasi profesi. Seluruh ketua jurusan, dosen pengampu mata kuliah, serta perwakilan alumni turut hadir menyusun peta Capaian Pembelajaran Lulusan (CPL) yang adaptif terhadap dinamika transformasi digital.</p>

<p>Dengan penerapan kurikulum OBE penuh, metode penilaian mahasiswa akan lebih berfokus pada penguasaan kompetensi riil, portofolio pemecahan masalah, dan kesiapan berkarier profesional di tingkat global.</p>
        `,
        relatedSlugs: [
            'kerja-sama-tiga-universitas-mitra',
            'kuliah-umum-praktisi-industri-digital',
        ],
    },
    {
        id: 12,
        title: 'Kunjungan Studi Ekskursi Mahasiswa ke Pusat Data Nasional',
        slug: 'studi-ekskursi-pusat-data-nasional',
        excerpt:
            'Mahasiswa melihat langsung infrastruktur komputasi awan berstandar Tier-4 dan sistem keamanan siber nasional.',
        thumbnail: img('studi-ekskursi', 1280, 720),
        category: 'Kegiatan',
        publishedAt: '2026-09-08T10:00:00+07:00',
        author: 'Himpunan Mahasiswa Informatika',
        readingTime: 3,
        tags: ['Kunjungan Industri', 'Data Center', 'Informatika', 'Cloud'],
        content: `
<p>Sebanyak 60 mahasiswa Program Studi Teknik Informatika FST didampingi dosen pembimbing melakukan kunjungan studi ekskursi ke fasilitas Pusat Data Nasional (PDN) pada Selasa, 8 September 2026.</p>

<p>Kunjungan industri ini memberikan kesempatan langsung bagi mahasiswa untuk mengamati implementasi nyata teknologi pusat data berstandar global Tier-4, manajemen redudansi kelistrikan, sistem pendinginan presisi, serta protokol pertahanan keamanan siber 24/7.</p>

<p>Kegiatan ditutup dengan sesi diskusi interaktif bersama para senior cloud engineer dan kesempatan networking program magang industri bagi mahasiswa semester akhir.</p>
        `,
        relatedSlugs: [
            'lab-komputasi-generasi-baru',
            'mahasiswa-magang-mbkm-teknologi-global',
        ],
    },
    {
        id: 13,
        title: 'FST Raih Penghargaan Pengelolaan Website dan Informasi Publik Terbaik',
        slug: 'penghargaan-pengelolaan-website-terbaik',
        excerpt:
            'Apresiasi atas keterbukaan informasi publik, kecepatan pembaruan berita akademik, dan keramahan antarmuka digital bagi mahasiswa.',
        thumbnail: img('penghargaan-website', 1280, 720),
        category: 'Prestasi',
        publishedAt: '2026-08-25T13:00:00+07:00',
        author: 'Humas Fakultas',
        readingTime: 3,
        tags: ['Prestasi', 'Website', 'Keterbukaan Informasi', 'Digital'],
        content: `
<p>Fakultas Sains dan Teknologi berhasil meraih Peringkat 1 Kategori Pengelolaan Website dan Informasi Publik Terbaik dalam ajang Anugerah Layanan Informasi Digital Universitas 2026 yang diumumkan pada Selasa, 25 Agustus 2026.</p>

<p>Penilaian didasarkan pada transparansi informasi akademik, keramahan antarmuka (UX) di perangkat mobile, kecepatan akses situs, serta kelengkapan fitur layanan administrasi terintegrasi.</p>

<p>Pencapaian ini menjadi pemacu semangat tim teknologi informasi dan kehumasan FST untuk terus mempersembahkan portal digital terdepan yang informatif, modern, dan inklusif bagi seluruh civitas akademika.</p>
        `,
        relatedSlugs: [
            'juara-1-kompetisi-inovasi-nasional-2026',
            'peresmian-smart-integrated-research-center',
        ],
    },
];

export const categories = [...new Set(allPosts.map((p) => p.category))];
