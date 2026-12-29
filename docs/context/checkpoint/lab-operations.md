# Laboratory Operations Portal Checkpoint

## Ownership

- **Application**: Laboratory Operations Portal (`lab-operations`) — Laravel 13 + Inertia.js v3 + React 19 + TypeScript full-stack monolith.
- **Core Domains**:
    - **Authentication & Access Control**: Laravel Fortify, Passkeys (`@laravel/passkeys`), 2FA, User Invitations (`InvitationController`, `UserAdministrationController`), RBAC (`Role`, `Permission`, `Gate::before` in `AppServiceProvider`), Laboratory-scoped access (`user->laboratoryIds()`, `canAccessLaboratory()`).
    - **Master Data & Items**: `MasterDataController` (`laboratories`, `item-types`, `categories`, `units`, `storage-locations`), `ItemController`.
    - **Inventory & Stock Movements**: `InventoryController`, `CreateStockMovementAction`, `UpdateStockMovementAction`, `StockMovement` ledger (`OPENING`, `RECEIVING`, `ADJUSTMENT_IN`, `ADJUSTMENT_OUT`, `USAGE`, `REVERSAL`).
    - **Material Usage & Monthly Matrix**: `MaterialUsageController`, `CreateMaterialUsageAction`, `VoidMaterialUsageAction`, `GenerateMaterialUsageNumber`, `MonthlyUsageMatrixService` (daily matrix + CSV/XLSX export).
    - **Dashboard, Reports & Audit**: `DashboardController`, `ReportController`, `ReportService`, `AuditLogController`, `AuditService`.
- **UI Surfaces**: Inertia React pages under `resources/js/pages/` (`dashboard`, `material-usage/*`, `inventory/*`, `master/*`, `reports/index`, `administration/*`, `settings/*`, `auth/*`).
- **Database Tables**: Users, passkeys, 2FA columns, roles/permissions, laboratories, master data tables, `items`, `stock_movements`, `material_usages`, `material_usage_items`, `audit_logs`, `user_invitations`.

## Implemented current-source capability

### Current working-tree reconciliation — 2026-12-29

- **Audit Scope**: Full-repository static, architectural, security, and consistency audit performed without modifying application source code; initialized canonical checkpoint at `docs/context/checkpoint/lab-operations.md`.
- **Strengths Verified**:
    - Zero TypeScript `: any`, `as any`, or `<any>` casts in `resources/js/` (excluding generated Wayfinder directories).
    - Zero `dd()`, `dump()`, `var_dump()`, `TODO`, `FIXME`, `@ts-ignore`, `@ts-expect-error`, or `eslint-disable` across `app/`, `routes/`, and `resources/js/`.
    - Parameterized queries / safe raw expressions across all `selectRaw`, `havingRaw`, and `DB::raw` usages (no interpolated user input).
    - Transactional integrity with `lockForUpdate()` in `CreateMaterialUsageAction` and `VoidMaterialUsageAction`.
    - `ReportController::export()` includes CSV formula-injection neutralization (`safeCsv()`).
    - `phpstan.neon` configured at `level: 7`; `pint.json` uses `laravel` preset.
- **Remediation Applied (2026-12-29)**:
    1. **Cleaned `.env.example`**: Removed the duplicated active `.env` block (exposed `APP_KEY` and SMTP credentials) and restored a clean, secret-free template.
    2. **CSV Formula-Injection Guard & DRY**: Moved `laboratoryIds()` and `safeCsv()` into base `Controller`, removed duplicates from `InventoryController` and `ReportController`, applied `safeCsv()` to `MaterialUsageController::export()`, and extracted `MaterialUsageController::filteredQuery()` for `index()` and `export()`.
    3. **Audit Log Secret Redaction**: Added `'token'` to `AuditService::SENSITIVE_KEYS`.
    4. **Route Middleware Consistency**: Added explicit `can:items.create`, `can:items.update`, and `can:items.delete` middleware to `routes/web.php`.
    5. **Frontend Wayfinder & Hygiene**: Replaced hardcoded `router.get('/...')` calls in `administration/audit.tsx`, `inventory/movements.tsx`, `inventory/stock.tsx`, and `master/items.tsx` with Wayfinder route helpers, removed `console.warn` from `use-clipboard.ts`, and removed 4 unused imports in `material-usage/monthly-matrix.tsx`.
    6. **Bun Migration**: Migrated JS package management and scripts from `npm` to `bun` (`bun@1.4.4`) across `composer.json`, `package.json`, `.github/workflows/tests.yml`, and `README.md`; removed `package-lock.json` and `.npmrc`; generated `bun.lock` via `bun install`.
    7. **Per-Lab Portal Separation & App Bar Switcher**: Implemented session-based active laboratory isolation (`User::accessibleLaboratories()`, `User::resolveActiveLaboratory()`, `ActiveLaboratoryController`, `POST /active-laboratory`, `HandleInertiaRequests` `laboratory` shared prop, `Controller::activeLaboratory()`/`laboratoryIds()`), scoped Dashboard, Material Usage, Inventory, Items, Storage Locations, Reports, and Audit Logs to the single active lab, and added `<LaboratorySwitcher />` in `AppSidebarHeader`.
- **Verification**: `bun run check`, `bun run types:check` (`tsc --noEmit`), `bun run build` (`vite v8.4.6`), and `php -l` on all modified PHP files all passed with exit code 0.
- **Limitations**: `vendor/` is not installed in this checkout, so PHP runtime gates (`pint`, `phpstan`, `phpunit`) and browser QA could not be executed.

### Operational capabilities

- **Laboratory-Scoped RBAC**: `Gate::before` enforces `is_active`, `super-admin` bypass, and permission checks; controllers/FormRequests enforce `canAccessLaboratory()`.
- **Stock & Material Usage Ledger**: Atomic `DRAFT` / `SUBMITTED` / `VOIDED` lifecycle with automatic `USAGE` and `REVERSAL` stock movements and audit trail.
- **Reporting & Exports**: Tabular reports (`ReportService`) and monthly usage matrix (`MonthlyUsageMatrixService`) with CSV and XLSX (`phpoffice/phpspreadsheet`) exports.
- **User Onboarding**: Token-based email invitation flow (`InvitationController`) with 3-day expiry, resend, and automatic email verification upon acceptance.

## Intentionally unimplemented or unapproved behavior

- No automated runtime/database mutations or dependency installations were performed during this audit.
- Multi-tenancy beyond laboratory-level scoping is not part of the current design.

## Approved invariants and boundaries

- **Single Active Lab Portal**: Every authenticated user (including `super-admin`) operates inside one active laboratory portal at a time (resolved from session `active_laboratory_id` -> `default_laboratory_id` -> first accessible active lab); switching labs updates the session via `POST /active-laboratory` without combined "All Labs" operational views.
- **Server-Side Authority**: All permission gates, laboratory scoping, stock balance calculations, and transaction state transitions remain strictly enforced on the Laravel backend.
- **Ledger Integrity**: `SUBMITTED` material usages cannot be edited or deleted directly; they must be voided (`VoidMaterialUsageAction`) to generate `REVERSAL` stock movements.
- **Static Analysis & Typing**: PHPStan `level: 7` and strict TypeScript (no `any` casts in hand-written frontend code).
- **Secret Hygiene**: Never commit real credentials, `APP_KEY` values, or SMTP passwords to `.env.example` or version control.

## Evidence level and environment

- **Environment**: Linux (`lerd` local environment; site not yet linked in `lerd`, `vendor/` and `node_modules/` absent in current checkout).
- **Static Audit Executed**: Targeted file reads and `grep` scans across `app/`, `routes/`, `resources/js/`, `tests/`, `composer.json`, `package.json`, `phpstan.neon`, `pint.json`, `.env.example`.
- **Runtime Test / Build Status**: Not executed (`vendor/` and `node_modules/` missing). Test suite inventory observed: `tests/Feature/LaboratoryOperationsTest.php` (35 tests), `tests/Feature/UserInvitationTest.php` (8 tests), plus Auth/Settings/Dashboard/Seeder tests.

## Deployment and manual-QA status

- **Deployment state**: Local checkout only.
- **Database migration status**: Not executed in this checkout.
- **Manual QA status**: Not performed in this session.

## Unresolved owner decisions

- Confirm whether the exposed SMTP credentials and `APP_KEY` previously committed in `.env.example` have been rotated/revoked.

## Immediate next action

- Rotate/revoke the previously exposed Gmail App Password and `APP_KEY`, then install dependencies (`composer setup`) and run `composer ci:check` + `npm run build` to verify all runtime gates.
