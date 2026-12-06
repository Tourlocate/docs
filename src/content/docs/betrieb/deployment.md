---
title: Deployment (Docker)
description: Eine Tourlocate-Instanz mit Docker Compose aufsetzen.
---

Die `docker-compose.yml` im Repo ist das komplette Deployment — auch direkt in
Portainer als Stack einfügbar (Stacks → Add stack → Web editor).

## Image: bauen oder ziehen

Es gibt zwei übliche Wege:

- **`build: .` (Default, am einfachsten):** Docker baut das Image auf deinem
  Server aus dem Repo. Kein Registry-Zugang nötig; bei jedem Deploy wird neu
  gebaut (~1–2 Min). Für ein schlankes, selbstgehostetes Projekt der Normalfall.
- **Fertiges Image aus GHCR ziehen:** In der `docker-compose.yml` `build: .`
  auskommentieren und die `image:`-Zeile aktivieren. Lohnt, wenn du feste
  Versionen pinnen und zurückrollen willst (`:v1.2.0` statt `:latest`). Das
  GHCR-Paket muss einmalig auf „public" stehen (siehe
  `.github/workflows/docker-image.yml`).

## Umgebungsvariablen

Alle `TOURLOCATE_*`-Variablen haben Defaults — du setzt nur, was du brauchst
(in Portainer unter „Environment variables" oder einer `.env`).

| Variable | Zweck |
|---|---|
| `TOURLOCATE_COOKIE_SECURE` | `true`, wenn HTTPS davor liegt (Default). Nur für Tests ohne TLS auf `false`. |
| `TOURLOCATE_BASE_URL` | Öffentliche URL, z. B. `https://tour.example.org` — für Links in E-Mails. |
| `TOURLOCATE_PROXY_KEY` | Eigener Schlüssel für den WebDAV-Proxy der statischen App (nur `[A-Za-z0-9._-]`). |
| `TOURLOCATE_SMTP_*` | E-Mail-Versand — siehe [SMTP](../../administration/smtp/). Optional. |
| `TOURLOCATE_AUDIT_ANCHOR_EMAIL` | Zieladresse für den täglichen Audit-Anker — siehe [Audit-Log](../../administration/audit-anker/). Optional. |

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
