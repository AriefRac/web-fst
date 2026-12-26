<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('banner_beranda', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->text('subtitle')->nullable();
            $table->text('subtitle_en')->nullable();
            $table->string('image_desktop', 512);
            $table->string('image_mobile', 512)->nullable();
            $table->string('image_fit', 20)->default('cover');
            $table->string('cta_label', 100)->nullable();
            $table->string('cta_label_en', 100)->nullable();
            $table->string('cta_url', 512)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();

        DB::table('banner_beranda')->insert([
            [
                'title' => 'Sains Unggul, Teknologi Inovatif, Berkarakter Islami',
                'title_en' => 'Excellent Science, Innovative Technology, Islamic Character',
                'subtitle' => 'Mencetak lulusan unggul berwawasan global melalui riset inovatif, pengabdian bernilai keislaman, kemitraan strategis, dan tata kelola unggul.',
                'subtitle_en' => 'Shaping globally minded graduates through innovative research, Islamic community service, strategic partnerships, and good governance.',
                'image_desktop' => '/images/hero/1.webp',
                'image_mobile' => null,
                'image_fit' => 'contain',
                'cta_label' => 'Jelajahi Program Studi',
                'cta_label_en' => 'Explore Study Programs',
                'cta_url' => '/program-studi',
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Seluruh Program Studi Terakreditasi Resmi Nasional',
                'title_en' => 'All Study Programs Nationally Accredited',
                'subtitle' => 'Lima program sarjana telah terakreditasi resmi secara nasional dengan komitmen peningkatan mutu berkelanjutan.',
                'subtitle_en' => 'Five undergraduate programs are officially nationally accredited with an ongoing commitment to quality improvement.',
                'image_desktop' => '/images/hero/2.webp',
                'image_mobile' => null,
                'image_fit' => 'contain',
                'cta_label' => 'Lihat Akreditasi',
                'cta_label_en' => 'View Accreditation',
                'cta_url' => '/akreditasi',
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Seminar Nasional Teknologi & Masyarakat',
                'title_en' => 'National Seminar on Technology & Society',
                'subtitle' => '5 Desember 2026 · Aula Utama Lt. 3 · Terbuka untuk umum',
                'subtitle_en' => 'December 5, 2026 · Main Hall 3rd Floor · Open to the public',
                'image_desktop' => 'https://picsum.photos/seed/fakultas-3/1920/800',
                'image_mobile' => null,
                'image_fit' => 'cover',
                'cta_label' => 'Lihat Agenda',
                'cta_label_en' => 'View Events',
                'cta_url' => '/agenda',
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('banner_beranda');
    }
};
