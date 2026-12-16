<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_portals', function (Blueprint $table) {
            $table->id();
            $table->string('name', 255);
            $table->string('name_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->string('url', 512);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('service_flows', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('step');
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('administrative_services', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->json('requirements');
            $table->json('requirements_en')->nullable();
            $table->string('target_url', 512)->nullable();
            $table->boolean('is_external')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('quality_assurance_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->string('cycle_label', 255);
            $table->string('cycle_label_en', 255)->nullable();
            $table->string('audit_label', 255);
            $table->string('audit_label_en', 255)->nullable();
            $table->string('achievement_value', 50);
            $table->string('achievement_label', 255);
            $table->string('achievement_label_en', 255)->nullable();
            $table->string('achievement_period', 255);
            $table->string('achievement_period_en', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('quality_standards', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->string('document_path', 512)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();

        DB::table('service_portals')->insert([
            [
                'name' => 'Neo-SIAKAD UIN Banten',
                'name_en' => 'Neo-SIAKAD UIN Banten',
                'description' => 'Sistem Informasi Akademik untuk pengisian KRS, KHS, jadwal kuliah, dan transkrip nilai mahasiswa.',
                'description_en' => 'Academic Information System for course registration (KRS), grade reports (KHS), schedules, and academic transcripts.',
                'url' => 'https://neosiakad.uinbanten.ac.id',
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'PMB Mandiri UIN Banten',
                'name_en' => 'PMB Mandiri UIN Banten',
                'description' => 'Portal pendaftaran penerimaan mahasiswa baru jalur mandiri dan informasi program studi FST.',
                'description_en' => 'New student admissions portal for independent track registration and FST study program information.',
                'url' => 'https://pmb.uinbanten.ac.id/',
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'Perpustakaan Digital UIN',
                'name_en' => 'UIN Digital Library',
                'description' => 'Akses repository skripsi, jurnal ilmiah, dan e-book perpustakaan pusat universitas.',
                'description_en' => 'Access to thesis repositories, scientific journals, and university central e-books.',
                'url' => 'https://pustaka.uinbanten.ac.id',
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        DB::table('service_flows')->insert([
            [
                'step' => 1,
                'title' => 'Pengajuan & Unggah Berkas',
                'title_en' => 'Application & Document Upload',
                'description' => 'Pemohon mengisi formulir online dan mengunggah dokumen persyaratan dalam format PDF/JPG yang jelas.',
                'description_en' => 'Applicants complete the online form and upload clear PDF/JPG copies of required documents.',
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'step' => 2,
                'title' => 'Verifikasi Staf Tata Usaha',
                'title_en' => 'Administrative Verification',
                'description' => 'Petugas Subbagian Layanan Akademik memverifikasi keabsahan data dan kelengkapan dokumen persyaratan.',
                'description_en' => 'Academic Service Subdivision officers verify data validity and document completeness.',
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'step' => 3,
                'title' => 'Tanda Tangan Pimpinan',
                'title_en' => 'Leadership Approval',
                'description' => 'Penerbitan surat resmi dengan tanda tangan elektronik (TTE) Dekan / Wakil Dekan atau stempel basah fakultas.',
                'description_en' => 'Official letter issuance with electronic signature (TTE) or wet stamp from the Dean / Vice Dean.',
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'step' => 4,
                'title' => 'Surat Terbit & Diterima',
                'title_en' => 'Document Issued & Delivered',
                'description' => 'Dokumen digital dikirimkan langsung ke email pemohon, atau berkas fisik dapat diambil di Front Desk TU FST.',
                'description_en' => 'Digital documents are emailed directly to the applicant, or physical copies can be picked up at the FST Front Desk.',
                'sort_order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        DB::table('administrative_services')->insert([
            [
                'slug' => 'surat-aktif-kuliah',
                'title' => 'Surat Keterangan Aktif Kuliah',
                'title_en' => 'Certificate of Active Enrollment',
                'description' => 'Layanan penerbitan surat resmi yang menyatakan mahasiswa aktif terdaftar pada semester berjalan untuk keperluan beasiswa, tunjangan gaji orang tua, atau BPJS.',
                'description_en' => 'Issuance of an official statement certifying active student status in the current semester for scholarships, parental allowances, or health insurance (BPJS).',
                'requirements' => json_encode([
                    'Bukti pembayaran UKT semester berjalan',
                    'Kartu Rencana Studi (KRS) yang telah divalidasi pembimbing akademik',
                    'Kartu Tanda Mahasiswa (KTM) aktif',
                ], JSON_UNESCAPED_UNICODE),
                'requirements_en' => json_encode([
                    'Proof of current semester tuition (UKT) payment',
                    'Course Registration Form (KRS) validated by Academic Advisor',
                    'Active Student ID Card (KTM)',
                ], JSON_UNESCAPED_UNICODE),
                'target_url' => 'https://forms.gle/layanan-aktif-kuliah-fst',
                'is_external' => true,
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'surat-izin-penelitian',
                'title' => 'Surat Pengantar Izin Penelitian & Observasi',
                'title_en' => 'Research & Observation Permit Letter',
                'description' => 'Surat permohonan izin pengambilan data penelitian skripsi/tugas akhir atau observasi mata kuliah ke instansi/lembaga mitra.',
                'description_en' => 'Official permission letter to collect thesis research data or conduct course observations at partner institutions.',
                'requirements' => json_encode([
                    'Proposal penelitian yang telah disetujui Dosen Pembimbing',
                    'Nama instansi tujuan, alamat lengkap, dan narahubung instansi',
                    'KRS yang memuat mata kuliah Skripsi / Metodologi Penelitian',
                ], JSON_UNESCAPED_UNICODE),
                'requirements_en' => json_encode([
                    'Research proposal approved by thesis supervisor',
                    'Target institution name, complete address, and contact person',
                    'KRS listing Thesis / Research Methodology course',
                ], JSON_UNESCAPED_UNICODE),
                'target_url' => 'https://forms.gle/izin-penelitian-fst',
                'is_external' => true,
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'surat-pengantar-magang',
                'title' => 'Surat Pengantar Kerja Praktik (KP) & Magang MBKM',
                'title_en' => 'Internship & MBKM Placement Recommendation',
                'description' => 'Surat rekomendasi fakultas untuk mahasiswa yang mengajukan magang atau kerja praktik di perusahaan industri dan instansi pemerintah.',
                'description_en' => 'Faculty recommendation letter for students applying for industrial internships or government placements.',
                'requirements' => json_encode([
                    'Telah menempuh minimal 80 SKS',
                    'Formulir pendaftaran KP yang disetujui Ketua Program Studi',
                    'Profil perusahaan/instansi yang dituju',
                ], JSON_UNESCAPED_UNICODE),
                'requirements_en' => json_encode([
                    'Completed a minimum of 80 credits (SKS)',
                    'Internship application form approved by Head of Study Program',
                    'Profile of the target company or institution',
                ], JSON_UNESCAPED_UNICODE),
                'target_url' => 'https://forms.gle/magang-mbkm-fst',
                'is_external' => true,
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'legalisir-ijazah-digital',
                'title' => 'Legalisir Ijazah & Transkrip Nilai (Online / Offline)',
                'title_en' => 'Diploma & Transcript Legalization',
                'description' => 'Pengesahan fotokopi ijazah dan transkrip nilai alumni oleh pejabat berwenang Dekanat FST untuk keperluan melamar kerja atau studi lanjut.',
                'description_en' => 'Certification of diploma and academic transcript copies by authorized FST Deanery officials for employment or further studies.',
                'requirements' => json_encode([
                    'Scan ijazah dan transkrip nilai asli berwarna (resolusi tinggi)',
                    'Bukti bebas tanggungan perpustakaan dan fakultas',
                    'Alamat pengiriman pos (jika memilih opsi pengiriman berkas)',
                ], JSON_UNESCAPED_UNICODE),
                'requirements_en' => json_encode([
                    'High-resolution color scan of original diploma and transcript',
                    'Library and faculty clearance certificate',
                    'Mailing address (if selecting courier delivery)',
                ], JSON_UNESCAPED_UNICODE),
                'target_url' => 'https://forms.gle/legalisir-alumni-fst',
                'is_external' => true,
                'sort_order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'pengajuan-cuti-akademik',
                'title' => 'Permohonan Cuti Akademik',
                'title_en' => 'Academic Leave Application',
                'description' => 'Pengajuan penghentian studi sementara dengan alasan tertentu (kesehatan, pekerjaan, dll.) tanpa kehilangan status kemahasiswaan.',
                'description_en' => 'Application for temporary leave of absence for valid reasons (health, employment, etc.) without forfeiting student status.',
                'requirements' => json_encode([
                    'Telah menempuh minimal 2 semester berturut-turut',
                    'Surat permohonan yang ditandatangani orang tua / wali',
                    'Surat persetujuan Dosen Penasihat Akademik dan Ketua Prodi',
                ], JSON_UNESCAPED_UNICODE),
                'requirements_en' => json_encode([
                    'Completed at least 2 consecutive semesters',
                    'Application letter signed by parent or guardian',
                    'Approval from Academic Advisor and Head of Study Program',
                ], JSON_UNESCAPED_UNICODE),
                'target_url' => 'https://forms.gle/cuti-akademik-fst',
                'is_external' => true,
                'sort_order' => 5,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'peminjaman-lab-sarana',
                'title' => 'Izin Penggunaan Laboratorium & Fasilitas FST',
                'title_en' => 'Laboratory & Facility Usage Permit',
                'description' => 'Permohonan izin pemakaian ruang laboratorium, peralatan riset presisi, atau auditorium FST di luar jadwal perkuliahan reguler.',
                'description_en' => 'Permit request for using laboratory rooms, precision research equipment, or the FST auditorium outside regular class hours.',
                'requirements' => json_encode([
                    'Proposal kegiatan / jadwal eksperimen riset yang disetujui dosen pembimbing',
                    'Surat rekomendasi Kepala Laboratorium terkait',
                    'Komitmen menaati SOP K3 keselamatan kerja laboratorium',
                ], JSON_UNESCAPED_UNICODE),
                'requirements_en' => json_encode([
                    'Activity proposal or research schedule approved by supervisor',
                    'Recommendation letter from the relevant Head of Laboratory',
                    'Commitment to comply with laboratory HSE safety SOPs',
                ], JSON_UNESCAPED_UNICODE),
                'target_url' => 'https://forms.gle/peminjaman-sarana-fst',
                'is_external' => true,
                'sort_order' => 6,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        DB::table('quality_assurance_profiles')->insert([
            'title' => 'Sistem Penjaminan Mutu Internal (SPMI)',
            'title_en' => 'Internal Quality Assurance System (SPMI)',
            'description' => 'Gugus Penjaminan Mutu FST memastikan siklus penetapan, pelaksanaan, evaluasi, pengendalian, dan peningkatan (PPEPP) standar pendidikan tinggi berjalan secara konsisten di seluruh program studi.',
            'description_en' => 'The FST Quality Assurance Unit ensures that the PPEPP cycle (Setting, Implementation, Evaluation, Control, and Improvement) of higher education standards operates consistently across every study program.',
            'cycle_label' => 'Siklus PPEPP Aktif',
            'cycle_label_en' => 'Active PPEPP Cycle',
            'audit_label' => 'Audit Mutu Internal (AMI) Tahunan',
            'audit_label_en' => 'Annual Internal Quality Audit (AMI)',
            'achievement_value' => '98.2%',
            'achievement_label' => 'Ketercapaian Standar SPMI',
            'achievement_label_en' => 'SPMI Standard Achievement',
            'achievement_period' => 'Berdasarkan hasil AMI Periode 2025/2026',
            'achievement_period_en' => 'Based on 2025/2026 AMI Audit Results',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        DB::table('quality_standards')->insert([
            [
                'title' => 'Standar Mutu Pendidikan & Kurikulum',
                'title_en' => 'Education & Curriculum Quality Standard',
                'description' => 'Pedoman pelaksanaan kurikulum berbasis Outcome-Based Education (OBE), RPS terstandar, dan evaluasi hasil belajar.',
                'description_en' => 'Guidelines for Outcome-Based Education (OBE) curriculum implementation, standardized syllabi (RPS), and learning assessment.',
                'document_path' => null,
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Standar Mutu Penelitian & Publikasi',
                'title_en' => 'Research & Publication Quality Standard',
                'description' => 'Panduan tata kelola hibah riset fakultas, etika penelitian, dan insentif publikasi internasional bereputasi.',
                'description_en' => 'Governance guidelines for faculty research grants, research ethics, and reputable international publication incentives.',
                'document_path' => null,
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Standar Pelayanan Minimum (SPM) Tata Usaha',
                'title_en' => 'Administrative Minimum Service Standard (SPM)',
                'description' => 'Batas waktu respon layanan administrasi mahasiswa, kepastian prosedur, dan transparansi proses perizinan.',
                'description_en' => 'Student administrative service turnaround SLAs, procedural certainty, and licensing transparency.',
                'document_path' => null,
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Laporan Survei Indeks Kepuasan Layanan 2026',
                'title_en' => 'Service Satisfaction Index Survey Report 2026',
                'description' => 'Hasil rekapitulasi penilaian kepuasan mahasiswa dan dosen terhadap sarana, pembelajaran, dan layanan birokrasi.',
                'description_en' => 'Summary of student and lecturer satisfaction evaluations regarding facilities, teaching, and administrative services.',
                'document_path' => null,
                'sort_order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('quality_standards');
        Schema::dropIfExists('quality_assurance_profiles');
        Schema::dropIfExists('administrative_services');
        Schema::dropIfExists('service_flows');
        Schema::dropIfExists('service_portals');
    }
};
