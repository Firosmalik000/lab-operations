import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type Column } from '@/components/ui/data-table';
import type { Item } from '@/features/master/types';

export function itemColumns(
    can: { update: boolean; delete: boolean },
    show: (item: Item) => void,
    setDeletingItem: (item: Item) => void,
): Column<Item>[] {
    return [
        {
            header: 'Item',
            cell: (item) => (
                <div className="min-w-[160px]">
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                        {item.code}
                    </p>
                </div>
            ),
        },
        {
            header: 'Jenis & Kategori',
            className: 'hidden sm:table-cell',
            cell: (item) => (
                <div className="text-sm">
                    <p className="text-foreground">{item.item_type?.name}</p>
                    {item.category && (
                        <p className="text-xs text-muted-foreground">
                            {item.category.name}
                        </p>
                    )}
                </div>
            ),
        },
        {
            header: 'Mode / Satuan',
            className: 'hidden md:table-cell',
            cell: (item) => (
                <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="font-mono text-[11px]">
                        {item.inventory_mode}
                    </Badge>
                    {item.default_unit && (
                        <span className="text-xs text-muted-foreground">
                            ({item.default_unit.symbol})
                        </span>
                    )}
                </div>
            ),
        },
        {
            header: 'Laboratorium',
            className: 'hidden lg:table-cell max-w-[200px]',
            cell: (item) => (
                <p
                    className="truncate text-xs text-muted-foreground"
                    title={item.laboratories.map((l) => l.name).join(', ')}
                >
                    {item.laboratories.length > 0
                        ? item.laboratories.map((l) => l.name).join(', ')
                        : '—'}
                </p>
            ),
        },
        {
            header: 'Status',
            cell: (item) => (
                <Badge
                    variant={item.is_active ? 'secondary' : 'outline'}
                    className="text-xs"
                >
                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                </Badge>
            ),
        },
        {
            header: <span className="sr-only">Aksi</span>,
            className: 'text-right whitespace-nowrap',
            cell: (item) => (
                <div className="flex items-center justify-end gap-1">
                    {can.update && (
                        <Button
                            size="icon"
                            variant="ghost"
                            className="size-8 text-muted-foreground hover:text-foreground"
                            onClick={() => show(item)}
                            title="Edit Item"
                        >
                            <Pencil className="size-3.5" />
                        </Button>
                    )}
                    {can.delete && (
                        <Button
                            size="icon"
                            variant="ghost"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeletingItem(item)}
                            title="Hapus Item"
                        >
                            <Trash2 className="size-3.5" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];
}
