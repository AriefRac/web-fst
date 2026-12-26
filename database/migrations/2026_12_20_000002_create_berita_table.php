<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('berita', function (Blueprint $table) {
            $table->id();
            $table->foreignId('author_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->foreignId('program_studi_id')
                ->nullable()
                ->constrained('program_studi')
                ->nullOnDelete();
            $table->string('title', 255);
            $table->string('title_en', 255)->nullable();
            $table->string('slug', 255)->unique();
            $table->text('excerpt');
            $table->text('excerpt_en')->nullable();
            $table->longText('content');
            $table->longText('content_en')->nullable();
            $table->string('thumbnail', 512);
            $table->string('category', 100)->index();
            $table->json('tags')->nullable();
            $table->json('tags_en')->nullable();
            $table->string('author_name', 255);
            $table->unsignedSmallInteger('reading_time')->default(3);
            $table->string('status', 32)->default('draft')->index();
            $table->text('review_notes')->nullable();
            $table->foreignId('reviewed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->boolean('is_headline')->default(false)->index();
            $table->unsignedTinyInteger('headline_duration_days')->nullable();
            $table->timestamp('headline_until')->nullable()->index();
            $table->timestamp('published_at')->nullable()->index();
            $table->timestamps();
        });

        $jsonPath = database_path('seeders/data/initial_content.json');
        if (! is_file($jsonPath)) {
            return;
        }

        /** @var array<string, mixed> $data */
        $data = json_decode((string) file_get_contents($jsonPath), true, 512, JSON_THROW_ON_ERROR);
        $posts = $data['posts'] ?? [];
        $now = now();

        foreach ($posts as $row) {
            if (! is_array($row) || empty($row['slug']) || empty($row['title'])) {
                continue;
            }

            $publishedAt = Carbon::parse((string) ($row['publishedAt'] ?? $now));

            DB::table('berita')->insert([
                'author_id' => null,
                'program_studi_id' => null,
                'title' => (string) $row['title'],
                'title_en' => $row['titleEn'] ?? null,
                'slug' => (string) $row['slug'],
                'excerpt' => (string) ($row['excerpt'] ?? ''),
                'excerpt_en' => $row['excerptEn'] ?? null,
                'content' => trim((string) ($row['content'] ?? '')),
                'content_en' => $row['contentEn'] ?? null,
                'thumbnail' => (string) ($row['thumbnail'] ?? ''),
                'category' => (string) ($row['category'] ?? 'Kegiatan'),
                'tags' => json_encode($row['tags'] ?? [], JSON_UNESCAPED_UNICODE),
                'tags_en' => isset($row['tagsEn']) ? json_encode($row['tagsEn'], JSON_UNESCAPED_UNICODE) : null,
                'author_name' => (string) ($row['author'] ?? 'Humas Fakultas'),
                'reading_time' => (int) ($row['readingTime'] ?? 3),
                'status' => 'terbit',
                'review_notes' => null,
                'reviewed_by' => null,
                'reviewed_at' => $publishedAt,
                'is_headline' => false,
                'headline_duration_days' => null,
                'headline_until' => null,
                'published_at' => $publishedAt,
                'created_at' => $publishedAt,
                'updated_at' => $publishedAt,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('berita');
    }
};
