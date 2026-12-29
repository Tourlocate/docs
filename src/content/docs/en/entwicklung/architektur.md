---
title: Architecture
description: Overview of the three project parts and where the details live.
---

## The three parts

- **Static app** (`index.html` + `js/`, ES modules from CDN) — the no-build core:
  map, stops, routing (OSRM via Leaflet Routing Machine), export/import (GeoJSON,
  GPX, single-file HTML, ZIP). The source of truth is `map.state.pois`; markers
  are only the view. Details in `CLAUDE.md`.
- **Multi-user edition** (`app/`, PHP + SQLite) — login/admin/TOTP, presentations,
  upload, share links (`view.php`), WebDAV import cron, email/password reset,
  web-based live-location sharing (optionally with track recording → GPX or
  directly as a presentation). Architecture and security model in
  `app/DESIGN.md`.
- **Native Android app** (Capacitor, repo `tourlocate-android`) — a thin shell
  that loads the web app from the server; native extras: live-location
  foreground service (shares/records even with the screen locked), saving to the
  Download folder, photo-to-album, server selection.

## Conventions

- **No package manager/bundler** in the static app; libraries pinned by exact
  version in CDN URLs.
- **Multilingual (de/en/fr/es):** JS via `js/map-i18n.js` (`t()`), PHP via
  `L('de','en')` + dictionaries `app/api/lang/{fr,es}.php` (German source text =
  key, missing → German fallback). Every new UI string goes through this
  mechanism.
- **UI texts and code comments in German.**

:::note[Authoritative sources]
This page is an overview. The binding, maintained details live in `CLAUDE.md`
(static app) and `app/DESIGN.md` (multi-user security model) in the main repo.
:::
