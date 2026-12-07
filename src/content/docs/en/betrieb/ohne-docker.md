---
title: Without Docker (bare metal)
description: Install the user edition directly on PHP web hosting.
---

The user edition also runs without Docker on classic PHP web hosting. The Docker
route ([Deployment](../deployment/)) is more convenient, but not mandatory.

## PHP extensions

You need `php-sqlite3`, `php-gd`, `php-exif` and `php-sodium` (on Ubuntu/Debian):

```bash
sudo apt install php-sqlite3 php-gd php-exif php-sodium
```

`php-exif` and `php-sodium` are often already included in `php-cli`/`php-fpm`.
`sodium` is used for the encrypted storage of the WebDAV credentials and the 2FA
secrets. For the static app's [WebDAV proxy](../webdav-import/), also `php-curl`.

## Configuration

Copy `app/api/config.sample.php` to `app/api/config.php` once and adjust the
values — generate a key with:

```bash
php -r "echo bin2hex(random_bytes(32));"
```

`config.php` and the data directory `app/data/` do **not** belong in the repo.

## First admin

Easiest via the **GUI setup**: on the very first visit to `/app/` a form appears
where you set the username, email and password of the first admin (immediately an
administrator, then the form disappears).

The classic CLI way also works — after registering:

```bash
php app/make-admin.php you@mail.com
```

## Cron jobs

Under Docker these run automatically in the container; on bare metal you set them
up yourself.

**WebDAV import** (every 5 minutes) — via crontab (`crontab -e`):

```
*/5 * * * * php /path/to/tourlocate/app/cron/poll-webdav.php
```

or as a systemd timer:

```ini
# /etc/systemd/system/tourlocate-webdav.service
[Unit]
Description=Tourlocate WebDAV import
[Service]
Type=oneshot
ExecStart=/usr/bin/php /path/to/tourlocate/app/cron/poll-webdav.php

# /etc/systemd/system/tourlocate-webdav.timer
[Unit]
Description=Tourlocate WebDAV import every 5 minutes
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
```

Enable with `sudo systemctl enable --now tourlocate-webdav.timer`.

**Audit anchor** (daily, optional) — see
[Audit log & external anchor](../../administration/audit-anker/):

```
0 3 * * * php /path/to/tourlocate/app/cron/audit-anchor.php
```
