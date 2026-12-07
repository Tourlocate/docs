---
title: Importación WebDAV/nube
description: Convertir automáticamente en puntos las fotos de una carpeta WebDAV/Nextcloud.
---

Una carpeta WebDAV/Nextcloud asociada a cada presentación se evalúa como fuente de
imágenes: las fotos nuevas se añaden automáticamente como puntos — la posición a
partir de los **datos GPS EXIF**, el orden por fecha de captura.

## Comportamiento y límites

- **Obtención automática (cron):** por defecto **cada 5 minutos**, como máximo
  **20 imágenes nuevas por pasada y conexión** (una carpeta grande se trae en
  varias pasadas).
- **Solo una vez por foto:** cada foto de la nube se importa como punto exactamente
  una vez. Si se elimina el punto, permanece eliminado — ni el cron ni **«Obtener
  ahora»** lo recuperan (si no, las fotos quitadas volverían una y otra vez). Para
  recuperarla: vía **«Importar fotos»** o, para configurar, el botón **«Volver a
  leer los elementos eliminados»** en el editor.
- **«Obtener ahora» (manual):** lanza la importación de inmediato (en lotes de 10
  hasta terminar la carpeta); por lo demás se comporta como el cron. El estado del
  editor se guarda antes.
- **Solo fotos con GPS, solo JPEG:** las imágenes sin GPS se omiten; el servidor no
  puede decodificar HEIC (el HEIC va por la vía del navegador «Importar fotos»).
  **Sin subcarpetas** (solo profundidad 1).
- **Límites:** máx. **30 MB por archivo** (20 s de tiempo de espera por obtención),
  máx. **500 imágenes por presentación**
  ([`max_images_per_presentation`](../haertung/#límites)). Cada imagen se reduce en
  el servidor a **~200 KB** y se le quitan los metadatos (posición/fecha van a la
  base de datos).

## Contraseña de aplicación

En la nube (p. ej. Nextcloud: Ajustes → Seguridad) crea una **contraseña de
aplicación** y guárdala en el editor — **nunca** la contraseña de la cuenta. Se
guarda cifrada en el servidor (sodium) pero debe seguir siendo descifrable para el
cron; una contraseña de aplicación se puede revocar individualmente. Con 2FA en la
cuenta de la nube, una contraseña de aplicación es obligatoria de todos modos.

## App estática: `webdav-proxy.php`

La aplicación **estática** (sin cuentas) tiene su propia importación WebDAV basada
en proxy. Por razones de seguridad (CORS), los navegadores no pueden dirigirse
directamente a un servidor WebDAV ajeno; `webdav-proxy.php` reenvía la petición
desde el servidor.

- Necesita **PHP con `php-curl`** y debe estar en el mismo directorio que
  `index.html`.
- La `PROXY_KEY` presente tanto en `webdav-proxy.php` **como** en
  `js/map-config.js` debería cambiarse por tu propio valor aleatorio en ambos
  archivos antes de usarlo en producción.
- La imagen de Docker ya incluye `php-curl` — allí el proxy funciona sin
  configuración adicional.
