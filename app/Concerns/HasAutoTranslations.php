<?php

namespace App\Concerns;

use App\Services\AutoTranslator;
use Illuminate\Database\Eloquent\Model;

/**
 * Trait untuk menerjemahkan kolom teks/HTML secara otomatis saat admin menyimpan konten baru atau mengedit data.
 */
trait HasAutoTranslations
{
    public static function bootHasAutoTranslations(): void
    {
        static::saving(function (Model $model): void {
            /** @var self $model */
            $model->syncAutoTranslations();
        });
    }

    /**
     * Daftar nama kolom teks biasa yang diterjemahkan otomatis saat disimpan.
     *
     * @return list<string>
     */
    protected function translatableFields(): array
    {
        return [];
    }

    /**
     * Daftar nama kolom HTML yang diterjemahkan otomatis saat disimpan.
     *
     * @return list<string>
     */
    protected function translatableHtmlFields(): array
    {
        return [];
    }

    /**
     * Istilah khusus milik record (mis. nama orang) yang tidak boleh diterjemahkan.
     *
     * @return list<string>
     */
    protected function nonTranslatableTerms(): array
    {
        return [];
    }

    /**
     * Terjemahkan field yang berubah ke bahasa Inggris (`en`) sebelum disimpan ke database.
     */
    public function syncAutoTranslations(string $targetLang = 'en'): void
    {
        $plainFields = $this->translatableFields();
        $htmlFields = $this->translatableHtmlFields();
        $allFields = array_values(array_unique([...$plainFields, ...$htmlFields]));

        if ($allFields === []) {
            return;
        }

        $existingTranslations = is_array($this->getAttribute('translations'))
            ? $this->getAttribute('translations')
            : [];

        /** @var array<string, string> $langBucket */
        $langBucket = is_array($existingTranslations[$targetLang] ?? null)
            ? $existingTranslations[$targetLang]
            : [];

        $batch = [];
        $preserve = $this->nonTranslatableTerms();

        foreach ($allFields as $field) {
            $value = $this->getAttribute($field);
            if (! is_string($value) || trim($value) === '') {
                unset($langBucket[$field]);

                continue;
            }

            // Lewati bila admin sudah menyediakan terjemahan manual pada penyimpanan ini
            if (
                $this->isDirty('translations') &&
                isset($langBucket[$field]) &&
                trim($langBucket[$field]) !== ''
            ) {
                continue;
            }

            // Hanya terjemahkan jika field baru/berubah atau belum ada terjemahan
            if (
                $this->isDirty($field) ||
                ! isset($langBucket[$field]) ||
                trim($langBucket[$field]) === ''
            ) {
                $batch[] = [
                    'key' => $field,
                    'text' => $value,
                    'format' => in_array($field, $htmlFields, true) ? 'html' : 'text',
                    'preserve' => $preserve,
                ];
            }
        }

        if ($batch === []) {
            return;
        }

        $translated = app(AutoTranslator::class)->translateBatch(
            $batch,
            $targetLang,
        );

        foreach ($translated as $field => $translatedValue) {
            if ($translatedValue !== '') {
                $langBucket[$field] = $translatedValue;
            }
        }

        $existingTranslations[$targetLang] = $langBucket;
        $this->setAttribute('translations', $existingTranslations);
    }

    /**
     * Ambil versi terjemahan field jika tersedia; kembalikan null agar frontend dapat membedakan.
     */
    public function translated(string $field, string $locale = 'en'): ?string
    {
        $translations = $this->getAttribute('translations');
        if (! is_array($translations)) {
            return null;
        }

        $bucket = $translations[$locale] ?? null;
        if (! is_array($bucket)) {
            return null;
        }

        $value = $bucket[$field] ?? null;

        return is_string($value) && trim($value) !== '' ? $value : null;
    }
}
