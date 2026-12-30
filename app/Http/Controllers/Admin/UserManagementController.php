<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', User::class);

        $users = User::query()
            ->with('studyProgram:id,name,slug')
            ->orderByRaw("CASE role WHEN 'super_admin' THEN 1 WHEN 'admin_humas' THEN 2 ELSE 3 END")
            ->orderBy('name')
            ->get()
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role->value,
                'roleLabel' => $user->role->label(),
                'programStudiId' => $user->program_studi_id,
                'studyProgramName' => $user->studyProgram?->name,
                'isActive' => $user->is_active,
                'createdAt' => $user->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
            ])
            ->all();

        $studyPrograms = StudyProgram::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug'])
            ->map(fn (StudyProgram $program): array => [
                'id' => $program->id,
                'name' => $program->name,
                'slug' => $program->slug,
            ])
            ->all();

        $roles = array_map(
            static fn (UserRole $role): array => [
                'value' => $role->value,
                'label' => $role->label(),
            ],
            UserRole::cases(),
        );

        return Inertia::render('cms/users', [
            'users' => $users,
            'studyPrograms' => $studyPrograms,
            'roles' => $roles,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'lowercase', 'regex:/^[a-z0-9._-]+$/', 'min:3', 'max:50', 'unique:users,username'],
            'email' => ['nullable', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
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
            'username.regex' => 'Username hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung.',
            'program_studi_id.required' => 'Program studi wajib dipilih untuk peran Admin Prodi.',
        ]);

        $role = UserRole::from($validated['role']);

        $createdUser = User::create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'] ?? null,
            'password' => $validated['password'],
            'role' => $role,
            'program_studi_id' => $role === UserRole::AdminProdi ? (int) $validated['program_studi_id'] : null,
            'is_active' => $validated['is_active'] ?? true,
            'email_verified_at' => now(),
        ]);

        Log::info('Admin created user account.', [
            'actor_id' => $request->user()?->id,
            'actor_username' => $request->user()?->username,
            'target_user_id' => $createdUser->id,
            'target_username' => $createdUser->username,
            'role' => $createdUser->role->value,
            'ip' => $request->ip(),
        ]);

        return back()->with('success', 'Akun admin berhasil ditambahkan.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);

        $targetRoleValue = (string) $request->input('role', $user->role->value);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'username' => ['sometimes', 'required', 'string', 'lowercase', 'regex:/^[a-z0-9._-]+$/', 'min:3', 'max:50', Rule::unique('users', 'username')->ignore($user->id)],
            'email' => ['nullable', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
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
            'username.regex' => 'Username hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung.',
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

        if (isset($validated['username'])) {
            $payload['username'] = $validated['username'];
        }

        if (array_key_exists('email', $validated)) {
            $payload['email'] = $validated['email'];
        }

        if (! empty($validated['password'])) {
            $payload['password'] = $validated['password'];
        }

        $user->update($payload);

        Log::info('Admin updated user account.', [
            'actor_id' => $request->user()?->id,
            'actor_username' => $request->user()?->username,
            'target_user_id' => $user->id,
            'target_username' => $user->username,
            'role' => $user->role->value,
            'is_active' => $user->is_active,
            'ip' => $request->ip(),
        ]);

        return back()->with('success', 'Data akun admin berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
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

        $deletedId = $user->id;
        $deletedUsername = $user->username;
        $deletedRole = $user->role->value;
        $user->delete();

        Log::info('Admin deleted user account.', [
            'actor_id' => $request->user()?->id,
            'actor_username' => $request->user()?->username,
            'target_user_id' => $deletedId,
            'target_username' => $deletedUsername,
            'role' => $deletedRole,
            'ip' => $request->ip(),
        ]);

        return back()->with('success', 'Akun admin berhasil dihapus.');
    }
}
