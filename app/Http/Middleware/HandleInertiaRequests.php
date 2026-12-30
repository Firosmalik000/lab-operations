<?php

namespace App\Http\Middleware;

use App\Models\Laboratory;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $user?->loadMissing('roles.permissions');

        $availableLaboratories = $user?->accessibleLaboratories() ?? collect();
        $sessionLabId = $user !== null && $request->session()->has('active_laboratory_id')
            ? (int) $request->session()->get('active_laboratory_id')
            : null;
        $activeLaboratory = $user?->resolveActiveLaboratory($availableLaboratories, $sessionLabId);

        $request->attributes->set('activeLab', $activeLaboratory);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'roles' => $user?->roles->pluck('name')->values() ?? [],
                'permissions' => $user?->roles->flatMap->permissions->pluck('name')->unique()->values() ?? [],
            ],
            'laboratory' => [
                'current' => $activeLaboratory ? [
                    'id' => (int) $activeLaboratory->id,
                    'code' => (string) $activeLaboratory->code,
                    'name' => (string) $activeLaboratory->name,
                ] : null,
                'available' => $availableLaboratories->map(fn (Laboratory $lab): array => [
                    'id' => (int) $lab->id,
                    'code' => (string) $lab->code,
                    'name' => (string) $lab->name,
                ])->values()->all(),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
