export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};
export type Page<T> = {
    data: T[];
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
    current_page: number;
    per_page: number;
};
