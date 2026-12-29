---
title: Tourlocate documentation
description: Operation, administration and architecture of Tourlocate.
---

Tourlocate is a tool for documenting tours as a sequence of stops on a map, adding
photos and sharing or exporting them as a presentation. There are three parts:

- **Static app** (`index.html` + `js/`) — the no-build core, and the public demo.
- **Multi-user edition** (`app/`, PHP + SQLite) — login, admin, presentations,
  photo upload, share links, WebDAV import, live-location sharing (optionally with track recording).
- **Native Android app** (Capacitor) — a thin shell around the web app.

This documentation is aimed at **operators and administrators** of the
multi-user edition. Usage help for end users lives inside the app itself
(“Help” menu).

## Getting started

- **[Deployment (Docker)](betrieb/deployment/)** — set up an instance.
- **[Reverse proxy & HTTPS](betrieb/reverse-proxy/)** — put Apache/Let's Encrypt in front.
- **[Roles & data protection officer](administration/rollen-und-dpo/)** — grant the admin and DPO roles.
- **[Audit log & external anchor](administration/audit-anker/)** — tamper-evident log.

:::note[Source language German]
These docs are maintained in German. For English/French/Spanish, a page that has
not been translated yet automatically shows the German content with a notice.
:::
