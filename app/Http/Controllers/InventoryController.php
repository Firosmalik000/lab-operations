<?php

namespace App\Http\Controllers;

use App\Actions\Inventory\CreateStockMovementAction;
use App\Actions\Inventory\UpdateStockMovementAction;
use App\Http\Requests\InventoryMovementRequest;
use App\Http\Requests\UpdateInventoryMovementRequest;
use App\Models\Item;
use App\Models\StockMovement;
use App\Models\StorageLocation;
use App\Models\Unit;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    /** @var list<string> */
    private const MANUAL_MOVEMENT_TYPES = ['OPENING', 'RECEIVING', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT'];

    public function stock(Request $request): Response
    {
        $laboratoryIds = $this->laboratoryIds($request);
        $query = StockMovement::balances($laboratoryIds)
            ->leftJoin('item_categories', 'item_categories.id', '=', 'items.category_id')
            ->selectRaw('items.id as item_id, items.code, items.name, items.minimum_stock, item_categories.name as category, laboratories.id as laboratory_id, laboratories.name as laboratory, units.id as unit_id, units.symbol, COALESCE(SUM(stock_movements.quantity), 0) as balance')
            ->groupBy('items.id', 'items.code', 'items.name', 'items.minimum_stock', 'item_categories.name', 'laboratories.id', 'laboratories.name', 'units.id', 'units.symbol');

        $query->when($request->filled('laboratory_id'), fn ($q) => $q->where('laboratories.id', $request->integer('laboratory_id')));
        $query->when($request->filled('search'), function ($q) use ($request): void {
            $search = '%'.$request->string('search')->value().'%';
            $q->where(fn ($inner) => $inner->where('items.name', 'like', $search)->orWhere('items.code', 'like', $search));
        });
        $query->when($request->input('status') === 'low', fn ($q) => $q->havingRaw('items.minimum_stock IS NOT NULL AND COALESCE(SUM(stock_movements.quantity), 0) <= items.minimum_stock AND COALESCE(SUM(stock_movements.quantity), 0) > 0'));
        $query->when($request->input('status') === 'empty', fn ($q) => $q->havingRaw('COALESCE(SUM(stock_movements.quantity), 0) <= 0'));

        return Inertia::render('inventory/stock', [
            'stocks' => $query->orderBy('items.name')->orderBy('items.id')->paginate(20)->withQueryString(),
            'laboratories' => $this->activeLabOptions($request),
            'filters' => $request->only(['search', 'laboratory_id', 'status']),
            'can' => [
                'update' => $request->user()->can('items.update'),
                'delete' => $request->user()->can('items.delete'),
            ],
        ]);
    }

    public function movements(Request $request): Response
    {
        $query = StockMovement::query()->whereIn('laboratory_id', $this->laboratoryIds($request))
            ->with(['item:id,code,name', 'laboratory:id,name', 'unit:id,symbol', 'creator:id,name']);
        $query->when($request->filled('type'), fn ($q) => $q->where('type', $request->string('type')->value()));
        $query->when($request->filled('laboratory_id'), fn ($q) => $q->where('laboratory_id', $request->integer('laboratory_id')));

        return Inertia::render('inventory/movements', [
            'movements' => $query->latest('created_at')->latest('id')->paginate(20)->withQueryString(),
            'filters' => $request->only(['type', 'laboratory_id']),
            'laboratories' => $this->activeLabOptions($request),
            'can' => [
                'create' => $request->user()->canAny(['inventory.opening', 'inventory.receive', 'inventory.adjust']),
                'update' => $request->user()->can('inventory.update'),
                'delete' => $request->user()->can('inventory.delete'),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $type = $request->string('type', 'RECEIVING')->value();
        abort_unless(in_array($type, self::MANUAL_MOVEMENT_TYPES, true), 404);
        $permission = match ($type) {
            'OPENING' => 'inventory.opening',
            'RECEIVING' => 'inventory.receive',
            default => 'inventory.adjust',
        };
        abort_unless($request->user()->can($permission), 403);

        return Inertia::render('inventory/create', [
            'type' => $type,
            ...$this->formOptions($request),
        ]);
    }

    public function store(InventoryMovementRequest $request, CreateStockMovementAction $action): RedirectResponse
    {
        $action->handle($request->validated(), $request->user());

        return to_route('inventory.movements')->with('success', 'Pergerakan stok berhasil dicatat.');
    }

    public function edit(Request $request, StockMovement $stockMovement): Response
    {
        $this->assertManualMovementAccess($request, $stockMovement);

        return Inertia::render('inventory/create', [
            'type' => $stockMovement->type->value,
            'movement' => $stockMovement,
            ...$this->formOptions($request, $stockMovement->item_id),
        ]);
    }

    public function update(UpdateInventoryMovementRequest $request, StockMovement $stockMovement, UpdateStockMovementAction $action): RedirectResponse
    {
        $this->assertManualMovementAccess($request, $stockMovement);
        $action->handle($stockMovement, $request->validated());

        return to_route('inventory.movements')->with('success', 'Pergerakan stok berhasil diperbarui.');
    }

    public function destroy(Request $request, StockMovement $stockMovement, AuditService $audit): RedirectResponse
    {
        DB::transaction(function () use ($stockMovement, $audit, $request): void {
            $stockMovement = StockMovement::query()->lockForUpdate()->findOrFail($stockMovement->id);
            $this->assertManualMovementAccess($request, $stockMovement);
            $old = $stockMovement->toArray();
            $audit->record('delete', $stockMovement, $old, null, $request);
            $stockMovement->delete();
        });

        return back()->with('success', 'Pergerakan stok berhasil dihapus.');
    }

    /** @return array<string, mixed> */
    private function formOptions(Request $request, int $selected = 0): array
    {
        $laboratoryIds = $this->laboratoryIds($request);

        return [
            'laboratories' => $this->activeLabOptions($request),
            'items' => $this->optionsPage($request, Item::select(['id', 'code', 'name', 'default_unit_id'])->active()->where('inventory_mode', 'STOCK')
                ->whereHas('laboratories', fn ($query) => $query->whereIn('laboratories.id', $laboratoryIds))
                ->with('defaultUnit:id,name,symbol'), $selected),
            'units' => fn () => Unit::where('is_active', true)->orderBy('name')->get(['id', 'name', 'symbol']),
            'locations' => fn () => StorageLocation::where('is_active', true)->where(fn ($q) => $q->whereNull('laboratory_id')->orWhereIn('laboratory_id', $laboratoryIds))->orderBy('name')->get(['id', 'laboratory_id', 'name']),
        ];
    }

    private function assertManualMovementAccess(Request $request, StockMovement $movement): void
    {
        abort_unless($this->activeLaboratory($request)?->id === $movement->laboratory_id, 403);
        abort_if($movement->reference_type !== null || ! in_array($movement->type->value, self::MANUAL_MOVEMENT_TYPES, true), 409, 'Mutasi otomatis harus dikelola dari transaksi sumbernya.');
    }
}
