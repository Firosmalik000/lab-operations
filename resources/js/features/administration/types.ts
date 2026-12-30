import type { Option } from '@/types/options';
export type User = {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    default_laboratory_id: number | null;
    roles: Option[];
    laboratories: Option[];
    default_laboratory: Option | null;
};
