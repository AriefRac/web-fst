<?php

namespace App\Enums;

enum NewsStatus: string
{
    case Draft = 'draft';
    case MenungguTinjauan = 'menunggu_tinjauan';
    case PerluRevisi = 'perlu_revisi';
    case Terbit = 'terbit';
    case Ditolak = 'ditolak';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::MenungguTinjauan => 'Menunggu Tinjauan',
            self::PerluRevisi => 'Perlu Revisi',
            self::Terbit => 'Terbit',
            self::Ditolak => 'Ditolak',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }
}
