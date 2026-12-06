---
title: Backups
description: Das Datenvolume sichern und eine Wiederherstellung proben.
---

Alles Wichtige liegt im Volume `tourlocate_data` (`/var/lib/tourlocate`):
die SQLite-Datenbank, alle Bilder und der Verschlüsselungsschlüssel
(`config.php`). Ein Backup dieses Volumes genügt.

## Konsistent sichern

SQLite im laufenden Betrieb **nicht** einfach wegkopieren (WAL kann mitten im
Schreibvorgang sein). Stattdessen einen konsistenten Snapshot ziehen:

```bash
docker exec <container> \
  sqlite3 /var/lib/tourlocate/tourlocate.sqlite \
  ".backup '/var/lib/tourlocate/backup.sqlite'"
```

Danach `backup.sqlite` **plus den `bilder/`-/Upload-Ordner** und `config.php`
aus dem Volume sichern. Für laufende Replikation eignet sich
[Litestream](https://litestream.io/) (streamt die SQLite-DB nach S3 o. Ä.).

:::danger[Schlüssel mitsichern]
Ohne `config.php` (den `secret_key_hex`) sind die gespeicherten
WebDAV-App-Passwörter nicht mehr entschlüsselbar. Der Schlüssel gehört ins
Backup — aber getrennt/geschützt aufbewahren.
:::

## Restore proben

Ein Backup ist erst eins, wenn die Wiederherstellung getestet wurde: Volume aus
dem Backup befüllen, Stack starten, einloggen, eine Präsentation mit Bild öffnen.

## Exporte als zweite Ebene

Nutzer können (und sollten) wichtige Touren zusätzlich selbst als **GeoJSON**
oder **ZIP** exportieren — der Server garantiert keine dauerhafte Aufbewahrung.
