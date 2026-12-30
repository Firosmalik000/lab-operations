import { useConfirmDelete } from '@/hooks/use-confirm-delete';
import { Head, router } from '@inertiajs/react';
import {
    Check,
    Copy,
    Mail,
    Pencil,
    Plus,
    RotateCcw,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog';
import { PageHeading } from '@/components/shared/page-heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { type Column, DataTable } from '@/components/ui/data-table';
import { UserDialog } from '@/features/administration/components/user-dialog';
import type { User } from '@/features/administration/types';
import type { Option } from '@/types/options';
import { InviteUserDialog } from '@/features/administration/components/invite-user-dialog';
import type { Page } from '@/types/pagination';

type Invitation = {
    id: number;
    email: string;
    name: string;
    role: string;
    laboratory_ids: number[];
    default_laboratory: Option | null;
    inviter: Option | null;
    is_pending: boolean;
    is_expired: boolean;
    is_accepted: boolean;
    accept_url: string;
    expires_at: string;
    created_at: string;
};

export default function Users({
    users,
    roles,
    laboratories,
    invitations,
    can = { manage: true },
    currentUserId,
}: {
    users: Page<User>;
    roles: Option[];
    laboratories: Option[];
    invitations: Page<Invitation>;
    can?: { manage: boolean };
    currentUserId?: number;
}) {
    const [editor, setEditor] = useState<User | 'create' | null>(null);
    const [inviting, setInviting] = useState(false);

    const deletion = useConfirmDelete<User>(
        (item) => `/administration/users/${item.id}`,
    );
    const cancellation = useConfirmDelete<Invitation>(
        (item) => `/administration/invitations/${item.id}`,
    );
    const [resendingId, setResendingId] = useState<number | null>(null);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const handleCopyLink = (invitation: Invitation) => {
        void navigator.clipboard.writeText(invitation.accept_url);
        setCopiedId(invitation.id);
        toast.success('Tautan aktivasi berhasil disalin ke clipboard');
        setTimeout(() => setCopiedId(null), 2500);
    };

    const handleResend = (invitation: Invitation) => {
        setResendingId(invitation.id);
        router.post(
            `/administration/invitations/${invitation.id}/resend`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setResendingId(null),
            },
        );
    };

    const pendingInvitations = invitations.data;

    const columns: Column<User>[] = [
        {
            header: 'Pengguna',
            cell: (user) => (
                <div className="min-w-0 wrap-anywhere @min-[46rem]/records:min-w-40">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">
                            {user.name}
                        </p>
                        {user.id === currentUserId && (
                            <Badge
                                variant="outline"
                                className="px-1.5 py-0 text-[10px]"
                            >
                                Anda
                            </Badge>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {user.email}
                    </p>
                </div>
            ),
        },
        {
            header: 'Role',
            className: 'hidden sm:table-cell',
            cell: (user) => (
                <div className="flex flex-wrap gap-1">
                    {user.roles.map((role) => (
                        <Badge
                            key={role.id}
                            variant="secondary"
                            className="text-xs"
                        >
                            {role.label ?? role.name}
                        </Badge>
                    ))}
                </div>
            ),
        },
        {
            header: 'Laboratorium',
            className: 'hidden md:table-cell max-w-[200px]',
            cell: (user) => (
                <p
                    className="truncate text-xs text-muted-foreground"
                    title={user.laboratories.map((l) => l.name).join(', ')}
                >
                    {user.laboratories.length > 0
                        ? user.laboratories.map((l) => l.name).join(', ')
                        : '—'}
                </p>
            ),
        },
        {
            header: 'Status',
            cell: (user) => (
                <Badge
                    variant={user.is_active ? 'secondary' : 'destructive'}
                    className="text-xs"
                >
                    {user.is_active ? 'Aktif' : 'Nonaktif'}
                </Badge>
            ),
        },
        {
            header: <span className="sr-only">Aksi</span>,
            className: 'text-right whitespace-nowrap',
            cell: (user) => (
                <div className="flex flex-wrap items-center justify-end gap-1">
                    {can.manage && (
                        <>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="size-8 text-muted-foreground hover:text-foreground"
                                aria-label={`Edit ${user.name}`}
                                onClick={() => setEditor(user)}
                                title="Edit Akses User"
                            >
                                <Pencil className="size-3.5" />
                            </Button>
                            {user.id !== currentUserId && (
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="size-8 text-muted-foreground hover:text-destructive"
                                    aria-label={`Hapus ${user.name}`}
                                    onClick={() => deletion.select(user)}
                                    title="Hapus User"
                                >
                                    <Trash2 className="size-3.5" />
                                </Button>
                            )}
                        </>
                    )}
                </div>
            ),
        },
    ];

    const invitationColumns: Column<Invitation>[] = [
        {
            header: 'Calon Staf',
            cell: (inv) => (
                <div className="min-w-0 wrap-anywhere @min-[46rem]/records:min-w-40">
                    <p className="font-semibold text-foreground">{inv.name}</p>
                    <p className="text-xs text-muted-foreground">{inv.email}</p>
                </div>
            ),
        },
        {
            header: 'Role',
            className: 'hidden sm:table-cell',
            cell: (inv) => (
                <Badge variant="outline" className="text-xs uppercase">
                    {inv.role || 'Staff'}
                </Badge>
            ),
        },
        {
            header: 'Laboratorium',
            className: 'hidden md:table-cell max-w-[200px]',
            cell: (inv) => {
                const labNames = laboratories
                    .filter((l) => inv.laboratory_ids.includes(l.id))
                    .map((l) => l.name)
                    .join(', ');
                return (
                    <p
                        className="truncate text-xs text-muted-foreground"
                        title={labNames}
                    >
                        {labNames || '—'}
                    </p>
                );
            },
        },
        {
            header: 'Status Undangan',
            cell: (inv) => (
                <Badge
                    variant={inv.is_expired ? 'destructive' : 'secondary'}
                    className="text-xs"
                >
                    {inv.is_expired ? 'Kedaluwarsa' : 'Menunggu Aktivasi'}
                </Badge>
            ),
        },
        {
            header: <span className="sr-only">Aksi</span>,
            className: 'text-right whitespace-nowrap',
            cell: (inv) => (
                <div className="flex flex-wrap items-center justify-end gap-1">
                    {can.manage && (
                        <>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="size-8 text-muted-foreground hover:text-foreground"
                                onClick={() => handleCopyLink(inv)}
                                title="Salin Tautan Aktivasi"
                            >
                                {copiedId === inv.id ? (
                                    <Check className="size-3.5 text-green-600" />
                                ) : (
                                    <Copy className="size-3.5" />
                                )}
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="size-8 text-muted-foreground hover:text-foreground"
                                disabled={resendingId === inv.id}
                                onClick={() => handleResend(inv)}
                                title="Kirim Ulang Email"
                            >
                                <RotateCcw
                                    className={`size-3.5 ${resendingId === inv.id ? 'animate-spin' : ''}`}
                                />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="size-8 text-muted-foreground hover:text-destructive"
                                onClick={() => cancellation.select(inv)}
                                title="Batalkan Undangan"
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="User & Akses" />
            <div className="flex w-full flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <PageHeading
                    title="User & Akses"
                    actions={
                        can.manage && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setEditor('create')}
                                    size="sm"
                                    className="gap-1.5"
                                >
                                    <Plus className="size-4" /> Buat Langsung
                                </Button>
                                <Button
                                    onClick={() => setInviting(true)}
                                    size="sm"
                                    className="gap-1.5"
                                >
                                    <Mail className="size-4" /> Undang Staf
                                </Button>
                            </div>
                        )
                    }
                />

                {invitations.total > 0 && (
                    <Card className="border-primary/20 bg-primary/[0.02]">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Undangan Staf Tertunda (
                                        {invitations.total})
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Staf yang telah diundang namun belum
                                        menyelesaikan aktivasi kata sandi.
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <DataTable
                                data={pendingInvitations}
                                columns={invitationColumns}
                                paginationLinks={invitations.links}
                                keyExtractor={(inv) => inv.id}
                                emptyTitle="Tidak ada undangan tertunda"
                                emptyDescription=""
                            />
                        </CardContent>
                    </Card>
                )}

                <div>
                    <h3 className="mb-3 text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                        Daftar Pengguna Aktif
                    </h3>
                    <DataTable
                        data={users.data}
                        columns={columns}
                        keyExtractor={(user) => user.id}
                        paginationLinks={users.links}
                        emptyTitle="Belum ada user"
                        emptyDescription="Tambahkan user pertama untuk mengelola akses operasional laboratorium."
                    />
                </div>

                {/* Invite Staff Modal */}
                <InviteUserDialog
                    inviting={inviting}
                    setInviting={setInviting}
                    laboratories={laboratories}
                />

                {editor && (
                    <UserDialog
                        user={editor === 'create' ? null : editor}
                        onClose={() => setEditor(null)}
                        laboratories={laboratories}
                        roles={roles}
                    />
                )}
                <ConfirmDeleteDialog
                    {...deletion.dialog}
                    itemName={deletion.target?.name}
                />

                <ConfirmDeleteDialog
                    {...cancellation.dialog}
                    title="Batalkan Undangan"
                    description={`Apakah Anda yakin ingin membatalkan undangan untuk ${cancellation.target?.email}? Tautan aktivasi tidak akan dapat digunakan lagi.`}
                    itemName={cancellation.target?.name}
                />
            </div>
        </>
    );
}

Users.layout = {
    breadcrumbs: [
        { title: 'Administrasi', href: '/administration/users' },
        { title: 'User & Akses', href: '/administration/users' },
    ],
};
