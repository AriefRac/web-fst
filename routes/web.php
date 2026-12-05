<?php

use App\Http\Controllers\AcademicGuideController;
use App\Http\Controllers\TranslationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Halaman publik
|--------------------------------------------------------------------------
| Sementara memakai Route::inertia + data dummy di frontend.
| Nanti diganti controller yang mengirim data dari database.
*/

Route::inertia('/', 'public/home')->name('home');

// Halaman Profil Resmi
Route::inertia('/profil/sambutan-dekan', 'public/profil/sambutan-dekan')->name('profil.sambutan-dekan');
Route::inertia('/profil/sekilas-fst', 'public/profil/sekilas-fst')->name('profil.sekilas-fst');
Route::inertia('/struktur-organisasi', 'public/profil/struktur-organisasi')->name('struktur-organisasi.index');
Route::inertia('/akreditasi', 'public/akreditasi')->name('akreditasi.index');

// Halaman Sivitas
Route::inertia('/dosen', 'public/dosen')->name('dosen.index');
Route::inertia('/alumni', 'public/alumni')->name('alumni.index');

// Halaman Tata Kelola
Route::inertia('/fasilitas', 'public/fasilitas')->name('fasilitas.index');
Route::inertia('/zona-integritas', 'public/zona-integritas')->name('zona-integritas.index');

// Halaman Berita (data dummy di frontend, nanti diganti controller)
Route::inertia('berita', 'public/berita')->name('berita.index');
Route::inertia('berita/{slug}', 'public/berita-detail')->name('berita.show');

// Halaman Akademik
Route::inertia('/program-studi', 'public/program-studi')->name('program-studi.index');
Route::inertia('/program-studi/{slug}', 'public/placeholder', [
    'title' => 'Detail Program Studi',
    'eyebrow' => 'Akademik',
    'decoration' => 'dna-emblem',
    'variant' => 'home-hero',
])->name('program-studi.show');
Route::inertia('/beasiswa', 'public/beasiswa')->name('beasiswa.index');
Route::get('/panduan-akademik', [AcademicGuideController::class, 'show'])->name('panduan-akademik.index');
Route::middleware(['auth'])->group(function () {
    Route::put('/panduan-akademik', [AcademicGuideController::class, 'upsert'])->name('panduan-akademik.upsert');
    Route::delete('/panduan-akademik', [AcademicGuideController::class, 'destroy'])->name('panduan-akademik.destroy');
});

// Halaman Penelitian & Jurnal Ilmiah per Program Studi
Route::inertia('penelitian', 'public/penelitian', ['prodiKey' => 'informatika'])->name('penelitian.index');
Route::inertia('matematika', 'public/penelitian', ['prodiKey' => 'matematika'])->name('penelitian.matematika');
Route::inertia('fisika', 'public/penelitian', ['prodiKey' => 'fisika'])->name('penelitian.fisika');
Route::inertia('kimia', 'public/penelitian', ['prodiKey' => 'kimia'])->name('penelitian.kimia');
Route::inertia('biologi', 'public/penelitian', ['prodiKey' => 'biologi'])->name('penelitian.biologi');
Route::inertia('informatika', 'public/penelitian', ['prodiKey' => 'informatika'])->name('penelitian.informatika');

// Halaman Layanan Administrasi, Zona Integritas & Pengaduan
Route::inertia('layanan-administrasi', 'public/layanan-administrasi', ['initialTab' => 'layanan'])->name('layanan-administrasi.index');
Route::inertia('kritik-saran', 'public/kritik-saran')->name('kritik-saran.index');

// Halaman Informasi & Layanan: Agenda, Pengumuman, Dokumen
Route::inertia('agenda', 'public/agenda')->name('agenda.index');
Route::inertia('pengumuman', 'public/pengumuman')->name('pengumuman.index');
Route::inertia('dokumen', 'public/dokumen')->name('dokumen.index');

$placeholders = [
    // Profil
    'profil' => 'Profil Fakultas',

    // Akademik
    'kalender' => 'Kalender Akademik',
    'etika-mahasiswa' => 'Etika Mahasiswa',
];

$placeholderHeaders = [
    'kalender' => ['eyebrow' => 'Akademik', 'decoration' => 'dna-emblem', 'variant' => 'home-hero'],
    'etika-mahasiswa' => ['eyebrow' => 'Akademik', 'decoration' => 'dna-emblem', 'variant' => 'home-hero'],
];

foreach ($placeholders as $path => $title) {
    $props = ['title' => $title, ...($placeholderHeaders[$path] ?? [])];

    Route::inertia($path, 'public/placeholder', $props)->name("{$path}.index");
    Route::inertia("{$path}/{slug}", 'public/placeholder', $props)->name("{$path}.show");
}

/*
|--------------------------------------------------------------------------
| CMS (sementara memakai dashboard bawaan starter kit)
|--------------------------------------------------------------------------
*/

Route::post('/api/translate-batch', TranslationController::class)
    ->middleware('throttle:60,1')
    ->name('api.translate-batch');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
