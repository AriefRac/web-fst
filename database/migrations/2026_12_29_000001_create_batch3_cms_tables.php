<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('pengumuman')) {
            Schema::create('pengumuman', function (Blueprint $table): void {
                $table->id();
                $table->string('title');
                $table->string('title_en')->nullable();
                $table->string('slug')->unique();
                $table->string('category', 60)->default('Akademik');
                $table->string('priority', 20)->default('normal');
                $table->boolean('is_pinned')->default(false);
                $table->timestamp('published_at')->nullable();
                $table->timestamp('valid_until')->nullable();
                $table->text('summary');
                $table->text('summary_en')->nullable();
                $table->longText('content');
                $table->longText('content_en')->nullable();
                $table->string('issuer')->default('Dekanat FST');
                $table->string('issuer_en')->nullable();
                $table->string('attachment_path', 512)->nullable();
                $table->string('attachment_name')->nullable();
                $table->string('attachment_size', 40)->nullable();
                $table->boolean('is_active')->default(true);
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('dokumen')) {
            Schema::create('dokumen', function (Blueprint $table): void {
                $table->id();
                $table->string('title');
                $table->string('title_en')->nullable();
                $table->string('category', 60)->default('Formulir');
                $table->string('file_type', 20)->default('PDF');
                $table->string('file_size', 40)->default('—');
                $table->string('file_path', 512)->nullable();
                $table->string('external_url', 512)->nullable();
                $table->unsignedInteger('download_count')->default(0);
                $table->text('description')->nullable();
                $table->text('description_en')->nullable();
                $table->date('published_at')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('dosen')) {
            Schema::create('dosen', function (Blueprint $table): void {
                $table->id();
                $table->string('name');
                $table->string('slug')->unique();
                $table->string('photo_path', 512)->nullable();
                $table->string('study_program', 100);
                $table->string('functional_position', 100)->default('Lektor');
                $table->json('expertise')->nullable();
                $table->json('education_history')->nullable();
                $table->json('positions_held')->nullable();
                $table->string('sinta_url', 512)->nullable();
                $table->string('scholar_url', 512)->nullable();
                $table->string('scopus_url', 512)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('tenaga_kependidikan')) {
            Schema::create('tenaga_kependidikan', function (Blueprint $table): void {
                $table->id();
                $table->string('name');
                $table->string('position', 150);
                $table->string('unit', 150)->default('Subbagian Tata Usaha');
                $table->string('email', 150)->nullable();
                $table->string('photo_path', 512)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('fasilitas')) {
            Schema::create('fasilitas', function (Blueprint $table): void {
                $table->id();
                $table->string('name');
                $table->string('name_en')->nullable();
                $table->text('description');
                $table->text('description_en')->nullable();
                $table->string('category', 40)->default('laboratorium');
                $table->string('image_path', 512)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('mitra_kerjasama')) {
            Schema::create('mitra_kerjasama', function (Blueprint $table): void {
                $table->id();
                $table->string('name');
                $table->string('logo_path', 512);
                $table->string('website_url', 512)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('pengaturan_situs')) {
            Schema::create('pengaturan_situs', function (Blueprint $table): void {
                $table->id();
                $table->string('address', 500)->default('Jl. Syech Nawawi Al-Bantani Kp. Andamu\'i, Kel. Sukawana, Kec. Curug, Kota Serang, Banten');
                $table->string('phone', 60)->default('(0254) 200323');
                $table->string('email', 150)->default('fsains@uinbanten.ac.id');
                $table->string('maps_query', 300)->default('Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten');
                $table->string('maps_url', 512)->default('https://share.google/ELDpOFNkel8rPCJvH');
                $table->string('instagram_url', 512)->nullable();
                $table->string('youtube_url', 512)->nullable();
                $table->string('facebook_url', 512)->nullable();
                $table->string('tiktok_url', 512)->nullable();
                $table->string('pmb_url', 512)->default('https://pmb.uinbanten.ac.id/');
                $table->string('portal_akademik_url', 512)->default('https://neosiakad.uinbanten.ac.id');
                $table->string('ppid_url', 512)->default('https://fsaintek-ppid.uinbanten.ac.id/');
                $table->unsignedInteger('student_count')->default(0);
                $table->string('dean_name', 200)->default('Prof. Dr. H. Hidayatullah, M.Pd.');
                $table->string('dean_photo_path', 512)->default('/images/dekan.webp');
                $table->text('dean_greeting')->nullable();
                $table->text('dean_greeting_en')->nullable();
                $table->string('profile_video_youtube_id', 60)->default('YEbLl6_FOqE');
                $table->text('about_history')->nullable();
                $table->text('about_vision')->nullable();
                $table->json('about_mission')->nullable();
                $table->json('about_objectives')->nullable();
                $table->json('about_timeline')->nullable();
                $table->timestamps();
            });
        }

        $now = now();

        if (DB::table('pengaturan_situs')->count() === 0) {
            DB::table('pengaturan_situs')->insert([
                'address' => 'Kota Serang, Banten',
                'phone' => '(0254) 200323',
                'email' => 'fsains@uinbanten.ac.id',
                'maps_query' => 'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
                'maps_url' => 'https://share.google/ELDpOFNkel8rPCJvH',
                'pmb_url' => 'https://pmb.uinbanten.ac.id/',
                'portal_akademik_url' => 'https://neosiakad.uinbanten.ac.id',
                'ppid_url' => 'https://fsaintek-ppid.uinbanten.ac.id/',
                'student_count' => 0,
                'dean_name' => 'Prof. Dr. H. Hidayatullah, M.Pd.',
                'dean_photo_path' => '/images/dekan.webp',
                'dean_greeting' => "Selamat datang di Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten. Kami berkomitmen menghadirkan pendidikan sains dan teknologi yang unggul, inovatif, dan berdaya saing serta berlandaskan nilai-nilai keislaman.\n\nMelalui portal ini, kami menyajikan informasi program studi, riset, dan kegiatan akademik secara transparan bagi sivitas akademika maupun masyarakat. Mari bersama memajukan bangsa melalui sains dan teknologi.",
                'dean_greeting_en' => "Welcome to the Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten. We are committed to delivering excellent, innovative, and competitive science and technology education grounded in Islamic values.\n\nThrough this portal, we transparently present information on study programs, research, and academic activities for the academic community and the public. Let us advance the nation together through science and technology.",
                'profile_video_youtube_id' => 'YEbLl6_FOqE',
                'about_history' => "Fakultas Sains dan Teknologi (FST) UIN Sultan Maulana Hasanuddin Banten hadir sebagai wujud transformasi kelembagaan universitas dalam mengintegrasikan keilmuan sains, teknologi, dan nilai-nilai keislaman.\n\nSejak pendiriannya, FST terus mengembangkan program studi unggulan meliputi Matematika, Kimia, Biologi, Fisika, dan Informatika untuk menjawab kebutuhan pembangunan daerah dan nasional.",
                'about_vision' => 'Menjadi Fakultas Sains dan Teknologi yang unggul, terkemuka, dan berdaya saing global dalam integrasi sains, teknologi, dan keislaman.',
                'about_mission' => json_encode([
                    'Menyelenggarakan pendidikan tinggi bidang sains dan teknologi yang bermutu dan berorientasi integrasi keilmuan.',
                    'Mengembangkan penelitian inovatif dan publikasi ilmiah bereputasi nasional maupun internasional.',
                    'Melaksanakan pengabdian kepada masyarakat berbasis sains dan teknologi terapan.',
                    'Membangun jejaring kemitraan strategis dengan perguruan tinggi, industri, dan instansi pemerintah.',
                ]),
                'about_objectives' => json_encode([
                    'Menghasilkan lulusan yang kompeten, berintegritas, dan adaptif terhadap perkembangan teknologi.',
                    'Meningkatkan produktivitas riset, karya ilmiah, dan hilirisasi inovasi dosen serta mahasiswa.',
                    'Mewujudkan tata kelola fakultas yang transparan, akuntabel, dan berorientasi layanan prima.',
                ]),
                'about_timeline' => json_encode([
                    ['year' => '2017', 'title' => 'Transformasi IAIN menjadi UIN SMH Banten', 'description' => 'Pembukaan mandat pengembangan fakultas sains dan teknologi.'],
                    ['year' => '2020', 'title' => 'Pengembangan Program Studi Sains & Teknologi', 'description' => 'Penguatan kurikulum integratif Matematika, Kimia, Biologi, Fisika, dan Informatika.'],
                    ['year' => '2025', 'title' => 'Akreditasi & Penguatan Riset', 'description' => 'Seluruh program studi terakreditasi nasional dengan penguatan laboratorium dan publikasi OJS.'],
                ]),
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        if (DB::table('mitra_kerjasama')->count() === 0) {
            DB::table('mitra_kerjasama')->insert([
                ['name' => 'Badan Riset dan Inovasi Nasional', 'logo_path' => '/images/partners/brin.webp', 'sort_order' => 1, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
                ['name' => 'Badan Pengawas Obat dan Makanan', 'logo_path' => '/images/partners/bpom.webp', 'sort_order' => 2, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
                ['name' => 'Pemerintah Provinsi Banten', 'logo_path' => '/images/partners/banten.webp', 'sort_order' => 3, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
                ['name' => 'Pemerintah Kabupaten Tangerang', 'logo_path' => '/images/partners/kab-tangerang.webp', 'sort_order' => 4, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
                ['name' => 'Universitas Sultan Ageng Tirtayasa', 'logo_path' => '/images/partners/untirta.svg', 'sort_order' => 5, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
            ]);
        }

        if (DB::table('fasilitas')->count() === 0) {
            DB::table('fasilitas')->insert([
                [
                    'name' => 'Laboratorium Komputasi & AI',
                    'name_en' => 'Computing & AI Laboratory',
                    'description' => 'Dilengkapi perangkat workstation berperforma tinggi untuk praktikum pemrograman, kecerdasan buatan, dan rekayasa perangkat lunak.',
                    'description_en' => 'Equipped with high-performance workstations for programming, artificial intelligence, and software engineering practicums.',
                    'category' => 'laboratorium',
                    'image_path' => 'https://picsum.photos/seed/fst-lab-komputasi/900/600',
                    'sort_order' => 1,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Laboratorium Fisika & Instrumentasi',
                    'name_en' => 'Physics & Instrumentation Laboratory',
                    'description' => 'Fasilitas praktikum dan eksperimen bidang optik, elektronika, material maju, serta riset energi terbarukan.',
                    'description_en' => 'Laboratory facilities for optics, electronics, advanced materials, and renewable energy experiments.',
                    'category' => 'laboratorium',
                    'image_path' => 'https://picsum.photos/seed/fst-lab-fisika/900/600',
                    'sort_order' => 2,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Laboratorium Kimia Analisis & Halal',
                    'name_en' => 'Analytical Chemistry & Halal Laboratory',
                    'description' => 'Menunjang praktikum analisis senyawa kimia, sintesis material, serta pengujian laboratorium berbasis riset produk halal.',
                    'description_en' => 'Supports chemical compound analysis, material synthesis, and halal product laboratory testing.',
                    'category' => 'laboratorium',
                    'image_path' => 'https://picsum.photos/seed/fst-lab-kimia/900/600',
                    'sort_order' => 3,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Laboratorium Bioteknologi & Mikrobiologi',
                    'name_en' => 'Biotechnology & Microbiology Laboratory',
                    'description' => 'Sarana pengamatan mikroskopis, kultur jaringan, serta penelitian biodiversitas dan ekologi terapan.',
                    'description_en' => 'Facilities for microscopic observation, tissue culture, and applied biodiversity and ecology research.',
                    'category' => 'laboratorium',
                    'image_path' => 'https://picsum.photos/seed/fst-lab-biologi/900/600',
                    'sort_order' => 4,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Ruang Kuliah Cerdas (Smart Classroom)',
                    'name_en' => 'Smart Classroom',
                    'description' => 'Ruang perkuliahan interaktif dengan proyektor definisi tinggi, perangkat telekonferensi, dan tata ruang ergonomis.',
                    'description_en' => 'Interactive lecture room with high-definition projection, teleconferencing gear, and ergonomic seating.',
                    'category' => 'ruangan-khusus',
                    'image_path' => 'https://picsum.photos/seed/fst-smart-classroom/900/600',
                    'sort_order' => 5,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Perpustakaan & Ruang Baca',
                    'name_en' => 'Library & Reading Room',
                    'description' => 'Ruang koleksi buku referensi sains-teknologi, arsip tugas akhir, serta area belajar yang nyaman dan tenang.',
                    'description_en' => 'Reference collection space for science textbooks, thesis archives, and a quiet study environment.',
                    'category' => 'ruangan-khusus',
                    'image_path' => 'https://picsum.photos/seed/fst-reading-room/900/600',
                    'sort_order' => 6,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Area Parkir & Jalur Ramah Disabilitas',
                    'name_en' => 'Parking & Accessible Pathways',
                    'description' => 'Akses jalan landai (ramp), toilet ramah disabilitas, dan area parkir tertata di lingkungan Gedung FST.',
                    'description_en' => 'Wheelchair-accessible ramps, inclusive restrooms, and organized parking across the FST building.',
                    'category' => 'lainnya',
                    'image_path' => 'https://picsum.photos/seed/fst-accessible/900/600',
                    'sort_order' => 7,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }

        if (DB::table('pengumuman')->count() === 0) {
            DB::table('pengumuman')->insert([
                [
                    'title' => 'Perpanjangan Batas Akhir Pembayaran UKT & Pengisian KRS Semester Genap 2026/2027',
                    'slug' => 'perpanjangan-krs-semester-genap',
                    'category' => 'Akademik',
                    'priority' => 'important',
                    'is_pinned' => true,
                    'published_at' => '2026-11-25 08:00:00',
                    'valid_until' => '2027-01-15 23:59:00',
                    'summary' => 'Batas akhir pembayaran UKT dan pengisian KRS online di Neo-SIAKAD diperpanjang sesuai kalender akademik terbaru.',
                    'content' => '<p>Diberitahukan kepada seluruh mahasiswa Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten, Dekanat memberikan perpanjangan waktu pengurusan pembayaran UKT dan pengisian KRS melalui Neo-SIAKAD. Harap segera berkoordinasi dengan Dosen Wali masing-masing.</p>',
                    'issuer' => 'Wakil Dekan Bidang Akademik',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'title' => 'Pembukaan Pendaftaran Beasiswa Bantuan Riset & Prestasi Akademik 2027',
                    'slug' => 'beasiswa-prestasi-2027',
                    'category' => 'Beasiswa',
                    'priority' => 'important',
                    'is_pinned' => true,
                    'published_at' => '2026-11-20 09:00:00',
                    'valid_until' => '2027-01-31 17:00:00',
                    'summary' => 'Tersedia kuota beasiswa bantuan biaya riset skripsi dan insentif mahasiswa berprestasi nasional bagi mahasiswa FST.',
                    'content' => '<p>Fakultas Sains dan Teknologi membuka pendaftaran Program Beasiswa Prestasi dan Bantuan Riset Fakultas Tahun Anggaran 2027 bagi mahasiswa aktif berprestasi dan mahasiswa penyusun tugas akhir.</p>',
                    'issuer' => 'Wakil Dekan Bidang Kemahasiswaan',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }

        if (DB::table('dokumen')->count() === 0) {
            DB::table('dokumen')->insert([
                [
                    'title' => 'Buku Pedoman Penulisan Skripsi & Karya Tulis Ilmiah FST',
                    'category' => 'Panduan & Pedoman',
                    'file_type' => 'PDF',
                    'file_size' => '3.4 MB',
                    'download_count' => 120,
                    'description' => 'Format baku tata tulis, sistematika bab, format sitasi IEEE/APA, serta template tugas akhir mahasiswa FST.',
                    'published_at' => '2026-10-15',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'title' => 'Formulir Pengajuan Judul & Dosen Pembimbing Skripsi',
                    'category' => 'Formulir',
                    'file_type' => 'DOCX',
                    'file_size' => '124 KB',
                    'download_count' => 85,
                    'description' => 'Formulir pendaftaran judul penelitian tugas akhir dan persetujuan calon dosen pembimbing.',
                    'published_at' => '2026-11-01',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan_situs');
        Schema::dropIfExists('mitra_kerjasama');
        Schema::dropIfExists('fasilitas');
        Schema::dropIfExists('tenaga_kependidikan');
        Schema::dropIfExists('dosen');
        Schema::dropIfExists('dokumen');
        Schema::dropIfExists('pengumuman');
    }
};
