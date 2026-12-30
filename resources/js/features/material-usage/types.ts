import type { Unit } from '@/types/options';
export const usageStatuses = ['DRAFT', 'SUBMITTED', 'VOIDED'] as const;
export type UsageStatus = (typeof usageStatuses)[number];

export type Item = {
    id: number;
    code: string;
    name: string;
    inventory_mode: 'NONE' | 'STOCK' | 'ASSET';
    current_stock: string | null;
    category: { name: string } | null;
    item_type: { name: string };
    default_unit: Unit | null;
};
export type Line = {
    item_id: number;
    item: Item;
    quantity: string;
    unit_id: number | null;
    notes: string;
};

export type Draft = {
    id: number;
    status: Exclude<UsageStatus, 'SUBMITTED'>;
    usage_date: string;
    purpose: string | null;
    notes: string | null;
    items: Line[];
};
