<?php

use App\Http\Controllers\AcademicCalendarController;
use App\Http\Controllers\AcademicGuideController;
use App\Http\Controllers\AccreditationController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\AdministrativeServiceController;
use App\Http\Controllers\AlumniController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\Cms\DashboardController;
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\ContentCategoryController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\FacultyProfileController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\HumanResourceController;
use App\Http\Controllers\IntegrityZoneController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\OrganizationStructureController;
use App\Http\Controllers\ResearchManagementController;
use App\Http\Controllers\RobotsController;
use App\Http\Controllers\ScholarshipController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\StudyProgramController;
use App\Http\Controllers\TranslationController;
use App\Http\Controllers\VisitorController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Halaman publik
|--------------------------------------------------------------------------
| Seluruh halaman publik mengambil data dari database melalui controller.
*/

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/robots.txt', RobotsController::class)->middleware('throttle:120,1')->name('robots');
Route::get('/sitemap.xml', SitemapController::class)->middleware('throttle:60,1')->name('sitemap');

// Halaman Profil Resmi
Route::get('/profil/sambutan-dekan', [FacultyProfileController::class, 'deanGreeting'])->name('profil.sambutan-dekan');
Route::get('/profil/sekilas-fst', [FacultyProfileController::class, 'about'])->name('profil.sekilas-fst');
Route::get('/struktur-organisasi', [OrganizationStructureController::class, 'index'])->name('struktur-organisasi.index');
Route::get('/akreditasi', [AccreditationController::class, 'index'])->name('akreditasi.index');

// Halaman Sivitas
Route::get('/sumber-daya-manusia', [HumanResourceController::class, 'index'])->defaults('initialTab', 'dosen')->name('sumber-daya-manusia.index');
Route::get('/sumber-daya-manusia/dosen', [HumanResourceController::class, 'index'])->defaults('initialTab', 'dosen')->name('sumber-daya-manusia.dosen');
Route::get('/sumber-daya-manusia/tenaga-kependidikan', [HumanResourceController::class, 'index'])->defaults('initialTab', 'tenaga-kependidikan')->name('sumber-daya-manusia.tenaga-kependidikan');
Route::redirect('/sumber-daya-manusia/non-dosen', '/sumber-daya-manusia/tenaga-kependidikan');
Route::redirect('/dosen', '/sumber-daya-manusia')->name('dosen.index');
Route::get('/alumni', [AlumniController::class, 'index'])->name('alumni.index');

// Halaman Tata Kelola
Route::get('/fasilitas', [FacultyProfileController::class, 'facilities'])->name('fasilitas.index');
Route::get('/zona-integritas', [IntegrityZoneController::class, 'index'])->name('zona-integritas.index');

// Halaman Berita
Route::get('/berita', [NewsController::class, 'index'])->name('berita.index');
Route::get('/berita/{slug}', [NewsController::class, 'show'])->name('berita.show');

// Halaman Akademik
Route::get('/program-studi', [StudyProgramController::class, 'index'])->name('program-studi.index');
Route::get('/beasiswa', [ScholarshipController::class, 'index'])->name('beasiswa.index');
Route::get('/panduan-akademik', [AcademicGuideController::class, 'show'])->name('panduan-akademik.index');
Route::get('/kalender', [AcademicCalendarController::class, 'show'])->name('kalender.index');
Route::get('/portal-akademik', [AdministrativeServiceController::class, 'portals'])->name('portal-akademik.index');
Route::middleware(['auth', 'role:super_admin'])->group(function () {
    Route::put('/panduan-akademik', [AcademicGuideController::class, 'upsert'])->name('panduan-akademik.upsert');
    Route::delete('/panduan-akademik', [AcademicGuideController::class, 'destroy'])->name('panduan-akademik.destroy');
    Route::put('/kalender', [AcademicCalendarController::class, 'upsert'])->name('kalender.upsert');
    Route::delete('/kalender', [AcademicCalendarController::class, 'destroy'])->name('kalender.destroy');
});

// Halaman Penelitian & Jurnal Ilmiah per Program Studi
Route::get('/penelitian', [ResearchManagementController::class, 'publicIndex'])->defaults('prodiKey', 'informatika')->name('penelitian.index');
Route::get('/penelitian/{prodiKey}', [ResearchManagementController::class, 'publicIndex'])->name('penelitian.show');
Route::get('/matematika', [ResearchManagementController::class, 'publicIndex'])->defaults('prodiKey', 'matematika')->name('penelitian.matematika');
Route::get('/fisika', [ResearchManagementController::class, 'publicIndex'])->defaults('prodiKey', 'fisika')->name('penelitian.fisika');
Route::get('/kimia', [ResearchManagementController::class, 'publicIndex'])->defaults('prodiKey', 'kimia')->name('penelitian.kimia');
Route::get('/biologi', [ResearchManagementController::class, 'publicIndex'])->defaults('prodiKey', 'biologi')->name('penelitian.biologi');
Route::get('/informatika', [ResearchManagementController::class, 'publicIndex'])->defaults('prodiKey', 'informatika')->name('penelitian.informatika');

// Halaman Layanan Administrasi, Zona Integritas & Pengaduan
Route::get('/layanan-administrasi', [AdministrativeServiceController::class, 'index'])->name('layanan-administrasi.index');
Route::get('/layanan-administrasi/standar-mutu/{qualityStandard}/unduh', [AdministrativeServiceController::class, 'downloadQualityStandard'])->name('layanan-administrasi.standards.download');
Route::get('/kritik-saran', [ComplaintController::class, 'index'])->name('kritik-saran.index');
Route::post('/kritik-saran', [ComplaintController::class, 'store'])->middleware('throttle:15,1')->name('kritik-saran.store');

// Halaman Informasi & Layanan: Agenda, Pengumuman, Dokumen
Route::get('/agenda', [EventController::class, 'index'])->name('agenda.index');
Route::get('/agenda/{slug}', [EventController::class, 'index'])->name('agenda.show');
Route::get('/pengumuman', [AnnouncementController::class, 'index'])->name('pengumuman.index');
Route::get('/pengumuman/{slug}', [AnnouncementController::class, 'index'])->name('pengumuman.show');
Route::get('/pengumuman/{announcement}/unduh', [AnnouncementController::class, 'download'])->name('pengumuman.download');
Route::get('/dokumen', [DocumentController::class, 'index'])->name('dokumen.index');
Route::get('/dokumen/{document}/unduh', [DocumentController::class, 'download'])->name('dokumen.download');

Route::redirect('/profil', '/profil/sekilas-fst')->name('profil.index');

/*
|--------------------------------------------------------------------------
| CMS (sementara memakai dashboard bawaan starter kit)
|--------------------------------------------------------------------------
*/

Route::post('/api/translate-batch', TranslationController::class)
    ->middleware('throttle:60,1')
    ->name('api.translate-batch');

Route::post('/api/visitors/heartbeat', [VisitorController::class, 'heartbeat'])
    ->middleware('throttle:120,1')
    ->name('api.visitors.heartbeat');

Route::get('/api/visitors/online', [VisitorController::class, 'online'])
    ->middleware('throttle:120,1')
    ->name('api.visitors.online');

Route::middleware(['auth', 'role:super_admin,admin_humas,admin_prodi'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/cms/berita', [NewsController::class, 'adminIndex'])->name('cms.news.index');
    Route::post('/berita', [NewsController::class, 'store'])->name('berita.store');
    Route::put('/berita/{post}', [NewsController::class, 'update'])->name('berita.update');
    Route::post('/berita/{post}/ajukan', [NewsController::class, 'submitForReview'])->name('berita.submit');
    Route::delete('/berita/{post}', [NewsController::class, 'destroy'])->name('berita.destroy');
});

Route::middleware(['auth', 'role:super_admin,admin_humas'])->group(function () {
    Route::post('/berita/{post}/tinjau', [NewsController::class, 'review'])->name('berita.review');
    Route::put('/berita/{post}/pin', [NewsController::class, 'pin'])->name('berita.pin');
    Route::get('/cms/beasiswa', [ScholarshipController::class, 'adminIndex'])->name('cms.scholarships.index');
    Route::post('/beasiswa', [ScholarshipController::class, 'store'])->name('beasiswa.store');
    Route::put('/beasiswa/{scholarship}', [ScholarshipController::class, 'update'])->name('beasiswa.update');
    Route::delete('/beasiswa/{scholarship}', [ScholarshipController::class, 'destroy'])->name('beasiswa.destroy');
    Route::get('/cms/agenda', [EventController::class, 'adminIndex'])->name('cms.events.index');
    Route::post('/agenda', [EventController::class, 'store'])->name('agenda.store');
    Route::put('/agenda/{event}', [EventController::class, 'update'])->name('agenda.update');
    Route::delete('/agenda/{event}', [EventController::class, 'destroy'])->name('agenda.destroy');
    Route::get('/cms/pengumuman', [AnnouncementController::class, 'adminIndex'])->name('cms.announcements.index');
    Route::post('/pengumuman', [AnnouncementController::class, 'store'])->name('pengumuman.store');
    Route::put('/pengumuman/{announcement}', [AnnouncementController::class, 'update'])->name('pengumuman.update');
    Route::delete('/pengumuman/{announcement}', [AnnouncementController::class, 'destroy'])->name('pengumuman.destroy');
    Route::get('/cms/dokumen', [DocumentController::class, 'adminIndex'])->name('cms.documents.index');
    Route::post('/dokumen', [DocumentController::class, 'store'])->name('dokumen.store');
    Route::put('/dokumen/{document}', [DocumentController::class, 'update'])->name('dokumen.update');
    Route::delete('/dokumen/{document}', [DocumentController::class, 'destroy'])->name('dokumen.destroy');
    Route::post('/kategori', [ContentCategoryController::class, 'store'])->name('categories.store');
    Route::put('/kategori/{contentCategory}', [ContentCategoryController::class, 'update'])->name('categories.update');
    Route::delete('/kategori/{contentCategory}', [ContentCategoryController::class, 'destroy'])->name('categories.destroy');
});

Route::middleware(['auth', 'role:super_admin,admin_prodi'])->group(function () {
    Route::get('/cms/program-studi', [StudyProgramController::class, 'adminIndex'])->name('cms.study-programs.index');
    Route::put('/program-studi/{studyProgram}', [StudyProgramController::class, 'update'])->name('program-studi.update');
    Route::get('/cms/penelitian', [ResearchManagementController::class, 'adminIndex'])->name('cms.research.index');
    Route::post('/jurnal', [ResearchManagementController::class, 'storeJournal'])->name('jurnal.store');
    Route::put('/jurnal/{journal}', [ResearchManagementController::class, 'updateJournal'])->name('jurnal.update');
    Route::delete('/jurnal/{journal}', [ResearchManagementController::class, 'destroyJournal'])->name('jurnal.destroy');
    Route::post('/publikasi', [ResearchManagementController::class, 'storePublication'])->name('publikasi.store');
    Route::put('/publikasi/{publication}', [ResearchManagementController::class, 'updatePublication'])->name('publikasi.update');
    Route::delete('/publikasi/{publication}', [ResearchManagementController::class, 'destroyPublication'])->name('publikasi.destroy');
});

Route::middleware(['auth', 'role:super_admin'])->group(function () {
    Route::get('/cms/pengguna', [UserManagementController::class, 'index'])->name('cms.users.index');
    Route::post('/program-studi', [StudyProgramController::class, 'store'])->name('program-studi.store');
    Route::delete('/program-studi/{studyProgram}', [StudyProgramController::class, 'destroy'])->name('program-studi.destroy');
    Route::post('/admin/pengguna', [UserManagementController::class, 'store'])->name('admin.users.store');
    Route::put('/admin/pengguna/{user}', [UserManagementController::class, 'update'])->name('admin.users.update');
    Route::delete('/admin/pengguna/{user}', [UserManagementController::class, 'destroy'])->name('admin.users.destroy');
    Route::get('/cms/banner', [HomeController::class, 'adminBanners'])->name('cms.banners.index');
    Route::put('/banners/{banner}', [HomeController::class, 'updateBanner'])->name('banners.update');
    Route::get('/cms/akreditasi', [AccreditationController::class, 'adminIndex'])->name('cms.accreditations.index');
    Route::put('/akreditasi/{programAccreditation}', [AccreditationController::class, 'update'])->name('akreditasi.update');
    Route::get('/cms/panduan-kalender', [AcademicGuideController::class, 'adminIndex'])->name('cms.academic-docs.index');
    Route::get('/cms/zona-integritas', [IntegrityZoneController::class, 'adminIndex'])->name('cms.integrity-zone.index');
    Route::put('/zona-integritas/maklumat', [IntegrityZoneController::class, 'upsertCharter'])->name('zona-integritas.charter.upsert');
    Route::post('/zona-integritas/pilar', [IntegrityZoneController::class, 'storePillar'])->name('zona-integritas.pillars.store');
    Route::put('/zona-integritas/pilar/{pillar}', [IntegrityZoneController::class, 'updatePillar'])->name('zona-integritas.pillars.update');
    Route::delete('/zona-integritas/pilar/{pillar}', [IntegrityZoneController::class, 'destroyPillar'])->name('zona-integritas.pillars.destroy');
    Route::get('/cms/layanan-administrasi', [AdministrativeServiceController::class, 'adminIndex'])->name('cms.administrative-services.index');
    Route::get('/cms/portal-akademik', [AdministrativeServiceController::class, 'adminPortals'])->name('cms.academic-portals.index');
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
    Route::get('/cms/kritik-saran', [ComplaintController::class, 'adminIndex'])->name('cms.complaints.index');
    Route::put('/kritik-saran/{complaint}', [ComplaintController::class, 'update'])->name('kritik-saran.update');
    Route::get('/cms/sdm', [HumanResourceController::class, 'adminIndex'])->name('cms.hr.index');
    Route::post('/sdm/dosen', [HumanResourceController::class, 'storeLecturer'])->name('sdm.lecturers.store');
    Route::put('/sdm/dosen/{lecturer}', [HumanResourceController::class, 'updateLecturer'])->name('sdm.lecturers.update');
    Route::delete('/sdm/dosen/{lecturer}', [HumanResourceController::class, 'destroyLecturer'])->name('sdm.lecturers.destroy');
    Route::post('/sdm/tendik', [HumanResourceController::class, 'storeStaff'])->name('sdm.staff.store');
    Route::put('/sdm/tendik/{staffMember}', [HumanResourceController::class, 'updateStaff'])->name('sdm.staff.update');
    Route::delete('/sdm/tendik/{staffMember}', [HumanResourceController::class, 'destroyStaff'])->name('sdm.staff.destroy');
    Route::get('/cms/profil-fakultas', [FacultyProfileController::class, 'adminIndex'])->name('cms.faculty-profile.index');
    Route::put('/profil-fakultas/pengaturan', [FacultyProfileController::class, 'updateSiteSettings'])->name('profil-fakultas.settings.update');
    Route::put('/profil-fakultas/dekan', [FacultyProfileController::class, 'updateDeanProfile'])->name('profil-fakultas.dean.update');
    Route::put('/profil-fakultas/sekilas', [FacultyProfileController::class, 'updateAboutProfile'])->name('profil-fakultas.about.update');
    Route::post('/profil-fakultas/mitra', [FacultyProfileController::class, 'storePartner'])->name('profil-fakultas.partners.store');
    Route::put('/profil-fakultas/mitra/{partner}', [FacultyProfileController::class, 'updatePartner'])->name('profil-fakultas.partners.update');
    Route::delete('/profil-fakultas/mitra/{partner}', [FacultyProfileController::class, 'destroyPartner'])->name('profil-fakultas.partners.destroy');
    Route::post('/profil-fakultas/fasilitas', [FacultyProfileController::class, 'storeFacility'])->name('profil-fakultas.facilities.store');
    Route::put('/profil-fakultas/fasilitas/{facility}', [FacultyProfileController::class, 'updateFacility'])->name('profil-fakultas.facilities.update');
    Route::delete('/profil-fakultas/fasilitas/{facility}', [FacultyProfileController::class, 'destroyFacility'])->name('profil-fakultas.facilities.destroy');
    Route::post('/profil-fakultas/denah', [FacultyProfileController::class, 'storeFloorPlan'])->name('profil-fakultas.floor-plans.store');
    Route::put('/profil-fakultas/denah/{facilityFloorPlan}', [FacultyProfileController::class, 'updateFloorPlan'])->name('profil-fakultas.floor-plans.update');
    Route::delete('/profil-fakultas/denah/{facilityFloorPlan}', [FacultyProfileController::class, 'destroyFloorPlan'])->name('profil-fakultas.floor-plans.destroy');
    Route::get('/cms/struktur-organisasi', [OrganizationStructureController::class, 'adminIndex'])->name('cms.org-structure.index');
    Route::post('/struktur-organisasi/bagan-gambar', [OrganizationStructureController::class, 'updateChartImage'])->name('org-structure.chart-image.update');
    Route::post('/struktur-organisasi/divisi', [OrganizationStructureController::class, 'storeDivision'])->name('org-structure.divisions.store');
    Route::put('/struktur-organisasi/divisi/{orgDivision}', [OrganizationStructureController::class, 'updateDivision'])->name('org-structure.divisions.update');
    Route::delete('/struktur-organisasi/divisi/{orgDivision}', [OrganizationStructureController::class, 'destroyDivision'])->name('org-structure.divisions.destroy');
    Route::post('/struktur-organisasi/jabatan', [OrganizationStructureController::class, 'storeSlot'])->name('org-structure.slots.store');
    Route::put('/struktur-organisasi/jabatan/{orgPositionSlot}', [OrganizationStructureController::class, 'updateSlot'])->name('org-structure.slots.update');
    Route::delete('/struktur-organisasi/jabatan/{orgPositionSlot}', [OrganizationStructureController::class, 'destroySlot'])->name('org-structure.slots.destroy');
    Route::get('/cms/alumni', [AlumniController::class, 'adminIndex'])->name('cms.alumni.index');
    Route::post('/alumni', [AlumniController::class, 'store'])->name('alumni.store');
    Route::put('/alumni/{alumniTestimonial}', [AlumniController::class, 'update'])->name('alumni.update');
    Route::delete('/alumni/{alumniTestimonial}', [AlumniController::class, 'destroy'])->name('alumni.destroy');
});

require __DIR__.'/settings.php';
