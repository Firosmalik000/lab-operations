import { TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardProps } from '@/features/dashboard/types';

export function TrendChart({ charts }: Pick<DashboardProps, 'charts'>) {
    const [trendMetric, setTrendMetric] = useState<'transactions' | 'quantity'>(
        'transactions',
    );
    const [activeHoverIdx, setActiveHoverIdx] = useState<number | null>(null);

    // Trend calculations for interactive SVG Bar Chart
    const trendValues = charts.trend.map((d) =>
        trendMetric === 'transactions' ? d.transactions : d.quantity,
    );
    const maxTrendVal = Math.max(...trendValues, 5);

    return (
        <Card className="border bg-card shadow-xs @min-[64rem]/portal:col-span-8">
            <CardHeader className="flex flex-col gap-2 border-b p-4 pb-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <TrendingUp className="size-4" />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-semibold">
                            Tren Aktivitas Pemakaian (7 Hari Terakhir)
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Volume operasional harian laboratorium
                        </p>
                    </div>
                </div>

                {/* Metric Toggle */}
                <div className="grid grid-cols-2 rounded-lg border bg-muted/50 p-0.5 text-xs font-medium">
                    <button
                        type="button"
                        onClick={() => setTrendMetric('transactions')}
                        className={`min-h-10 rounded-md px-1.5 py-1 transition-colors sm:min-h-8 ${
                            trendMetric === 'transactions'
                                ? 'bg-background font-semibold text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Jumlah Transaksi
                    </button>
                    <button
                        type="button"
                        onClick={() => setTrendMetric('quantity')}
                        className={`min-h-10 rounded-md px-1.5 py-1 transition-colors sm:min-h-8 ${
                            trendMetric === 'quantity'
                                ? 'bg-background font-semibold text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Total Qty Bahan
                    </button>
                </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-6">
                {/* SVG Interactive Bar Chart */}
                <div className="flex h-56 w-full items-end gap-1 pt-4 pb-2 sm:gap-3">
                    {charts.trend.map((point, idx) => {
                        const val =
                            trendMetric === 'transactions'
                                ? point.transactions
                                : point.quantity;
                        const heightPct =
                            maxTrendVal > 0
                                ? Math.max((val / maxTrendVal) * 100, 4)
                                : 4;
                        const isHovered = activeHoverIdx === idx;

                        return (
                            <div
                                key={point.date}
                                className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                                tabIndex={0}
                                onFocus={() => setActiveHoverIdx(idx)}
                                onBlur={() => setActiveHoverIdx(null)}
                                onPointerEnter={() => setActiveHoverIdx(idx)}
                                onPointerLeave={() => setActiveHoverIdx(null)}
                            >
                                {/* Tooltip */}
                                {isHovered && (
                                    <div className="pointer-events-none absolute -top-10 z-30 flex animate-in flex-col items-center rounded-md border bg-popover px-2.5 py-1 text-[11px] font-semibold text-popover-foreground shadow-md zoom-in-95 fade-in">
                                        <span>
                                            {val}{' '}
                                            {trendMetric === 'transactions'
                                                ? 'tx'
                                                : 'unit'}
                                        </span>
                                        <span className="text-[10px] font-normal text-muted-foreground">
                                            {point.label}
                                        </span>
                                    </div>
                                )}

                                {/* Value on top of bar */}
                                <span className="mb-1.5 max-w-full truncate text-[11px] font-semibold text-muted-foreground tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
                                    {val}
                                </span>

                                {/* Bar Pill */}
                                <div className="flex h-full w-full max-w-[42px] items-end">
                                    <div
                                        style={{
                                            height: `${heightPct}%`,
                                        }}
                                        className={`w-full rounded-t-lg transition-all duration-300 ${
                                            isHovered
                                                ? 'scale-x-105 bg-primary shadow-sm'
                                                : val > 0
                                                  ? 'bg-primary/80 hover:bg-primary'
                                                  : 'bg-muted/70'
                                        }`}
                                    />
                                </div>

                                {/* Date / Day Label */}
                                <span className="mt-2.5 text-[11px] font-medium text-muted-foreground">
                                    {point.day}
                                </span>
                                <span className="font-mono text-[10px] text-muted-foreground/70">
                                    {point.label.split(' ')[0]}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-xs bg-primary" />
                        <span>
                            {trendMetric === 'transactions'
                                ? 'Transaksi terverifikasi'
                                : 'Volume konsumsi bahan'}
                        </span>
                    </span>
                    <span className="font-medium text-foreground">
                        Total 7 hari:{' '}
                        <span className="font-bold tabular-nums">
                            {trendValues.reduce((a, b) => a + b, 0)}{' '}
                            {trendMetric === 'transactions'
                                ? 'transaksi'
                                : 'unit'}
                        </span>
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}
