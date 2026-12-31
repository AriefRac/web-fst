<?php

namespace Tests\Feature;

use App\Enums\NewsStatus;
use App\Models\Post;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewsWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_loads_seeded_published_posts_and_hides_non_published_posts(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/home')
                ->where('headlinePost.slug', 'peresmian-smart-integrated-research-center')
                ->has('latestPosts', 4));

        $this->get('/berita')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/berita')
                ->has('posts', 13));

        $draft = Post::create([
            'title' => 'Draft Berita Rahasia',
            'slug' => 'draft-berita-rahasia',
            'excerpt' => 'Ringkasan draft.',
            'content' => '<p>Isi draft</p>',
            'thumbnail' => 'https://picsum.photos/seed/draft/1280/720',
            'category' => 'Kegiatan',
            'author_name' => 'Admin Prodi',
            'reading_time' => 2,
            'status' => NewsStatus::Draft,
        ]);

        $this->get("/berita/{$draft->slug}")->assertNotFound();
    }

    public function test_headline_pin_supports_only_3_7_14_30_days_and_auto_expires(): void
    {
        $humas = User::factory()->adminHumas()->create();
        $olderPost = Post::query()->where('slug', 'juara-1-kompetisi-inovasi-nasional-2026')->firstOrFail();
        $newestPost = Post::query()->where('slug', 'peresmian-smart-integrated-research-center')->firstOrFail();

        // Tolak durasi di luar 3, 7, 14, 30 hari
        $this->actingAs($humas)
            ->put("/berita/{$olderPost->id}/pin", [
                'is_headline' => true,
                'headline_duration_days' => 5,
            ])
            ->assertSessionHasErrors('headline_duration_days');

        // Pin berita lama selama 7 hari
        $this->actingAs($humas)
            ->put("/berita/{$olderPost->id}/pin", [
                'is_headline' => true,
                'headline_duration_days' => 7,
            ])
            ->assertRedirect();

        $olderPost->refresh();
        $this->assertTrue($olderPost->is_headline);
        $this->assertSame(7, $olderPost->headline_duration_days);
        $this->assertNotNull($olderPost->headline_until);
        $this->assertTrue($olderPost->headline_until->isFuture());

        // Beranda & /berita langsung memakai berita yang di-pin meski tanggal terbitnya lebih lama
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('headlinePost.id', $olderPost->id)
                ->where('latestPosts.0.id', $newestPost->id));

        $this->get('/berita')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('headlineId', $olderPost->id));

        // Pin berita lain selama 14 hari otomatis melepas pin sebelumnya
        $thirdPost = Post::query()->where('slug', 'kuliah-umum-praktisi-industri-digital')->firstOrFail();
        $this->actingAs($humas)
            ->put("/berita/{$thirdPost->id}/pin", [
                'is_headline' => true,
                'headline_duration_days' => 14,
            ])
            ->assertRedirect();

        $this->assertFalse($olderPost->fresh()->is_headline);
        $this->assertTrue($thirdPost->fresh()->is_headline);

        // Simulasikan durasi pin 14 hari telah berakhir -> otomatis fallback ke berita terbit terbaru
        $thirdPost->update(['headline_until' => now()->subMinute()]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('headlinePost.id', $newestPost->id));
    }

    public function test_admin_prodi_workflow_locks_submitted_and_published_posts_and_sanitizes_html(): void
    {
        $informatika = StudyProgram::query()->where('slug', 'informatika')->firstOrFail();
        $fisika = StudyProgram::query()->where('slug', 'fisika')->firstOrFail();

        $adminInformatika = User::factory()->adminProdi($informatika)->create();
        $adminFisika = User::factory()->adminProdi($fisika)->create();
        $humas = User::factory()->adminHumas()->create();

        // Admin Prodi tidak boleh memaksa status terbit atau pin
        $this->actingAs($adminInformatika)
            ->post('/berita', [
                'title' => 'Workshop Keamanan Siber Prodi Informatika',
                'content' => '<p>Materi keamanan siber.</p><script>alert("xss")</script>',
                'category' => 'Kegiatan',
                'status' => NewsStatus::Terbit->value,
                'is_headline' => true,
                'headline_duration_days' => 30,
            ])
            ->assertSessionHasErrors('status');

        // Buat berita sebagai draft (berhasil, script dibersihkan, prodi dipaksa milik akun)
        $this->actingAs($adminInformatika)
            ->post('/berita', [
                'title' => 'Workshop Keamanan Siber Prodi Informatika',
                'content' => '<p>Materi keamanan siber.</p><script>alert("xss")</script>',
                'category' => 'Kegiatan',
                'status' => NewsStatus::Draft->value,
                'program_studi_id' => $fisika->id,
            ])
            ->assertRedirect();

        $post = Post::query()
            ->where('slug', 'workshop-keamanan-siber-prodi-informatika')
            ->firstOrFail();

        $this->assertSame($informatika->id, $post->program_studi_id);
        $this->assertSame(NewsStatus::Draft, $post->status);
        $this->assertStringNotContainsString('<script>', $post->content);

        // Ajukan ke Admin Humas
        $this->actingAs($adminInformatika)
            ->post("/berita/{$post->id}/ajukan")
            ->assertRedirect();

        $this->assertSame(NewsStatus::MenungguTinjauan, $post->fresh()->status);

        // Setelah diajukan, Admin Prodi terkunci tidak bisa mengedit maupun menghapus (Anti-Bypass)
        $this->actingAs($adminInformatika)
            ->put("/berita/{$post->id}", ['title' => 'Ubah Setelah Diajukan'])
            ->assertForbidden();

        $this->actingAs($adminInformatika)
            ->delete("/berita/{$post->id}")
            ->assertForbidden();

        // Admin Prodi lain (Fisika) tidak bisa menyentuh berita Informatika
        $this->actingAs($adminFisika)
            ->post("/berita/{$post->id}/tinjau", ['decision' => 'terbitkan'])
            ->assertForbidden();

        // Admin Humas mengembalikan untuk revisi
        $this->actingAs($humas)
            ->post("/berita/{$post->id}/tinjau", [
                'decision' => 'revisi',
                'review_notes' => 'Tambahkan foto kegiatan dan detail narasumber.',
            ])
            ->assertRedirect();

        $this->assertSame(NewsStatus::PerluRevisi, $post->fresh()->status);

        // Kini Admin Prodi dapat mengedit kembali dan mengajukan ulang
        $this->actingAs($adminInformatika)
            ->put("/berita/{$post->id}", [
                'title' => 'Workshop Keamanan Siber FST 2026',
                'status' => NewsStatus::MenungguTinjauan->value,
            ])
            ->assertRedirect();

        // Admin Humas menyetujui, menerbitkan, dan mem-pin selama 3 hari
        $this->actingAs($humas)
            ->post("/berita/{$post->id}/tinjau", [
                'decision' => 'terbitkan',
                'is_headline' => true,
                'headline_duration_days' => 3,
            ])
            ->assertRedirect();

        $post->refresh();
        $this->assertSame(NewsStatus::Terbit, $post->status);
        $this->assertTrue($post->hasActivePin());
        $this->assertSame(3, $post->headline_duration_days);

        // Setelah terbit, Admin Prodi terkunci tidak bisa mengedit isi berita yang sudah disetujui
        $this->actingAs($adminInformatika)
            ->put("/berita/{$post->id}", ['title' => 'Diubah Diam-Diam'])
            ->assertForbidden();

        // Berita terbit dapat diakses oleh pengunjung publik
        $this->get("/berita/{$post->slug}")->assertOk();
    }

    public function test_pending_news_auto_publishes_after_7_days_without_review(): void
    {
        $informatika = StudyProgram::query()->where('slug', 'informatika')->firstOrFail();
        $adminInformatika = User::factory()->adminProdi($informatika)->create();

        $stalePost = Post::create([
            'author_id' => $adminInformatika->id,
            'program_studi_id' => $informatika->id,
            'title' => 'Berita Prodi Lama Belum Ditinjau',
            'slug' => 'berita-prodi-lama-belum-ditinjau',
            'excerpt' => 'Ringkasan berita lama.',
            'content' => '<p>Isi berita lama.</p>',
            'thumbnail' => '/images/prodi/defaults/default-3d.webp',
            'category' => 'Kegiatan',
            'author_name' => $adminInformatika->name,
            'reading_time' => 2,
            'status' => NewsStatus::MenungguTinjauan,
            'submitted_at' => now()->subDays(7)->subMinute(),
        ]);

        $recentPost = Post::create([
            'author_id' => $adminInformatika->id,
            'program_studi_id' => $informatika->id,
            'title' => 'Berita Prodi Baru Diajukan',
            'slug' => 'berita-prodi-baru-diajukan',
            'excerpt' => 'Ringkasan berita baru.',
            'content' => '<p>Isi berita baru.</p>',
            'thumbnail' => '/images/prodi/defaults/default-3d.webp',
            'category' => 'Kegiatan',
            'author_name' => $adminInformatika->name,
            'reading_time' => 2,
            'status' => NewsStatus::MenungguTinjauan,
            'submitted_at' => now()->subDays(6),
        ]);

        $this->artisan('berita:auto-publish')->assertSuccessful();

        $stalePost->refresh();
        $recentPost->refresh();

        $this->assertSame(NewsStatus::Terbit, $stalePost->status);
        $this->assertNotNull($stalePost->published_at);
        $this->assertNotNull($stalePost->review_notes);
        $this->assertSame(NewsStatus::MenungguTinjauan, $recentPost->status);

        $this->get("/berita/{$stalePost->slug}")->assertOk();
        $this->get("/berita/{$recentPost->slug}")->assertNotFound();
    }
}
