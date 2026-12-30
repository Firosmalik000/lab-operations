<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\ItemCategory;
use App\Models\User;
use App\Services\ReportService;
use App\Support\Csv;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request, ReportService $reports): Response
    {
        $filters = $reports->validated($request);
        $type = $filters['type'] ?? 'usage';
        $laboratoryIds = $this->laboratoryIds($request);

        return Inertia::render('reports/index', [
            'rows' => fn () => $reports->query($request, $laboratoryIds)->paginate(25)->withQueryString(),
            'columns' => $reports->columns($type),
            'reportTypes' => ReportService::TYPES,
            'filters' => $filters,
            'laboratories' => fn () => $this->activeLabOptions($request),
            'items' => $this->optionsPage($request, Item::select(['id', 'code', 'name'])
                ->whereHas('laboratories', fn ($query) => $query->whereIn('laboratories.id', $laboratoryIds)), $request->integer('item_id')),
            'categories' => fn () => ItemCategory::orderBy('name')->get(['id', 'name']),
            'users' => $this->optionsPage($request, User::select(['id', 'name'])
                ->whereHas('laboratories', fn ($query) => $query->whereIn('laboratories.id', $laboratoryIds)), $request->integer('user_id')),
        ]);
    }

    public function export(Request $request, ReportService $reports): StreamedResponse
    {
        $filters = $reports->validated($request);
        $type = $filters['type'] ?? 'usage';
        $columns = $reports->columns($type);
        $rows = $reports->query($request, $this->laboratoryIds($request))->cursor();

        return response()->streamDownload(function () use ($rows, $columns): void {
            $handle = fopen('php://output', 'wb');
            if ($handle === false) {
                throw new RuntimeException('Tidak dapat membuka output CSV.');
            }
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, array_values($columns));
            foreach ($rows as $row) {
                fputcsv($handle, array_map(fn (string $key): string => Csv::text((string) ($row->{$key} ?? '')), array_keys($columns)));
            }
            fclose($handle);
        }, $type.'-'.now()->format('Ymd-His').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
