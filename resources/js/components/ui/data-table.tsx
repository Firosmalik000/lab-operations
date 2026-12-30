import type { PaginationLink } from '@/types/pagination';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export interface Column<T> {
    header: ReactNode;
    accessorKey?: keyof T | string;
    className?: string;
    headerClassName?: string;
    cell: (row: T, index: number) => ReactNode;
}

interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    keyExtractor: (item: T, index: number) => string | number;
    paginationLinks?: PaginationLink[];
    toolbar?: ReactNode;
    emptyTitle?: string;
    emptyDescription?: string;
    isLoading?: boolean;
}

export function DataTable<T>({
    data,
    columns,
    keyExtractor,
    paginationLinks,
    toolbar,
    emptyTitle = 'Data tidak ditemukan',
    emptyDescription,
}: DataTableProps<T>) {
    return (
        <div className="records flex min-w-0 max-w-full flex-col gap-4">
            {toolbar && <div className="w-full">{toolbar}</div>}

            <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
                {data.length === 0 ? (
                    <div className="py-12">
                        <EmptyState title={emptyTitle} description={emptyDescription} />
                    </div>
                ) : (
                    <Table className="record-table">
                        <TableHeader>
                            <TableRow>
                                {columns.map((column, idx) => (
                                    <TableHead
                                        key={idx}
                                        className={column.headerClassName ?? column.className}
                                    >
                                        {column.header}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.map((row, index) => (
                                <TableRow key={keyExtractor(row, index)}>
                                    {columns.map((column, colIdx) => (
                                        <TableCell
                                            key={colIdx}
                                            className={column.className}
                                        >
                                            {typeof column.header === 'string' && (
                                                <span aria-hidden="true" className="record-label hidden">{column.header}</span>
                                            )}
                                            <div className="record-value">{column.cell(row, index)}</div>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>

            {paginationLinks && paginationLinks.length > 3 && (
                <div className="flex items-center justify-end">
                    <Pagination links={paginationLinks} />
                </div>
            )}
        </div>
    );
}
