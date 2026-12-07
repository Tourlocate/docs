---
title: Despliegue (Docker)
description: Montar una instancia de Tourlocate con Docker Compose.
---

El `docker-compose.yml` del repositorio es el despliegue completo — también se
puede pegar directamente en Portainer como stack (Stacks → Add stack → Web
editor). La imagen (basada en `php:8.3-apache`) ya incluye `php-sqlite3`,
`php-gd`, `php-exif` y `sodium`; la aplicación estática corre automáticamente en
el mismo contenedor.

## Requisitos del sistema

Tourlocate es deliberadamente frugal — para uso privado/asociativo con un puñado
de usuarios basta el VPS más pequeño habitual.

| | Mínimo | Recomendado |
|---|---|---|
| CPU | 1 vCPU (x86_64 o arm64) | 2 vCPU |
| RAM | 512 MB | 1–2 GB (picos breves al reducir imágenes con GD) |
| Almacenamiento | ~200 MB para imagen/código | más la fototeca (~200 KB/imagen → ≈ 5000 imágenes/GB) |
| Software | Docker Engine + Compose v2 — o PHP ≥ 8.1 con las [extensiones bare metal](../ohne-docker/) | Debian/Ubuntu LTS actual + proxy inverso HTTPS |

Navegadores: Firefox, Chrome/Chromium, Safari (macOS/iOS), DuckDuckGo (Android)
actuales. Las funciones de ubicación (ubicación propia, compartir en tiempo real,
foto en el lugar) requieren HTTPS.

## Imagen: construir o descargar

Hay dos vías habituales:

- **`build: .` (por defecto, la más sencilla):** Docker construye la imagen en tu
  servidor a partir del repositorio. No hace falta acceso a un registro; se
  reconstruye en cada despliegue (~1–2 min). El caso normal para un proyecto ligero
  autoalojado.
- **Descargar una imagen preconstruida de GHCR:** comenta `build: .` en el
  `docker-compose.yml` y activa la línea `image:`. Útil si quieres fijar y revertir
  versiones concretas (`:v1.2.0` en lugar de `:latest`).

El flujo `.github/workflows/docker-image.yml` construye y publica las etiquetas
`:latest` y `:main-<sha>` en cada push a `main`, y además la inmutable `:vX.Y.Z`
con una etiqueta Git `vX.Y.Z`. **No cada fusión es una versión:** `:latest` es el
estado vivo de `main`; una «versión» es deliberadamente una etiqueta Git. En
producción, fija o bien `:latest` (siempre el `main` más reciente) **o** una
`:vX.Y.Z` fija (tú decides cuándo cambiar y puedes revertir).

:::note[Una sola vez]
Tras la primera ejecución de CI, pon el paquete GHCR en **público** (GitHub →
repo → Packages → Package settings → Change visibility) para que Portainer pueda
descargarlo sin credenciales. En Portainer ejecuta el stack vía «Repository»
(directamente desde Git) o el editor web; «Re-pull image and redeploy» obtiene el
estado deseado. El volumen de datos se conserva.
:::

## Variables de entorno

Todas las variables `TOURLOCATE_*` tienen valores por defecto — solo defines lo
que necesitas (en Portainer bajo «Environment variables» o en un `.env`).

| Variable | Para qué |
|---|---|
| `TOURLOCATE_PORT` | Puerto de host publicado (por defecto `8080`). También como `127.0.0.1:8082` (solo local, detrás de un proxy). |
| `TOURLOCATE_COOKIE_SECURE` | `true` si hay HTTPS delante (por defecto). Solo `false` para pruebas sin TLS. |
| `TOURLOCATE_BASE_URL` | URL pública, p. ej. `https://tour.example.org` — para los enlaces en los correos. |
| `TOURLOCATE_PROXY_KEY` | Tu propia clave para el proxy WebDAV de la app estática (solo `[A-Za-z0-9._-]`). |
| `TOURLOCATE_SMTP_*` | Envío de correo — ver [SMTP](../../administration/smtp/). Opcional. |
| `TOURLOCATE_AUDIT_ANCHOR_EMAIL` | Destinatario del ancla de auditoría diaria — ver [registro de auditoría](../../administration/audit-anker/). Opcional. |
| `TOURLOCATE_ADMIN_USERNAME`/`_EMAIL`/`_PASSWORD` | Crear el primer admin al arrancar (si no, la configuración GUI en el primer acceso). Opcional. |

## Volumen

El volumen con nombre `tourlocate_data` (montado en `/var/lib/tourlocate`, fuera
de la raíz web) contiene la **base de datos SQLite, todas las imágenes y la clave
de cifrado generada automáticamente** (`config.php`).

:::danger[No eliminar]
Si se elimina el volumen, se pierden las cuentas, las presentaciones y las
contraseñas WebDAV cifradas. Para una separación física real del disco del host,
usa un bind mount a una partición propia (línea de ejemplo en el
`docker-compose.yml`).
:::

## Primer arranque

1. Abre el inicio de sesión (`/app/`) a través de tu URL y registra una cuenta.
2. Convierte esa cuenta en admin dentro del contenedor:

   ```bash
   docker exec -it <container> php /var/www/html/app/make-admin.php tu@correo.com
   ```

Después, la gestión de usuarios, la moderación y los ajustes SMTP están
disponibles en la zona de administración.

## Cron en segundo plano (automático)

El contenedor ejecuta un bucle en segundo plano (como `www-data`) que realiza la
**importación WebDAV cada 5 minutos** y el **ancla de auditoría una vez al día**
— no hace falta un cron del sistema. Registro en
`/var/lib/tourlocate/webdav-cron.log`.
