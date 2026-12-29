<?php

namespace App\Http\Controllers;

use App\Models\Laboratory;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function activeLaboratory(Request $request): ?Laboratory
    {
        $user = $request->user();

        if ($user === null) {
            return null;
        }

        $sessionLabId = $request->session()->has('active_laboratory_id')
            ? (int) $request->session()->get('active_laboratory_id')
            : null;

        return $user->resolveActiveLaboratory($sessionLabId);
    }

    /** @return array<int, int> */
    protected function laboratoryIds(Request $request): array
    {
        $activeLab = $this->activeLaboratory($request);

        return $activeLab !== null ? [(int) $activeLab->id] : [];
    }

    protected function safeCsv(string $value): string
    {
        return preg_match('/^[=+\-@]/', $value) === 1 ? "'{$value}" : $value;
    }
}
