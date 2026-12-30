import { Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardProps } from '@/features/dashboard/types';

export function StatusChart({ charts }: Pick<DashboardProps, 'charts'>) {
    // Doughnut chart calculations for status
    const totalStatusCount = charts.status_distribution.reduce(
        (acc, item) => acc + item.count,
        0,
    );

    // Calculate conic-gradient segments for SVG doughnut
    let cumulativePercent = 0;
    const doughnutSegments = charts.status_distribution.map((item) => {
        const percent =
            totalStatusCount > 0 ? (item.count / totalStatusCount) * 100 : 0;
        const start = cumulativePercent;
        cumulativePercent += percent;
        return {
            ...item,
            percent,
            start,
            end: cumulativePercent,
        };
    });

    return (
        <Card className="flex flex-col justify-between border bg-card shadow-xs @min-[64rem]/portal:col-span-4">
            <CardHeader className="border-b p-4 pb-2">
                <div className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Layers className="size-4" />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-semibold">
                            Distribusi Status &amp; Stok
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Proporsi operasional laboratorium
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col justify-center gap-5 p-4 sm:p-5">
                {/* Doughnut Chart / Ring Indicator */}
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <div className="relative flex size-28 shrink-0 items-center justify-center">
                        <svg
                            className="size-full -rotate-90"
                            viewBox="0 0 36 36"
                        >
                            {/* Background Circle */}
                            <path
                                className="text-muted/40"
                                strokeWidth="4"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            {/* Segments */}
                            {totalStatusCount > 0 ? (
                                doughnutSegments.map((seg) => (
                                    <path
                                        key={seg.status}
                                        stroke={seg.color}
                                        strokeWidth="4"
                                        strokeDasharray={`${seg.percent}, 100`}
                                        strokeDashoffset={`${-seg.start}`}
                                        strokeLinecap="round"
                                        fill="none"
                                        className="transition-all duration-500"
                                    />
                                ))
                            ) : (
                                <path
                                    stroke="#94a3b8"
                                    strokeWidth="4"
                                    strokeDasharray="100, 100"
                                    fill="none"
                                />
                            )}
                        </svg>

                        <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-lg font-bold text-foreground tabular-nums">
                                {totalStatusCount}
                            </span>
                            <span className="text-[10px] tracking-wider text-muted-foreground uppercase">
                                Total
                            </span>
                        </div>
                    </div>

                    {/* Status Legend */}
                    <div className="flex min-w-0 flex-1 basis-36 flex-col gap-2">
                        {charts.status_distribution.map((item) => (
                            <div
                                key={item.status}
                                className="flex items-center justify-between text-xs"
                            >
                                <div className="flex items-center gap-2 truncate">
                                    <span
                                        className="size-2.5 shrink-0 rounded-full"
                                        style={{
                                            backgroundColor: item.color,
                                        }}
                                    />
                                    <span className="truncate text-muted-foreground">
                                        {item.label}
                                    </span>
                                </div>
                                <span className="font-semibold text-foreground tabular-nums">
                                    {item.count}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Inventory Health Bar */}
                <div className="rounded-lg border bg-muted/30 p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">
                            Kesehatan Stok Inventaris
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                            {charts.stock_distribution.total} item
                        </span>
                    </div>

                    {/* Stacked Progress Bar */}
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                        {charts.stock_distribution.total > 0 ? (
                            <>
                                <div
                                    style={{
                                        width: `${(charts.stock_distribution.safe / charts.stock_distribution.total) * 100}%`,
                                    }}
                                    className="bg-emerald-500 transition-all duration-300"
                                    title={`Aman: ${charts.stock_distribution.safe}`}
                                />
                                <div
                                    style={{
                                        width: `${(charts.stock_distribution.low / charts.stock_distribution.total) * 100}%`,
                                    }}
                                    className="bg-amber-500 transition-all duration-300"
                                    title={`Mendekati Minimum: ${charts.stock_distribution.low}`}
                                />
                                <div
                                    style={{
                                        width: `${(charts.stock_distribution.empty / charts.stock_distribution.total) * 100}%`,
                                    }}
                                    className="bg-rose-500 transition-all duration-300"
                                    title={`Habis: ${charts.stock_distribution.empty}`}
                                />
                            </>
                        ) : (
                            <div className="w-full bg-muted-foreground/20" />
                        )}
                    </div>

                    <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[11px]">
                        <div className="flex flex-wrap items-center justify-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                            <span>Aman:</span>
                            <span className="font-bold tabular-nums">
                                {charts.stock_distribution.safe}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                            <span>Kritis:</span>
                            <span className="font-bold tabular-nums">
                                {charts.stock_distribution.low}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                            <span>Habis:</span>
                            <span className="font-bold tabular-nums">
                                {charts.stock_distribution.empty}
                            </span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
