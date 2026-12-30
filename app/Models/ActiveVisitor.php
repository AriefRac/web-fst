<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class ActiveVisitor extends Model
{
    public const ACTIVE_WINDOW_SECONDS = 120;

    protected $table = 'pengunjung_aktif';

    protected $primaryKey = 'visitor_key';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'visitor_key',
        'last_seen_at',
    ];

    protected function casts(): array
    {
        return [
            'last_seen_at' => 'datetime',
        ];
    }

    public static function touchVisitor(string $visitorKey): int
    {
        if (! Schema::hasTable('pengunjung_aktif')) {
            return 0;
        }

        $now = now();
        $cutoff = $now->copy()->subSeconds(self::ACTIVE_WINDOW_SECONDS);

        static::query()
            ->where('last_seen_at', '<', $cutoff)
            ->delete();

        static::query()->upsert(
            [
                'visitor_key' => $visitorKey,
                'last_seen_at' => $now,
            ],
            ['visitor_key'],
            ['last_seen_at'],
        );

        return static::query()->count();
    }

    public static function countOnline(): int
    {
        if (! Schema::hasTable('pengunjung_aktif')) {
            return 0;
        }

        $cutoff = now()->subSeconds(self::ACTIVE_WINDOW_SECONDS);

        return static::query()
            ->where('last_seen_at', '>=', $cutoff)
            ->count();
    }
}

