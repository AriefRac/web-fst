<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('dokumen') && ! Schema::hasColumn('dokumen', 'file_name')) {
            Schema::table('dokumen', function (Blueprint $table): void {
                $table->string('file_name')->nullable()->after('file_path');
            });
        }

        if (Schema::hasTable('standar_mutu') && ! Schema::hasColumn('standar_mutu', 'document_name')) {
            Schema::table('standar_mutu', function (Blueprint $table): void {
                $table->string('document_name')->nullable()->after('document_path');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('dokumen') && Schema::hasColumn('dokumen', 'file_name')) {
            Schema::table('dokumen', function (Blueprint $table): void {
                $table->dropColumn('file_name');
            });
        }

        if (Schema::hasTable('standar_mutu') && Schema::hasColumn('standar_mutu', 'document_name')) {
            Schema::table('standar_mutu', function (Blueprint $table): void {
                $table->dropColumn('document_name');
            });
        }
    }
};
