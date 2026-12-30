import type { Unit, Option } from '@/types/options';
export type Item = {
    id: number;
    code: string;
    name: string;
    item_type_id: number;
    category_id: number | null;
    default_unit_id: number | null;
    inventory_mode: string;
    minimum_stock: string | null;
    is_active: boolean;
    notes: string | null;
    item_type: Option;
    category: Option | null;
    default_unit: Unit | null;
    laboratories: Option[];
};
