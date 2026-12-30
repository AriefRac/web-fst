<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('pengaturan_situs') && ! Schema::hasColumn('pengaturan_situs', 'org_chart_image_path')) {
            Schema::table('pengaturan_situs', function (Blueprint $table): void {
                $table->string('org_chart_image_path', 512)->nullable()->after('about_timeline');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengaturan_situs') && Schema::hasColumn('pengaturan_situs', 'org_chart_image_path')) {
            Schema::table('pengaturan_situs', function (Blueprint $table): void {
                $table->dropColumn('org_chart_image_path');
            });
        }
    }
};
