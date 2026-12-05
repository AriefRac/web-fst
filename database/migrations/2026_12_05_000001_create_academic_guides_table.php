<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_guides', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->string('gdrive_url', 512);
            $table->timestamps();
        });

        DB::table('academic_guides')->insert([
            'title' => 'Pedoman Akademik Fakultas Sains dan Teknologi',
            'description' => 'Dokumen resmi pedoman penyelenggaraan pendidikan, kurikulum, evaluasi studi, dan tata tertib akademik Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            'gdrive_url' => 'https://drive.google.com/file/d/1mk-ThAU92hxXJdrcBSbiWbB0HfOmDvIU/view',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_guides');
    }
};
