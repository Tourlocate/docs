---
title: Audit log & external anchor
description: Tamper-evident admin log with a hash chain and an external anchor.
---

Every administrative action and every look into other users' content is recorded
in the **audit log**. It is built tamper-evident in three layers — all active at
once.

## The three layers

1. **Hash chain in the database.** Each entry carries the hash of the previous
   one (`prev_hash`) and its own (`entry_hash = SHA-256(prev_hash + fields)`). If
   a row is changed or deleted, the chain breaks.
2. **Local append-only archive** (`data/audit-chain.jsonl`) — a second copy on
   the server. Makes deleted DB rows visible.
3. **External anchor** (optional) — a daily run mails just the current tail hash
   plus the entry count **off-site**.

The audit view (`audit.php`) shows a status banner from layers 1+2 at the top —
green “chain intact” or red “tampering detected” (with entry ID and cause).
**This works without any mail.** For small deployments, checking the
[DPO view](../rollen-und-dpo/) is entirely sufficient.

## Why the external anchor?

The internal layers detect any tampering — **except** by someone with full
server and database access (e.g. the admin themselves) who recomputes the chain
*and* local archive consistently. Exactly against that, a value held outside
their reach helps.

:::note[What the mail contains]
Not the log data, only a tiny **checksum** (tail hash + count) — a seal, not a
copy. The actual entries stay on the server. The recipient address should be a
mailbox at a **different provider** (not necessarily the DPO). Keep incoming
anchor mails unchanged — they are the actual proof.
:::

If an old entry is later rewritten, the chain no longer matches the archived
anchor mails, and the audit view reports `tampering detected` with cause
“anchor”.

## Setting it up

Prerequisite: configured [SMTP](../smtp/).

- **With Docker (recommended):** just set `TOURLOCATE_AUDIT_ANCHOR_EMAIL` to the
  recipient address. The container then sends the anchor **automatically once a
  day** — no cron of your own needed. Leave empty = off.
- **Without Docker (bare metal):** set `audit_anchor_email` in `config.php` (or
  via `app_settings`) and add a daily cron:

  ```
  0 3 * * * php /path/to/tourlocate/app/cron/audit-anchor.php
  ```

The anchor protects retroactively from the **first** value sent.
