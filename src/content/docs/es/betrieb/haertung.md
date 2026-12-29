---
title: Endurecimiento y límites
description: Límites de recursos, límites de PHP y escalado para operación multiusuario.
---

Tourlocate es deliberadamente frugal (SQLite en lugar de un servidor de BD, sin
paso de compilación, sin servicios en segundo plano salvo el bucle cron). Para uso
escolar/asociativo con varios cientos de usuarios basta el VPS más pequeño
habitual.

## Ya implementado (en `docker-compose.yml` / la imagen)

- **Límites de recursos** que protegen el host si el contenedor consume recursos de
  forma descontrolada: `mem_limit` (por defecto 1 GB), `cpus` (2), `pids_limit`
  (512), `security_opt: no-new-privileges`. Redefinibles por ENV.
- **Registros del contenedor** acotados (`json-file`, 10 MB × 3).
- **Healthcheck** → Docker/Portainer reinicia un Apache colgado.
- **SQLite:** `PRAGMA journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`
  (sin un «database is locked» inmediato bajo acceso concurrente).
- **Límites de PHP** en `docker/php-hardening.ini`; `MaxRequestWorkers` de Apache
  elegido para que `workers × memory_limit < RAM del contenedor`.

## Aislar el disco

Por defecto, el volumen con nombre reside en el disco raíz del host. Para una
separación física real (de modo que un disco de datos lleno no pueda tumbar el
host), usa un **bind mount a una partición propia** — la línea comentada en el
`docker-compose.yml`. El [límite de fotos por presentación](#límites) ayuda
además.

## Escalado (valoración)

**SQLite basta** para varios cientos de cuentas. El cuello de botella no es el
número de usuarios, sino los **escritores** concurrentes (un solo escritor; con
WAL, lectores y escritores no se bloquean). Intensivo en escritura: compartir la
ubicación en tiempo real (un poco más con la grabación de ruta — con
antirrebote, límite por sesión), subida de fotos, guardado automático del editor. Un
servidor de BD real (Postgres/MySQL) solo compensa con miles de escritores muy
activos de forma permanente y simultánea — y cuesta la sencillez de la copia de
seguridad en un solo archivo. Hasta entonces, quédate con SQLite.

## Límites

**Máx. de fotos por presentación:** configurable por el admin (Zona de
administración → «Límites»), por defecto 500 (≈ 100 MB a ~200 KB/imagen). Se aplica
a la subida **y** a la importación desde la nube.
