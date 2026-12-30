import type { Unit, Option } from '@/types/options';
import { Head, useForm } from '@inertiajs/react';
import { Trash2, TriangleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { PageHeading } from '@/components/shared/page-heading';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ItemSearch } from '@/features/material-usage/components/item-search';
import type { Item, Line, Draft } from '@/features/material-usage/types';

export default function CreateUsage({
    laboratories,
    defaultLaboratoryId,
    units,
    draft,
}: {
    laboratories: Option[];
    defaultLaboratoryId: number | null;
    units: Unit[];
    draft?: Draft;
}) {
    const [lines, setLines] = useState<Line[]>(draft?.items ?? []);
    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const form = useForm({
        usage_date: draft?.usage_date ?? localDate,
        laboratory_id: defaultLaboratoryId,
        purpose: draft?.purpose ?? '',
        notes: draft?.notes ?? '',
        status: draft?.status === 'DRAFT' ? 'DRAFT' : 'SUBMITTED',
    });
    const errors = form.errors as Record<string, string>;
    const add = (item: Item) =>
        setLines([
            ...lines,
            {
                item_id: item.id,
                item,
                quantity: '',
                unit_id: item.default_unit?.id ?? null,
                notes: '',
            },
        ]);
    const update = (index: number, values: Partial<Line>) =>
        setLines(
            lines.map((line, lineIndex) =>
                lineIndex === index ? { ...line, ...values } : line,
            ),
        );
    const warningCount = useMemo(
        () =>
            lines.filter(
                (line) =>
                    line.item.inventory_mode === 'STOCK' &&
                    line.item.current_stock !== null &&
                    Number(line.quantity) > Number(line.item.current_stock),
            ).length,
        [lines],
    );
    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            items: lines.map(({ item_id, quantity, unit_id, notes }) => ({
                item_id,
                quantity,
                unit_id,
                notes: notes ?? '',
            })),
        }));
        if (draft)
            form.put(`/material-usages/${draft.id}`, { preserveScroll: true });
        else form.post('/material-usages', { preserveScroll: true });
    };

    return (
        <>
            <Head title="Catat Penggunaan Bahan" />
            <form
                onSubmit={submit}
                className="flex w-full flex-col gap-6 p-4 sm:p-6 lg:p-8"
            >
                <PageHeading
                    title={
                        draft
                            ? draft.status === 'VOIDED'
                                ? 'Edit & Submit Ulang Penggunaan'
                                : 'Ubah Draft Penggunaan'
                            : 'Catat Penggunaan Bahan'
                    }
                />
                <div className="grid max-w-xs gap-1.5">
                    <Label>Status</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) => form.setData('status', value)}
                    >
                        <SelectTrigger className="h-9 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="DRAFT">
                                Draft (Belum Kurangi Stok)
                            </SelectItem>
                            <SelectItem value="SUBMITTED">
                                Submit (Potong Stok)
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.status} />
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Informasi Penggunaan</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-5 @min-[36rem]/portal:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="usage_date">
                                Tanggal Penggunaan
                            </Label>
                            <Input
                                id="usage_date"
                                type="date"
                                value={form.data.usage_date}
                                onChange={(e) =>
                                    form.setData('usage_date', e.target.value)
                                }
                                aria-invalid={Boolean(errors.usage_date)}
                            />
                            <InputError message={errors.usage_date} />
                        </div>
                        <div className="grid gap-2">
                            <Label>Laboratorium</Label>
                            <Select
                                value={
                                    form.data.laboratory_id
                                        ? String(form.data.laboratory_id)
                                        : ''
                                }
                                onValueChange={(value) => {
                                    form.setData(
                                        'laboratory_id',
                                        Number(value),
                                    );
                                    setLines([]);
                                }}
                            >
                                <SelectTrigger
                                    aria-invalid={Boolean(errors.laboratory_id)}
                                >
                                    <SelectValue placeholder="Pilih laboratorium" />
                                </SelectTrigger>
                                <SelectContent>
                                    {laboratories.map((lab) => (
                                        <SelectItem
                                            key={lab.id}
                                            value={String(lab.id)}
                                        >
                                            {lab.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.laboratory_id} />
                        </div>
                        <div className="grid gap-2 @min-[36rem]/portal:col-span-2">
                            <Label htmlFor="purpose">
                                Keperluan / Keterangan
                            </Label>
                            <Input
                                id="purpose"
                                value={form.data.purpose}
                                onChange={(e) =>
                                    form.setData('purpose', e.target.value)
                                }
                                placeholder="Contoh: Pengujian sampel air batch September"
                            />
                            <InputError message={errors.purpose} />
                        </div>
                        <div className="grid gap-2 @min-[36rem]/portal:col-span-2">
                            <Label htmlFor="notes">Catatan</Label>
                            <textarea
                                id="notes"
                                value={form.data.notes}
                                onChange={(e) =>
                                    form.setData('notes', e.target.value)
                                }
                                className="min-h-24 rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-2"
                                placeholder="Opsional"
                            />
                            <InputError message={errors.notes} />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Bahan yang Digunakan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ItemSearch
                            laboratoryId={form.data.laboratory_id}
                            selectedIds={lines.map((line) => line.item_id)}
                            onSelect={add}
                        />
                        <InputError message={errors.items} />
                        {warningCount > 0 && (
                            <Alert>
                                <TriangleAlert aria-hidden="true" />
                                <AlertTitle>
                                    Stok tercatat tidak mencukupi
                                </AlertTitle>
                                <AlertDescription>
                                    Jumlah penggunaan melebihi stok yang
                                    tercatat. Anda tetap dapat melanjutkan
                                    transaksi.
                                </AlertDescription>
                            </Alert>
                        )}
                        {lines.length === 0 ? (
                            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                Belum ada bahan. Gunakan tombol Tambah Bahan
                                untuk mulai.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {lines.map((line, index) => {
                                    const low =
                                        line.item.inventory_mode === 'STOCK' &&
                                        line.item.current_stock !== null &&
                                        Number(line.quantity) >
                                            Number(line.item.current_stock);
                                    return (
                                        <div
                                            key={line.item_id}
                                            className="rounded-xl border bg-card p-3 wrap-anywhere sm:p-4"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h3 className="font-medium">
                                                        {line.item.name}
                                                    </h3>
                                                    <p className="text-sm text-muted-foreground">
                                                        {line.item.code} ·{' '}
                                                        {line.item.category
                                                            ?.name ??
                                                            line.item.item_type
                                                                .name}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Hapus ${line.item.name}`}
                                                    onClick={() =>
                                                        setLines(
                                                            lines.filter(
                                                                (_, i) =>
                                                                    i !== index,
                                                            ),
                                                        )
                                                    }
                                                >
                                                    <Trash2
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </Button>
                                            </div>
                                            <div className="mt-4 grid gap-3 @min-[40rem]/portal:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]">
                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor={`quantity-${index}`}
                                                    >
                                                        Jumlah
                                                    </Label>
                                                    <Input
                                                        id={`quantity-${index}`}
                                                        inputMode="decimal"
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={line.quantity}
                                                        onChange={(e) => {
                                                            const val =
                                                                e.target.value;
                                                            if (
                                                                val === '' ||
                                                                /^\d*(\.\d{0,2})?$/.test(
                                                                    val,
                                                                )
                                                            ) {
                                                                update(index, {
                                                                    quantity:
                                                                        val,
                                                                });
                                                            }
                                                        }}
                                                        placeholder="0.00"
                                                        aria-invalid={Boolean(
                                                            errors[
                                                                `items.${index}.quantity`
                                                            ],
                                                        )}
                                                    />
                                                    <InputError
                                                        message={
                                                            errors[
                                                                `items.${index}.quantity`
                                                            ]
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label>Satuan</Label>
                                                    <Select
                                                        value={
                                                            line.unit_id
                                                                ? String(
                                                                      line.unit_id,
                                                                  )
                                                                : ''
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            update(index, {
                                                                unit_id:
                                                                    Number(
                                                                        value,
                                                                    ),
                                                            })
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            aria-invalid={Boolean(
                                                                errors[
                                                                    `items.${index}.unit_id`
                                                                ],
                                                            )}
                                                        >
                                                            <SelectValue placeholder="Pilih satuan" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {units.map(
                                                                (unit) => (
                                                                    <SelectItem
                                                                        key={
                                                                            unit.id
                                                                        }
                                                                        value={String(
                                                                            unit.id,
                                                                        )}
                                                                    >
                                                                        {
                                                                            unit.name
                                                                        }{' '}
                                                                        (
                                                                        {
                                                                            unit.symbol
                                                                        }
                                                                        )
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError
                                                        message={
                                                            errors[
                                                                `items.${index}.unit_id`
                                                            ]
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor={`notes-${index}`}
                                                    >
                                                        Catatan item
                                                    </Label>
                                                    <Input
                                                        id={`notes-${index}`}
                                                        value={line.notes}
                                                        onChange={(e) =>
                                                            update(index, {
                                                                notes: e.target
                                                                    .value,
                                                            })
                                                        }
                                                        placeholder="Opsional"
                                                    />
                                                </div>
                                            </div>
                                            {low && (
                                                <p className="mt-3 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300">
                                                    <TriangleAlert
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                    Jumlah penggunaan melebihi
                                                    stok yang tercatat (
                                                    {line.item.current_stock}).
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
                <div className="sticky bottom-0 z-20 border-t bg-background/95 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0">
                    <div className="flex w-full flex-wrap justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => history.back()}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            size="lg"
                            className="flex-1 px-3 sm:flex-none"
                            disabled={form.processing || lines.length === 0}
                        >
                            {form.processing
                                ? 'Menyimpan…'
                                : 'Simpan Penggunaan'}
                        </Button>
                    </div>
                </div>
            </form>
        </>
    );
}

CreateUsage.layout = {
    breadcrumbs: [
        { title: 'Penggunaan Bahan', href: '/material-usages' },
        { title: 'Catat', href: '/material-usages/create' },
    ],
};
