<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('pengaturan_situs')) {
            Schema::table('pengaturan_situs', function (Blueprint $table): void {
                $table->string('dean_photo_path', 512)->nullable()->default(null)->change();
            });

            DB::table('pengaturan_situs')
                ->where('dean_photo_path', '/images/dekan.webp')
                ->update(['dean_photo_path' => null]);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengaturan_situs')) {
            Schema::table('pengaturan_situs', function (Blueprint $table): void {
                $table->string('dean_photo_path', 512)->default('/images/dekan.webp')->change();
            });
        }
    }
};
