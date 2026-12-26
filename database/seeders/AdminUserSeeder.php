<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'superadmin@fst.uinbanten.ac.id'],
            [
                'name' => 'Super Admin FST',
                'password' => Hash::make('password'),
                'role' => UserRole::SuperAdmin,
                'program_studi_id' => null,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        User::updateOrCreate(
            ['email' => 'humas@fst.uinbanten.ac.id'],
            [
                'name' => 'Admin Humas FST',
                'password' => Hash::make('password'),
                'role' => UserRole::AdminHumas,
                'program_studi_id' => null,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        foreach (StudyProgram::query()->orderBy('sort_order')->get() as $program) {
            User::updateOrCreate(
                ['email' => "prodi.{$program->slug}@fst.uinbanten.ac.id"],
                [
                    'name' => "Admin Prodi {$program->name}",
                    'password' => Hash::make('password'),
                    'role' => UserRole::AdminProdi,
                    'program_studi_id' => $program->id,
                    'is_active' => true,
                    'email_verified_at' => now(),
                ],
            );
        }
    }
}

