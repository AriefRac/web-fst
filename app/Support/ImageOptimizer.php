<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Mengoptimalkan unggahan gambar CMS secara aman (validasi magic-byte MIME,
 * proteksi decompression bomb, resize proporsional, dan konversi ke WebP
 * untuk menghapus metadata EXIF & payload tersembunyi).
 */
class ImageOptimizer
{
    /** @var array<string, string> */
    private const ALLOWED_MIME_TO_EXT = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    private const MAX_DIMENSION_PX = 8000;

    private const MAX_TOTAL_PIXELS = 40_000_000;

    public static function storePublic(
        UploadedFile $file,
        string $directory,
        int $maxWidth = 1600,
        int $quality = 82,
    ): string {
        $directory = trim($directory, '/');
        $realPath = $file->getRealPath();

        if ($realPath === false || ! is_file($realPath)) {
            throw ValidationException::withMessages([
                'image' => 'Berkas gambar tidak valid atau gagal dibaca.',
            ]);
        }

        // 1. Validasi MIME asli berdasarkan magic bytes (bukan ekstensi/header klien)
        $detectedMime = self::detectMimeType($realPath);
        if ($detectedMime === null || ! isset(self::ALLOWED_MIME_TO_EXT[$detectedMime])) {
            throw ValidationException::withMessages([
                'image' => 'Format gambar tidak didukung. Hanya JPG, PNG, WebP, atau GIF yang diperbolehkan.',
            ]);
        }

        // 2. Proteksi decompression bomb (pixel flood) sebelum decode ke memori
        $dimensions = @getimagesize($realPath);
        if ($dimensions === false || $dimensions[0] < 1 || $dimensions[1] < 1) {
            throw ValidationException::withMessages([
                'image' => 'Berkas gambar rusak atau tidak memiliki dimensi yang valid.',
            ]);
        }

        $srcWidth = (int) $dimensions[0];
        $srcHeight = (int) $dimensions[1];
        if (
            $srcWidth > self::MAX_DIMENSION_PX
            || $srcHeight > self::MAX_DIMENSION_PX
            || ($srcWidth * $srcHeight) > self::MAX_TOTAL_PIXELS
        ) {
            throw ValidationException::withMessages([
                'image' => 'Resolusi gambar terlalu besar (maksimal 8000×8000 piksel).',
            ]);
        }

        $targetWidth = max(1, $maxWidth);

        // 3. Re-encode ke WebP memakai PHP GD (menghapus EXIF & potensi polyglot)
        if (self::canOptimizeWithGd()) {
            $stored = self::encodeWithGd($realPath, $directory, $targetWidth, $quality);
            if ($stored !== null) {
                return $stored;
            }
        }

        // 4. Alternatif: re-encode ke WebP memakai PHP Imagick jika tersedia
        if (class_exists(\Imagick::class)) {
            $stored = self::encodeWithImagick($realPath, $directory, $targetWidth, $quality);
            if ($stored !== null) {
                return $stored;
            }
        }

        // 5. Fallback aman bila GD/Imagick belum aktif: simpan dengan nama acak & ekstensi dari MIME terverifikasi
        $safeExt = self::ALLOWED_MIME_TO_EXT[$detectedMime];
        $relativePath = $directory.'/'.Str::random(40).'.'.$safeExt;
        $rawBytes = file_get_contents($realPath);
        if ($rawBytes !== false) {
            Storage::disk('public')->put($relativePath, $rawBytes);

            return '/storage/'.$relativePath;
        }

        $stored = $file->store($directory, 'public');

        return '/storage/'.ltrim((string) $stored, '/');
    }

    private static function detectMimeType(string $realPath): ?string
    {
        if (function_exists('finfo_open')) {
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            if ($finfo !== false) {
                $mime = finfo_file($finfo, $realPath);
                finfo_close($finfo);
                if (is_string($mime) && $mime !== '') {
                    return strtolower(trim($mime));
                }
            }
        }

        $info = @getimagesize($realPath);
        if (is_array($info) && $info['mime'] !== '') {
            return strtolower(trim($info['mime']));
        }

        return null;
    }

    private static function canOptimizeWithGd(): bool
    {
        return extension_loaded('gd')
            && function_exists('imagecreatefromstring')
            && function_exists('imagewebp');
    }

    /**
     * @param  int<1, max>  $targetWidth
     */
    private static function encodeWithGd(
        string $realPath,
        string $directory,
        int $targetWidth,
        int $quality,
    ): ?string {
        try {
            $raw = file_get_contents($realPath);
            if ($raw === false) {
                return null;
            }

            $image = @imagecreatefromstring($raw);
            if ($image === false) {
                return null;
            }

            $width = imagesx($image);
            $height = imagesy($image);

            if ($width > $targetWidth) {
                $targetHeight = max(1, (int) round($height * ($targetWidth / $width)));
                $resized = imagecreatetruecolor($targetWidth, $targetHeight);

                if ($resized !== false) {
                    imagealphablending($resized, false);
                    imagesavealpha($resized, true);
                    $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
                    if ($transparent !== false) {
                        imagefilledrectangle($resized, 0, 0, $targetWidth, $targetHeight, $transparent);
                    }
                    imagecopyresampled($resized, $image, 0, 0, 0, 0, $targetWidth, $targetHeight, $width, $height);
                    imagedestroy($image);
                    $image = $resized;
                }
            } else {
                imagepalettetotruecolor($image);
                imagealphablending($image, true);
                imagesavealpha($image, true);
            }

            ob_start();
            $encoded = imagewebp($image, null, $quality);
            $webpBinary = ob_get_clean();
            imagedestroy($image);

            if (! $encoded || ! is_string($webpBinary) || $webpBinary === '') {
                return null;
            }

            $relativePath = $directory.'/'.Str::random(40).'.webp';
            Storage::disk('public')->put($relativePath, $webpBinary);

            return '/storage/'.$relativePath;
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * @param  int<1, max>  $targetWidth
     */
    private static function encodeWithImagick(
        string $realPath,
        string $directory,
        int $targetWidth,
        int $quality,
    ): ?string {
        try {
            $imagick = new \Imagick($realPath);
            $imagick->autoOrient();
            $imagick->stripImage();

            $width = $imagick->getImageWidth();
            if ($width > $targetWidth) {
                $imagick->thumbnailImage($targetWidth, 0);
            }

            $imagick->setImageFormat('webp');
            $imagick->setImageCompressionQuality($quality);
            $webpBinary = $imagick->getImageBlob();
            $imagick->clear();
            $imagick->destroy();

            if ($webpBinary === '') {
                return null;
            }

            $relativePath = $directory.'/'.Str::random(40).'.webp';
            Storage::disk('public')->put($relativePath, $webpBinary);

            return '/storage/'.$relativePath;
        } catch (Throwable) {
            return null;
        }
    }
}
