# Incident Response Runbook — Lab Operations

**Control:** SEC-007D  
**Risk level:** L3  
**Environment:** Shared hosting  
**Status:** Manual runbook; no production, secret, scheduler, or job changes.

## Activation criteria

Use this runbook for suspected account compromise, unauthorized data access, data-integrity loss, exposed secret/token, repeated critical errors, or an outage that exceeds the agreed recovery target.

## Roles and contacts

Fill these placeholders before production use. Do not store credentials here.

```text
Incident owner:
Technical responder:
Business/data owner:
Hosting provider escalation:
Customer/privacy contact:
Approved communication channel:
```

## Response workflow

### 1. Detect and declare

Record UTC start time, reporter, affected environment, symptoms, and initial severity (L1–L4). Open one incident record and assign an owner.

### 2. Contain safely

- Preserve logs, audit events, deployment records, and backup metadata.
- Do not delete evidence or rotate credentials in chat/documentation.
- Restrict affected functionality only with an approved hosting/operator action.
- If credentials or tokens may be exposed, escalate to the authorized owner for rotation; never paste the secret into the incident record.

### 3. Investigate

Build a timeline from UTC timestamps. Identify affected accounts, tenants/laboratories, records, routes, deployments, and third parties. Mark facts, assumptions, and unknowns separately.

### 4. Recover

Choose the last verified backup and restore only into an isolated target first. Validate migrations, permissions, authentication, inventory integrity, audit history, and smoke tests before any production cutover. A destructive production restore needs explicit owner approval.

### 5. Communicate

Use the approved channel and minimum necessary data. State impact, current containment, next update time, and any customer/privacy obligations. Do not disclose secrets or unverified conclusions.

### 6. Close and learn

Close only after service, data integrity, monitoring, and backup evidence are verified. Produce a post-incident review with root cause, timeline, impact, controls that failed, corrective actions, owner, and due date.

## Evidence checklist

- [ ] Incident ID and severity
- [ ] UTC timeline and affected scope
- [ ] Relevant application/web/PHP/provider logs
- [ ] Audit and deployment records
- [ ] Backup ID, checksum, and restore result
- [ ] Containment/recovery approvals
- [ ] Communication record
- [ ] Corrective actions and post-incident owner

## Shared-hosting limitation

Provider access, panel recovery, firewall controls, and credential rotation remain human/operator actions. This repository does not automate them and does not create scheduled jobs.
