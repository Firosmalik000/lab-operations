# Backup & Restore Standard — Lab Operations

**Control:** SEC-007A / SEC-007B  
**Risk level:** L3 (business application with privileged administration and operational data)  
**Environment:** Shared hosting  
**Status:** Manual control only; scheduled backup and scheduled job are intentionally on hold.

## Scope and invariants

- Protect the application database, uploaded files, configuration metadata, and audit history.
- Never place credentials, API keys, raw tokens, or `.env` contents in a backup record or repository.
- Never restore directly over production as a first test.
- A backup is evidence only when its timestamp, scope, storage location, and integrity are recorded.

## Current operating constraint

This project uses shared hosting. Do **not** add or enable cron, queue, scheduler, or automated backup jobs in the application or hosting panel under this control. Automation may be reconsidered only after a separate approval that confirms provider support, quotas, retention, and access controls.

## Backup procedure (manual)

Run before every deployment, migration, or high-risk data operation, and at the business cadence approved by the owner:

1. Confirm the target environment and maintenance window.
2. Export the project database using the hosting provider's approved panel/tool.
3. Archive required application files through the provider's approved file-backup mechanism. Exclude caches and dependencies when they can be deterministically rebuilt.
4. Store the database export and file archive in a separate, access-controlled location.
5. Record the following without secrets:
   - backup ID and UTC timestamp;
   - environment and database name;
   - included/excluded paths;
   - archive size and checksum;
   - operator and storage location;
   - expiry/retention date.
6. Confirm the export can be downloaded before beginning the change.

## Restore drill (isolated)

Perform at least once per review cycle and after changing the hosting provider. The drill uses staging/local or another isolated database; it must not overwrite production.

1. Select a recorded backup and verify its checksum.
2. Restore the database and file archive into the isolated target.
3. Confirm schema, migrations, permissions, storage links, and application boot.
4. Run smoke tests for authentication, invitation acceptance, inventory movement, reporting, and audit history.
5. Record start/end time, result, errors, data-loss window, and corrective actions.
6. Remove the isolated test copy according to the provider's data-retention policy.

## Recovery targets

Until the owner approves different targets:

- **Target RPO:** 24 hours (manual process; not guaranteed until a backup is recorded).
- **Target RTO:** 4 hours (requires provider access and an available restore point).
- If no valid backup exists, recovery status is **unknown/blocked**, not pass.

## Evidence template

```text
Backup ID:
UTC timestamp:
Environment:
Database:
Files included/excluded:
Storage location:
Checksum:
Retention/expiry:
Operator:
Restore drill ID/result:
Follow-up:
```

## Release gate

Deployment or migration is blocked when the required pre-change backup is missing, unverifiable, inaccessible, or not restorable within the approved recovery target.
