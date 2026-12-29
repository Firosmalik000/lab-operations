<?php

namespace App\Http\Controllers;

use App\Models\Laboratory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ActiveLaboratoryController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'laboratory_id' => ['required', 'integer', 'exists:laboratories,id'],
        ]);

        $laboratory = Laboratory::query()
            ->whereKey((int) $data['laboratory_id'])
            ->where('is_active', true)
            ->firstOrFail();

        abort_unless($request->user()->canAccessLaboratory((int) $laboratory->id), 403);

        $request->session()->put('active_laboratory_id', (int) $laboratory->id);

        return back()->with('success', "Berpindah ke portal {$laboratory->name}.");
    }
}
