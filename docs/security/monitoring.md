# Monitoring & Alerting Standard — Lab Operations

**Control:** SEC-007C  
**Risk level:** L3  
**Environment:** Shared hosting  
**Status:** Documentation and manual review only; no scheduled job or production configuration change is introduced.

## Observability sources

Review only sources available through the hosting provider and existing application stack:

- application log;
- PHP/FPM and web-server logs;
- database/service health shown by the hosting panel;
- deployment and backup records;
- optional external HTTP uptime monitor, only after separate approval.

Do not copy secrets, raw invitation tokens, passwords, session values, or full sensitive request payloads into logs or monitoring tools.

## Minimum signals

| Signal | Suggested trigger | Initial response |
|---|---|---|
| HTTP failures | Repeated 5xx or health endpoint failure | Check application and PHP logs; preserve timestamps |
| Database | Connection failure, quota, or disk warning | Stop risky changes; contact hosting operator |
| Authentication | Repeated failed login/invitation abuse | Preserve audit evidence; review account controls |
| Mail/queue | Delivery or queue errors | Check provider limits and application logs |
| Storage | Quota or permission failure | Prevent uploads/deployments until capacity is known |
| Backup | Missing, expired, or unverifiable manual backup | Block deployment/migration |

## Severity and response target

- **L1:** informational; review during normal maintenance.
- **L2:** degraded function or repeated warning; owner acknowledgement within one business day.
- **L3:** data integrity, authentication, backup, or availability risk; contain immediately and notify the owner.
- **L4:** confirmed compromise, material data loss, or prolonged outage; invoke the incident runbook and provider escalation.

These are operational targets, not a claim of provider SLA.

## Review record

For each review, record UTC time, source checked, query/window, finding, operator, and follow-up. Retain only the minimum data needed for investigation.

## Explicit exclusions

This document does not enable cron, Laravel scheduler, queue workers, automated backup, log shipping, or external alert credentials. Any such change requires a new approved plan and a production change window.
