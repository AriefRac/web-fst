<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('berita')) {
            Schema::table('berita', function (Blueprint $table): void {
                $table->index(['status', 'published_at'], 'berita_status_published_idx');
            });
        }

        if (Schema::hasTable('pengumuman')) {
            Schema::table('pengumuman', function (Blueprint $table): void {
                $table->index(['is_active', 'is_pinned', 'published_at'], 'pengumuman_active_pinned_pub_idx');
                $table->index('category', 'pengumuman_category_idx');
            });
        }

        if (Schema::hasTable('dokumen')) {
            Schema::table('dokumen', function (Blueprint $table): void {
                $table->index(['is_active', 'published_at'], 'dokumen_active_published_idx');
                $table->index('category', 'dokumen_category_idx');
            });
        }

        if (Schema::hasTable('publikasi')) {
            Schema::table('publikasi', function (Blueprint $table): void {
                $table->index(['study_program_id', 'is_active', 'year'], 'publikasi_prodi_active_year_idx');
            });
        }

        if (Schema::hasTable('jurnal')) {
            Schema::table('jurnal', function (Blueprint $table): void {
                $table->index(['study_program_id', 'is_active'], 'jurnal_prodi_active_idx');
            });
        }

        if (Schema::hasTable('dosen')) {
            Schema::table('dosen', function (Blueprint $table): void {
                $table->index(['is_active', 'study_program', 'sort_order'], 'dosen_active_prodi_sort_idx');
            });
        }

        if (Schema::hasTable('alumni')) {
            Schema::table('alumni', function (Blueprint $table): void {
                $table->index(['is_active', 'sort_order'], 'alumni_active_sort_idx');
            });
        }

        if (Schema::hasTable('pengaduan')) {
            Schema::table('pengaduan', function (Blueprint $table): void {
                $table->index(['status', 'created_at'], 'pengaduan_status_created_idx');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('berita')) {
            Schema::table('berita', function (Blueprint $table): void {
                $table->dropIndex('berita_status_published_idx');
            });
        }

        if (Schema::hasTable('pengumuman')) {
            Schema::table('pengumuman', function (Blueprint $table): void {
                $table->dropIndex('pengumuman_active_pinned_pub_idx');
                $table->dropIndex('pengumuman_category_idx');
            });
        }

        if (Schema::hasTable('dokumen')) {
            Schema::table('dokumen', function (Blueprint $table): void {
                $table->dropIndex('dokumen_active_published_idx');
                $table->dropIndex('dokumen_category_idx');
            });
        }

        if (Schema::hasTable('publikasi')) {
            Schema::table('publikasi', function (Blueprint $table): void {
                $table->dropIndex('publikasi_prodi_active_year_idx');
            });
        }

        if (Schema::hasTable('jurnal')) {
            Schema::table('jurnal', function (Blueprint $table): void {
                $table->dropIndex('jurnal_prodi_active_idx');
            });
        }

        if (Schema::hasTable('dosen')) {
            Schema::table('dosen', function (Blueprint $table): void {
                $table->dropIndex('dosen_active_prodi_sort_idx');
            });
        }

        if (Schema::hasTable('alumni')) {
            Schema::table('alumni', function (Blueprint $table): void {
                $table->dropIndex('alumni_active_sort_idx');
            });
        }

        if (Schema::hasTable('pengaduan')) {
            Schema::table('pengaduan', function (Blueprint $table): void {
                $table->dropIndex('pengaduan_status_created_idx');
            });
        }
    }
};
