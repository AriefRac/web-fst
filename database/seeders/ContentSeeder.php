<?php

namespace Database\Seeders;

use App\Models\AdministrativeService;
use App\Models\AlumniTestimonial;
use App\Models\Announcement;
use App\Models\Banner;
use App\Models\Complaint;
use App\Models\Document;
use App\Models\Event;
use App\Models\Facility;
use App\Models\Journal;
use App\Models\Lecturer;
use App\Models\OrgDivision;
use App\Models\OrgPositionSlot;
use App\Models\OrgTier;
use App\Models\Partner;
use App\Models\Post;
use App\Models\ProgramAccreditation;
use App\Models\Publication;
use App\Models\QualityStandard;
use App\Models\Scholarship;
use App\Models\ServicePortal;
use App\Models\SiteSetting;
use App\Models\StudyProgram;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/initial_content.json');
        /** @var array<string, mixed> $data */
        $data = json_decode((string) file_get_contents($jsonPath), true, 512, JSON_THROW_ON_ERROR);

        $this->seedSiteSettings($data);
        $this->seedBanners($data['banners'] ?? []);
        $this->seedPartners($data['partners'] ?? []);
        $this->seedStudyPrograms($data['studyPrograms'] ?? []);
        $this->seedAccreditations($data['programAccreditations'] ?? []);
        $this->seedScholarships($data['scholarships'] ?? []);
        $this->seedOrgStructure($data);
        $this->seedLecturers($data['lecturers'] ?? []);
        $this->seedAlumni($data['alumniTestimonials'] ?? []);
        $this->seedFacilities($data['facilities'] ?? []);
        $this->seedResearch($data['researchData'] ?? []);
        $this->seedPosts($data['posts'] ?? []);
        $this->seedAnnouncements($data['announcements'] ?? []);
        $this->seedEvents($data['events'] ?? []);
        $this->seedDocuments($data['documents'] ?? []);
        $this->seedServices($data['daftarLayanan'] ?? []);
        $this->seedPortals($data['portalTautan'] ?? []);
        $this->seedQualityStandards($data['standarMutu'] ?? []);
        $this->seedSampleComplaints();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function seedSiteSettings(array $data): void
    {
        $site = $data['site'] ?? [];
        $sekilas = $data['sekilasFst'] ?? [];
        $pillars = $data['pilarZonaIntegritas'] ?? [];

        $settings = [
            ['key' => 'faculty_name', 'group' => 'general', 'label' => 'Nama Fakultas', 'type' => 'text', 'value' => $site['facultyName'] ?? 'Fakultas Sains dan Teknologi'],
            ['key' => 'university_name', 'group' => 'general', 'label' => 'Nama Universitas', 'type' => 'text', 'value' => $site['university'] ?? 'UIN Sultan Maulana Hasanuddin Banten'],
            ['key' => 'address', 'group' => 'general', 'label' => 'Alamat', 'type' => 'text', 'value' => $site['address'] ?? 'Kota Serang, Banten'],
            ['key' => 'phone', 'group' => 'general', 'label' => 'Nomor Telepon', 'type' => 'text', 'value' => $site['phone'] ?? '(0254) 200323'],
            ['key' => 'email', 'group' => 'general', 'label' => 'Email Resmi', 'type' => 'text', 'value' => $site['email'] ?? 'fsains@uinbanten.ac.id'],
            ['key' => 'portal_akademik_url', 'group' => 'general', 'label' => 'Link Portal Akademik', 'type' => 'url', 'value' => $site['links']['portalAkademik'] ?? ''],
            ['key' => 'pmb_url', 'group' => 'general', 'label' => 'Link PMB', 'type' => 'url', 'value' => $site['links']['pmb'] ?? ''],
            ['key' => 'ppid_url', 'group' => 'general', 'label' => 'Link PPID', 'type' => 'url', 'value' => $site['links']['ppid'] ?? ''],
            ['key' => 'facility_map_image', 'group' => 'general', 'label' => 'Foto Denah Lokasi Fasilitas', 'type' => 'image', 'value' => $data['denahImage'] ?? ''],
            ['key' => 'dean_name', 'group' => 'dean', 'label' => 'Nama Dekan', 'type' => 'text', 'value' => $site['dean']['name'] ?? ''],
            ['key' => 'dean_photo', 'group' => 'dean', 'label' => 'Foto Dekan', 'type' => 'image', 'value' => $site['dean']['photo'] ?? '/images/dekan.webp'],
            ['key' => 'dean_greeting', 'group' => 'dean', 'label' => 'Sambutan Dekan', 'type' => 'textarea', 'value' => $site['dean']['greeting'] ?? ''],
            ['key' => 'sekilas_history_title', 'group' => 'profile', 'label' => 'Judul Sejarah FST', 'type' => 'text', 'value' => $sekilas['historyTitle'] ?? ''],
            ['key' => 'sekilas_history_paragraphs', 'group' => 'profile', 'label' => 'Paragraf Sejarah FST', 'type' => 'json', 'value' => json_encode($sekilas['historyParagraphs'] ?? [], JSON_UNESCAPED_UNICODE)],
            ['key' => 'sekilas_timeline', 'group' => 'profile', 'label' => 'Linimasa Sejarah FST', 'type' => 'json', 'value' => json_encode($sekilas['timeline'] ?? [], JSON_UNESCAPED_UNICODE)],
            ['key' => 'sekilas_vision', 'group' => 'profile', 'label' => 'Visi Fakultas', 'type' => 'textarea', 'value' => $sekilas['vision'] ?? ''],
            ['key' => 'sekilas_missions', 'group' => 'profile', 'label' => 'Misi Fakultas', 'type' => 'json', 'value' => json_encode($sekilas['missions'] ?? [], JSON_UNESCAPED_UNICODE)],
            ['key' => 'sekilas_objectives', 'group' => 'profile', 'label' => 'Tujuan Fakultas', 'type' => 'json', 'value' => json_encode($sekilas['objectives'] ?? [], JSON_UNESCAPED_UNICODE)],
            ['key' => 'sekilas_strategic_targets', 'group' => 'profile', 'label' => 'Sasaran Strategis Fakultas', 'type' => 'json', 'value' => json_encode($sekilas['strategicTargets'] ?? [], JSON_UNESCAPED_UNICODE)],
            ['key' => 'integrity_charter', 'group' => 'integrity', 'label' => 'Maklumat Pelayanan', 'type' => 'textarea', 'value' => 'Dengan ini, kami pimpinan dan seluruh civitas akademika Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten menyatakan sanggup menyelenggarakan pelayanan pendidikan tinggi yang bersih, transparan, akuntabel, bebas dari korupsi, kolusi, dan nepotisme sesuai standar pelayanan yang telah ditetapkan.'],
            ['key' => 'integrity_pillars', 'group' => 'integrity', 'label' => '6 Area Perubahan Zona Integritas', 'type' => 'json', 'value' => json_encode($pillars, JSON_UNESCAPED_UNICODE)],
        ];

        foreach ($settings as $item) {
            SiteSetting::updateOrCreate(
                ['key' => $item['key']],
                [
                    'group' => $item['group'],
                    'label' => $item['label'],
                    'type' => $item['type'],
                    'value' => $item['value'],
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedBanners(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            Banner::updateOrCreate(
                ['title' => (string) $row['title']],
                [
                    'subtitle' => $row['subtitle'] ?? null,
                    'image_desktop' => (string) ($row['imageDesktop'] ?? ''),
                    'image_mobile' => $row['imageMobile'] ?? null,
                    'image_fit' => (string) ($row['imageFit'] ?? 'cover'),
                    'cta_label' => $row['ctaLabel'] ?? null,
                    'cta_url' => $row['ctaUrl'] ?? null,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedPartners(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            Partner::updateOrCreate(
                ['name' => (string) $row['name']],
                [
                    'logo' => (string) ($row['logo'] ?? ''),
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedStudyPrograms(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            StudyProgram::updateOrCreate(
                ['slug' => (string) $row['slug']],
                [
                    'name' => (string) $row['name'],
                    'degree' => (string) ($row['degree'] ?? 'S1'),
                    'accreditation' => (string) ($row['accreditation'] ?? ''),
                    'description' => $row['description'] ?? null,
                    'cover_image' => $row['coverImage'] ?? null,
                    'logo' => $row['logo'] ?? null,
                    'href' => (string) ($row['href'] ?? '/program-studi/'.$row['slug']),
                    'sort_order' => $idx + 1,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedAccreditations(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            ProgramAccreditation::updateOrCreate(
                ['study_program' => (string) $row['studyProgram']],
                [
                    'degree' => (string) ($row['degree'] ?? 'S1'),
                    'accreditation' => (string) ($row['accreditation'] ?? ''),
                    'valid_until' => (string) ($row['validUntil'] ?? ''),
                    'decree_number' => $row['decreeNumber'] ?? null,
                    'issuer' => $row['issuer'] ?? null,
                    'certificate_url' => $row['certificateUrl'] ?? null,
                    'sort_order' => $idx + 1,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedScholarships(array $rows): void
    {
        foreach ($rows as $row) {
            Scholarship::updateOrCreate(
                ['title' => (string) $row['title']],
                [
                    'provider' => $row['provider'] ?? null,
                    'short_description' => (string) ($row['shortDescription'] ?? ''),
                    'poster_path' => (string) ($row['poster'] ?? ''),
                    'registration_start' => (string) ($row['registrationStart'] ?? now()->toDateString()),
                    'registration_end' => (string) ($row['registrationEnd'] ?? now()->addMonth()->toDateString()),
                    'registration_url' => (string) ($row['registrationUrl'] ?? '#'),
                    'status_override' => $row['statusOverride'] ?? null,
                ],
            );
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function seedOrgStructure(array $data): void
    {
        foreach ($data['orgTiers'] ?? [] as $tier) {
            OrgTier::updateOrCreate(
                ['level' => (int) $tier['level']],
                [
                    'name' => (string) $tier['name'],
                    'description' => $tier['description'] ?? null,
                ],
            );
        }

        foreach ($data['orgDivisions'] ?? [] as $div) {
            OrgDivision::updateOrCreate(
                ['code' => (string) $div['code']],
                [
                    'name' => (string) $div['name'],
                    'task_description' => (string) ($div['taskDescription'] ?? ''),
                    'tier_level' => (int) ($div['tierLevel'] ?? 1),
                    'parent_division_code' => $div['parentDivisionCode'] ?? null,
                    'parent_slot_code' => $div['parentSlotCode'] ?? null,
                    'theme_color' => $div['themeColor'] ?? null,
                    'sort_order' => (int) ($div['order'] ?? 1),
                ],
            );
        }

        foreach ($data['orgPositionSlots'] ?? [] as $slot) {
            $holder = $slot['holder'] ?? [];
            OrgPositionSlot::updateOrCreate(
                ['slot_code' => (string) $slot['slotCode']],
                [
                    'title' => (string) $slot['title'],
                    'short_title' => $slot['shortTitle'] ?? null,
                    'tier_level' => (int) ($slot['tierLevel'] ?? 1),
                    'division_code' => (string) ($slot['divisionCode'] ?? 'dekanat'),
                    'branch' => (string) ($slot['branch'] ?? 'dekan'),
                    'parent_slot_code' => $slot['parentSlotCode'] ?? null,
                    'study_program' => $slot['studyProgram'] ?? null,
                    'prodi_role' => $slot['prodiRole'] ?? null,
                    'sort_order' => (int) ($slot['order'] ?? 1),
                    'holder_name' => $holder['name'] ?? null,
                    'holder_photo' => $holder['photo'] ?? null,
                    'holder_unit_detail' => $holder['unitDetail'] ?? null,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedLecturers(array $rows): void
    {
        foreach ($rows as $row) {
            Lecturer::updateOrCreate(
                ['slug' => (string) $row['slug']],
                [
                    'name' => (string) $row['name'],
                    'photo' => $row['photo'] ?? null,
                    'study_program' => (string) ($row['studyProgram'] ?? ''),
                    'functional_position' => (string) ($row['functionalPosition'] ?? ''),
                    'expertise' => $row['expertise'] ?? [],
                    'education_history' => $row['educationHistory'] ?? [],
                    'positions_held' => $row['positionsHeld'] ?? [],
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedAlumni(array $rows): void
    {
        foreach ($rows as $row) {
            AlumniTestimonial::updateOrCreate(
                [
                    'name' => (string) $row['name'],
                    'study_program' => (string) ($row['studyProgram'] ?? ''),
                ],
                [
                    'photo' => $row['photo'] ?? null,
                    'graduation_year' => (string) ($row['graduationYear'] ?? ''),
                    'message' => (string) ($row['message'] ?? ''),
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedFacilities(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            $name = (string) ($row['nameId'] ?? $row['name'] ?? '');
            Facility::updateOrCreate(
                ['slug' => (string) ($row['id'] ?? Str::slug($name))],
                [
                    'name' => $name,
                    'description' => (string) ($row['descriptionId'] ?? $row['description'] ?? ''),
                    'category' => (string) ($row['category'] ?? 'lainnya'),
                    'image' => (string) ($row['image'] ?? ''),
                    'sort_order' => $idx + 1,
                ],
            );
        }
    }

    /**
     * @param  array<string, array<string, mixed>>  $researchData
     */
    private function seedResearch(array $researchData): void
    {
        foreach ($researchData as $prodiKey => $bundle) {
            $journal = $bundle['journal'] ?? null;
            if (is_array($journal)) {
                Journal::updateOrCreate(
                    ['prodi_key' => (string) $prodiKey],
                    [
                        'name' => (string) ($journal['name'] ?? ''),
                        'description' => (string) ($journal['description'] ?? ''),
                        'cover' => (string) ($journal['cover'] ?? ''),
                        'sinta_rank' => (string) ($journal['sintaRank'] ?? ''),
                        'issn_online' => (string) ($journal['issnOnline'] ?? ''),
                        'issn_print' => (string) ($journal['issnPrint'] ?? ''),
                        'chief_editor' => (string) ($journal['chiefEditor'] ?? ''),
                        'indexing' => $journal['indexing'] ?? [],
                        'ojs_url' => (string) ($journal['ojsUrl'] ?? '#'),
                    ],
                );
            }

            foreach ($bundle['publications'] ?? [] as $pub) {
                Publication::updateOrCreate(
                    [
                        'prodi_key' => (string) $prodiKey,
                        'title' => (string) ($pub['title'] ?? ''),
                    ],
                    [
                        'authors' => $pub['authors'] ?? [],
                        'journal_name' => (string) ($pub['journalName'] ?? ''),
                        'year' => (int) ($pub['year'] ?? 2026),
                        'volume' => $pub['volume'] ?? null,
                        'issue' => $pub['issue'] ?? null,
                        'indexing' => (string) ($pub['indexing'] ?? ''),
                        'doi' => (string) ($pub['doi'] ?? ''),
                        'doi_url' => (string) ($pub['doiUrl'] ?? 'https://doi.org'),
                    ],
                );
            }
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedPosts(array $rows): void
    {
        foreach ($rows as $row) {
            Post::updateOrCreate(
                ['slug' => (string) $row['slug']],
                [
                    'title' => (string) $row['title'],
                    'excerpt' => (string) ($row['excerpt'] ?? ''),
                    'content' => trim((string) ($row['content'] ?? '')),
                    'thumbnail' => (string) ($row['thumbnail'] ?? ''),
                    'category' => (string) ($row['category'] ?? 'Berita'),
                    'tags' => $row['tags'] ?? [],
                    'author' => (string) ($row['author'] ?? 'Humas Fakultas'),
                    'reading_time' => (int) ($row['readingTime'] ?? 3),
                    'published_at' => Carbon::parse((string) ($row['publishedAt'] ?? now())),
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedAnnouncements(array $rows): void
    {
        foreach ($rows as $row) {
            Announcement::updateOrCreate(
                ['slug' => (string) $row['slug']],
                [
                    'title' => (string) $row['title'],
                    'category' => (string) ($row['category'] ?? 'Umum'),
                    'priority' => (string) ($row['priority'] ?? 'normal'),
                    'is_pinned' => (bool) ($row['isPinned'] ?? false),
                    'published_at' => Carbon::parse((string) ($row['publishedAt'] ?? now())),
                    'valid_until' => isset($row['validUntil']) ? Carbon::parse((string) $row['validUntil']) : null,
                    'summary' => (string) ($row['summary'] ?? ''),
                    'content' => trim((string) ($row['content'] ?? '')),
                    'attachment_name' => $row['attachmentName'] ?? null,
                    'attachment_size' => $row['attachmentSize'] ?? null,
                    'attachment_url' => $row['attachmentUrl'] ?? null,
                    'issuer' => (string) ($row['issuer'] ?? 'Dekanat FST'),
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedEvents(array $rows): void
    {
        foreach ($rows as $row) {
            Event::updateOrCreate(
                ['slug' => (string) $row['slug']],
                [
                    'title' => (string) $row['title'],
                    'category' => (string) ($row['category'] ?? 'Seminar'),
                    'starts_at' => Carbon::parse((string) ($row['startsAt'] ?? now())),
                    'ends_at' => Carbon::parse((string) ($row['endsAt'] ?? now()->addHours(2))),
                    'location_type' => (string) ($row['locationType'] ?? 'offline'),
                    'venue' => (string) ($row['venue'] ?? ''),
                    'execution_status' => (string) ($row['executionStatus'] ?? 'scheduled'),
                    'speaker' => $row['speaker'] ?? null,
                    'organizer' => (string) ($row['organizer'] ?? 'Fakultas Sains dan Teknologi'),
                    'description' => (string) ($row['description'] ?? ''),
                    'registration_url' => $row['registrationUrl'] ?? null,
                    'is_featured' => (bool) ($row['isFeatured'] ?? false),
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedDocuments(array $rows): void
    {
        foreach ($rows as $row) {
            Document::updateOrCreate(
                ['title' => (string) $row['title']],
                [
                    'category' => (string) ($row['category'] ?? 'Panduan & Pedoman'),
                    'file_type' => (string) ($row['fileType'] ?? 'PDF'),
                    'file_size' => (string) ($row['fileSize'] ?? '1 MB'),
                    'download_count' => (int) ($row['downloadCount'] ?? 0),
                    'updated_date' => Carbon::parse((string) ($row['updatedAt'] ?? now()))->toDateString(),
                    'description' => (string) ($row['description'] ?? ''),
                    'download_url' => (string) ($row['downloadUrl'] ?? '#'),
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedServices(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            AdministrativeService::updateOrCreate(
                ['code' => (string) ($row['id'] ?? Str::slug((string) $row['title']))],
                [
                    'title' => (string) $row['title'],
                    'category' => (string) ($row['category'] ?? 'akademik'),
                    'description' => (string) ($row['description'] ?? ''),
                    'requirements' => $row['requirements'] ?? [],
                    'process_time' => $row['processTime'] ?? null,
                    'target_url' => $row['targetUrl'] ?? null,
                    'cta_label' => (string) ($row['ctaLabel'] ?? 'Ajukan'),
                    'sort_order' => $idx + 1,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedPortals(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            ServicePortal::updateOrCreate(
                ['name' => (string) $row['name']],
                [
                    'description' => (string) ($row['description'] ?? ''),
                    'url' => (string) ($row['url'] ?? '#'),
                    'badge' => (string) ($row['badge'] ?? 'Layanan'),
                    'icon' => (string) ($row['icon'] ?? 'ExternalLink'),
                    'sort_order' => $idx + 1,
                ],
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    private function seedQualityStandards(array $rows): void
    {
        foreach (array_values($rows) as $idx => $row) {
            QualityStandard::updateOrCreate(
                ['code' => (string) $row['code']],
                [
                    'title' => (string) $row['title'],
                    'description' => (string) ($row['desc'] ?? $row['description'] ?? ''),
                    'file_type' => (string) ($row['fileType'] ?? 'PDF'),
                    'file_size' => (string) ($row['fileSize'] ?? '1 MB'),
                    'download_url' => $row['downloadUrl'] ?? null,
                    'sort_order' => $idx + 1,
                ],
            );
        }
    }

    private function seedSampleComplaints(): void
    {
        Complaint::firstOrCreate(
            ['email' => 'mahasiswa.fst@uinbanten.ac.id'],
            [
                'name' => 'Mahasiswa FST',
                'report_type' => 'Kritik & Saran',
                'department_category' => 'Sarana & Lab',
                'message' => 'Mohon penambahan unit pendingin ruangan di Laboratorium Komputasi Terpadu lantai 2.',
                'is_anonymous' => false,
                'status' => 'baru',
                'admin_notes' => null,
            ],
        );

        Complaint::firstOrCreate(
            ['email' => 'anonim@example.com'],
            [
                'name' => null,
                'report_type' => 'Kritik & Saran',
                'department_category' => 'Layanan Akademik',
                'message' => 'Pengajuan surat aktif kuliah online sudah sangat cepat, terima kasih tim akademik.',
                'is_anonymous' => true,
                'status' => 'selesai',
                'admin_notes' => 'Terima kasih atas apresiasi Anda.',
            ],
        );
    }
}

