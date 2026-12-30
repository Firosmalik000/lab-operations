import { Check, ChevronsUpDown, Plus, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Item } from '@/features/material-usage/types';

export function ItemSearch({
    laboratoryId,
    selectedIds,
    onSelect,
}: {
    laboratoryId: number | null;
    selectedIds: number[];
    onSelect: (item: Item) => void;
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const container = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open || !laboratoryId) return;
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            setLoading(true);
            try {
                const response = await fetch(
                    `/material-usages/items?laboratory_id=${laboratoryId}&search=${encodeURIComponent(search)}`,
                    {
                        signal: controller.signal,
                        headers: { Accept: 'application/json' },
                    },
                );
                if (response.ok) setItems((await response.json()) as Item[]);
                else setItems([]);
            } catch (error) {
                if (
                    !(
                        error instanceof DOMException &&
                        error.name === 'AbortError'
                    )
                )
                    setItems([]);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 200);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [laboratoryId, open, search]);
    useEffect(() => setActiveIndex(0), [items, search]);
    useEffect(() => {
        const close = (event: MouseEvent) => {
            if (!container.current?.contains(event.target as Node))
                setOpen(false);
        };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, []);

    return (
        <div ref={container} className="relative">
            <Button
                type="button"
                variant="outline"
                className="min-h-11 w-full justify-between"
                disabled={!laboratoryId}
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => setOpen((value) => !value)}
            >
                <span className="flex items-center gap-2">
                    <Plus className="size-4" aria-hidden="true" />
                    Tambah Bahan
                </span>
                <ChevronsUpDown
                    className="size-4 opacity-60"
                    aria-hidden="true"
                />
            </Button>
            {open && (
                <div className="relative z-10 mt-2 w-full rounded-xl border bg-popover p-2 text-popover-foreground shadow-xl">
                    <div className="relative">
                        <Search
                            className="absolute top-3 left-3 size-4 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <Input
                            autoFocus
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                            placeholder="Cari nama atau kode item…"
                            aria-label="Cari item"
                            aria-controls="item-search-results"
                            aria-activedescendant={
                                items[activeIndex]
                                    ? `item-option-${items[activeIndex].id}`
                                    : undefined
                            }
                            onKeyDown={(event) => {
                                if (event.key === 'ArrowDown') {
                                    event.preventDefault();
                                    setActiveIndex((index) =>
                                        Math.min(index + 1, items.length - 1),
                                    );
                                } else if (event.key === 'ArrowUp') {
                                    event.preventDefault();
                                    setActiveIndex((index) =>
                                        Math.max(index - 1, 0),
                                    );
                                } else if (
                                    event.key === 'Enter' &&
                                    items[activeIndex] &&
                                    !selectedIds.includes(items[activeIndex].id)
                                ) {
                                    event.preventDefault();
                                    onSelect(items[activeIndex]);
                                    setOpen(false);
                                    setSearch('');
                                } else if (event.key === 'Escape') {
                                    setOpen(false);
                                }
                            }}
                        />
                    </div>
                    <div
                        role="listbox"
                        id="item-search-results"
                        className="mt-2 max-h-[min(18rem,45dvh)] overflow-y-auto overscroll-contain"
                    >
                        {loading ? (
                            <p className="p-4 text-center text-sm text-muted-foreground">
                                Mencari item…
                            </p>
                        ) : items.length === 0 ? (
                            <p className="p-4 text-center text-sm text-muted-foreground">
                                Item tidak ditemukan.
                            </p>
                        ) : (
                            items.map((item, index) => {
                                const selected = selectedIds.includes(item.id);
                                return (
                                    <button
                                        key={item.id}
                                        id={`item-option-${item.id}`}
                                        type="button"
                                        role="option"
                                        aria-selected={selected}
                                        disabled={selected}
                                        onClick={() => {
                                            onSelect(item);
                                            setOpen(false);
                                            setSearch('');
                                        }}
                                        className={`flex min-h-12 w-full flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-accent disabled:opacity-50 ${activeIndex === index ? 'bg-accent' : ''}`}
                                    >
                                        <Check
                                            className={`size-4 shrink-0 ${selected ? 'opacity-100' : 'opacity-0'}`}
                                            aria-hidden="true"
                                        />
                                        <span className="min-w-0 flex-1 basis-24">
                                            <span className="block font-medium wrap-anywhere">
                                                {item.name}
                                            </span>
                                            <span className="block text-xs wrap-anywhere text-muted-foreground">
                                                {item.code} ·{' '}
                                                {item.category?.name ??
                                                    item.item_type.name}
                                            </span>
                                        </span>
                                        <Badge variant="outline">
                                            {item.inventory_mode}
                                        </Badge>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
