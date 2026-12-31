<?php

namespace App\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Abstraksi disk penyimpanan publik (mendukung disk lokal `public` maupun
 * Object Storage `s3` seperti Supabase Storage / Cloudflare R2).
 */
class PublicStorage
{
    public static function diskName(): string
    {
        $disk = config('filesystems.public_disk', 'public');

        return is_string($disk) && $disk !== '' ? $disk : 'public';
    }

    public static function disk(): Filesystem
    {
        return Storage::disk(self::diskName());
    }

    public static function put(string $relativePath, string $contents): bool
    {
        $relative = ltrim($relativePath, '/');

        return self::disk()->put($relative, $contents);
    }

    public static function storeUploaded(UploadedFile $file, string $directory): string
    {
        $directory = trim($directory, '/');
        $stored = $file->store($directory, self::diskName());

        return self::url(ltrim((string) $stored, '/'));
    }

    public static function url(string $relativePath): string
    {
        $relative = ltrim($relativePath, '/');
        $diskName = self::diskName();

        if ($diskName === 'public') {
            return '/storage/'.$relative;
        }

        $configuredUrl = config("filesystems.disks.{$diskName}.url");
        if (is_string($configuredUrl) && trim($configuredUrl) !== '') {
            return rtrim(trim($configuredUrl), '/').'/'.$relative;
        }

        return Storage::disk($diskName)->url($relative);
    }

    /**
     * Resolve path/URL aset publik secara aman untuk disk lokal (`public`)
     * maupun Object Storage (`s3` seperti Supabase Storage).
     */
    public static function resolveUrl(?string $pathOrUrl): string
    {
        if ($pathOrUrl === null) {
            return '';
        }

        $trimmed = trim($pathOrUrl);
        if ($trimmed === '') {
            return '';
        }

        if (str_starts_with($trimmed, 'http://') || str_starts_with($trimmed, 'https://')) {
            $host = strtolower((string) parse_url($trimmed, PHP_URL_HOST));
            $path = parse_url($trimmed, PHP_URL_PATH);
            $appHost = strtolower((string) parse_url((string) config('app.url'), PHP_URL_HOST));

            $isLocalHost = in_array($host, ['localhost', '127.0.0.1', '::1'], true)
                || ($appHost !== '' && $host === $appHost);

            if ($isLocalHost && is_string($path) && str_starts_with($path, '/storage/')) {
                $relative = ltrim(substr($path, strlen('/storage/')), '/');

                return $relative !== '' ? self::url($relative) : '';
            }

            return $trimmed;
        }

        if (str_starts_with($trimmed, '//')) {
            return '';
        }

        if (preg_match('/^[a-zA-Z][a-zA-Z0-9+.-]*:/', $trimmed) === 1) {
            return '';
        }

        if (str_starts_with($trimmed, '/storage/')) {
            $relative = ltrim(substr($trimmed, strlen('/storage/')), '/');

            return $relative !== '' ? self::url($relative) : '';
        }

        if (str_starts_with($trimmed, '/')) {
            return $trimmed;
        }

        return self::url($trimmed);
    }

    public static function relativeFromUrl(?string $pathOrUrl): ?string
    {
        if ($pathOrUrl === null) {
            return null;
        }

        $trimmed = trim($pathOrUrl);
        if ($trimmed === '') {
            return null;
        }

        if (str_starts_with($trimmed, '/storage/')) {
            return ltrim(substr($trimmed, strlen('/storage/')), '/');
        }

        $diskName = self::diskName();
        if ($diskName !== 'public') {
            $configuredUrl = config("filesystems.disks.{$diskName}.url");
            if (is_string($configuredUrl) && trim($configuredUrl) !== '') {
                $prefix = rtrim(trim($configuredUrl), '/').'/';
                if (str_starts_with($trimmed, $prefix)) {
                    return ltrim(substr($trimmed, strlen($prefix)), '/');
                }
            }
        }

        if (! str_starts_with($trimmed, 'http://') && ! str_starts_with($trimmed, 'https://') && ! str_starts_with($trimmed, '/')) {
            return ltrim($trimmed, '/');
        }

        return null;
    }

    public static function deleteByUrl(?string $pathOrUrl): void
    {
        $relative = self::relativeFromUrl($pathOrUrl);
        if ($relative === null || $relative === '') {
            return;
        }

        $disk = self::disk();
        if ($disk->exists($relative)) {
            $disk->delete($relative);
        }
    }

    public static function downloadByUrl(?string $pathOrUrl, ?string $downloadName = null): StreamedResponse|RedirectResponse|null
    {
        if ($pathOrUrl === null || trim($pathOrUrl) === '') {
            return null;
        }

        $relative = self::relativeFromUrl($pathOrUrl);
        if ($relative !== null && self::disk()->exists($relative)) {
            $name = $downloadName ?: basename($relative);

            return self::disk()->download($relative, $name);
        }

        if (Str::startsWith($pathOrUrl, ['http://', 'https://'])) {
            return redirect()->away($pathOrUrl);
        }

        return null;
    }
}
