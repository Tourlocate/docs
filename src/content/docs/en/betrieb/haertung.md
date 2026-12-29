---
title: Hardening & limits
description: Resource limits, PHP limits and scaling for multi-user operation.
---

Tourlocate is deliberately frugal (SQLite instead of a DB server, no build step,
no background services except the cron loop). For school/club use with several
hundred users the smallest common VPS is enough.

## Already in place (in `docker-compose.yml` / image)

- **Resource limits** protect the host if the container consumes resources
  uncontrollably: `mem_limit` (default 1 GB), `cpus` (2), `pids_limit` (512),
  `security_opt: no-new-privileges`. Overridable via ENV.
- **Container logs** capped (`json-file`, 10 MB × 3).
- **Healthcheck** → Docker/Portainer restarts a hung Apache.
- **SQLite:** `PRAGMA journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`
  (no immediate “database is locked” under concurrent access).
- **PHP limits** in `docker/php-hardening.ini`; Apache `MaxRequestWorkers` chosen
  so that `workers × memory_limit < container RAM`.

## Isolate the disk

By default the named volume sits on the host root disk. For real physical
separation (so a full data disk cannot take down the host) use a **bind mount to
a dedicated partition** — the commented line in the `docker-compose.yml`. The
[per-presentation photo limit](#limits) helps additionally.

## Scaling (assessment)

**SQLite is enough** for several hundred accounts. The bottleneck is not the
number of users but concurrent **writers** (only one writer; with WAL readers and
writers don't block each other). Write-heavy: live-location sharing (a bit more with track recording —
debounced, per-session cap), photo
upload, editor autosave. A real DB server (Postgres/MySQL) only pays off with
thousands of permanently very active concurrent writers — and costs the
single-file backup simplicity. Until then, stay on SQLite.

## Limits

**Max. photos per presentation:** admin-configurable (Admin area → “Limits”),
default 500 (≈ 100 MB at ~200 KB/image). Applies to upload **and** cloud import.
