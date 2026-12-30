<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('akreditasi_prodi')) {
            return;
        }

        Schema::table('akreditasi_prodi', function (Blueprint $table) {
            if (! Schema::hasColumn('akreditasi_prodi', 'study_program_id')) {
                $table->foreignId('study_program_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('program_studi')
                    ->cascadeOnDelete();
            }

            $table->string('degree', 20)->nullable()->change();
            $table->string('accreditation', 50)->nullable()->change();
            $table->string('valid_until', 100)->nullable()->change();
        });

        if (Schema::hasTable('program_studi')) {
            $programs = DB::table('program_studi')->orderBy('sort_order')->orderBy('id')->get();
            foreach ($programs as $sp) {
                $existing = DB::table('akreditasi_prodi')
                    ->where('study_program_id', $sp->id)
                    ->orWhere('study_program', $sp->name)
                    ->first();

                if ($existing) {
                    DB::table('akreditasi_prodi')
                        ->where('id', $existing->id)
                        ->update([
                            'study_program_id' => $sp->id,
                            'study_program' => $sp->name,
                        ]);
                } else {
                    DB::table('akreditasi_prodi')->insert([
                        'study_program_id' => $sp->id,
                        'study_program' => $sp->name,
                        'degree' => null,
                        'accreditation' => null,
                        'valid_until' => null,
                        'decree_number' => null,
                        'issuer' => null,
                        'certificate_url' => null,
                        'sort_order' => $sp->sort_order,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('akreditasi_prodi') && Schema::hasColumn('akreditasi_prodi', 'study_program_id')) {
            Schema::table('akreditasi_prodi', function (Blueprint $table) {
                $table->dropConstrainedForeignId('study_program_id');
            });
        }
    }
};
