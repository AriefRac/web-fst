<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class SortOrderShift
{
    /**
     * Cadangkan slot urutan `1..N` saat menambah atau mengubah item:
     * item yang ditempatkan di `targetOrder` disisipkan pada posisi tersebut,
     * lalu seluruh item dalam cakupan dirapatkan berurutan 1..N tanpa celah kosong.
     *
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $scopedQuery
     */
    public static function reserve(Builder $scopedQuery, int $targetOrder, ?int $ignoreId = null): int
    {
        $query = clone $scopedQuery;
        if ($ignoreId !== null) {
            $query->whereKeyNot($ignoreId);
        }

        $others = $query
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->values();

        $total = $others->count() + 1;
        $resolvedOrder = max(1, min($targetOrder > 0 ? $targetOrder : $total, $total));
        $insertIndex = $resolvedOrder - 1;

        $position = 1;
        foreach ($others as $idx => $row) {
            if ($idx === $insertIndex) {
                $position++;
            }

            if ((int) $row->getAttribute('sort_order') !== $position) {
                $row->forceFill(['sort_order' => $position])->save();
            }

            $position++;
        }

        return $resolvedOrder;
    }

    /**
     * Rapatkan ulang seluruh urutan item menjadi 1..N (mis. setelah penghapusan).
     *
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $scopedQuery
     */
    public static function compact(Builder $scopedQuery): void
    {
        $rows = (clone $scopedQuery)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->values();

        foreach ($rows as $idx => $row) {
            $expected = $idx + 1;
            if ((int) $row->getAttribute('sort_order') !== $expected) {
                $row->forceFill(['sort_order' => $expected])->save();
            }
        }
    }
}
