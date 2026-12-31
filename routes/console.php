<?php

use App\Models\Scholarship;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Hapus otomatis data beasiswa yang telah melewati 3 bulan setelah periode pendaftaran berakhir
Schedule::command('model:prune', ['--model' => [Scholarship::class]])
    ->dailyAt('00:10')
    ->timezone('Asia/Jakarta');

// Terbitkan otomatis berita yang diajukan > 7 hari tanpa respon Admin Humas / Super Admin
Schedule::command('berita:auto-publish')
    ->hourly()
    ->timezone('Asia/Jakarta');
