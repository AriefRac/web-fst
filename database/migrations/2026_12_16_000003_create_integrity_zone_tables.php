<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('integrity_zone_charters', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('content');
            $table->text('content_en')->nullable();
            $table->string('signatory', 255);
            $table->string('signatory_en', 255)->nullable();
            $table->string('document_path', 512)->nullable();
            $table->timestamps();
        });

        Schema::create('integrity_zone_pillars', function (Blueprint $table) {
            $table->id();
            $table->string('number', 10);
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();

        DB::table('integrity_zone_charters')->insert([
            'title' => 'Maklumat Pelayanan Fakultas Sains dan Teknologi',
            'title_en' => 'Public Service Charter – Faculty of Science and Technology',
            'content' => 'Dengan ini, kami pimpinan dan seluruh civitas akademika Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten menyatakan sanggup menyelenggarakan pelayanan publik sesuai standar pelayanan yang telah ditetapkan, dan apabila tidak menepati janji ini, kami siap menerima sanksi sesuai ketentuan peraturan perundang-undangan.',
            'content_en' => 'We, the leadership and entire academic community of the Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten, hereby pledge to deliver public services in accordance with established service standards, and should we fail to uphold this commitment, we stand ready to accept sanctions pursuant to applicable laws and regulations.',
            'signatory' => 'Dekan & Jajaran Pimpinan FST UIN Banten',
            'signatory_en' => 'Dean & Leadership Board, FST UIN Banten',
            'document_path' => null,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        DB::table('integrity_zone_pillars')->insert([
            [
                'number' => '01',
                'title' => 'Manajemen Perubahan',
                'title_en' => 'Change Management',
                'description' => 'Membangun budaya kerja profesional, disiplin, berintegritas tinggi, dan responsif terhadap kebutuhan civitas akademika.',
                'description_en' => 'Building a professional, disciplined, high-integrity, and responsive work culture for the academic community.',
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'number' => '02',
                'title' => 'Penataan Tatalaksana',
                'title_en' => 'Governance & Workflow Restructuring',
                'description' => 'Digitalisasi seluruh alur birokrasi, penerapan e-office persuratan, dan penyederhanaan Standard Operating Procedure (SOP).',
                'description_en' => 'Digitizing administrative workflows, implementing e-office correspondence, and streamlining Standard Operating Procedures (SOPs).',
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'number' => '03',
                'title' => 'Penataan Sistem Manajemen SDM',
                'title_en' => 'Human Resource System Management',
                'description' => 'Pengembangan kompetensi tenaga kependidikan dan dosen berbasis kinerja, reward & punishment yang transparan.',
                'description_en' => 'Performance-based competency development for faculty and staff with transparent reward and accountability mechanisms.',
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'number' => '04',
                'title' => 'Penguatan Akuntabilitas',
                'title_en' => 'Strengthening Accountability',
                'description' => 'Penyusunan laporan kinerja yang terukur, pelaporan target capaian berkala, dan transparansi anggaran berbasis DIPA.',
                'description_en' => 'Structured performance reporting, periodic target tracking, and DIPA-based budget transparency.',
                'sort_order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'number' => '05',
                'title' => 'Penguatan Pengawasan (Anti-Pungli)',
                'title_en' => 'Supervision & Anti-Extortion',
                'description' => 'Penerapan Whistleblowing System (WBS), pengendalian gratifikasi, dan monitoring ketat terhadap potensi pungli.',
                'description_en' => 'Implementing the Whistleblowing System (WBS), gratuity control, and strict monitoring against extortion.',
                'sort_order' => 5,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'number' => '06',
                'title' => 'Peningkatan Kualitas Pelayanan Publik',
                'title_en' => 'Public Service Quality Enhancement',
                'description' => 'Penyediaan fasilitas pelayanan terpadu satu pintu (PTSP), ruang laktasi, akses disabilitas, dan survei kepuasan real-time.',
                'description_en' => 'Providing One-Stop Integrated Services (PTSP), lactation rooms, disability-friendly access, and real-time satisfaction surveys.',
                'sort_order' => 6,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('integrity_zone_pillars');
        Schema::dropIfExists('integrity_zone_charters');
    }
};
