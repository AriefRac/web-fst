<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('pengumuman') && ! Schema::hasColumn('pengumuman', 'thumbnail_path')) {
            Schema::table('pengumuman', function (Blueprint $table): void {
                $table->string('thumbnail_path', 512)->nullable()->after('attachment_size');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengumuman') && Schema::hasColumn('pengumuman', 'thumbnail_path')) {
            Schema::table('pengumuman', function (Blueprint $table): void {
                $table->dropColumn('thumbnail_path');
            });
        }
    }
};
