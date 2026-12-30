import { useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    AccessOptions,
    LaboratoryFields,
} from '@/features/administration/components/access-fields';

import type { User } from '@/features/administration/types';
import type { Option } from '@/types/options';

export function UserDialog({
    user,
    onClose,
    laboratories,
    roles,
}: {
    user: User | null;
    onClose: () => void;
    laboratories: Option[];
    roles: Option[];
}) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        password: '',
        password_confirmation: '',
        role_ids: user?.roles.map((role) => role.id) ?? [],
        laboratory_ids: user?.laboratories.map((lab) => lab.id) ?? [],
        default_laboratory_id: user?.default_laboratory_id ?? null,
        is_active: user?.is_active ?? true,
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (user) return form.put('/administration/users/' + user.id, options);
        form.post('/administration/users', options);
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="wrap-anywhere sm:max-w-xl">
                <form onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>
                            {user
                                ? 'Edit Pengguna: ' + user.name
                                : 'Tambah Pengguna Langsung'}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="my-4 grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5 sm:col-span-2">
                            <Label htmlFor="user-name">Nama Lengkap</Label>
                            <Input
                                id="user-name"
                                required
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="cth. Budi Santoso"
                            />
                            <InputError message={form.errors.name} />
                        </div>
                        <div className="grid gap-1.5 sm:col-span-2">
                            <Label htmlFor="user-email">Alamat Email</Label>
                            <Input
                                id="user-email"
                                type="email"
                                required
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                placeholder="nama@laboratorium.id"
                            />
                            <InputError message={form.errors.email} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="user-password">
                                {user
                                    ? 'Kata Sandi Baru (Opsional)'
                                    : 'Kata Sandi'}
                            </Label>
                            <Input
                                id="user-password"
                                type="password"
                                autoComplete="new-password"
                                required={!user}
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                            />
                            <InputError message={form.errors.password} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="user-password-confirmation">
                                Konfirmasi Kata Sandi
                            </Label>
                            <Input
                                id="user-password-confirmation"
                                type="password"
                                autoComplete="new-password"
                                required={!user}
                                value={form.data.password_confirmation}
                                onChange={(e) =>
                                    form.setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.password_confirmation}
                            />
                        </div>

                        {user && (
                            <p className="col-span-full text-xs text-muted-foreground">
                                Kosongkan kata sandi jika tidak ingin mengubah
                                kata sandi pengguna ini.
                            </p>
                        )}
                        <AccessOptions
                            label="Role Akses"
                            options={roles}
                            selected={form.data.role_ids}
                            error={form.errors.role_ids}
                            onChange={(ids) => form.setData('role_ids', ids)}
                        />
                        <LaboratoryFields
                            laboratories={laboratories}
                            data={form.data}
                            errors={form.errors}
                            onChange={(ids, defaultId) =>
                                form.setData((prev) => ({
                                    ...prev,
                                    laboratory_ids: ids,
                                    default_laboratory_id: defaultId,
                                }))
                            }
                        />
                        {user && (
                            <div className="col-span-full">
                                <label className="flex min-h-10 items-center gap-2.5 rounded-lg border px-3 text-sm font-medium hover:bg-muted/30">
                                    <input
                                        type="checkbox"
                                        className="rounded border-input text-primary focus:ring-primary"
                                        checked={form.data.is_active}
                                        onChange={(e) =>
                                            form.setData(
                                                'is_active',
                                                e.target.checked,
                                            )
                                        }
                                    />{' '}
                                    Akun Aktif
                                </label>
                                <InputError message={form.errors.is_active} />
                            </div>
                        )}
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onClose()}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {user ? 'Simpan Perubahan' : 'Simpan User'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
