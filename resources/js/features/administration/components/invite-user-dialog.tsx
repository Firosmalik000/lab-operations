import type { Option } from '@/types/options';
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
import { LaboratoryFields } from '@/features/administration/components/access-fields';

export function InviteUserDialog({
    inviting,
    setInviting,
    laboratories,
}: {
    inviting: boolean;
    setInviting: (open: boolean) => void;
    laboratories: Option[];
}) {
    const inviteForm = useForm({
        name: '',
        email: '',
        laboratory_ids: [] as number[],
        default_laboratory_id: null as number | null,
    });

    const submitInvite = (event: React.FormEvent) => {
        event.preventDefault();
        inviteForm.post('/administration/users/invite', {
            preserveScroll: true,
            onSuccess: () => {
                setInviting(false);
                inviteForm.reset();
            },
        });
    };

    return (
        <Dialog open={inviting} onOpenChange={setInviting}>
            <DialogContent className="wrap-anywhere sm:max-w-xl">
                <form onSubmit={submitInvite}>
                    <DialogHeader>
                        <DialogTitle>Undang Staf Baru via Email</DialogTitle>
                    </DialogHeader>
                    <div className="my-4 grid gap-4">
                        <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                            Undangan akan dikirimkan ke alamat email tujuan.
                            Calon staf akan menerima tautan untuk menentukan
                            kata sandi akun mereka sendiri dengan role otomatis{' '}
                            <span className="font-semibold text-foreground">
                                Staff
                            </span>
                            .
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="invite-name">Nama Lengkap</Label>
                            <Input
                                id="invite-name"
                                value={inviteForm.data.name}
                                onChange={(e) =>
                                    inviteForm.setData('name', e.target.value)
                                }
                                placeholder="cth. Siti Rahmawati"
                                required
                            />
                            <InputError message={inviteForm.errors.name} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="invite-email">Alamat Email</Label>
                            <Input
                                id="invite-email"
                                type="email"
                                value={inviteForm.data.email}
                                onChange={(e) =>
                                    inviteForm.setData('email', e.target.value)
                                }
                                placeholder="staf@laboratorium.id"
                                required
                            />
                            <InputError message={inviteForm.errors.email} />
                        </div>

                        <LaboratoryFields
                            laboratories={laboratories}
                            data={inviteForm.data}
                            errors={inviteForm.errors}
                            onChange={(ids, defaultId) =>
                                inviteForm.setData((prev) => ({
                                    ...prev,
                                    laboratory_ids: ids,
                                    default_laboratory_id: defaultId,
                                }))
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setInviting(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={inviteForm.processing}>
                            Kirim Undangan Email
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
