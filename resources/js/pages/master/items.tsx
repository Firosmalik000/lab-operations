import type { Unit, Option } from '@/types/options';
import { useConfirmDelete } from '@/hooks/use-confirm-delete';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog';
import { PageHeading } from '@/components/shared/page-heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { itemColumns } from '@/features/master/components/item-columns';
import type { Item } from '@/features/master/types';
import { index as itemsIndex } from '@/routes/items';
import type { Page } from '@/types/pagination';

export default function Items({
    items,
    filters,
    itemTypes,
    categories,
    units,
    laboratories,
    can,
    editingItem,
    returnTo,
}: {
    items: Page<Item>;
    filters: Record<string, string>;
    itemTypes: Option[];
    categories: (Option & { item_type_id: number })[];
    units: Unit[];
    laboratories: Option[];
    can: { create: boolean; update: boolean; delete: boolean };
    editingItem?: Item | null;
    returnTo?: 'stock' | null;
}) {
    const [open, setOpen] = useState(Boolean(editingItem));
    const [editing, setEditing] = useState<Item | null>(editingItem ?? null);
    const deletion = useConfirmDelete<Item>(
        (item) => `/master/items/${item.id}`,
    );

    const form = useForm({
        code: editingItem?.code ?? '',
        name: editingItem?.name ?? '',
        item_type_id: editingItem?.item_type_id ?? (null as number | null),
        category_id: editingItem?.category_id ?? (null as number | null),
        default_unit_id:
            editingItem?.default_unit_id ?? (null as number | null),
        inventory_mode: editingItem?.inventory_mode ?? 'NONE',
        minimum_stock: editingItem?.minimum_stock
            ? String(Number(editingItem.minimum_stock))
            : '',
        is_active: editingItem?.is_active ?? true,
        notes: editingItem?.notes ?? '',
        laboratory_ids:
            editingItem?.laboratories.map((lab) => lab.id) ?? ([] as number[]),
    });

    const show = (item?: Item) => {
        const value = item ?? null;
        setEditing(value);
        form.setData({
            code: value?.code ?? '',
            name: value?.name ?? '',
            item_type_id: value?.item_type_id ?? null,
            category_id: value?.category_id ?? null,
            default_unit_id: value?.default_unit_id ?? null,
            inventory_mode: value?.inventory_mode ?? 'NONE',
            minimum_stock: value?.minimum_stock
                ? String(Number(value.minimum_stock))
                : '',
            is_active: value?.is_active ?? true,
            notes: value?.notes ?? '',
            laboratory_ids: value?.laboratories.map((lab) => lab.id) ?? [],
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
        };
        if (editing)
            form.put(
                `/master/items/${editing.id}${returnTo === 'stock' ? '?return_to=stock' : ''}`,
                options,
            );
        else form.post('/master/items', options);
    };

    const hasFilters = Boolean(
        filters.search || filters.item_type_id || filters.inventory_mode,
    );

    const columns = itemColumns(can, show, deletion.select);
    return (
        <>
            <Head title="Master Item" />
            <div className="flex w-full flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <PageHeading
                    title="Master Item"
                    actions={
                        can.create && (
                            <Button
                                onClick={() => show()}
                                size="sm"
                                className="gap-1.5"
                            >
                                <Plus className="size-4" />
                                Tambah Item
                            </Button>
                        )
                    }
                />

                <Card>
                    <CardContent className="grid gap-3 p-3.5 sm:grid-cols-2 @min-[56rem]/portal:grid-cols-[minmax(0,1fr)_200px_180px_auto]">
                        <form
                            className="relative"
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.get(
                                    '/master/items',
                                    {
                                        ...filters,
                                        search: (
                                            e.currentTarget.elements.namedItem(
                                                'search',
                                            ) as HTMLInputElement
                                        ).value,
                                    },
                                    { preserveState: true, replace: true },
                                );
                            }}
                        >
                            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                name="search"
                                defaultValue={filters.search}
                                className="h-9 pl-9 text-sm"
                                placeholder="Cari kode atau nama item…"
                            />
                        </form>
                        <Select
                            value={filters.item_type_id || 'all'}
                            onValueChange={(v) =>
                                router.get(
                                    '/master/items',
                                    {
                                        ...filters,
                                        item_type_id: v === 'all' ? '' : v,
                                    },
                                    { preserveState: true },
                                )
                            }
                        >
                            <SelectTrigger className="h-9 text-sm">
                                <SelectValue placeholder="Semua jenis" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua jenis</SelectItem>
                                {itemTypes.map((type) => (
                                    <SelectItem
                                        key={type.id}
                                        value={String(type.id)}
                                    >
                                        {type.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select
                            value={filters.inventory_mode || 'all'}
                            onValueChange={(v) =>
                                router.get(
                                    '/master/items',
                                    {
                                        ...filters,
                                        inventory_mode: v === 'all' ? '' : v,
                                    },
                                    { preserveState: true },
                                )
                            }
                        >
                            <SelectTrigger className="h-9 text-sm">
                                <SelectValue placeholder="Semua mode" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua mode</SelectItem>
                                {['NONE', 'STOCK', 'ASSET'].map((mode) => (
                                    <SelectItem key={mode} value={mode}>
                                        {mode}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {hasFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-9 px-2.5 text-muted-foreground"
                                onClick={() => router.get(itemsIndex().url)}
                                title="Reset filter"
                            >
                                <RotateCcw className="size-4" />
                            </Button>
                        )}
                    </CardContent>
                </Card>

                <DataTable
                    data={items.data}
                    columns={columns}
                    keyExtractor={(item) => item.id}
                    paginationLinks={items.links}
                    emptyTitle="Tidak ada item"
                    emptyDescription="Ubah filter pencarian atau buat item baru."
                />

                <Dialog
                    open={open}
                    onOpenChange={(value) => {
                        if (!value && returnTo === 'stock') {
                            router.visit('/inventory/stock');
                            return;
                        }
                        setOpen(value);
                    }}
                >
                    <DialogContent className="wrap-anywhere sm:max-w-xl">
                        <form onSubmit={submit}>
                            <DialogHeader>
                                <DialogTitle>
                                    {editing ? 'Edit Item' : 'Tambah Item'}
                                </DialogTitle>
                            </DialogHeader>
                            <div className="my-4 grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="item-code">Kode Item</Label>
                                    <Input
                                        id="item-code"
                                        value={form.data.code}
                                        onChange={(e) =>
                                            form.setData('code', e.target.value)
                                        }
                                        placeholder="cth. ITM-001"
                                    />
                                    <InputError message={form.errors.code} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="item-name">Nama Item</Label>
                                    <Input
                                        id="item-name"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData('name', e.target.value)
                                        }
                                        placeholder="cth. Nutrient Agar"
                                    />
                                    <InputError message={form.errors.name} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label>Jenis Item</Label>
                                    <Select
                                        value={
                                            form.data.item_type_id
                                                ? String(form.data.item_type_id)
                                                : ''
                                        }
                                        onValueChange={(v) =>
                                            form.setData((data) => ({
                                                ...data,
                                                item_type_id: Number(v),
                                                category_id: null,
                                            }))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih jenis" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {itemTypes.map((type) => (
                                                <SelectItem
                                                    key={type.id}
                                                    value={String(type.id)}
                                                >
                                                    {type.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1.5">
                                    <Label>Kategori</Label>
                                    <Select
                                        value={
                                            form.data.category_id
                                                ? String(form.data.category_id)
                                                : 'none'
                                        }
                                        onValueChange={(v) =>
                                            form.setData(
                                                'category_id',
                                                v === 'none' ? null : Number(v),
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Tanpa kategori
                                            </SelectItem>
                                            {categories
                                                .filter(
                                                    (c) =>
                                                        c.item_type_id ===
                                                        form.data.item_type_id,
                                                )
                                                .map((c) => (
                                                    <SelectItem
                                                        key={c.id}
                                                        value={String(c.id)}
                                                    >
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1.5">
                                    <Label>Mode Inventory</Label>
                                    <Select
                                        value={form.data.inventory_mode}
                                        onValueChange={(v) =>
                                            form.setData('inventory_mode', v)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {['NONE', 'STOCK', 'ASSET'].map(
                                                (mode) => (
                                                    <SelectItem
                                                        key={mode}
                                                        value={mode}
                                                    >
                                                        {mode}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1.5">
                                    <Label>Satuan Default</Label>
                                    <Select
                                        value={
                                            form.data.default_unit_id
                                                ? String(
                                                      form.data.default_unit_id,
                                                  )
                                                : 'none'
                                        }
                                        onValueChange={(v) =>
                                            form.setData(
                                                'default_unit_id',
                                                v === 'none' ? null : Number(v),
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih satuan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Belum ditentukan
                                            </SelectItem>
                                            {units.map((unit) => (
                                                <SelectItem
                                                    key={unit.id}
                                                    value={String(unit.id)}
                                                >
                                                    {unit.name} ({unit.symbol})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {form.data.inventory_mode === 'STOCK' && (
                                    <div className="col-span-full grid gap-1.5">
                                        <Label htmlFor="item-min-stock">
                                            Stok Minimum
                                        </Label>
                                        <Input
                                            id="item-min-stock"
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            step="0.01"
                                            value={form.data.minimum_stock}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (
                                                    val === '' ||
                                                    /^\d*(\.\d{0,2})?$/.test(
                                                        val,
                                                    )
                                                ) {
                                                    form.setData(
                                                        'minimum_stock',
                                                        val,
                                                    );
                                                }
                                            }}
                                            placeholder="0"
                                        />
                                        <InputError
                                            message={form.errors.minimum_stock}
                                        />
                                    </div>
                                )}
                                <fieldset className="col-span-full grid gap-2">
                                    <legend className="text-sm font-medium">
                                        Laboratorium
                                    </legend>
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {laboratories.map((lab) => (
                                            <label
                                                key={lab.id}
                                                className="flex min-h-10 items-center gap-2.5 rounded-lg border px-3 text-sm transition-colors hover:bg-muted/30"
                                            >
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-input text-primary focus:ring-primary"
                                                    checked={form.data.laboratory_ids.includes(
                                                        lab.id,
                                                    )}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'laboratory_ids',
                                                            e.target.checked
                                                                ? [
                                                                      ...form
                                                                          .data
                                                                          .laboratory_ids,
                                                                      lab.id,
                                                                  ]
                                                                : form.data.laboratory_ids.filter(
                                                                      (id) =>
                                                                          id !==
                                                                          lab.id,
                                                                  ),
                                                        )
                                                    }
                                                />
                                                {lab.name}
                                            </label>
                                        ))}
                                    </div>
                                    <InputError
                                        message={form.errors.laboratory_ids}
                                    />
                                </fieldset>
                                <label className="col-span-full flex min-h-10 items-center gap-2.5 rounded-lg border px-3 text-sm transition-colors hover:bg-muted/30">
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
                                    />
                                    Aktif
                                </label>
                            </div>
                            <DialogFooter className="gap-2 sm:gap-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setOpen(false)}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    Simpan Item
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                <ConfirmDeleteDialog
                    {...deletion.dialog}
                    itemName={deletion.target?.name}
                />
            </div>
        </>
    );
}

Items.layout = {
    breadcrumbs: [
        { title: 'Master Data', href: '/master/items' },
        { title: 'Item', href: '/master/items' },
    ],
};
