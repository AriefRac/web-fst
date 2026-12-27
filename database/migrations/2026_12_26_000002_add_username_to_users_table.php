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
        if (! Schema::hasColumn('users', 'username')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('username')->nullable()->unique()->after('name');
            });
        }

        // Backfill username dari bagian sebelum '@' pada email yang sudah ada
        $users = DB::table('users')->whereNull('username')->get(['id', 'email', 'name']);
        foreach ($users as $user) {
            $emailPrefix = is_string($user->email) && str_contains($user->email, '@')
                ? Str::before($user->email, '@')
                : Str::slug((string) $user->name, '.');

            $base = Str::lower((string) preg_replace('/[^a-zA-Z0-9._-]/', '', $emailPrefix));
            if ($base === '') {
                $base = 'user'.$user->id;
            }

            $username = $base;
            $counter = 2;
            while (DB::table('users')->where('username', $username)->where('id', '!=', $user->id)->exists()) {
                $username = "{$base}{$counter}";
                $counter++;
            }

            DB::table('users')->where('id', $user->id)->update(['username' => $username]);
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable(false)->change();
            $table->string('email')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('username');
            $table->string('email')->nullable(false)->change();
        });
    }
};
