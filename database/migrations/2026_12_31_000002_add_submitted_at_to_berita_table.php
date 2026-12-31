<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('berita')) {
            return;
        }

        if (! Schema::hasColumn('berita', 'submitted_at')) {
            Schema::table('berita', function (Blueprint $table): void {
                $table->timestamp('submitted_at')->nullable()->index()->after('status');
            });
        }

        DB::table('berita')
            ->where('status', 'menunggu_tinjauan')
            ->whereNull('submitted_at')
            ->update(['submitted_at' => DB::raw('updated_at')]);
    }

    public function down(): void
    {
        if (Schema::hasTable('berita') && Schema::hasColumn('berita', 'submitted_at')) {
            Schema::table('berita', function (Blueprint $table): void {
                $table->dropColumn('submitted_at');
            });
        }
    }
};
