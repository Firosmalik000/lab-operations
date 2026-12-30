import { UsageStatusBadge } from '@/features/material-usage/components/usage-status-badge';
import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Boxes,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FileSpreadsheet,
    FlaskConical,
    Plus,
    XCircle,
} from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeading } from '@/components/shared/page-heading';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusChart } from '@/features/dashboard/components/status-chart';
import { TrendChart } from '@/features/dashboard/components/trend-chart';
import type { DashboardProps } from '@/features/dashboard/types';

export default function Dashboard({
    metrics,
    charts,
    recent,
    can,
}: DashboardProps) {
    const kpiCards = [
        {
            title: 'Transaksi Hari Ini',
            value: metrics.transactions_today,
            diff: metrics.transactions_diff,
            unit: 'transaksi',
            icon: ClipboardCheck,
            color: 'text-blue-600 dark:text-blue-400',
            bg: 'bg-blue-500/10',
        },
        {
            title: 'Item Dicatat Hari Ini',
            value: metrics.items_today,
            diff: metrics.items_diff,
            unit: 'item',
            icon: FlaskConical,
            color: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-500/10',
        },
        {
            title: 'Penggunaan Saya',
            value: metrics.my_transactions_today,
            diff: metrics.my_transactions_diff,
            unit: 'input',
            icon: Boxes,
            color: 'text-indigo-600 dark:text-indigo-400',
            bg: 'bg-indigo-500/10',
        },
        {
            title: 'Stok Perlu Perhatian',
            value: metrics.low_stock,
            diff: metrics.out_of_stock,
            unit: 'kritis',
            isWarning: true,
            icon: AlertTriangle,
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-500/10',
        },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex w-full flex-col gap-6 p-4 sm:p-6 lg:p-8">
                {/* Header with Quick Actions */}
                <PageHeading
                    title="Dashboard Operasional"
                    description="Monitoring performa transaksi, stok laboratorium, dan ringkasan aktivitas terkini."
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="h-9 gap-1.5 text-xs"
                            >
                                <Link href="/material-usages?view=matrix">
                                    <FileSpreadsheet className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                    Matriks Pemakaian
                                </Link>
                            </Button>
                            {can.create_usage && (
                                <Button
                                    asChild
                                    size="sm"
                                    className="h-9 gap-1.5 text-xs"
                                >
                                    <Link href="/material-usages/create">
                                        <Plus className="size-3.5" />
                                        Catat Penggunaan
                                    </Link>
                                </Button>
                            )}
                        </div>
                    }
                />

                {/* KPI Metrics Cards */}
                <section
                    aria-label="Ringkasan Indikator Kinerja"
                    className="grid gap-4 @min-[32rem]/portal:grid-cols-2 @min-[62rem]/portal:grid-cols-4"
                >
                    {kpiCards.map((kpi) => {
                        const Icon = kpi.icon;
                        const isPositive = kpi.diff > 0;
                        const isZero = kpi.diff === 0;

                        return (
                            <Card
                                key={kpi.title}
                                className="border bg-card shadow-xs transition-shadow hover:shadow-sm"
                            >
                                <CardContent className="p-4 sm:p-5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            {kpi.title}
                                        </span>
                                        <span
                                            className={`flex size-9 items-center justify-center rounded-xl ${kpi.bg} ${kpi.color}`}
                                        >
                                            <Icon className="size-4" />
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-baseline justify-between">
                                        <span className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-3xl">
                                            {kpi.value}
                                        </span>

                                        {kpi.isWarning ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                                {kpi.diff} habis
                                            </span>
                                        ) : (
                                            <span
                                                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                                    isZero
                                                        ? 'bg-muted text-muted-foreground'
                                                        : isPositive
                                                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                                }`}
                                            >
                                                {isZero ? (
                                                    <span>= 0 vs kemarin</span>
                                                ) : isPositive ? (
                                                    <>
                                                        <ArrowUpRight className="size-3" />
                                                        <span>
                                                            +{kpi.diff} vs
                                                            kemarin
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ArrowDownRight className="size-3" />
                                                        <span>
                                                            {kpi.diff} vs
                                                            kemarin
                                                        </span>
                                                    </>
                                                )}
                                            </span>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </section>

                {/* Visual Charts Grid */}
                <div className="grid gap-6 @min-[64rem]/portal:grid-cols-12">
                    {/* Interactive Trend Chart (7 Hari Terakhir) */}
                    <TrendChart charts={charts} />

                    {/* Status & Stock Doughnut/Breakdown */}
                    <StatusChart charts={charts} />
                </div>

                {/* Recent Activities Table */}
                <Card className="border bg-card shadow-xs">
                    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b p-4">
                        <div className="flex items-center gap-2">
                            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Activity className="size-4" />
                            </div>
                            <div>
                                <CardTitle className="text-sm font-semibold">
                                    Aktivitas Transaksi Terbaru
                                </CardTitle>
                                <p className="text-xs text-muted-foreground">
                                    Catatan penggunaan bahan terakhir yang
                                    terekam
                                </p>
                            </div>
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 text-xs"
                        >
                            <Link href="/material-usages">
                                Lihat semua riwayat
                            </Link>
                        </Button>
                    </CardHeader>

                    <CardContent className="p-0">
                        {recent.length === 0 ? (
                            <div className="py-12">
                                <EmptyState
                                    title="Belum ada transaksi"
                                    description="Transaksi penggunaan bahan terbaru akan tampil otomatis di sini."
                                />
                            </div>
                        ) : (
                            <div className="divide-y divide-border/60">
                                {recent.map((usage) => (
                                    <Link
                                        key={usage.id}
                                        href={`/material-usages/${usage.id}`}
                                        className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/40 @min-[36rem]/portal:flex-row @min-[36rem]/portal:items-center @min-[36rem]/portal:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                                {usage.status ===
                                                'SUBMITTED' ? (
                                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                ) : usage.status ===
                                                  'VOIDED' ? (
                                                    <XCircle className="size-4 text-rose-600 dark:text-rose-400" />
                                                ) : (
                                                    <Clock className="size-4 text-amber-600 dark:text-amber-400" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-foreground transition-colors hover:text-primary">
                                                    {usage.number}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {usage.laboratory.name} ·{' '}
                                                    {usage.creator.name} ·{' '}
                                                    <span className="font-medium text-foreground">
                                                        {usage.items_count} item
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-3">
                                            <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
                                                {usage.usage_date}
                                            </span>
                                            <UsageStatusBadge
                                                status={usage.status}
                                            />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
