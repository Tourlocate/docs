---
title: Härtung & Grenzen
description: Ressourcengrenzen, PHP-Limits und Skalierung für den Mehrnutzerbetrieb.
---

Tourlocate ist bewusst genügsam (SQLite statt DB-Server, kein Build-Prozess,
keine Hintergrunddienste außer der Cron-Schleife). Für den Schul-/Vereinsbetrieb
mit mehreren hundert Nutzern reicht der kleinste übliche VPS.

## Schon umgesetzt (in `docker-compose.yml` / Image)

- **Ressourcengrenzen** schützen den Host, falls der Container unkontrolliert Ressourcen verbraucht:
  `mem_limit` (Default 1 GB), `cpus` (2), `pids_limit` (512),
  `security_opt: no-new-privileges`. Per ENV überschreibbar.
- **Container-Logs** begrenzt (`json-file`, 10 MB × 3).
- **Healthcheck** → Docker/Portainer startet bei hängendem Apache neu.
- **SQLite:** `PRAGMA journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`
  (kein sofortiges „database is locked" bei gleichzeitigem Zugriff).
- **PHP-Limits** in `docker/php-hardening.ini`; Apache `MaxRequestWorkers` so
  gewählt, dass `Worker × memory_limit < Container-RAM`.

## Platte isolieren

Das benannte Volume liegt standardmäßig auf der Host-Root-Platte. Für echte
physische Trennung (eine volle Daten-Platte kann den Host dann nicht
lahmlegen) einen **Bind-Mount auf eine eigene Partition** verwenden — die
auskommentierte Zeile in der `docker-compose.yml`. Das
[Foto-Limit pro Präsentation](#grenzen) hilft zusätzlich.

## Skalierung (Einschätzung)

**SQLite reicht** für mehrere hundert Konten. Flaschenhals ist nicht die
Nutzerzahl, sondern gleichzeitige **Schreiber** (nur ein Writer; mit WAL
blockieren sich Leser/Schreiber nicht). Schreibintensiv: Live-Standort-Teilen
(mit Strecken-Aufzeichnung noch etwas mehr — entprellt, Cap pro Sitzung),
Foto-Upload, Editor-Autosave. Ein echter DB-Server (Postgres/MySQL) lohnt erst
bei dauerhaft tausenden zeitgleich sehr aktiven Schreibern — und kostet die
Ein-Datei-Backup-Einfachheit. Bis dahin bei SQLite bleiben.

## Grenzen

**Max. Fotos pro Präsentation:** admin-konfigurierbar (Admin-Bereich →
„Grenzen"), Default 500 (≈ 100 MB bei ~200 KB/Bild). Greift für Upload **und**
Cloud-Import.
