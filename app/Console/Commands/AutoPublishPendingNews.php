<?php

namespace App\Console\Commands;

use App\Models\Post;
use Illuminate\Console\Command;

class AutoPublishPendingNews extends Command
{
    protected $signature = 'berita:auto-publish';

    protected $description = 'Terbitkan otomatis berita pengajuan yang tidak ditinjau selama 7 hari';

    public function handle(): int
    {
        $count = Post::autoPublishStaleSubmissions();
        $this->info("Berhasil menerbitkan otomatis {$count} berita yang melewati batas 7 hari.");

        return self::SUCCESS;
    }
}
