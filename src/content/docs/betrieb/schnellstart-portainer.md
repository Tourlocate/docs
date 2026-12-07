---
title: Schnellstart mit Portainer (Schritt für Schritt)
description: Eine neue Instanz auf eigener Domain in Portainer aufsetzen — aus Git gebaut, ohne Datei-Editieren.
---

Diese Anleitung bringt eine **neue Instanz** auf einer eigenen (Sub-)Domain zum
Laufen — mit [Portainer](https://www.portainer.io/), **direkt aus dem Git-Repo
gebaut** (nicht aus GHCR). Du editierst dabei **keine** Datei: alles läuft über
Portainers Eingabefelder.

## Voraussetzungen

- Ein Server mit **Docker** und **Portainer**.
- Eine **Domain/Subdomain**, deren DNS bereits auf diesen Server zeigt
  (z. B. `tour.example.org` → Server-IP).
- Ein **Reverse-Proxy mit HTTPS** (z. B. Apache, nginx, Caddy, Traefik) — die
  TLS-Terminierung macht nicht der Container. Siehe
  [Reverse-Proxy & HTTPS](../reverse-proxy/). Für den ersten Test geht es auch
  ohne (dann `TOURLOCATE_COOKIE_SECURE=false`, siehe unten).

## Schritt 1 — Stack aus Git anlegen

In Portainer: **Stacks → Add stack**, einen Namen vergeben (z. B. `tourlocate`),
dann als Build-Methode **„Repository"** wählen und eintragen:

| Feld | Wert |
|---|---|
| Repository URL | `https://github.com/Tourlocate/tourlocate` |
| Repository reference | `refs/heads/main` |
| Compose path | `docker-compose.yml` |

Portainer **baut das Image dann auf deinem Server** aus dem Repo (beim ersten
Mal ein paar Minuten).

:::note[Warum „Repository" und nicht „Web editor"?]
Das verbreitete Muster „compose-Text in den **Web editor** einfügen" funktioniert
nur, wenn ein **fertiges Image gezogen** wird (`image: …`). Zum **Bauen aus dem
Quellcode** (`build: .`) braucht Docker die Repo-Dateien als Build-Kontext — die
liefert nur die **Repository**-Methode (Portainer klont das Repo). Beides zusammen
(YAML einfügen **und** bauen) geht nicht. Willst du lieber einfügen statt bauen,
nimm den [GHCR-Weg](../deployment/#image-bauen-oder-ziehen) mit einem fertigen
Image.
:::

## Schritt 2 — Environment variables setzen

Im selben Formular unter **„Environment variables" → „Add environment variable"**
diese Werte anlegen (nur die, die du brauchst — alle anderen haben Standardwerte):

| Name | Wert | wofür |
|---|---|---|
| `TOURLOCATE_BASE_URL` | `https://tour.example.org` | deine Domain (für Links in E-Mails) |
| `TOURLOCATE_PORT` | `127.0.0.1:8082` | Port, auf den dein Reverse-Proxy zeigt; `127.0.0.1` = nur lokal erreichbar |
| `TOURLOCATE_COOKIE_SECURE` | `true` | bei HTTPS davor. Nur für Test **ohne** HTTPS auf `false` |
| `TOURLOCATE_PROXY_KEY` | ein eigener Wert, z. B. `meinschluessel_123` | nur `A–Z a–z 0–9 . _ -` |

:::tip[Für einen schnellen Test ohne Reverse-Proxy]
`TOURLOCATE_PORT` auf nur `8082` (ohne `127.0.0.1:`) setzen und
`TOURLOCATE_COOKIE_SECURE=false` — dann ist die App direkt unter
`http://SERVER-IP:8082/` erreichbar. **Nicht** für den Dauerbetrieb (kein HTTPS).
:::

## Schritt 3 — Deployen

Unten auf **„Deploy the stack"**. Portainer baut und startet den Container. Beim
ersten Start legt er die Datenbank und den Verschlüsselungsschlüssel selbst an
(im Volume `tourlocate_data`).

## Schritt 4 — Reverse-Proxy auf den Port zeigen lassen

Den Reverse-Proxy so konfigurieren, dass deine Domain auf den in Schritt 2
gewählten Port zeigt (hier `127.0.0.1:8082`). Die genauen Direktiven für Apache
stehen unter [Reverse-Proxy & HTTPS](../reverse-proxy/).

## Schritt 5 — Erstes Admin-Konto

1. Deine Domain im Browser öffnen → `/app/` → **ein Konto registrieren**.
2. Dieses Konto zum Admin machen, über die **Container-Konsole in Portainer**:
   **Containers → `tourlocate…` → „Console" → „Connect"**, dann ausführen:

   ```bash
   php app/make-admin.php du@mail.de
   ```

Fertig — nach dem Neuladen hast du den Admin-Bereich.

## Aktualisieren

Bei einem neuen Stand: in Portainer den Stack öffnen → **„Pull and redeploy"**
(bzw. „Update the stack" mit „Re-pull image and redeploy"). Das **Volume
`tourlocate_data` bleibt erhalten** — Konten, Präsentationen und Schlüssel sind
nach dem Update noch da.

:::note[Build vs. fertiges Image]
Diese Anleitung baut aus Git (`build: .`) — am einfachsten für den Einstieg.
Willst du später feste Versionen pinnen/zurückrollen, siehe den GHCR-Weg unter
[Deployment (Docker)](../deployment/).
:::
