---
title: WebDAV/cloud import
description: Automatically turn photos from a WebDAV/Nextcloud folder into stops.
---

A WebDAV/Nextcloud folder stored per presentation is evaluated as an image
source: new photos in it are automatically added as stops — position from the
**GPS EXIF data**, order by capture date.

## Behaviour & limits

- **Automatic fetch (cron):** by default **every 5 minutes**, at most **20 new
  images per run and connection** (a large folder is pulled in over several runs).
- **Once per photo only:** every cloud photo is imported as a stop exactly once.
  If the stop is deleted, it stays deleted — neither the cron nor **“Fetch now”**
  brings it back (otherwise removed photos would keep returning). To fetch it
  again: via **“Import photos”** or, for setup, the **“Re-read deleted items”**
  button in the editor.
- **“Fetch now” (manual):** triggers the import immediately (in steps of 10 until
  the folder is done); otherwise behaves like the cron. The editor state is saved
  beforehand.
- **GPS photos only, JPEG only:** images without GPS are skipped; the server
  cannot decode HEIC (HEIC is handled by the browser route “Import photos”). **No
  subfolders** (depth 1 only).
- **Limits:** max. **30 MB per file** (20 s timeout per fetch), max. **500 images
  per presentation** ([`max_images_per_presentation`](../haertung/#limits)). Each
  image is downscaled server-side to **~200 KB** and stripped of metadata
  (position/date go into the database).

## App password

In the cloud (e.g. Nextcloud: Settings → Security) create an **app password** and
store it in the editor — **never** the account password. It is stored encrypted
on the server (sodium) but must remain decryptable for the cron; an app password
can be revoked individually. With 2FA on the cloud account an app password is
mandatory anyway.

## Static app: `webdav-proxy.php`

The **static** app (without accounts) has its own, proxy-based WebDAV import. For
security reasons (CORS) browsers may not contact a foreign WebDAV server
directly; `webdav-proxy.php` relays the request server-side.

- Needs **PHP with `php-curl`** and must sit in the same directory as
  `index.html`.
- The `PROXY_KEY` present in both `webdav-proxy.php` **and** `js/map-config.js`
  should be changed to your own random value in both files before production use.
- The Docker image already includes `php-curl` — the proxy works there without
  extra configuration.
