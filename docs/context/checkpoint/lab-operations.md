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

### Current working-tree reconciliation — 2026-12-30

- Matrix closing stock follows signed movements posted through month end; daily usage follows usage date. Active lab resolved once per request; operations restricted to that portal.
- Stock submissions batch validation and writes. Regression budget: at most 25 queries for 50 STOCK items on SQLite. Stock joins shared by dashboard, inventory and reports.
- Pending invitations paginated. Report item/user and stock form item options load in pages of 50. Shared user access fields, single source of form lines, split React runtime.
- Initial admin requires LAB_ADMIN_INITIAL_PASSWORD (16+ characters); seeding does not change existing accounts. Public registration remains disabled.
- Frontend ownership: Inertia entry points stay in resources/js/pages; six domains own components/types in resources/js/features. Reusable UI lives in components/shared and components/ui, pagination contracts in types/pagination.ts.
- Responsive rules: named portal and records containers follow available width, including with the sidebar open. Narrow tables use stacked labels; the monthly matrix keeps a bounded scrolling grid. Production CSS inspected; no browser or device QA requested this round.
- DRY pass: useConfirmDelete handles 8 flows, UserDialog handles creation and editing, and usage status badges, option types and CSV escaping share one implementation per concern.
- Query budgets: authenticated SQLite tests cover 12 page scenarios at two fixture sizes and an Inertia partial option reload. Super-admin dashboard 11 → 9 SQL queries, matrix 18 → 9 (no table pagination); XLSX verified by read-back. A local 300-item probe measured approximate peak memory increases of 0.47 MiB for usage CSV, 1.14 MiB for matrix CSV and 29 MiB for matrix XLSX. These are test measurements, not production capacity.

## Evidence level and environment

- Lerd local. PHPUnit: 92 passed, 653 assertions (SQLite memory). PHPStan level 7, Pint, Bun check, TypeScript, isolated production build and git diff check passed. No authenticated production-scale MySQL timing available.

## Deployment and manual-QA status

- **Deployment state**: Local checkout only.
- **Database migration status**: Not executed in this checkout.
- **Manual QA status**: Not performed in this session.

## Unresolved owner decisions

- Confirm whether the exposed SMTP credentials and `APP_KEY` previously committed in `.env.example` have been rotated/revoked.

## Immediate next action

- Before rollout, rotate any existing default admin password and confirm prior secret rotation. Verify lab switching, option pagination and matrix exports in browser against representative data.
