<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('jabatan_organisasi')) {
            $hasType = Schema::hasColumn('jabatan_organisasi', 'holder_type');
            $hasId = Schema::hasColumn('jabatan_organisasi', 'holder_id');
            $hasIdx = Schema::hasIndex('jabatan_organisasi', 'jabatan_organisasi_holder_idx');

            if (! $hasType || ! $hasId || ! $hasIdx) {
                Schema::table('jabatan_organisasi', function (Blueprint $table) use ($hasType, $hasId, $hasIdx): void {
                    if (! $hasType) {
                        $table->string('holder_type', 20)->nullable()->after('prodi_role');
                    }
                    if (! $hasId) {
                        $table->unsignedBigInteger('holder_id')->nullable()->after('holder_type');
                    }
                    if (! $hasIdx) {
                        $table->index(['holder_type', 'holder_id'], 'jabatan_organisasi_holder_idx');
                    }
                });
            }
        }

        $now = now();

        if (Schema::hasTable('dosen') && DB::table('dosen')->count() === 0) {
            $jsonPath = database_path('seeders/data/initial_content.json');
            if (is_file($jsonPath)) {
                /** @var array<string, mixed> $payload */
                $payload = json_decode((string) file_get_contents($jsonPath), true, 512, JSON_THROW_ON_ERROR);
                /** @var list<array<string, mixed>> $lecturers */
                $lecturers = is_array($payload['lecturers'] ?? null) ? $payload['lecturers'] : [];

                $rows = [];
                foreach (array_values($lecturers) as $idx => $lecturer) {
                    $name = trim((string) ($lecturer['name'] ?? ''));
                    if ($name === '') {
                        continue;
                    }
                    $slug = trim((string) ($lecturer['slug'] ?? '')) ?: Str::slug($name);
                    $rows[] = [
                        'name' => $name,
                        'slug' => $slug,
                        'photo_path' => null,
                        'study_program' => (string) ($lecturer['studyProgram'] ?? 'Tenaga Pengajar'),
                        'functional_position' => (string) ($lecturer['functionalPosition'] ?? 'Lektor'),
                        'expertise' => json_encode($lecturer['expertise'] ?? [], JSON_UNESCAPED_UNICODE),
                        'education_history' => json_encode($lecturer['educationHistory'] ?? [], JSON_UNESCAPED_UNICODE),
                        'positions_held' => json_encode($lecturer['positionsHeld'] ?? [], JSON_UNESCAPED_UNICODE),
                        'sinta_url' => null,
                        'scholar_url' => null,
                        'scopus_url' => null,
                        'sort_order' => $idx + 1,
                        'is_active' => true,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }

                if ($rows !== []) {
                    DB::table('dosen')->insert($rows);
                }
            }
        }

        if (Schema::hasTable('tenaga_kependidikan') && DB::table('tenaga_kependidikan')->count() === 0) {
            $staffSeed = [
                ['name' => 'Lilis, S.E.', 'position' => 'Kepala Subbagian Tata Usaha & Umum', 'unit' => 'Subbagian Tata Usaha'],
                ['name' => 'M. Dzaky Alfawwaz, S.Si.', 'position' => 'Pranata Laboratorium Pendidikan', 'unit' => 'Unit Laboratorium'],
                ['name' => 'Mardianto, S.E.', 'position' => 'Penelaah Teknis Kebijakan', 'unit' => 'Subbagian Tata Usaha'],
                ['name' => 'Hendra Gunawan, S.Sos., M.Si.', 'position' => 'Penata Layanan Operasional', 'unit' => 'Subbagian Tata Usaha'],
                ['name' => 'Maman Suherman, S.E., M.Ap.', 'position' => 'Pengolah Data dan Informasi', 'unit' => 'Subbagian Tata Usaha'],
                ['name' => 'Dian Hardiyanti, S.A.P.', 'position' => 'Pranata Humas', 'unit' => 'Subbagian Tata Usaha'],
                ['name' => 'Triningsih Yuniarti, S.Kom.', 'position' => 'Pranata Komputer', 'unit' => 'Subbagian Tata Usaha'],
                ['name' => 'Sadikin', 'position' => 'Operator Layanan Operasional', 'unit' => 'Subbagian Tata Usaha'],
            ];

            $staffRows = [];
            foreach ($staffSeed as $idx => $staff) {
                $staffRows[] = [
                    'name' => $staff['name'],
                    'position' => $staff['position'],
                    'unit' => $staff['unit'],
                    'email' => null,
                    'photo_path' => null,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            DB::table('tenaga_kependidikan')->insert($staffRows);
        }

        if (Schema::hasTable('jabatan_organisasi') && Schema::hasTable('dosen') && Schema::hasTable('tenaga_kependidikan')) {
            $normalize = static function (string $name): string {
                $cleaned = preg_replace('/\b(prof|dr|drs|dra|ir|h|hj)\b\.?/iu', '', $name) ?? $name;
                $cleaned = explode(',', $cleaned)[0];

                return Str::slug($cleaned);
            };

            $lecturerByKey = [];
            foreach (DB::table('dosen')->select(['id', 'name'])->get() as $row) {
                $key = $normalize((string) $row->name);
                if ($key !== '') {
                    $lecturerByKey[$key] = ['id' => (int) $row->id, 'name' => (string) $row->name];
                }
            }

            $staffByKey = [];
            foreach (DB::table('tenaga_kependidikan')->select(['id', 'name'])->get() as $row) {
                $key = $normalize((string) $row->name);
                if ($key !== '') {
                    $staffByKey[$key] = ['id' => (int) $row->id, 'name' => (string) $row->name];
                }
            }

            $unlinkedSlots = DB::table('jabatan_organisasi')
                ->whereNull('holder_id')
                ->whereNotNull('holder_name')
                ->get(['id', 'holder_name']);

            foreach ($unlinkedSlots as $slot) {
                $key = $normalize((string) $slot->holder_name);
                $altKey = str_replace('rr', 'r', $key);

                $matchedLecturer = $lecturerByKey[$key] ?? $lecturerByKey[$altKey] ?? null;
                if ($matchedLecturer !== null) {
                    DB::table('jabatan_organisasi')
                        ->where('id', $slot->id)
                        ->update([
                            'holder_type' => 'dosen',
                            'holder_id' => $matchedLecturer['id'],
                            'holder_name' => $matchedLecturer['name'],
                        ]);

                    continue;
                }

                $matchedStaff = $staffByKey[$key] ?? $staffByKey[$altKey] ?? null;
                if ($matchedStaff !== null) {
                    DB::table('jabatan_organisasi')
                        ->where('id', $slot->id)
                        ->update([
                            'holder_type' => 'tendik',
                            'holder_id' => $matchedStaff['id'],
                            'holder_name' => $matchedStaff['name'],
                        ]);
                }
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('jabatan_organisasi')) {
            $hasIdx = Schema::hasIndex('jabatan_organisasi', 'jabatan_organisasi_holder_idx');
            $hasId = Schema::hasColumn('jabatan_organisasi', 'holder_id');
            $hasType = Schema::hasColumn('jabatan_organisasi', 'holder_type');

            Schema::table('jabatan_organisasi', function (Blueprint $table) use ($hasIdx, $hasId, $hasType): void {
                if ($hasIdx) {
                    $table->dropIndex('jabatan_organisasi_holder_idx');
                }
                if ($hasId) {
                    $table->dropColumn('holder_id');
                }
                if ($hasType) {
                    $table->dropColumn('holder_type');
                }
            });
        }
    }
};
