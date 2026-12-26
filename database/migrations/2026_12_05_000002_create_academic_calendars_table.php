<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kalender_akademik', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->string('gdrive_url', 512);
            $table->timestamps();
        });

        DB::table('kalender_akademik')->insert([
            'title' => 'Kalender Akademik Fakultas Sains dan Teknologi',
            'description' => 'Jadwal resmi kegiatan akademik, perkuliahan, ujian, dan libur akademik Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten.',
            'gdrive_url' => 'https://drive.google.com/file/d/1AD9T6rFLkq2XgqSAqdVn0vCC9z5EmYW_/view',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('kalender_akademik');
    }
};
