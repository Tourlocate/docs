---
title: Schnellstart mit Portainer (Schritt für Schritt)
description: Eine neue Instanz auf eigener Domain in Portainer aufsetzen — per Git-Build oder per fertigem Image.
---

Diese Anleitung bringt eine **neue Instanz** auf einer eigenen (Sub-)Domain zum
Laufen — mit [Portainer](https://www.portainer.io/). Es gibt zwei Wege; wähle
einen:

- **[Variante A — aus Git bauen](#variante-a--aus-git-bauen-repository):** Portainer
  baut das Image auf deinem Server. Nichts weiter einzurichten, immer der
  aktuelle Stand.
- **[Variante B — fertiges Image einfügen](#variante-b--fertiges-image-einfügen-web-editor):**
  Du fügst eine fertige `compose`-Vorlage ein und passt ein paar Werte an. Kein
  Server-Build, feste Versionen pinnbar — braucht aber einmalig ein öffentliches
  GHCR-Image.

## Voraussetzungen (beide Varianten)

- Ein Server mit **Docker** und **Portainer**.
- Eine **Domain/Subdomain**, deren DNS bereits auf diesen Server zeigt
  (z. B. `tour.example.org` → Server-IP).
- Ein **Reverse-Proxy mit HTTPS** (Apache, nginx, Caddy, Traefik). Die
  TLS-Terminierung macht nicht der Container — siehe
  [Reverse-Proxy & HTTPS](../reverse-proxy/). Für den ersten Test geht es auch
  ohne (dann `TOURLOCATE_COOKIE_SECURE=false`).

---

## Variante A — aus Git bauen (Repository)

In Portainer: **Stacks → Add stack**, Name z. B. `tourlocate`, als Build-Methode
**„Repository"** wählen:

| Feld | Wert |
|---|---|
| Repository URL | `https://github.com/Tourlocate/tourlocate` |
| Repository reference | `refs/heads/main` |
| Compose path | `docker-compose.yml` |

Darunter unter **„Environment variables" → „Add environment variable"** setzen
(nur die, die du brauchst — alle anderen haben Standardwerte):

| Name | Wert |
|---|---|
| `TOURLOCATE_BASE_URL` | `https://tour.example.org` (deine Domain) |
| `TOURLOCATE_PORT` | `127.0.0.1:8082` (Port für den Reverse-Proxy; `127.0.0.1` = nur lokal) |
| `TOURLOCATE_COOKIE_SECURE` | `true` (bei HTTPS davor; `false` nur für Test ohne TLS) |
| `TOURLOCATE_PROXY_KEY` | ein eigener Wert, z. B. `meinschluessel_123` |

Dann unten **„Deploy the stack"** — Portainer klont das Repo und **baut** das
Image (beim ersten Mal ein paar Minuten).

:::note[Warum hier „Repository" und nicht der Web-Editor?]
Zum **Bauen aus dem Quellcode** (`build: .`) braucht Docker die Repo-Dateien als
Build-Kontext — die liefert nur die Repository-Methode. Den Web-Editor (YAML
einfügen) nutzt **Variante B** mit einem fertigen Image.
:::

---

## Variante B — fertiges Image einfügen (Web-Editor)

Hier wird ein von der CI **vorgebautes Image aus GHCR** gezogen, statt zu bauen.

**Einmalig:** Das GHCR-Paket muss auf **public** stehen (GitHub → Repo →
Packages → Package settings → Change visibility), damit Portainer es ohne
Zugangsdaten ziehen kann.

Dann in Portainer: **Stacks → Add stack**, Name z. B. `tourlocate`, Build-Methode
**„Web editor"**, und die folgende Vorlage einfügen. Angepasst werden nur die mit
`# ←` markierten Zeilen:

```yaml
services:
  tourlocate:
    image: ghcr.io/tourlocate/tourlocate:latest   # :latest = neuester Stand; alternativ :vX.Y.Z pinnen
    restart: unless-stopped
    ports:
      # ← Port, auf den dein Reverse-Proxy zeigt. Das "127.0.0.1:" bindet nur
      #    lokal (empfohlen, wenn der Proxy auf DEMSELBEN Host läuft). Läuft der
      #    Proxy auf einem ANDEREN Host oder willst du ohne Proxy direkt
      #    zugreifen, das "127.0.0.1:" entfernen → nur "8082:80".
      - "127.0.0.1:8082:80"
    environment:
      TOURLOCATE_BASE_URL: "https://tour.example.org"   # ← DEINE Domain (für Links in E-Mails)
      TOURLOCATE_COOKIE_SECURE: "true"                  # ← "false" nur für Test OHNE HTTPS davor
      TOURLOCATE_PROXY_KEY: "meinschluessel_123"        # ← eigener Wert, nur A–Z a–z 0–9 . _ -
      # Optional — E-Mail-Versand (sonst „Passwort vergessen" inaktiv). Geht auch
      # bequemer später im Admin-Bereich; dort wird das Passwort verschlüsselt.
      # TOURLOCATE_SMTP_HOST: "smtp.example.org"
      # TOURLOCATE_SMTP_USER: "postbox@example.org"
      # TOURLOCATE_SMTP_PASS: "GEHEIM"
      # TOURLOCATE_SMTP_FROM: "noreply@example.org"
      # Optional — täglicher Audit-Anker an eine Adresse außer Haus:
      # TOURLOCATE_AUDIT_ANCHOR_EMAIL: "audit-archiv@anderer-anbieter.net"
      # Optional — ersten Admin automatisch anlegen (sonst GUI-Einrichtung beim
      # ersten Aufruf). Passwort danach am besten entfernen/ändern:
      # TOURLOCATE_ADMIN_USERNAME: "chef"
      # TOURLOCATE_ADMIN_EMAIL: "chef@example.org"
      # TOURLOCATE_ADMIN_PASSWORD: "einSicheresPasswort123"
    volumes:
      - tourlocate_data:/var/lib/tourlocate         # DB + Bilder + Schlüssel — NICHT löschen
    # Host-Schutz, falls der Container unkontrolliert Ressourcen verbraucht:
    mem_limit: "1g"
    cpus: 2
    pids_limit: 512
    security_opt:
      - no-new-privileges:true
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    healthcheck:
      test: ["CMD", "php", "-r", "exit(@file_get_contents('http://127.0.0.1/app/index.php')===false?1:0);"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s

volumes:
  tourlocate_data:
```

Dann unten **„Deploy the stack"**.

:::tip[Für einen schnellen Test ohne Reverse-Proxy]
In der Vorlage `"127.0.0.1:8082:80"` → `"8082:80"` ändern und
`TOURLOCATE_COOKIE_SECURE` auf `"false"` — dann ist die App direkt unter
`http://SERVER-IP:8082/` erreichbar. **Nicht** für den Dauerbetrieb (kein HTTPS).
:::

---

## Danach (für beide Varianten)

### Reverse-Proxy auf den Port zeigen lassen

Den Reverse-Proxy so konfigurieren, dass deine Domain auf den gewählten Port
zeigt (hier `127.0.0.1:8082`). Direktiven für Apache:
[Reverse-Proxy & HTTPS](../reverse-proxy/).

### Erstes Admin-Konto

Beim **allerersten Aufruf** deiner Domain (`/app/`) erscheint automatisch eine
**Einrichtungsmaske**: Benutzername, E-Mail und Passwort eingeben — dieses Konto
ist sofort Administrator. Danach verschwindet die Maske dauerhaft.

**Alternativ (automatisiert):** den Admin schon beim Containerstart anlegen —
dazu die Environment-Variablen `TOURLOCATE_ADMIN_USERNAME`,
`TOURLOCATE_ADMIN_EMAIL` und `TOURLOCATE_ADMIN_PASSWORD` setzen. Greift nur beim
ersten Start (solange noch kein Admin existiert). Das Passwort steht dann
sichtbar in der Stack-Konfiguration — danach am besten entfernen bzw. im Konto
ändern.

:::note[Oder klassisch per CLI]
Geht weiterhin auch: registrieren, dann in der Container-Konsole
(**Containers → `tourlocate…` → „Console" → „Connect"**)
`php app/make-admin.php du@mail.de`.
:::

### Aktualisieren

In Portainer den Stack öffnen → **„Pull and redeploy"** (Variante B: zieht das
neue Image; Variante A: baut neu aus Git). Das **Volume `tourlocate_data`
bleibt erhalten** — Konten, Präsentationen und Schlüssel sind nach dem Update
noch da.
