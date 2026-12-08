---
title: Deinstallieren / komplett löschen
description: Eine Instanz samt Datenbank restlos entfernen.
---

Alles Wichtige liegt in **einem** benannten Docker-Volume (`tourlocate_data`):
die SQLite-Datenbank, alle Bilder **und** der Verschlüsselungsschlüssel
(`config.php`). „Komplett löschen" heißt deshalb: **Container/Stack entfernen
*und* das Volume entfernen** — der Stack allein zu löschen reicht nicht, das
Volume überlebt das absichtlich.

:::danger[Unwiderruflich]
Das Löschen des Volumes entfernt Konten, Präsentationen, Bilder und den Schlüssel
endgültig. Wenn du evtl. noch etwas brauchst, vorher ein [Backup](../backups/)
ziehen.
:::

## In Portainer

1. **Stacks** → deinen Stack (`tourlocate`) → **Remove**. Das entfernt Container
   und Netzwerk, aber in der Regel **nicht** das Volume.
2. **Volumes** → das Volume suchen — es heißt meist
   **`<stackname>_tourlocate_data`** (Portainer stellt den Stack-Namen voran) →
   **Remove**.

Danach ist wirklich alles weg.

## Per Kommandozeile

Im Verzeichnis mit der `docker-compose.yml`:

```bash
docker compose down -v
```

Das **`-v`** ist entscheidend — es löscht die im Compose deklarierten Volumes
mit. `docker compose down` **ohne** `-v` behält die Datenbank.

Gezielt per Volume:

```bash
docker volume ls | grep tourlocate        # Namen finden
docker volume rm <stackname>_tourlocate_data
```

Optional das Image entfernen:

```bash
docker image rm ghcr.io/tourlocate/tourlocate:latest   # oder das lokal gebaute Image
```

## Sonderfälle

- **Bind-Mount statt Volume** (falls du `… :/var/lib/tourlocate` auf einen eigenen
  Pfad gelegt hattest): `docker compose down -v` löscht diesen Ordner **nicht** —
  den Ordner selbst entfernen, z. B. `sudo rm -rf /mnt/tourlocate-data`.
- **Bare-Metal (ohne Docker):** einfach das Datenverzeichnis `app/data/` löschen
  (DB + Uploads + `config.php`).
- **Reverse-Proxy & DNS** leben außerhalb von Docker: den vHost deaktivieren
  (`a2dissite …`, dann `systemctl reload apache2`), ggf. das Let's-Encrypt-
  Zertifikat und den DNS-Eintrag entfernen.
