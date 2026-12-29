<?php

use App\Http\Controllers\ActiveLaboratoryController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\MasterDataController;
use App\Http\Controllers\MaterialUsageController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RoleAdministrationController;
use App\Http\Controllers\UserAdministrationController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::get('invitations/{token}', [InvitationController::class, 'show'])->name('invitations.accept');
Route::post('invitations/{token}', [InvitationController::class, 'store'])->name('invitations.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::post('active-laboratory', ActiveLaboratoryController::class)->name('active-laboratory.update');
    Route::get('dashboard', DashboardController::class)->middleware('can:dashboard.view')->name('dashboard');

    Route::get('material-usages/export', [MaterialUsageController::class, 'export'])->middleware('can:material-usage.view')->name('material-usages.export');
    Route::get('material-usages/export-monthly', [MaterialUsageController::class, 'exportMonthly'])->middleware('can:material-usage.view')->name('material-usages.export-monthly');
    Route::get('material-usages/items', [MaterialUsageController::class, 'items'])->name('material-usages.items');
    Route::get('material-usages', [MaterialUsageController::class, 'index'])->middleware('can:material-usage.view')->name('material-usages.index');
    Route::get('material-usages/create', [MaterialUsageController::class, 'create'])->middleware('can:material-usage.create')->name('material-usages.create');
    Route::post('material-usages', [MaterialUsageController::class, 'store'])->middleware('can:material-usage.create')->name('material-usages.store');
    Route::get('material-usages/{materialUsage}/edit', [MaterialUsageController::class, 'edit'])->middleware('can:material-usage.update')->name('material-usages.edit');
    Route::put('material-usages/{materialUsage}', [MaterialUsageController::class, 'update'])->middleware('can:material-usage.update')->name('material-usages.update');
    Route::get('material-usages/{materialUsage}', [MaterialUsageController::class, 'show'])->middleware('can:material-usage.view')->name('material-usages.show');
    Route::post('material-usages/{materialUsage}/void', [MaterialUsageController::class, 'void'])->middleware('can:material-usage.void')->name('material-usages.void');
    Route::delete('material-usages/{materialUsage}', [MaterialUsageController::class, 'destroy'])->middleware('can:material-usage.delete')->name('material-usages.destroy');

    Route::get('inventory/stock', [InventoryController::class, 'stock'])->middleware('can:inventory.view')->name('inventory.stock');
    Route::get('inventory/movements', [InventoryController::class, 'movements'])->middleware('can:inventory.view')->name('inventory.movements');
    Route::get('inventory/create', [InventoryController::class, 'create'])->middleware('can:inventory.view')->name('inventory.create');
    Route::post('inventory/movements', [InventoryController::class, 'store'])->name('inventory.store');
    Route::get('inventory/movements/{stockMovement}/edit', [InventoryController::class, 'edit'])->middleware('can:inventory.update')->name('inventory.edit');
    Route::put('inventory/movements/{stockMovement}', [InventoryController::class, 'update'])->middleware('can:inventory.update')->name('inventory.update');
    Route::delete('inventory/movements/{stockMovement}', [InventoryController::class, 'destroy'])->middleware('can:inventory.delete')->name('inventory.destroy');

    Route::get('master/items', [ItemController::class, 'index'])->middleware('can:items.view')->name('items.index');
    Route::post('master/items', [ItemController::class, 'store'])->middleware('can:items.create')->name('items.store');
    Route::put('master/items/{item}', [ItemController::class, 'update'])->middleware('can:items.update')->name('items.update');
    Route::delete('master/items/{item}', [ItemController::class, 'destroy'])->middleware('can:items.delete')->name('items.destroy');
    Route::get('master/{resource}', [MasterDataController::class, 'index'])->whereIn('resource', ['laboratories', 'item-types', 'categories', 'units', 'storage-locations'])->name('master.index');
    Route::post('master/{resource}', [MasterDataController::class, 'store'])->whereIn('resource', ['laboratories', 'item-types', 'categories', 'units', 'storage-locations'])->name('master.store');
    Route::put('master/{resource}/{id}', [MasterDataController::class, 'update'])->whereIn('resource', ['laboratories', 'item-types', 'categories', 'units', 'storage-locations'])->name('master.update');
    Route::delete('master/{resource}/{id}', [MasterDataController::class, 'destroy'])->whereIn('resource', ['laboratories', 'item-types', 'categories', 'units', 'storage-locations'])->name('master.destroy');

    Route::get('reports', [ReportController::class, 'index'])->middleware('can:reports.view')->name('reports.index');
    Route::get('reports/export', [ReportController::class, 'export'])->middleware('can:reports.view')->name('reports.export');
    Route::get('administration/audit', AuditLogController::class)->middleware('can:audit.view')->name('audit.index');
    Route::get('administration/users', [UserAdministrationController::class, 'index'])->middleware('can:users.manage')->name('users.index');
    Route::post('administration/users', [UserAdministrationController::class, 'store'])->middleware('can:users.manage')->name('users.store');
    Route::post('administration/users/invite', [UserAdministrationController::class, 'invite'])->middleware('can:users.manage')->name('users.invite');
    Route::post('administration/invitations/{invitation}/resend', [UserAdministrationController::class, 'resendInvitation'])->middleware('can:users.manage')->name('invitations.resend');
    Route::delete('administration/invitations/{invitation}', [UserAdministrationController::class, 'destroyInvitation'])->middleware('can:users.manage')->name('invitations.destroy');
    Route::put('administration/users/{user}', [UserAdministrationController::class, 'update'])->middleware('can:users.manage')->name('users.update');
    Route::delete('administration/users/{user}', [UserAdministrationController::class, 'destroy'])->middleware('can:users.manage')->name('users.destroy');
    Route::get('administration/roles', [RoleAdministrationController::class, 'index'])->middleware('can:roles.manage')->name('roles.index');
    Route::put('administration/roles/{role}', [RoleAdministrationController::class, 'update'])->middleware('can:roles.manage')->name('roles.update');
});

require __DIR__.'/settings.php';
