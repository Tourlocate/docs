---
title: Backups
description: Back up the data volume and rehearse a restore.
---

Everything important is in the volume `tourlocate_data` (`/var/lib/tourlocate`):
the SQLite database, all images and the encryption key (`config.php`). A backup
of this volume is enough.

## Back up consistently

Do **not** simply copy the SQLite file while running (WAL may be mid-write).
Instead take a consistent snapshot:

```bash
docker exec <container> \
  sqlite3 /var/lib/tourlocate/tourlocate.sqlite \
  ".backup '/var/lib/tourlocate/backup.sqlite'"
```

Then back up `backup.sqlite` **plus the `bilder/` upload folder** and `config.php`
from the volume. For continuous replication, [Litestream](https://litestream.io/)
is a good fit (streams the SQLite DB to S3 or similar).

:::danger[Back up the key too]
Without `config.php` (the `secret_key_hex`) the stored WebDAV app passwords can no
longer be decrypted. The key belongs in the backup — but keep it
separate/protected.
:::

## Rehearse the restore

A backup is only a backup once the restore has been tested: fill a volume from
the backup, start the stack, log in, open a presentation with an image.

## Exports as a second layer

Users can (and should) additionally export important tours themselves as
**GeoJSON** or **ZIP** — the server guarantees no permanent retention.
