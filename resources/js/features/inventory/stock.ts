export type Stock = {
    item_id: number;
    laboratory_id: number;
    code: string;
    name: string;
    category: string | null;
    laboratory: string;
    balance: string;
    symbol: string;
    minimum_stock: string | null;
};

export function getStockStatus(stock: Stock): {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
} {
    const balance = Number(stock.balance);
    if (balance <= 0) return { label: 'Habis', variant: 'destructive' };
    if (stock.minimum_stock !== null && balance <= Number(stock.minimum_stock))
        return { label: 'Stok Rendah', variant: 'secondary' };
    return { label: 'Normal', variant: 'outline' };
}
