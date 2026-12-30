import type { UsageStatus } from '@/features/material-usage/types';
type Usage = {
    id: number;
    number: string;
    usage_date: string;
    status: UsageStatus;
    items_count: number;
    laboratory: { name: string };
    creator: { name: string };
};

type TrendPoint = {
    date: string;
    day: string;
    label: string;
    transactions: number;
    quantity: number;
};

type StatusDist = {
    status: string;
    label: string;
    count: number;
    color: string;
};

type StockDist = {
    safe: number;
    low: number;
    empty: number;
    total: number;
};

export type DashboardProps = {
    metrics: {
        transactions_today: number;
        transactions_diff: number;
        items_today: number;
        items_diff: number;
        my_transactions_today: number;
        my_transactions_diff: number;
        low_stock: number;
        out_of_stock: number;
    };
    charts: {
        trend: TrendPoint[];
        status_distribution: StatusDist[];
        stock_distribution: StockDist;
    };
    recent: Usage[];
    can: { create_usage: boolean; view_inventory: boolean };
};
