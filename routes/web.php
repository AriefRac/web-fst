<?php

use App\Http\Controllers\AcademicCalendarController;
use App\Http\Controllers\AcademicGuideController;
use App\Http\Controllers\AccreditationController;
use App\Http\Controllers\AdministrativeServiceController;
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\IntegrityZoneController;
use App\Http\Controllers\TranslationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Halaman publik
|--------------------------------------------------------------------------
| Sementara memakai Route::inertia + data dummy di frontend.
| Nanti diganti controller yang mengirim data dari database.
*/

Route::get('/', [HomeController::class, 'index'])->name('home');

// Halaman Profil Resmi
Route::inertia('/profil/sambutan-dekan', 'public/profil/sambutan-dekan')->name('profil.sambutan-dekan');
Route::inertia('/profil/sekilas-fst', 'public/profil/sekilas-fst')->name('profil.sekilas-fst');
Route::inertia('/struktur-organisasi', 'public/profil/struktur-organisasi')->name('struktur-organisasi.index');
Route::get('/akreditasi', [AccreditationController::class, 'index'])->name('akreditasi.index');

// Halaman Sivitas
Route::inertia('/dosen', 'public/dosen')->name('dosen.index');
Route::inertia('/alumni', 'public/alumni')->name('alumni.index');

// Halaman Tata Kelola
Route::inertia('/fasilitas', 'public/fasilitas')->name('fasilitas.index');
Route::get('/zona-integritas', [IntegrityZoneController::class, 'index'])->name('zona-integritas.index');

// Halaman Berita (data dummy di frontend, nanti diganti controller)
Route::inertia('berita', 'public/berita')->name('berita.index');
Route::inertia('berita/{slug}', 'public/berita-detail')->name('berita.show');

// Halaman Akademik
Route::inertia('/program-studi', 'public/program-studi')->name('program-studi.index');
Route::inertia('/beasiswa', 'public/beasiswa')->name('beasiswa.index');
Route::get('/panduan-akademik', [AcademicGuideController::class, 'show'])->name('panduan-akademik.index');
Route::get('/kalender', [AcademicCalendarController::class, 'show'])->name('kalender.index');
Route::middleware(['auth'])->group(function () {
    Route::put('/panduan-akademik', [AcademicGuideController::class, 'upsert'])->name('panduan-akademik.upsert');
    Route::delete('/panduan-akademik', [AcademicGuideController::class, 'destroy'])->name('panduan-akademik.destroy');
    Route::put('/kalender', [AcademicCalendarController::class, 'upsert'])->name('kalender.upsert');
    Route::delete('/kalender', [AcademicCalendarController::class, 'destroy'])->name('kalender.destroy');
});

// Halaman Penelitian & Jurnal Ilmiah per Program Studi
Route::inertia('penelitian', 'public/penelitian', ['prodiKey' => 'informatika'])->name('penelitian.index');
Route::inertia('matematika', 'public/penelitian', ['prodiKey' => 'matematika'])->name('penelitian.matematika');
Route::inertia('fisika', 'public/penelitian', ['prodiKey' => 'fisika'])->name('penelitian.fisika');
Route::inertia('kimia', 'public/penelitian', ['prodiKey' => 'kimia'])->name('penelitian.kimia');
Route::inertia('biologi', 'public/penelitian', ['prodiKey' => 'biologi'])->name('penelitian.biologi');
Route::inertia('informatika', 'public/penelitian', ['prodiKey' => 'informatika'])->name('penelitian.informatika');

// Halaman Layanan Administrasi, Zona Integritas & Pengaduan
Route::get('/layanan-administrasi', [AdministrativeServiceController::class, 'index'])->name('layanan-administrasi.index');
Route::get('/layanan-administrasi/standar-mutu/{qualityStandard}/unduh', [AdministrativeServiceController::class, 'downloadQualityStandard'])->name('layanan-administrasi.standards.download');
Route::get('/kritik-saran', [ComplaintController::class, 'index'])->name('kritik-saran.index');
Route::post('/kritik-saran', [ComplaintController::class, 'store'])->middleware('throttle:15,1')->name('kritik-saran.store');

// Halaman Informasi & Layanan: Agenda, Pengumuman, Dokumen
Route::inertia('agenda', 'public/agenda')->name('agenda.index');
Route::inertia('pengumuman', 'public/pengumuman')->name('pengumuman.index');
Route::inertia('dokumen', 'public/dokumen')->name('dokumen.index');

$placeholders = [
    // Profil
    'profil' => 'Profil Fakultas',
];

$placeholderHeaders = [];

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
    Route::put('/banners/{banner}', [HomeController::class, 'updateBanner'])->name('banners.update');
    Route::put('/akreditasi/{programAccreditation}', [AccreditationController::class, 'update'])->name('akreditasi.update');
    Route::put('/zona-integritas/maklumat', [IntegrityZoneController::class, 'upsertCharter'])->name('zona-integritas.charter.upsert');
    Route::post('/zona-integritas/pilar', [IntegrityZoneController::class, 'storePillar'])->name('zona-integritas.pillars.store');
    Route::put('/zona-integritas/pilar/{pillar}', [IntegrityZoneController::class, 'updatePillar'])->name('zona-integritas.pillars.update');
    Route::delete('/zona-integritas/pilar/{pillar}', [IntegrityZoneController::class, 'destroyPillar'])->name('zona-integritas.pillars.destroy');
    Route::post('/layanan-administrasi/portal', [AdministrativeServiceController::class, 'storePortal'])->name('layanan-administrasi.portals.store');
    Route::put('/layanan-administrasi/portal/{servicePortal}', [AdministrativeServiceController::class, 'updatePortal'])->name('layanan-administrasi.portals.update');
    Route::delete('/layanan-administrasi/portal/{servicePortal}', [AdministrativeServiceController::class, 'destroyPortal'])->name('layanan-administrasi.portals.destroy');
    Route::post('/layanan-administrasi/alur', [AdministrativeServiceController::class, 'storeFlow'])->name('layanan-administrasi.flows.store');
    Route::put('/layanan-administrasi/alur/{serviceFlow}', [AdministrativeServiceController::class, 'updateFlow'])->name('layanan-administrasi.flows.update');
    Route::delete('/layanan-administrasi/alur/{serviceFlow}', [AdministrativeServiceController::class, 'destroyFlow'])->name('layanan-administrasi.flows.destroy');
    Route::post('/layanan-administrasi/layanan', [AdministrativeServiceController::class, 'storeService'])->name('layanan-administrasi.services.store');
    Route::put('/layanan-administrasi/layanan/{administrativeService}', [AdministrativeServiceController::class, 'updateService'])->name('layanan-administrasi.services.update');
    Route::delete('/layanan-administrasi/layanan/{administrativeService}', [AdministrativeServiceController::class, 'destroyService'])->name('layanan-administrasi.services.destroy');
    Route::put('/layanan-administrasi/spmi', [AdministrativeServiceController::class, 'upsertSpmiProfile'])->name('layanan-administrasi.spmi.upsert');
    Route::post('/layanan-administrasi/standar-mutu', [AdministrativeServiceController::class, 'storeQualityStandard'])->name('layanan-administrasi.standards.store');
    Route::put('/layanan-administrasi/standar-mutu/{qualityStandard}', [AdministrativeServiceController::class, 'updateQualityStandard'])->name('layanan-administrasi.standards.update');
    Route::delete('/layanan-administrasi/standar-mutu/{qualityStandard}', [AdministrativeServiceController::class, 'destroyQualityStandard'])->name('layanan-administrasi.standards.destroy');
    Route::put('/kritik-saran/{complaint}', [ComplaintController::class, 'update'])->name('kritik-saran.update');
});

require __DIR__.'/settings.php';
