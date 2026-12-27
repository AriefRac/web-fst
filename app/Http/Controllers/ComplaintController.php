<?php

namespace App\Http\Controllers;

use App\Models\Complaint;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ComplaintController extends Controller
{
    public const REPORT_TYPES = [
        'Kritik & Saran',
        'Pengaduan Layanan',
        'WBS / Gratifikasi',
        'Permohonan Informasi',
    ];

    public const DEPARTMENT_CATEGORIES = [
        'Layanan Akademik',
        'Sarana & Lab',
        'Kemahasiswaan',
        'Keuangan & UKT',
    ];

    public function index(): Response
    {
        return Inertia::render('public/kritik-saran');
    }

    public function adminIndex(): Response
    {
        $complaints = Complaint::query()
            ->latest('created_at')
            ->latest('id')
            ->get()
            ->map(fn (Complaint $item): array => [
                'id' => $item->id,
                'name' => $item->is_anonymous ? 'Anonim' : ($item->name ?? '—'),
                'email' => $item->email,
                'reportType' => $item->report_type,
                'departmentCategory' => $item->department_category,
                'message' => $item->message,
                'isAnonymous' => $item->is_anonymous,
                'status' => $item->status,
                'adminNotes' => $item->admin_notes ?? '',
                'createdAt' => $item->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
            ])
            ->all();

        return Inertia::render('cms/complaints', [
            'complaints' => $complaints,
        ]);
    }

    /**
     * Simpan laporan, kritik, atau saran dari pengunjung ke tabel complaints.
     */
    public function store(Request $request): RedirectResponse
    {
        $isAnonymous = $request->boolean('is_anonymous');

        $request->merge([
            'name' => is_string($request->input('name')) ? trim($request->input('name')) : $request->input('name'),
            'email' => is_string($request->input('email')) ? trim($request->input('email')) : $request->input('email'),
            'message' => is_string($request->input('message')) ? trim($request->input('message')) : $request->input('message'),
        ]);

        $validated = $request->validate([
            'is_anonymous' => ['sometimes', 'boolean'],
            'name' => [
                Rule::requiredIf(! $isAnonymous),
                'nullable',
                'string',
                'max:255',
            ],
            'email' => [
                'required',
                'string',
                'max:255',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! self::isValidEmailOrPhone((string) $value)) {
                        $fail('Masukkan alamat email yang valid (contoh: nama@uinbanten.ac.id) atau nomor kontak/WhatsApp aktif (10–15 digit).');
                    }
                },
            ],
            'report_type' => ['required', 'string', Rule::in(self::REPORT_TYPES)],
            'department_category' => ['required', 'string', Rule::in(self::DEPARTMENT_CATEGORIES)],
            'message' => ['required', 'string', 'max:5000'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi kecuali jika memilih pelapor anonim.',
            'email.required' => 'Alamat email atau nomor kontak wajib diisi.',
            'report_type.required' => 'Jenis laporan wajib dipilih.',
            'department_category.required' => 'Kategori bidang wajib dipilih.',
            'message.required' => 'Uraian laporan atau saran wajib diisi.',
        ]);

        Complaint::create([
            'name' => $isAnonymous ? null : $validated['name'],
            'email' => $validated['email'],
            'report_type' => $validated['report_type'],
            'department_category' => $validated['department_category'],
            'message' => $validated['message'],
            'is_anonymous' => $isAnonymous,
            'status' => 'baru',
            'admin_notes' => null,
        ]);

        return back()->with('success', 'Pengaduan / aspirasi Anda telah berhasil dikirim.');
    }

    /**
     * Perbarui status tindak lanjut laporan oleh admin CMS.
     */
    public function update(Request $request, Complaint $complaint): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(['baru', 'diproses', 'selesai'])],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $complaint->update($validated);

        return back()->with('success', 'Status pengaduan berhasil diperbarui.');
    }

    /**
     * Validasi format kontak: harus berupa email valid atau nomor telepon/WhatsApp valid.
     */
    public static function isValidEmailOrPhone(string $raw): bool
    {
        $value = trim($raw);
        if ($value === '') {
            return false;
        }

        // Mode 1: Email
        if (str_contains($value, '@') || preg_match('/[a-zA-Z]/', $value)) {
            if (! filter_var($value, FILTER_VALIDATE_EMAIL)) {
                return false;
            }

            if (str_contains($value, '..')) {
                return false;
            }

            return (bool) preg_match('/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/', $value);
        }

        // Mode 2: Nomor Telepon / WhatsApp
        // Hanya izinkan angka, spasi, +, -, dan tanda kurung
        if (! preg_match('/^[0-9+\s()-]+$/', $value)) {
            return false;
        }

        $normalized = preg_replace('/[\s()-]+/', '', $value) ?? '';

        // Format Indonesia (08..., 02..., 62..., +62...) atau internasional (+...)
        if (! preg_match('/^(?:\+?62|0)[1-9][0-9]{8,13}$/', $normalized)
            && ! preg_match('/^\+[1-9][0-9]{8,14}$/', $normalized)) {
            return false;
        }

        // Tolak pola angka berulang terus menerus (mis. 08111111111, 08000000000, atau 08888888888)
        $digitsOnly = ltrim($normalized, '+');
        if (preg_match('/^(?:62|0)(?:\d)?(\d)\1{7,}$/', $digitsOnly)) {
            return false;
        }

        return true;
    }
}
