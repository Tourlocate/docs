---
title: Ohne Docker (Bare-Metal)
description: Die User-Version direkt auf einem PHP-Webhosting installieren.
---

Die User-Version läuft auch ohne Docker auf klassischem PHP-Webhosting. Der
Docker-Weg ([Deployment](../deployment/)) ist bequemer, aber nicht Pflicht.

## PHP-Erweiterungen

Benötigt werden `php-sqlite3`, `php-gd`, `php-exif` und `php-sodium`
(unter Ubuntu/Debian):

```bash
sudo apt install php-sqlite3 php-gd php-exif php-sodium
```

`php-exif` und `php-sodium` sind oft schon in `php-cli`/`php-fpm` enthalten.
`sodium` wird für die verschlüsselte Ablage der WebDAV-Zugangsdaten und der
2FA-Secrets gebraucht. Für den [WebDAV-Proxy](../webdav-import/) der statischen
App zusätzlich `php-curl`.

## Konfiguration

Einmalig `app/api/config.sample.php` nach `app/api/config.php` kopieren und die
Werte anpassen — einen Schlüssel erzeugst du mit:

```bash
php -r "echo bin2hex(random_bytes(32));"
```

`config.php` und das Datenverzeichnis `app/data/` gehören **nicht** ins Repo.

## Erster Admin

Am einfachsten über die **GUI-Einrichtung**: beim allerersten Aufruf von `/app/`
erscheint eine Maske, in der du Benutzername, E-Mail und Passwort des ersten
Admins festlegst (sofort Administrator, danach verschwindet die Maske).

Klassisch per CLI geht es ebenfalls — nach dem Registrieren:

```bash
php app/make-admin.php deine@mail.de
```

## Cron-Jobs

Im Docker-Betrieb laufen diese automatisch im Container; bare-metal richtest du
sie selbst ein.

**WebDAV-Import** (alle 5 Minuten) — per Crontab (`crontab -e`):

```
*/5 * * * * php /pfad/zu/tourlocate/app/cron/poll-webdav.php
```

oder als systemd-Timer:

```ini
# /etc/systemd/system/tourlocate-webdav.service
[Unit]
Description=Tourlocate WebDAV-Import
[Service]
Type=oneshot
ExecStart=/usr/bin/php /pfad/zu/tourlocate/app/cron/poll-webdav.php

# /etc/systemd/system/tourlocate-webdav.timer
[Unit]
Description=Tourlocate WebDAV-Import alle 5 Minuten
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
```

Aktivieren mit `sudo systemctl enable --now tourlocate-webdav.timer`.

**Audit-Anker** (täglich, optional) — siehe
[Audit-Log & externer Anker](../../administration/audit-anker/):

```
0 3 * * * php /pfad/zu/tourlocate/app/cron/audit-anchor.php
```
