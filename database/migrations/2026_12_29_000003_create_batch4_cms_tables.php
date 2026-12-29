<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('kategori_konten')) {
            Schema::create('kategori_konten', function (Blueprint $table): void {
                $table->id();
                $table->string('group', 40); // berita, agenda, pengumuman, dokumen, fasilitas
                $table->string('name', 100);
                $table->string('slug', 120);
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();

                $table->unique(['group', 'slug']);
            });
        }

        if (! Schema::hasTable('alumni')) {
            Schema::create('alumni', function (Blueprint $table): void {
                $table->id();
                $table->string('name');
                $table->string('photo_path', 512)->nullable();
                $table->string('graduation_year', 20);
                $table->string('study_program', 100);
                $table->text('message');
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('divisi_organisasi')) {
            Schema::create('divisi_organisasi', function (Blueprint $table): void {
                $table->id();
                $table->string('code', 80)->unique();
                $table->string('name', 160);
                $table->text('task_description')->nullable();
                $table->unsignedTinyInteger('tier_level')->default(2);
                $table->string('parent_division_code', 80)->nullable();
                $table->string('parent_slot_code', 80)->nullable();
                $table->string('theme_color', 20)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('jabatan_organisasi')) {
            Schema::create('jabatan_organisasi', function (Blueprint $table): void {
                $table->id();
                $table->string('slot_code', 80)->unique();
                $table->string('title', 200);
                $table->string('short_title', 100)->nullable();
                $table->unsignedTinyInteger('tier_level')->default(2);
                $table->string('division_code', 80);
                $table->string('branch', 40)->default('prodi');
                $table->string('parent_slot_code', 80)->nullable();
                $table->string('study_program', 100)->nullable();
                $table->string('prodi_role', 30)->nullable();
                $table->string('holder_name', 200)->nullable();
                $table->string('holder_photo_path', 512)->nullable();
                $table->string('holder_unit_detail', 200)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        $now = now();

        if (DB::table('kategori_konten')->count() === 0) {
            $defaults = [
                'berita' => ['Akademik', 'Prestasi', 'Kegiatan', 'Inovasi', 'Kerja Sama', 'Kemahasiswaan'],
                'agenda' => ['Seminar', 'Kuliah Umum', 'Workshop', 'Akademik', 'Kemahasiswaan', 'Umum'],
                'pengumuman' => ['Akademik', 'Beasiswa', 'Kemahasiswaan', 'Keuangan', 'Umum'],
                'dokumen' => ['Formulir', 'Panduan & Pedoman', 'SK & Peraturan', 'Akreditasi'],
                'fasilitas' => [
                    'laboratorium' => 'Laboratorium',
                    'ruangan-khusus' => 'Ruangan Khusus',
                    'lainnya' => 'Lainnya',
                ],
            ];

            $rows = [];
            foreach ($defaults as $group => $items) {
                $order = 1;
                foreach ($items as $key => $name) {
                    $slug = is_string($key) ? $key : Str::slug($name);
                    $rows[] = [
                        'group' => $group,
                        'name' => $name,
                        'slug' => $slug,
                        'sort_order' => $order++,
                        'is_active' => true,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            DB::table('kategori_konten')->insert($rows);
        }

        if (DB::table('alumni')->count() === 0) {
            DB::table('alumni')->insert([
                [
                    'name' => 'Muhammad Rizky Pratama, S.Kom.',
                    'graduation_year' => '2024',
                    'study_program' => 'Informatika',
                    'message' => 'Pembelajaran praktikum dan proyek riset di FST membekali saya kesiapan kerja yang kuat di industri perangkat lunak sekaligus nilai etika profesional.',
                    'sort_order' => 1,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Siti Nurhaliza, S.Si.',
                    'graduation_year' => '2023',
                    'study_program' => 'Kimia',
                    'message' => 'Fasilitas laboratorium analisis dan bimbingan dosen yang hangat membantu saya menembus penelitian industri pangan halal nasional.',
                    'sort_order' => 2,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Ahmad Fauzi, S.Si.',
                    'graduation_year' => '2023',
                    'study_program' => 'Matematika',
                    'message' => 'Fondasi statistika dan pemodelan komputasi dari Prodi Matematika FST menjadi bekal utama saya berkarier sebagai Data Analyst.',
                    'sort_order' => 3,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }

        if (DB::table('divisi_organisasi')->count() === 0) {
            DB::table('divisi_organisasi')->insert([
                [
                    'code' => 'dekanat',
                    'name' => 'Pimpinan Fakultas (Dekanat)',
                    'task_description' => 'Memimpin penyelenggaraan pendidikan, penelitian, pengabdian kepada masyarakat, dan tata kelola fakultas.',
                    'tier_level' => 1,
                    'parent_division_code' => null,
                    'parent_slot_code' => null,
                    'theme_color' => 'amber',
                    'sort_order' => 1,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'code' => 'program-studi',
                    'name' => 'Pengelola Program Studi',
                    'task_description' => 'Mengelola kurikulum, perkuliahan, penjaminan mutu, dan bimbingan akademik pada lima program sarjana.',
                    'tier_level' => 2,
                    'parent_division_code' => 'dekanat',
                    'parent_slot_code' => 'wd-1',
                    'theme_color' => 'blue',
                    'sort_order' => 2,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'code' => 'laboratorium',
                    'name' => 'Unit Laboratorium',
                    'task_description' => 'Menunjang praktikum, riset dosen dan mahasiswa, serta pemeliharaan sarana laboratorium sains dan teknologi.',
                    'tier_level' => 2,
                    'parent_division_code' => 'dekanat',
                    'parent_slot_code' => 'wd-1',
                    'theme_color' => 'rose',
                    'sort_order' => 3,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'code' => 'tata-usaha',
                    'name' => 'Subbagian Tata Usaha & Layanan',
                    'task_description' => 'Menyelenggarakan layanan administrasi akademik, umum, keuangan, dan kepegawaian fakultas.',
                    'tier_level' => 2,
                    'parent_division_code' => 'dekanat',
                    'parent_slot_code' => 'wd-2',
                    'theme_color' => 'violet',
                    'sort_order' => 4,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'code' => 'jabatan-fungsional',
                    'name' => 'Kelompok Jabatan Fungsional Dosen',
                    'task_description' => 'Melaksanakan tridarma perguruan tinggi sesuai bidang keilmuan masing-masing program studi.',
                    'tier_level' => 2,
                    'parent_division_code' => 'dekanat',
                    'parent_slot_code' => 'dekan',
                    'theme_color' => 'amber',
                    'sort_order' => 5,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }

        if (DB::table('jabatan_organisasi')->count() === 0) {
            DB::table('jabatan_organisasi')->insert([
                [
                    'slot_code' => 'dekan',
                    'title' => 'Dekan Fakultas Sains dan Teknologi',
                    'short_title' => 'Dekan',
                    'tier_level' => 1,
                    'division_code' => 'dekanat',
                    'branch' => 'dekan',
                    'parent_slot_code' => null,
                    'study_program' => null,
                    'prodi_role' => null,
                    'holder_name' => 'Prof. Dr. H. Hidayatullah, M.Pd.',
                    'holder_unit_detail' => 'Dekanat FST',
                    'sort_order' => 1,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'wd-1',
                    'title' => 'Wakil Dekan Bidang Akademik dan Kemahasiswaan',
                    'short_title' => 'Wakil Dekan I',
                    'tier_level' => 1,
                    'division_code' => 'dekanat',
                    'branch' => 'wakil-dekan',
                    'parent_slot_code' => 'dekan',
                    'study_program' => null,
                    'prodi_role' => null,
                    'holder_name' => 'Dr. Asep Saefurrohman, M.Si.',
                    'holder_unit_detail' => 'Bidang Akademik & Kemahasiswaan',
                    'sort_order' => 2,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'wd-2',
                    'title' => 'Wakil Dekan Bidang Administrasi Umum, Perencanaan & Keuangan',
                    'short_title' => 'Wakil Dekan II',
                    'tier_level' => 1,
                    'division_code' => 'dekanat',
                    'branch' => 'wakil-dekan',
                    'parent_slot_code' => 'dekan',
                    'study_program' => null,
                    'prodi_role' => null,
                    'holder_name' => 'Dr. Hj. Fitri Hilmiyati, M.Ed.',
                    'holder_unit_detail' => 'Bidang Administrasi Umum & Keuangan',
                    'sort_order' => 3,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'kaprodi-matematika',
                    'title' => 'Ketua Program Studi Matematika',
                    'short_title' => 'Kaprodi Matematika',
                    'tier_level' => 2,
                    'division_code' => 'program-studi',
                    'branch' => 'prodi',
                    'parent_slot_code' => 'wd-1',
                    'study_program' => 'Matematika',
                    'prodi_role' => 'Ketua',
                    'holder_name' => null,
                    'holder_unit_detail' => 'Program Studi Matematika',
                    'sort_order' => 4,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'kaprodi-kimia',
                    'title' => 'Ketua Program Studi Kimia',
                    'short_title' => 'Kaprodi Kimia',
                    'tier_level' => 2,
                    'division_code' => 'program-studi',
                    'branch' => 'prodi',
                    'parent_slot_code' => 'wd-1',
                    'study_program' => 'Kimia',
                    'prodi_role' => 'Ketua',
                    'holder_name' => null,
                    'holder_unit_detail' => 'Program Studi Kimia',
                    'sort_order' => 5,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'kaprodi-biologi',
                    'title' => 'Ketua Program Studi Biologi',
                    'short_title' => 'Kaprodi Biologi',
                    'tier_level' => 2,
                    'division_code' => 'program-studi',
                    'branch' => 'prodi',
                    'parent_slot_code' => 'wd-1',
                    'study_program' => 'Biologi',
                    'prodi_role' => 'Ketua',
                    'holder_name' => null,
                    'holder_unit_detail' => 'Program Studi Biologi',
                    'sort_order' => 6,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'kaprodi-fisika',
                    'title' => 'Ketua Program Studi Fisika',
                    'short_title' => 'Kaprodi Fisika',
                    'tier_level' => 2,
                    'division_code' => 'program-studi',
                    'branch' => 'prodi',
                    'parent_slot_code' => 'wd-1',
                    'study_program' => 'Fisika',
                    'prodi_role' => 'Ketua',
                    'holder_name' => null,
                    'holder_unit_detail' => 'Program Studi Fisika',
                    'sort_order' => 7,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'kaprodi-informatika',
                    'title' => 'Ketua Program Studi Informatika',
                    'short_title' => 'Kaprodi Informatika',
                    'tier_level' => 2,
                    'division_code' => 'program-studi',
                    'branch' => 'prodi',
                    'parent_slot_code' => 'wd-1',
                    'study_program' => 'Informatika',
                    'prodi_role' => 'Ketua',
                    'holder_name' => null,
                    'holder_unit_detail' => 'Program Studi Informatika',
                    'sort_order' => 8,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'slot_code' => 'kasubbag-umum',
                    'title' => 'Kepala Subbagian Tata Usaha & Umum',
                    'short_title' => 'Kasubbag TU',
                    'tier_level' => 2,
                    'division_code' => 'tata-usaha',
                    'branch' => 'tata-usaha',
                    'parent_slot_code' => 'wd-2',
                    'study_program' => null,
                    'prodi_role' => null,
                    'holder_name' => null,
                    'holder_unit_detail' => 'Subbagian Tata Usaha & Umum',
                    'sort_order' => 9,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('jabatan_organisasi');
        Schema::dropIfExists('divisi_organisasi');
        Schema::dropIfExists('alumni');
        Schema::dropIfExists('kategori_konten');
    }
};
