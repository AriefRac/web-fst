<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('translation_entries', function (Blueprint $table) {
            $table->id();
            $table->char('source_hash', 64);
            $table->string('source_lang', 8)->default('id');
            $table->string('target_lang', 8);
            $table->string('format', 16)->default('text');
            $table->longText('source_text');
            $table->longText('translated_text');
            $table->timestamps();

            $table->unique(['source_hash', 'target_lang']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('translation_entries');
    }
};
