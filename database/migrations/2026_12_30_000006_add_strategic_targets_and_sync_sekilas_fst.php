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

        if (! Schema::hasColumn('pengaturan_situs', 'about_strategic_targets')) {
            Schema::table('pengaturan_situs', function (Blueprint $table) {
                $table->json('about_strategic_targets')->nullable()->after('about_timeline');
            });
        }

        $defaultObjectives = [
            'Tercapainya lulusan yang unggul pada bidang sains dan teknologi dengan terintegrasi pada nilai-nilai keislaman yang berkualitas dan berwawasan global.',
            'Terlaksananya penelitian yang inovatif dan integratif pada bidang sains dan teknologi dengan terintegrasi pada nilai-nilai keislaman yang berkualitas.',
            'Terlaksananya pengabdian kepada masyarakat dengan transformasi masyarakat pada bidang sains dan teknologi dengan terintegrasi pada nilai-nilai keislaman.',
            'Terwujudnya kerjasama yang produktif dan keberlanjutan dengan lembaga baik di dalam negeri maupun di luar negeri dalam kegiatan tri dharma perguruan tinggi.',
            'Terwujudnya tata kelola good university governance.',
        ];

        $defaultTimeline = [
            ['year' => '2017', 'title' => 'Mandat perluasan keilmuan UIN SMH Banten (Perpres No. 39/2017)', 'description' => ''],
            ['year' => '2018', 'title' => 'Izin operasional Prodi Fisika & Biologi (27 Desember 2018)', 'description' => ''],
            ['year' => '2019', 'title' => 'Pendirian Fakultas Sains (PMA No. 39/2019) & PMB perdana', 'description' => ''],
            ['year' => '2020', 'title' => 'Pelantikan pimpinan perdana Fakultas Sains (5 Februari 2020)', 'description' => ''],
            ['year' => '2021', 'title' => 'Kepemimpinan periode 2021–2025 (SK Rektor No. 874/2021)', 'description' => ''],
            ['year' => '2023', 'title' => 'Penambahan 3 prodi baru: Informatika, Matematika & Kimia', 'description' => ''],
            ['year' => '2025', 'title' => 'Pembaruan pimpinan fakultas (SK Rektor No. 383/2025)', 'description' => ''],
        ];

        $defaultStrategicTargets = [
            'Lulusan yang kompetitif dan berdaya saing dalam bidang sains dan teknologi.',
            'Akreditasi nasional dengan kriteria unggul, serta melaksanakan persiapan akreditasi internasional.',
            'Pendidikan kualitas global/internasional. Peningkatan atmosfer akademik untuk menghasilkan lulusan berdaya saing, berkarakter, bermartabat, berjiwa kepeloporan dan memiliki integritas.',
            'Penelitian dan pengabdian kepada masyarakat sebagai penguatan Fakultas Sains UIN SMH Banten dalam mendukung UIN SMH Banten unggul dalam integrasi keilmuan berwawasan global.',
            'Kolaborasi industri. Peningkatan peran kepeloporan Fakultas Sains UIN SMH Banten dalam memberikan kontribusi terbaik bagi bangsa dan negara.',
            'Manajemen islami dan modern/inovasi dalam pengelolaan Pendidikan dengan kampus merdeka.',
            'Peningkatan efektivitas sistem dan operasi pengelolaan organisasi dan kapasitas layanan kelembagaan.',
            'Sumber daya produktif. Peningkatan produktivitas sumber daya insani yang mampu berkarya di tingkat nasional dan internasional, penguatan kapasitas sarana dan prasarana, dan peningkatan sumber serta kapasitas pendanaan.',
        ];

        $rows = DB::table('pengaturan_situs')->get();
        foreach ($rows as $row) {
            $updates = [];

            if (empty($row->about_strategic_targets)) {
                $updates['about_strategic_targets'] = json_encode($defaultStrategicTargets);
            }

            $existingTimeline = json_decode((string) ($row->about_timeline ?? '[]'), true);
            if (
                is_array($existingTimeline)
                && count($existingTimeline) === 3
                && (($existingTimeline[0]['title'] ?? '') === 'Transformasi IAIN menjadi UIN SMH Banten')
            ) {
                $updates['about_timeline'] = json_encode($defaultTimeline);
            }

            $existingObjectives = json_decode((string) ($row->about_objectives ?? '[]'), true);
            if (
                is_array($existingObjectives)
                && count($existingObjectives) === 3
                && (($existingObjectives[0] ?? '') === 'Menghasilkan lulusan yang kompeten, berintegritas, dan adaptif terhadap perkembangan teknologi.')
            ) {
                $updates['about_objectives'] = json_encode($defaultObjectives);
            }

            if ($updates !== []) {
                DB::table('pengaturan_situs')
                    ->where('id', $row->id)
                    ->update($updates);
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengaturan_situs') && Schema::hasColumn('pengaturan_situs', 'about_strategic_targets')) {
            Schema::table('pengaturan_situs', function (Blueprint $table) {
                $table->dropColumn('about_strategic_targets');
            });
        }
    }
};
