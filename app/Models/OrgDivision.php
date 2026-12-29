<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $code
 * @property string $name
 * @property string|null $task_description
 * @property int $tier_level
 * @property string|null $parent_division_code
 * @property string|null $parent_slot_code
 * @property string|null $theme_color
 * @property int $sort_order
 * @property bool $is_active
 */
#[Fillable([
    'code',
    'name',
    'task_description',
    'tier_level',
    'parent_division_code',
    'parent_slot_code',
    'theme_color',
    'sort_order',
    'is_active',
])]
class OrgDivision extends Model
{
    public const THEME_COLORS = ['amber', 'blue', 'rose', 'violet', 'teal'];

    protected $table = 'divisi_organisasi';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tier_level' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'taskDescription' => $this->task_description ?? '',
            'tierLevel' => $this->tier_level,
            'parentDivisionCode' => $this->parent_division_code,
            'parentSlotCode' => $this->parent_slot_code,
            'themeColor' => in_array($this->theme_color, self::THEME_COLORS, true) ? $this->theme_color : null,
            'order' => $this->sort_order,
        ];
    }
}
