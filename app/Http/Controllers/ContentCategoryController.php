<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\ContentCategory;
use App\Support\SortOrderShift;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ContentCategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'group' => ['required', 'string', Rule::in(array_keys(ContentCategory::GROUPS))],
            'name' => ['required', 'string', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $this->authorizeGroup($request, $validated['group']);

        $slug = Str::slug($validated['name']) ?: 'kategori';

        if (ContentCategory::query()->where('group', $validated['group'])->where('slug', $slug)->exists()) {
            return back()->withErrors(['name' => 'Kategori dengan nama serupa sudah ada di modul ini.']);
        }

        $requestedOrder = (int) ($validated['sort_order'] ?? 0);

        DB::transaction(function () use ($validated, $slug, $requestedOrder): void {
            $resolvedOrder = SortOrderShift::reserve(
                ContentCategory::query()->where('group', $validated['group']),
                $requestedOrder,
            );

            ContentCategory::query()->create([
                'group' => $validated['group'],
                'name' => trim($validated['name']),
                'slug' => $slug,
                'sort_order' => $resolvedOrder,
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);
        });

        return back()->with('success', 'Kategori berhasil ditambahkan.');
    }

    public function update(Request $request, ContentCategory $contentCategory): RedirectResponse
    {
        $this->authorizeGroup($request, $contentCategory->group);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $slug = Str::slug($validated['name']) ?: $contentCategory->slug;

        $exists = ContentCategory::query()
            ->where('group', $contentCategory->group)
            ->where('slug', $slug)
            ->whereKeyNot($contentCategory->id)
            ->exists();

        if ($exists) {
            return back()->withErrors(['name' => 'Kategori dengan nama serupa sudah ada di modul ini.']);
        }

        $requestedOrder = (int) ($validated['sort_order'] ?? 0);

        DB::transaction(function () use ($contentCategory, $validated, $slug, $requestedOrder): void {
            $resolvedOrder = SortOrderShift::reserve(
                ContentCategory::query()->where('group', $contentCategory->group),
                $requestedOrder,
                $contentCategory->id,
            );

            $contentCategory->update([
                'name' => trim($validated['name']),
                'slug' => $slug,
                'sort_order' => $resolvedOrder,
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);
        });

        return back()->with('success', 'Kategori berhasil diperbarui.');
    }

    public function destroy(Request $request, ContentCategory $contentCategory): RedirectResponse
    {
        $this->authorizeGroup($request, $contentCategory->group);

        DB::transaction(function () use ($contentCategory): void {
            $group = $contentCategory->group;
            $contentCategory->delete();
            SortOrderShift::compact(ContentCategory::query()->where('group', $group));
        });

        return back()->with('success', 'Kategori berhasil dihapus.');
    }

    private function authorizeGroup(Request $request, string $group): void
    {
        $role = $request->user()?->role;

        if ($role === UserRole::SuperAdmin) {
            return;
        }

        if ($role === UserRole::AdminHumas && in_array($group, ['berita', 'agenda', 'pengumuman', 'dokumen'], true)) {
            return;
        }

        abort(403, 'Anda tidak memiliki hak akses untuk mengelola kategori ini.');
    }
}
