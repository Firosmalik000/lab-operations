<?php

namespace App\Http\Controllers;

use App\Enums\MaterialUsageStatus;
use App\Models\MaterialUsage;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $labIds = $this->laboratoryIds($request);

        $today = today();
        $yesterday = today()->subDay();

        // One weekly aggregate feeds both the KPI cards and the trend graph.
        $daily = DB::table('material_usages as usage_header')
            ->leftJoin('material_usage_items as usage_lines', 'usage_lines.material_usage_id', '=', 'usage_header.id')
            ->whereIn('usage_header.laboratory_id', $labIds)
            ->where('usage_header.usage_date', '>=', $today->copy()->subDays(6)->toDateString())
            ->where('usage_header.usage_date', '<', $today->copy()->addDay()->toDateString())
            ->where('usage_header.status', '!=', MaterialUsageStatus::Voided->value)
            ->selectRaw('usage_header.usage_date, COUNT(DISTINCT usage_header.id) as transactions,
                COUNT(DISTINCT CASE WHEN usage_header.created_by = ? THEN usage_header.id END) as mine,
                COUNT(usage_lines.id) as lines, SUM(usage_lines.quantity) as total_qty', [$user->id])
            ->groupBy('usage_header.usage_date')->get()
            ->keyBy(fn ($row) => substr($row->usage_date, 0, 10));
        $current = $daily->get($today->toDateString());
        $previous = $daily->get($yesterday->toDateString());
        $txToday = (int) ($current->transactions ?? 0);
        $txYesterday = (int) ($previous->transactions ?? 0);
        $itemsToday = (int) ($current->lines ?? 0);
        $itemsYesterday = (int) ($previous->lines ?? 0);
        $myTxToday = (int) ($current->mine ?? 0);
        $myTxYesterday = (int) ($previous->mine ?? 0);

        $balances = StockMovement::balances($labIds)
            ->whereNotNull('items.minimum_stock')
            ->selectRaw('items.minimum_stock, COALESCE(SUM(stock_movements.quantity), 0) as balance')
            ->groupBy('items.id', 'laboratories.id', 'items.minimum_stock');
        $stock = DB::query()->fromSub($balances, 'balances')
            ->selectRaw('COUNT(*) as total, SUM(CASE WHEN balance <= minimum_stock THEN 1 ELSE 0 END) as low_count,
                SUM(CASE WHEN balance <= 0 THEN 1 ELSE 0 END) as empty_count')->first();
        $lowStockCount = (int) $stock->low_count;
        $safeStockCount = (int) $stock->total - $lowStockCount;
        $outOfStockCount = (int) $stock->empty_count;

        $trendDaily = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = today()->subDays($i);
            $d->locale('id');
            $dateStr = $d->toDateString();
            $trendDaily[] = [
                'date' => $dateStr,
                'day' => $d->translatedFormat('D'),
                'label' => $d->format('d M'),
                'transactions' => (int) ($daily[$dateStr]->transactions ?? 0),
                'quantity' => round((float) ($daily[$dateStr]->total_qty ?? 0), 1),
            ];
        }

        // Status distribution for doughnut chart
        $statusCounts = MaterialUsage::query()->visibleTo($user)
            ->whereIn('laboratory_id', $labIds)
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->all();

        $statusDistribution = [
            [
                'status' => 'SUBMITTED',
                'label' => 'Submitted / Selesai',
                'count' => (int) ($statusCounts[MaterialUsageStatus::Submitted->value] ?? 0),
                'color' => '#10b981', // Emerald
            ],
            [
                'status' => 'DRAFT',
                'label' => 'Draft',
                'count' => (int) ($statusCounts[MaterialUsageStatus::Draft->value] ?? 0),
                'color' => '#f59e0b', // Amber
            ],
            [
                'status' => 'VOIDED',
                'label' => 'Dibatalkan (Void)',
                'count' => (int) ($statusCounts[MaterialUsageStatus::Voided->value] ?? 0),
                'color' => '#f43f5e', // Rose
            ],
        ];

        // 5. Stock status breakdown for visual bar
        $stockDistribution = [
            'safe' => $safeStockCount,
            'low' => $lowStockCount - $outOfStockCount,
            'empty' => $outOfStockCount,
            'total' => (int) $stock->total,
        ];

        // Recent usage activities
        $recent = MaterialUsage::query()->visibleTo($user)
            ->whereIn('laboratory_id', $labIds)
            ->with(['laboratory:id,name', 'creator:id,name'])
            ->withCount('items')
            ->latest('usage_date')->latest('id')->limit(5)->get();

        return Inertia::render('dashboard', [
            'metrics' => [
                'transactions_today' => $txToday,
                'transactions_diff' => $txToday - $txYesterday,
                'items_today' => $itemsToday,
                'items_diff' => $itemsToday - $itemsYesterday,
                'my_transactions_today' => $myTxToday,
                'my_transactions_diff' => $myTxToday - $myTxYesterday,
                'low_stock' => $lowStockCount,
                'out_of_stock' => $outOfStockCount,
            ],
            'charts' => [
                'trend' => $trendDaily,
                'status_distribution' => $statusDistribution,
                'stock_distribution' => $stockDistribution,
            ],
            'recent' => $recent,
            'can' => [
                'create_usage' => $user->can('material-usage.create'),
                'view_inventory' => $user->can('inventory.view'),
            ],
        ]);
    }
}
