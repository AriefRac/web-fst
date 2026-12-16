<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('program_accreditations', function (Blueprint $table) {
            $table->id();
            $table->string('study_program', 100)->unique();
            $table->string('degree', 20)->default('S1');
            $table->string('accreditation', 50);
            $table->string('valid_until', 100);
            $table->string('decree_number', 255)->nullable();
            $table->string('issuer', 100)->nullable();
            $table->string('certificate_url', 512)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $now = now();

        DB::table('program_accreditations')->insert([
            [
                'study_program' => 'Matematika',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'valid_until' => '11 Maret 2031',
                'decree_number' => 'SK LAMSAMA No. 074/SK/LAMSAMA/Akred/S/III/2026',
                'issuer' => 'LAMSAMA',
                'certificate_url' => null,
                'sort_order' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'study_program' => 'Kimia',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'valid_until' => '29 April 2031',
                'decree_number' => 'SK LAMSAMA No. 118/SK/LAMSAMA/Akred/S/IV/2026',
                'issuer' => 'LAMSAMA',
                'certificate_url' => null,
                'sort_order' => 2,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'study_program' => 'Biologi',
                'degree' => 'S1',
                'accreditation' => 'Baik Sekali',
                'valid_until' => '29 April 2031',
                'decree_number' => 'SK LAMSAMA No. 119/SK/LAMSAMA/Akred/S/IV/2026',
                'issuer' => 'LAMSAMA',
                'certificate_url' => null,
                'sort_order' => 3,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'study_program' => 'Fisika',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'valid_until' => '12 Juli 2027',
                'decree_number' => 'SK BAN-PT No. 4354/SK/BAN-PT/Akred/S/VII/2022',
                'issuer' => 'BAN-PT',
                'certificate_url' => null,
                'sort_order' => 4,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'study_program' => 'Informatika',
                'degree' => 'S1',
                'accreditation' => 'Baik',
                'valid_until' => '31 Agustus 2026',
                'decree_number' => 'SK LAM-INFOKOM No. 117/SK/LAM-INFOKOM/Ak.S/S/III/2026',
                'issuer' => 'LAM-INFOKOM',
                'certificate_url' => null,
                'sort_order' => 5,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('program_accreditations');
    }
};
