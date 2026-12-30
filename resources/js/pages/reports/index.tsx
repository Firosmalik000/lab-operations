import type { Option } from '@/types/options';
import { Head, router } from '@inertiajs/react';
import { Download } from 'lucide-react';
import {
    MoreOptions,
    type OptionsPage,
} from '@/components/shared/more-options';
import { PageHeading } from '@/components/shared/page-heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    FilterSelect,
    FilterDate,
} from '@/features/reports/components/filters';
import type { Page } from '@/types/pagination';

type Row = Record<string, string | number | null>;

type Props = {
    rows: Page<Row>;
    columns: Record<string, string>;
    reportTypes: Record<string, string>;
    filters: Record<string, string>;
    laboratories: Option[];
    items: OptionsPage<Option>;
    categories: Option[];
    users: OptionsPage<Option>;
};

export default function Reports({
    rows,
    columns,
    reportTypes,
    filters,
    laboratories,
    items,
    categories,
    users,
}: Props) {
    const apply = (key: string, value: string) =>
        router.get(
            '/reports',
            { ...filters, [key]: value === 'all' ? '' : value },
            {
                preserveState: true,
                replace: true,
                only: ['rows', 'columns', 'filters'],
            },
        );
    const exportUrl = `/reports/export?${new URLSearchParams(filters).toString()}`;
    const type = filters.type || 'usage';
    const dateRelevant = !['current-stock', 'low-stock'].includes(type);
    const userRelevant = !['current-stock', 'low-stock'].includes(type);

    return (
        <>
            <Head title="Laporan" />
            <div className="flex w-full flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <PageHeading
                    title={reportTypes[type] ?? 'Laporan'}
                    actions={
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                        >
                            <a href={exportUrl}>
                                <Download className="size-4" /> Ekspor CSV
                            </a>
                        </Button>
                    }
                />

                <Card>
                    <CardContent className="grid gap-4 p-4 sm:grid-cols-2 @min-[56rem]/portal:grid-cols-4">
                        <div className="grid gap-2 sm:col-span-2">
                            <Label>Jenis laporan</Label>
                            <Select
                                value={type}
                                onValueChange={(value) => apply('type', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(reportTypes).map(
                                        ([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        {dateRelevant && (
                            <>
                                <FilterDate
                                    label="Dari tanggal"
                                    value={filters.date_from}
                                    onChange={(value) =>
                                        apply('date_from', value)
                                    }
                                />
                                <FilterDate
                                    label="Sampai tanggal"
                                    value={filters.date_to}
                                    onChange={(value) =>
                                        apply('date_to', value)
                                    }
                                />
                            </>
                        )}
                        <FilterSelect
                            label="Laboratorium"
                            value={filters.laboratory_id}
                            options={laboratories}
                            onChange={(value) => apply('laboratory_id', value)}
                        />
                        <FilterSelect
                            label="Item"
                            value={filters.item_id}
                            options={items.data}
                            more={
                                <MoreOptions
                                    page={items}
                                    field="items"
                                    label="item"
                                />
                            }
                            onChange={(value) => apply('item_id', value)}
                        />
                        <FilterSelect
                            label="Kategori"
                            value={filters.category_id}
                            options={categories}
                            onChange={(value) => apply('category_id', value)}
                        />
                        {userRelevant && (
                            <FilterSelect
                                label="Petugas"
                                value={filters.user_id}
                                options={users.data}
                                more={
                                    <MoreOptions
                                        page={users}
                                        field="users"
                                        label="petugas"
                                    />
                                }
                                onChange={(value) => apply('user_id', value)}
                            />
                        )}
                    </CardContent>
                </Card>

                <DataTable
                    data={rows.data}
                    columns={Object.entries(columns).map(([key, header]) => ({
                        header,
                        cell: (row: Row) => display(row[key]),
                        className: 'wrap-anywhere tabular-nums',
                    }))}
                    keyExtractor={(_, index) => index}
                    paginationLinks={rows.links}
                    emptyTitle="Tidak ada data laporan"
                    emptyDescription="Sesuaikan rentang tanggal atau filter laporan."
                />
            </div>
        </>
    );
}

function display(value: Row[string]) {
    return value === null || value === '' ? '—' : String(value);
}

Reports.layout = { breadcrumbs: [{ title: 'Laporan', href: '/reports' }] };
