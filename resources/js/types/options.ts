export type Option = {
    id: number;
    name: string;
    label?: string;
    code?: string;
};
export type Unit = Pick<Option, 'id' | 'name'> & { symbol: string };
