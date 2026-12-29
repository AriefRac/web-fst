<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string $slot_code
 * @property string $title
 * @property string|null $short_title
 * @property int $tier_level
 * @property string $division_code
 * @property string $branch
 * @property string|null $parent_slot_code
 * @property string|null $study_program
 * @property string|null $prodi_role
 * @property string|null $holder_type
 * @property int|null $holder_id
 * @property string|null $holder_name
 * @property string|null $holder_photo_path
 * @property string|null $holder_unit_detail
 * @property int $sort_order
 * @property bool $is_active
 * @property-read Lecturer|null $lecturer
 * @property-read StaffMember|null $staffMember
 */
#[Fillable([
    'slot_code',
    'title',
    'short_title',
    'tier_level',
    'division_code',
    'branch',
    'parent_slot_code',
    'study_program',
    'prodi_role',
    'holder_type',
    'holder_id',
    'holder_name',
    'holder_photo_path',
    'holder_unit_detail',
    'sort_order',
    'is_active',
])]
class OrgPositionSlot extends Model
{
    public const BRANCHES = [
        'dekan' => 'Dekan',
        'wakil-dekan' => 'Wakil Dekan',
        'prodi' => 'Program Studi',
        'laboratorium' => 'Laboratorium',
        'tata-usaha' => 'Tata Usaha',
        'fungsional' => 'Fungsional',
    ];

    protected $table = 'jabatan_organisasi';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tier_level' => 'integer',
            'holder_id' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Lecturer, $this>
     */
    public function lecturer(): BelongsTo
    {
        return $this->belongsTo(Lecturer::class, 'holder_id');
    }

    /**
     * @return BelongsTo<StaffMember, $this>
     */
    public function staffMember(): BelongsTo
    {
        return $this->belongsTo(StaffMember::class, 'holder_id');
    }

    public function resolvedHolderPhotoUrl(): ?string
    {
        if (! $this->holder_photo_path) {
            return null;
        }

        if (str_starts_with($this->holder_photo_path, 'http://') || str_starts_with($this->holder_photo_path, 'https://') || str_starts_with($this->holder_photo_path, '/')) {
            return $this->holder_photo_path;
        }

        return '/storage/'.ltrim($this->holder_photo_path, '/');
    }

    /**
     * Mengambil data pemangku jabatan langsung dari master SDM (Dosen / Tenaga Kependidikan)
     * agar perubahan nama & foto di SDM otomatis tercermin di Struktur Organisasi.
     *
     * @return array{staffId: int|null, staffType: 'dosen'|'tendik'|null, name: string, photo: string|null, subtitle: string|null}|null
     */
    public function resolvedHolder(): ?array
    {
        if ($this->holder_type === 'dosen' && $this->holder_id !== null) {
            $lecturer = $this->lecturer;
            if ($lecturer === null) {
                return null;
            }

            return [
                'staffId' => $lecturer->id,
                'staffType' => 'dosen',
                'name' => $lecturer->name,
                'photo' => $lecturer->resolvedPhotoUrl(),
                'subtitle' => "Dosen · Prodi {$lecturer->study_program}",
            ];
        }

        if ($this->holder_type === 'tendik' && $this->holder_id !== null) {
            $staff = $this->staffMember;
            if ($staff === null) {
                return null;
            }

            return [
                'staffId' => $staff->id,
                'staffType' => 'tendik',
                'name' => $staff->name,
                'photo' => $staff->resolvedPhotoUrl(),
                'subtitle' => "Tendik · {$staff->unit}",
            ];
        }

        if ($this->holder_name) {
            return [
                'staffId' => null,
                'staffType' => null,
                'name' => $this->holder_name,
                'photo' => $this->resolvedHolderPhotoUrl(),
                'subtitle' => null,
            ];
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $holder = $this->resolvedHolder();

        return [
            'id' => $this->id,
            'slotCode' => $this->slot_code,
            'title' => $this->title,
            'shortTitle' => $this->short_title,
            'tierLevel' => $this->tier_level,
            'divisionCode' => $this->division_code,
            'branch' => array_key_exists($this->branch, self::BRANCHES) ? $this->branch : 'prodi',
            'parentSlotCode' => $this->parent_slot_code,
            'studyProgram' => $this->study_program,
            'prodiRole' => in_array($this->prodi_role, ['Ketua', 'Sekretaris'], true) ? $this->prodi_role : null,
            'order' => $this->sort_order,
            'holder' => $holder !== null ? [
                'staffId' => $holder['staffId'],
                'staffType' => $holder['staffType'],
                'name' => $holder['name'],
                'photo' => $holder['photo'],
            ] : null,
        ];
    }
}
