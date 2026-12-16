<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('study_programs', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 100)->unique();
            $table->string('name', 150);
            $table->string('degree', 20)->default('S1');
            $table->string('accreditation', 50)->nullable();
            $table->text('description')->nullable();
            $table->string('cover_image', 512)->nullable();
            $table->string('logo', 512)->nullable();
            $table->string('href', 512);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('journals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('study_program_id')
                ->constrained('study_programs')
                ->cascadeOnDelete();
            $table->string('name', 255);
            $table->string('short_name', 100)->nullable();
            $table->text('description')->nullable();
            $table->string('issn_online', 50)->nullable();
            $table->string('issn_print', 50)->nullable();
            $table->string('sinta_rank', 50)->nullable();
            $table->string('frequency', 100)->nullable();
            $table->string('publisher', 255)->nullable();
            $table->string('ojs_url', 512)->nullable();
            $table->string('submission_url', 512)->nullable();
            $table->string('cover', 512)->nullable();
            $table->json('indexing')->nullable();
            $table->string('chief_editor', 255)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('publications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('study_program_id')
                ->constrained('study_programs')
                ->cascadeOnDelete();
            $table->string('title', 500);
            $table->json('authors');
            $table->string('journal_name', 255);
            $table->unsignedSmallInteger('year');
            $table->string('volume', 50)->nullable();
            $table->string('issue', 50)->nullable();
            $table->string('indexing', 100)->nullable();
            $table->string('doi', 255)->nullable();
            $table->string('doi_url', 512)->nullable();
            $table->text('abstract')->nullable();
            $table->string('pdf_url', 512)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();

        DB::table('study_programs')->insert([
            [
                'slug' => 'matematika',
                'name' => 'Matematika',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'description' => 'Mengembangkan fondasi matematika murni, komputasi, statistika, serta pemodelan analitis untuk pemecahan masalah sains dan industri.',
                'cover_image' => null,
                'logo' => null,
                'href' => 'https://matematika-uinbanten.id/',
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'kimia',
                'name' => 'Kimia',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'description' => 'Mempelajari struktur materi, sintesis senyawa, kimia analisis, dan riset laboratorium terapan berwawasan lingkungan dan halal.',
                'cover_image' => null,
                'logo' => null,
                'href' => 'https://kimia-uinbanten.id/',
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'biologi',
                'name' => 'Biologi',
                'degree' => 'S1',
                'accreditation' => 'Baik Sekali',
                'description' => 'Mengkaji keanekaragaman hayati, bioteknologi, ekologi, dan konservasi sumber daya alam melalui riset lapangan dan laboratorium.',
                'cover_image' => null,
                'logo' => null,
                'href' => 'https://biologi-v2.fsainsuinbanten.my.id/',
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'fisika',
                'name' => 'Fisika',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'description' => 'Mendalami fisika teoretis, material, instrumentasi, dan energi terbarukan untuk inovasi teknologi berbasis prinsip fisis.',
                'cover_image' => null,
                'logo' => null,
                'href' => 'https://fisika.fsainsuinbanten.my.id/',
                'sort_order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'informatika',
                'name' => 'Informatika',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'description' => 'Pendidikan bidang rekayasa perangkat lunak, kecerdasan buatan, sistem informasi, dan keamanan siber untuk solusi teknologi modern.',
                'cover_image' => null,
                'logo' => '/images/prodi/informatika.png',
                'href' => 'https://informatika.fsainsuinbanten.my.id/',
                'sort_order' => 5,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('publications');
        Schema::dropIfExists('journals');
        Schema::dropIfExists('study_programs');
    }
};
