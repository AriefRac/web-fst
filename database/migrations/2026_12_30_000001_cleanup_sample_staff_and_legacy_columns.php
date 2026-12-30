<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Nama Tendik contoh yang sempat diisi otomatis oleh migrasi sebelumnya. */
    private const SAMPLE_STAFF = [
        'Lilis, S.E.',
        'M. Dzaky Alfawwaz, S.Si.',
        'Mardianto, S.E.',
        'Hendra Gunawan, S.Sos., M.Si.',
        'Maman Suherman, S.E., M.Ap.',
        'Dian Hardiyanti, S.A.P.',
        'Triningsih Yuniarti, S.Kom.',
        'Sadikin',
    ];

    public function up(): void
    {
        if (Schema::hasTable('tenaga_kependidikan')) {
            // Hanya hapus baris contoh yang belum pernah disentuh admin (tanpa email & foto).
            $sampleIds = DB::table('tenaga_kependidikan')
                ->whereIn('name', self::SAMPLE_STAFF)
                ->whereNull('email')
                ->whereNull('photo_path')
                ->pluck('id');

            if ($sampleIds->isNotEmpty()) {
                if (Schema::hasColumn('jabatan_organisasi', 'holder_type')) {
                    DB::table('jabatan_organisasi')
                        ->where('holder_type', 'tendik')
                        ->whereIn('holder_id', $sampleIds)
                        ->update(['holder_type' => null, 'holder_id' => null, 'holder_name' => null]);
                }

                DB::table('tenaga_kependidikan')->whereIn('id', $sampleIds)->delete();
            }
        }

        if (Schema::hasTable('jabatan_organisasi')) {
            $foreignKeys = collect(Schema::getForeignKeys('jabatan_organisasi'));

            foreach (['lecturer_id', 'staff_member_id'] as $column) {
                if (! Schema::hasColumn('jabatan_organisasi', $column)) {
                    continue;
                }

                $fk = $foreignKeys->first(fn (array $key): bool => $key['columns'] === [$column]);

                Schema::table('jabatan_organisasi', function (Blueprint $table) use ($column, $fk): void {
                    if ($fk !== null) {
                        $table->dropForeign($fk['name']);
                    }
                    $table->dropColumn($column);
                });
            }
        }
    }

    public function down(): void
    {
        // Pembersihan data contoh & kolom usang tidak dikembalikan.
    }
};
