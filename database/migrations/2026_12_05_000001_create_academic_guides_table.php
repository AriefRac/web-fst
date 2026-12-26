<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('panduan_akademik', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->string('gdrive_url', 512);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('panduan_akademik');
    }
};
