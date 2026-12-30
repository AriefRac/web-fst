<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('pengaturan_situs')) {
            return;
        }

        if (! Schema::hasColumn('pengaturan_situs', 'dean_lecturer_id')) {
            Schema::table('pengaturan_situs', function (Blueprint $table) {
                $table->foreignId('dean_lecturer_id')
                    ->nullable()
                    ->after('dean_name')
                    ->constrained('dosen')
                    ->nullOnDelete();
            });
        }

        if (Schema::hasTable('dosen')) {
            $setting = DB::table('pengaturan_situs')->first();
            if ($setting && ! empty($setting->dean_name) && empty($setting->dean_lecturer_id)) {
                $match = DB::table('dosen')
                    ->where('name', $setting->dean_name)
                    ->first();

                if (! $match) {
                    $cleanName = trim(preg_replace('/^(Prof\.|Dr\.|H\.|Hj\.)\s*/i', '', (string) $setting->dean_name) ?? '');
                    $baseName = trim(explode(',', $cleanName)[0] ?? '');
                    if ($baseName !== '') {
                        $match = DB::table('dosen')
                            ->where('name', 'like', '%'.$baseName.'%')
                            ->first();
                    }
                }

                if ($match) {
                    DB::table('pengaturan_situs')
                        ->where('id', $setting->id)
                        ->update(['dean_lecturer_id' => $match->id]);
                }
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengaturan_situs') && Schema::hasColumn('pengaturan_situs', 'dean_lecturer_id')) {
            Schema::table('pengaturan_situs', function (Blueprint $table) {
                $table->dropConstrainedForeignId('dean_lecturer_id');
            });
        }
    }
};
