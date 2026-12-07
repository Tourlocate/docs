---
title: Copias de seguridad
description: Respaldar el volumen de datos y ensayar una restauración.
---

Todo lo importante está en el volumen `tourlocate_data` (`/var/lib/tourlocate`):
la base de datos SQLite, todas las imágenes y la clave de cifrado (`config.php`).
Una copia de este volumen basta.

## Respaldar de forma coherente

**No** copies sin más el archivo SQLite durante la operación (el WAL puede estar a
mitad de una escritura). En su lugar, haz una instantánea coherente:

```bash
docker exec <container> \
  sqlite3 /var/lib/tourlocate/tourlocate.sqlite \
  ".backup '/var/lib/tourlocate/backup.sqlite'"
```

Después respalda `backup.sqlite` **más la carpeta de subidas `bilder/`** y
`config.php` del volumen. Para replicación continua,
[Litestream](https://litestream.io/) encaja bien (transmite la BD SQLite a S3 o
similar).

:::danger[Respalda también la clave]
Sin `config.php` (la `secret_key_hex`), las contraseñas de aplicación WebDAV
guardadas ya no se pueden descifrar. La clave debe ir en la copia de seguridad,
pero guárdala por separado/protegida.
:::

## Ensayar la restauración

Una copia de seguridad solo lo es cuando se ha probado la restauración: llena un
volumen con la copia, arranca el stack, inicia sesión, abre una presentación con
una imagen.

## Los exports como segunda capa

Los usuarios pueden (y deberían) exportar además ellos mismos los recorridos
importantes como **GeoJSON** o **ZIP** — el servidor no garantiza una conservación
permanente.
