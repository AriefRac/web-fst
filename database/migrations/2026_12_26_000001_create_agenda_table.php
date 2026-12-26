<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agenda', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->string('slug', 255)->unique();
            $table->string('category', 100)->default('Agenda');
            $table->timestamp('starts_at')->index();
            $table->timestamp('ends_at')->index();
            $table->string('location_type', 20)->default('offline');
            $table->string('venue', 255)->nullable();
            $table->string('venue_en', 255)->nullable();
            $table->string('execution_status', 30)->default('scheduled')->index();
            $table->string('speaker', 255)->nullable();
            $table->string('organizer', 255)->default('Fakultas Sains dan Teknologi');
            $table->string('organizer_en', 255)->nullable();
            $table->text('description');
            $table->text('description_en')->nullable();
            $table->string('registration_url', 512)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        // Hapus banner slide ke-3 statis (Picsum/Agenda lama) karena slide 3 kini dinamis dari tabel agenda
        if (Schema::hasTable('banner_beranda')) {
            DB::table('banner_beranda')
                ->where('sort_order', 3)
                ->where('cta_url', '/agenda')
                ->delete();
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('agenda');
    }
};
