<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

/**
 * @property int $id
 * @property string $group
 * @property string $name
 * @property string $slug
 * @property int $sort_order
 * @property bool $is_active
 */
#[Fillable([
    'group',
    'name',
    'slug',
    'sort_order',
    'is_active',
])]
class ContentCategory extends Model
{
    public const GROUPS = [
        'berita' => 'Berita',
        'agenda' => 'Agenda',
        'pengumuman' => 'Pengumuman',
        'dokumen' => 'Dokumen',
        'fasilitas' => 'Fasilitas',
    ];

    protected $table = 'kategori_konten';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Ambil daftar nama kategori aktif untuk modul tertentu (dengan fallback aman).
     *
     * @param  list<string>  $fallback
     * @return list<string>
     */
    public static function namesFor(string $group, array $fallback): array
    {
        if (! Schema::hasTable('kategori_konten')) {
            return $fallback;
        }

        $names = self::query()
            ->where('group', $group)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->pluck('name')
            ->all();

        return $names !== [] ? array_values($names) : $fallback;
    }

    /**
     * Ambil pasangan slug => nama untuk modul yang memakai slug (mis. fasilitas).
     *
     * @param  array<string, string>  $fallback
     * @return array<string, string>
     */
    public static function keyedFor(string $group, array $fallback): array
    {
        if (! Schema::hasTable('kategori_konten')) {
            return $fallback;
        }

        $rows = self::query()
            ->where('group', $group)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->pluck('name', 'slug')
            ->all();

        return $rows !== [] ? $rows : $fallback;
    }

    /**
     * Daftar lengkap kategori (aktif & nonaktif) untuk modal kelola kategori per modul.
     *
     * @return list<array{id: int, name: string, sortOrder: int, isActive: bool}>
     */
    public static function forGroup(string $group): array
    {
        if (! Schema::hasTable('kategori_konten')) {
            return [];
        }

        return array_values(
            self::query()
                ->where('group', $group)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get()
                ->map(fn (self $item): array => [
                    'id' => $item->id,
                    'name' => $item->name,
                    'sortOrder' => $item->sort_order,
                    'isActive' => $item->is_active,
                ])
                ->all(),
        );
    }
}
