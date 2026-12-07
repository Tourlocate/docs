---
title: Sans Docker (bare metal)
description: Installer la version utilisateur directement sur un hébergement PHP.
---

La version utilisateur fonctionne aussi sans Docker sur un hébergement PHP
classique. La voie Docker ([Déploiement](../deployment/)) est plus confortable,
mais pas obligatoire.

## Extensions PHP

Il faut `php-sqlite3`, `php-gd`, `php-exif` et `php-sodium` (sous Ubuntu/Debian) :

```bash
sudo apt install php-sqlite3 php-gd php-exif php-sodium
```

`php-exif` et `php-sodium` sont souvent déjà inclus dans `php-cli`/`php-fpm`.
`sodium` sert au stockage chiffré des identifiants WebDAV et des secrets 2FA.
Pour le [proxy WebDAV](../webdav-import/) de l'app statique, en plus `php-curl`.

## Configuration

Copier une fois `app/api/config.sample.php` vers `app/api/config.php` et adapter
les valeurs — générez une clé avec :

```bash
php -r "echo bin2hex(random_bytes(32));"
```

`config.php` et le répertoire de données `app/data/` n'ont **pas** leur place
dans le dépôt.

## Premier admin

Le plus simple via la **configuration GUI** : au tout premier accès à `/app/`,
un formulaire apparaît où vous définissez le nom d'utilisateur, l'e-mail et le
mot de passe du premier admin (administrateur immédiatement, puis le formulaire
disparaît).

La voie classique en CLI fonctionne aussi — après l'inscription :

```bash
php app/make-admin.php vous@mail.com
```

## Tâches cron

Sous Docker, elles tournent automatiquement dans le conteneur ; en bare metal
vous les configurez vous-même.

**Import WebDAV** (toutes les 5 minutes) — via crontab (`crontab -e`) :

```
*/5 * * * * php /chemin/vers/tourlocate/app/cron/poll-webdav.php
```

ou comme timer systemd :

```ini
# /etc/systemd/system/tourlocate-webdav.service
[Unit]
Description=Import WebDAV Tourlocate
[Service]
Type=oneshot
ExecStart=/usr/bin/php /chemin/vers/tourlocate/app/cron/poll-webdav.php

# /etc/systemd/system/tourlocate-webdav.timer
[Unit]
Description=Import WebDAV Tourlocate toutes les 5 minutes
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
```

Activer avec `sudo systemctl enable --now tourlocate-webdav.timer`.

**Ancre d'audit** (quotidienne, facultative) — voir
[Journal d'audit et ancre externe](../../administration/audit-anker/) :

```
0 3 * * * php /chemin/vers/tourlocate/app/cron/audit-anchor.php
```
