---
title: Deployment (Docker)
description: Eine Tourlocate-Instanz mit Docker Compose aufsetzen.
---

Die `docker-compose.yml` im Repo ist das komplette Deployment — auch direkt in
Portainer als Stack einfügbar (Stacks → Add stack → Web editor). Das Image
(Basis `php:8.3-apache`) bringt `php-sqlite3`, `php-gd`, `php-exif` und `sodium`
bereits mit; die statische App läuft im selben Container automatisch mit.

## Systemvoraussetzungen

Tourlocate ist bewusst genügsam — für den Privat-/Vereinsbetrieb mit einer
Handvoll Nutzern reicht der kleinste übliche VPS.

| | Minimum | Empfohlen |
|---|---|---|
| CPU | 1 vCPU (x86_64 oder arm64) | 2 vCPU |
| RAM | 512 MB | 1–2 GB (kurze Spitzen bei der GD-Bildverkleinerung) |
| Speicher | ~200 MB für Image/Code | plus Fotobestand (~200 KB/Bild → ≈ 5000 Bilder/GB) |
| Software | Docker Engine + Compose v2 — oder PHP ≥ 8.1 mit den [Bare-Metal-Erweiterungen](../ohne-docker/) | aktuelles Debian/Ubuntu LTS + HTTPS-Reverse-Proxy |

Browser: aktuelle Firefox, Chrome/Chromium, Safari (macOS/iOS), DuckDuckGo
(Android). Die Ortungsfunktionen (eigener Standort, Live-Teilen, Foto vom
Standort) setzen HTTPS voraus.

## Image: bauen oder ziehen

Es gibt zwei übliche Wege:

- **`build: .` (Default, am einfachsten):** Docker baut das Image auf deinem
  Server aus dem Repo. Kein Registry-Zugang nötig; bei jedem Deploy wird neu
  gebaut (~1–2 Min). Für ein schlankes, selbstgehostetes Projekt der Normalfall.
- **Fertiges Image aus GHCR ziehen:** In der `docker-compose.yml` `build: .`
  auskommentieren und die `image:`-Zeile aktivieren. Lohnt, wenn du feste
  Versionen pinnen und zurückrollen willst (`:v1.2.0` statt `:latest`).

Der Workflow `.github/workflows/docker-image.yml` baut und pusht bei jedem Push
auf `main` die Tags `:latest` und `:main-<sha>`, bei einem Git-Tag `vX.Y.Z`
zusätzlich das unveränderliche `:vX.Y.Z`. **Nicht jeder Merge ist eine Version:**
`:latest` ist der laufende `main`-Stand; eine „Version" ist bewusst ein Git-Tag.
Produktiv entweder `:latest` (immer neuester `main`) **oder** ein festes
`:vX.Y.Z` pinnen (du bestimmst, wann umgestellt wird, und kannst zurückrollen).

:::note[Einmalig]
Nach dem ersten CI-Lauf das GHCR-Paket auf **public** stellen (GitHub → Repo →
Packages → Package settings → Change visibility), damit Portainer es ohne
Zugangsdaten ziehen kann. In Portainer den Stack über „Repository" (direkt aus
Git) oder den Web-Editor fahren; „Image neu ziehen & neu deployen" holt den
gewünschten Stand. Das Daten-Volume bleibt dabei erhalten.
:::

## Umgebungsvariablen

Alle `TOURLOCATE_*`-Variablen haben Defaults — du setzt nur, was du brauchst
(in Portainer unter „Environment variables" oder einer `.env`).

| Variable | Zweck |
|---|---|
| `TOURLOCATE_PORT` | Veröffentlichter Host-Port (Default `8080`). Auch als `127.0.0.1:8082` (nur lokal, hinter Proxy). |
| `TOURLOCATE_COOKIE_SECURE` | `true`, wenn HTTPS davor liegt (Default). Nur für Tests ohne TLS auf `false`. |
| `TOURLOCATE_BASE_URL` | Öffentliche URL, z. B. `https://tour.example.org` — für Links in E-Mails. |
| `TOURLOCATE_PROXY_KEY` | Eigener Schlüssel für den WebDAV-Proxy der statischen App (nur `[A-Za-z0-9._-]`). |
| `TOURLOCATE_SMTP_*` | E-Mail-Versand — siehe [SMTP](../../administration/smtp/). Optional. |
| `TOURLOCATE_AUDIT_ANCHOR_EMAIL` | Zieladresse für den täglichen Audit-Anker — siehe [Audit-Log](../../administration/audit-anker/). Optional. |
| `TOURLOCATE_ADMIN_USERNAME`/`_EMAIL`/`_PASSWORD` | Ersten Admin beim Start anlegen (sonst GUI-Einrichtung beim ersten Aufruf). Optional. |

## Volume

Das benannte Volume `tourlocate_data` (eingehängt unter `/var/lib/tourlocate`,
außerhalb des Web-Roots) enthält die **SQLite-Datenbank, alle Bilder und den
automatisch erzeugten Verschlüsselungsschlüssel** (`config.php`).

:::danger[Nicht löschen]
Wird das Volume gelöscht, sind Konten, Präsentationen und die verschlüsselten
WebDAV-Passwörter weg. Für echte physische Trennung von der Host-Platte einen
Bind-Mount auf eine eigene Partition verwenden (Beispielzeile in der
`docker-compose.yml`).
:::

## Erster Start

1. Über deine URL das Login (`/app/`) aufrufen und ein Konto registrieren.
2. Dieses Konto im Container zum Admin machen:

   ```bash
   docker exec -it <container> php /var/www/html/app/make-admin.php du@mail.de
   ```

Danach stehen Nutzerverwaltung, Moderation und die SMTP-Einstellungen im
Admin-Bereich bereit.

## Hintergrund-Cron (automatisch)

Der Container fährt eine Hintergrundschleife (als `www-data`), die den
**WebDAV-Import alle 5 Minuten** und den **Audit-Anker einmal täglich** erledigt
— ein System-Cron ist nicht nötig. Protokoll in
`/var/lib/tourlocate/webdav-cron.log`.
