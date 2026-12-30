<?php

namespace App\Http\Controllers;

use App\Models\Laboratory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\MergeProp;

abstract class Controller
{
    protected function activeLaboratory(Request $request): ?Laboratory
    {
        return $request->attributes->get('activeLab');
    }

    /** @return array<int, int> */
    protected function laboratoryIds(Request $request): array
    {
        $activeLab = $this->activeLaboratory($request);

        return $activeLab !== null ? [(int) $activeLab->id] : [];
    }

    /** @return array<int, array{id: int, code: string, name: string}> */
    protected function activeLabOptions(Request $request): array
    {
        $lab = $this->activeLaboratory($request);

        return $lab ? [['id' => (int) $lab->id, 'code' => (string) $lab->code, 'name' => (string) $lab->name]] : [];
    }

    /** @template T of \Illuminate\Database\Eloquent\Model
     * @param  Builder<T>  $query
     */
    protected function optionsPage(Request $request, Builder $query, int $selected): MergeProp
    {
        if ($selected > 0) {
            $query->orderByRaw('CASE WHEN id = ? THEN 0 ELSE 1 END', [$selected]);
        }
        $page = max(1, min(100000, (int) $request->header('X-Options-Page', '1')));

        return Inertia::merge(fn () => $query->orderBy('name')->orderBy('id')
            ->simplePaginate(50, ['*'], 'options_page', $page))->append('data', 'id');
    }
}
