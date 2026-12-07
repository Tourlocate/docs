---
title: Sin Docker (bare metal)
description: Instalar la versión de usuario directamente en un hosting PHP.
---

La versión de usuario también funciona sin Docker en un hosting PHP clásico. La
vía Docker ([Despliegue](../deployment/)) es más cómoda, pero no obligatoria.

## Extensiones de PHP

Se necesitan `php-sqlite3`, `php-gd`, `php-exif` y `php-sodium` (en Ubuntu/Debian):

```bash
sudo apt install php-sqlite3 php-gd php-exif php-sodium
```

`php-exif` y `php-sodium` suelen venir ya en `php-cli`/`php-fpm`. `sodium` se usa
para el almacenamiento cifrado de las credenciales WebDAV y los secretos 2FA. Para
el [proxy WebDAV](../webdav-import/) de la app estática, además `php-curl`.

## Configuración

Copia una vez `app/api/config.sample.php` a `app/api/config.php` y ajusta los
valores — genera una clave con:

```bash
php -r "echo bin2hex(random_bytes(32));"
```

`config.php` y el directorio de datos `app/data/` **no** van en el repositorio.

## Primer admin

Lo más sencillo es mediante la **configuración GUI**: en el primer acceso a
`/app/` aparece un formulario donde defines el nombre de usuario, el correo y la
contraseña del primer admin (administrador de inmediato; después el formulario
desaparece).

La vía clásica por CLI también funciona — tras registrarte:

```bash
php app/make-admin.php tu@correo.com
```

## Tareas cron

Con Docker se ejecutan automáticamente en el contenedor; en bare metal las
configuras tú mismo.

**Importación WebDAV** (cada 5 minutos) — vía crontab (`crontab -e`):

```
*/5 * * * * php /ruta/a/tourlocate/app/cron/poll-webdav.php
```

o como temporizador de systemd:

```ini
# /etc/systemd/system/tourlocate-webdav.service
[Unit]
Description=Importación WebDAV de Tourlocate
[Service]
Type=oneshot
ExecStart=/usr/bin/php /ruta/a/tourlocate/app/cron/poll-webdav.php

# /etc/systemd/system/tourlocate-webdav.timer
[Unit]
Description=Importación WebDAV de Tourlocate cada 5 minutos
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
```

Activa con `sudo systemctl enable --now tourlocate-webdav.timer`.

**Ancla de auditoría** (diaria, opcional) — ver
[Registro de auditoría y ancla externa](../../administration/audit-anker/):

```
0 3 * * * php /ruta/a/tourlocate/app/cron/audit-anchor.php
```
