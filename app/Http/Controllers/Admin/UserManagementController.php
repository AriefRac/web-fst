<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserManagementController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::defaults()],
            'role' => ['required', 'string', Rule::in(UserRole::values())],
            'program_studi_id' => [
                Rule::requiredIf($request->input('role') === UserRole::AdminProdi->value),
                'nullable',
                'integer',
                'exists:program_studi,id',
            ],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'program_studi_id.required' => 'Program studi wajib dipilih untuk peran Admin Prodi.',
        ]);

        $role = UserRole::from($validated['role']);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $role,
            'program_studi_id' => $role === UserRole::AdminProdi ? (int) $validated['program_studi_id'] : null,
            'is_active' => $validated['is_active'] ?? true,
            'email_verified_at' => now(),
        ]);

        return back()->with('success', 'Akun admin berhasil ditambahkan.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);

        $targetRoleValue = (string) $request->input('role', $user->role->value);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', Password::defaults()],
            'role' => ['sometimes', 'required', 'string', Rule::in(UserRole::values())],
            'program_studi_id' => [
                Rule::requiredIf($targetRoleValue === UserRole::AdminProdi->value),
                'nullable',
                'integer',
                'exists:program_studi,id',
            ],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'program_studi_id.required' => 'Program studi wajib dipilih untuk peran Admin Prodi.',
        ]);

        $newRole = isset($validated['role']) ? UserRole::from($validated['role']) : $user->role;
        $newIsActive = array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $user->is_active;

        $wasActiveSuperAdmin = $user->isSuperAdmin() && $user->is_active;
        $remainsActiveSuperAdmin = $newRole === UserRole::SuperAdmin && $newIsActive;

        if ($wasActiveSuperAdmin && ! $remainsActiveSuperAdmin) {
            $otherActiveSuperAdmins = User::query()
                ->where('role', UserRole::SuperAdmin)
                ->where('is_active', true)
                ->whereKeyNot($user->id)
                ->count();

            if ($otherActiveSuperAdmins === 0) {
                return back()->withErrors([
                    'role' => 'Tidak dapat menurunkan peran atau menonaktifkan satu-satunya Super Admin yang aktif.',
                ]);
            }
        }

        $payload = [
            'role' => $newRole,
            'program_studi_id' => $newRole === UserRole::AdminProdi
                ? (int) ($validated['program_studi_id'] ?? $user->program_studi_id)
                : null,
            'is_active' => $newIsActive,
        ];

        if (isset($validated['name'])) {
            $payload['name'] = $validated['name'];
        }

        if (isset($validated['email'])) {
            $payload['email'] = $validated['email'];
        }

        if (! empty($validated['password'])) {
            $payload['password'] = $validated['password'];
        }

        $user->update($payload);

        return back()->with('success', 'Data akun admin berhasil diperbarui.');
    }

    public function destroy(User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);

        if ($user->isSuperAdmin() && $user->is_active) {
            $otherActiveSuperAdmins = User::query()
                ->where('role', UserRole::SuperAdmin)
                ->where('is_active', true)
                ->whereKeyNot($user->id)
                ->count();

            if ($otherActiveSuperAdmins === 0) {
                return back()->withErrors([
                    'role' => 'Tidak dapat menghapus satu-satunya Super Admin yang aktif.',
                ]);
            }
        }

        $user->delete();

        return back()->with('success', 'Akun admin berhasil dihapus.');
    }
}

