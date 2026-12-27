import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type ManagedUser = {
    id: number;
    name: string;
    username: string;
    email: string | null;
    role: 'super_admin' | 'admin_humas' | 'admin_prodi';
    roleLabel: string;
    programStudiId: number | null;
    studyProgramName: string | null;
    isActive: boolean;
    createdAt: string | null;
};

type StudyProgramOption = {
    id: number;
    name: string;
    slug: string;
};

type RoleOption = {
    value: 'super_admin' | 'admin_humas' | 'admin_prodi';
    label: string;
};

type UsersPageProps = {
    users: ManagedUser[];
    studyPrograms: StudyProgramOption[];
    roles: RoleOption[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

function roleBadgeClass(role: ManagedUser['role']): string {
    switch (role) {
        case 'super_admin':
            return 'bg-primary-soft text-primary';
        case 'admin_humas':
            return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300';
        default:
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
    }
}

export default function UsersPage({
    users,
    studyPrograms,
    roles,
}: UsersPageProps) {
    const { auth } = usePage().props;
    const currentUserId = auth.user?.id;

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('semua');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
    const [deleting, setDeleting] = useState(false);

    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        role: 'admin_humas' as ManagedUser['role'],
        program_studi_id: '' as string | number,
        is_active: true,
    });

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        return users.filter((u) => {
            const matchRole = roleFilter === 'semua' || u.role === roleFilter;
            const matchQuery =
                !q ||
                u.name.toLowerCase().includes(q) ||
                u.username.toLowerCase().includes(q) ||
                (u.email?.toLowerCase().includes(q) ?? false) ||
                (u.studyProgramName?.toLowerCase().includes(q) ?? false);
            return matchRole && matchQuery;
        });
    }, [roleFilter, search, users]);

    const openCreate = () => {
        setEditingUser(null);
        form.clearErrors();
        form.setData({
            name: '',
            username: '',
            email: '',
            password: '',
            role: 'admin_humas',
            program_studi_id: studyPrograms[0]?.id ?? '',
            is_active: true,
        });
        setModalOpen(true);
    };

    const openEdit = (target: ManagedUser) => {
        setEditingUser(target);
        form.clearErrors();
        form.setData({
            name: target.name,
            username: target.username,
            email: target.email ?? '',
            password: '',
            role: target.role,
            program_studi_id: target.programStudiId ?? '',
            is_active: target.isActive,
        });
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        const payload = {
            ...form.data,
            email: form.data.email.trim() === '' ? null : form.data.email.trim(),
            program_studi_id:
                form.data.role === 'admin_prodi' && form.data.program_studi_id
                    ? Number(form.data.program_studi_id)
                    : null,
        };

        form.transform(() => payload);

        if (editingUser) {
            form.put(`/admin/pengguna/${editingUser.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/admin/pengguna', {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/pengguna/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Manajemen Akun" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Manajemen Akun
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola akun admin, peran akses, dan status aktif
                        </p>
                    </div>
                    <Button onClick={openCreate} className="w-fit gap-1.5">
                        <Plus className="size-4" />
                        Tambah Akun
                    </Button>
                </div>

                {/* Filter & Pencarian */}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, username, atau prodi..."
                            className="pl-9"
                        />
                    </div>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className={`${selectClass} sm:w-48`}
                        aria-label="Filter peran"
                    >
                        <option value="semua">Semua Peran</option>
                        {roles.map((r) => (
                            <option key={r.value} value={r.value}>
                                {r.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Tabel Pengguna */}
                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[680px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Nama & Username</th>
                                <th className="px-4 py-3">Peran</th>
                                <th className="px-4 py-3">Program Studi</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Tidak ada akun yang cocok.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="transition-colors"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                {user.name}
                                                {user.id === currentUserId && (
                                                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                                                        (Anda)
                                                    </span>
                                                )}
                                            </p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                @{user.username}
                                                {user.email
                                                    ? ` · ${user.email}`
                                                    : ''}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={`text-xs font-medium ${roleBadgeClass(user.role)}`}
                                            >
                                                {user.roleLabel}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {user.studyProgramName ?? '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={
                                                    user.isActive
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-muted text-muted-foreground'
                                                }
                                            >
                                                {user.isActive
                                                    ? 'Aktif'
                                                    : 'Nonaktif'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        openEdit(user)
                                                    }
                                                    aria-label={`Ubah ${user.name}`}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    disabled={
                                                        user.id ===
                                                        currentUserId
                                                    }
                                                    onClick={() =>
                                                        setDeleteTarget(user)
                                                    }
                                                    aria-label={`Hapus ${user.name}`}
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Tambah / Ubah Akun */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingUser ? 'Ubah Akun' : 'Tambah Akun'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingUser
                                ? 'Kosongkan kata sandi jika tidak ingin mengubahnya.'
                                : 'Akun baru dapat langsung login menggunakan username dan kata sandi.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="user-name">Nama Lengkap</Label>
                            <Input
                                id="user-name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                                placeholder="Contoh: Admin Humas FST"
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="user-username">Username</Label>
                                <Input
                                    id="user-username"
                                    value={form.data.username}
                                    onChange={(e) =>
                                        form.setData(
                                            'username',
                                            e.target.value.toLowerCase(),
                                        )
                                    }
                                    required
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    placeholder="humas.fst"
                                />
                                <InputError message={form.errors.username} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="user-email">
                                    Email{' '}
                                    <span className="font-normal text-muted-foreground">
                                        (opsional)
                                    </span>
                                </Label>
                                <Input
                                    id="user-email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    placeholder="nama@uinbanten.ac.id"
                                />
                                <InputError message={form.errors.email} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="user-password">
                                {editingUser
                                    ? 'Kata Sandi Baru (opsional)'
                                    : 'Kata Sandi'}
                            </Label>
                            <Input
                                id="user-password"
                                type="password"
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                required={!editingUser}
                                placeholder="Minimal 8 karakter"
                            />
                            <InputError message={form.errors.password} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="user-role">Peran</Label>
                                <select
                                    id="user-role"
                                    value={form.data.role}
                                    onChange={(e) =>
                                        form.setData(
                                            'role',
                                            e.target
                                                .value as ManagedUser['role'],
                                        )
                                    }
                                    className={selectClass}
                                >
                                    {roles.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={form.errors.role} />
                            </div>

                            {form.data.role === 'admin_prodi' && (
                                <div className="grid gap-1.5">
                                    <Label htmlFor="user-prodi">
                                        Program Studi
                                    </Label>
                                    <select
                                        id="user-prodi"
                                        value={form.data.program_studi_id}
                                        onChange={(e) =>
                                            form.setData(
                                                'program_studi_id',
                                                e.target.value,
                                            )
                                        }
                                        className={selectClass}
                                        required
                                    >
                                        <option value="">
                                            Pilih program studi
                                        </option>
                                        {studyPrograms.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={form.errors.program_studi_id}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2.5 pt-1">
                            <Checkbox
                                id="user-active"
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <Label
                                htmlFor="user-active"
                                className="text-sm font-normal"
                            >
                                Akun aktif (dapat login)
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setModalOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {editingUser ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Akun</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus akun{' '}
                            <strong>{deleteTarget?.name}</strong> (@
                            {deleteTarget?.username})? Tindakan ini tidak dapat
                            dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDeleteTarget(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

UsersPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Manajemen Akun', href: '/cms/pengguna' },
    ],
};
