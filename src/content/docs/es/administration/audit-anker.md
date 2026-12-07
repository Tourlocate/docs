---
title: Registro de auditoría y ancla externa
description: Registro de administración a prueba de manipulaciones con cadena de hash y ancla externa.
---

Cada acción de administración y cada vistazo al contenido de otras personas se
registra en el **registro de auditoría**. Está construido a prueba de
manipulaciones en tres capas, todas activas a la vez.

## Las tres capas

1. **Cadena de hash en la base de datos.** Cada entrada lleva el hash de la
   anterior (`prev_hash`) y el suyo propio
   (`entry_hash = SHA-256(prev_hash + campos)`). Si se modifica o elimina una
   fila, la cadena se rompe.
2. **Archivo local de solo adición** (`data/audit-chain.jsonl`) — una segunda
   copia en el servidor. Hace visibles las filas eliminadas de la base de datos.
3. **Ancla externa** (opcional) — una ejecución diaria envía solo el hash de cola
   actual y el número de entradas por correo **fuera del servidor**.

La vista de auditoría (`audit.php`) muestra arriba un banner de estado de las
capas 1+2 — verde «cadena íntegra» o rojo «manipulación detectada» (con el ID de
la entrada y la causa). **Esto funciona sin ningún correo.** Para instalaciones
pequeñas, basta con consultar la [vista del DPD](../rollen-und-dpo/).

## ¿Para qué el ancla externa?

Las capas internas detectan cualquier manipulación — **salvo** la de alguien con
acceso completo al servidor y a la base de datos (p. ej. el propio administrador)
que recalcule la cadena *y* el archivo local de forma coherente. Justo contra eso
ayuda un valor que queda fuera de su alcance.

:::note[Qué contiene el correo]
No los datos del registro, solo una minúscula **suma de verificación** (hash de
cola + número) — un sello, no una copia. Las entradas en sí permanecen en el
servidor. La dirección de destino debería ser un buzón en **otro proveedor** (no
necesariamente el DPD). Conserva los correos de ancla recibidos sin modificarlos:
son la prueba real.

:::

Si más tarde se reescribe una entrada antigua, la cadena ya no coincide con los
correos de ancla archivados, y la vista de auditoría informa «manipulación
detectada» con la causa «ancla».

## Configuración

Requisito: [SMTP](../smtp/) configurado.

- **Con Docker (recomendado):** basta con poner `TOURLOCATE_AUDIT_ANCHOR_EMAIL` en
  la dirección de destino. El contenedor envía entonces el ancla **automáticamente
  una vez al día** — sin cron propio. Dejar vacío = desactivado.
- **Sin Docker (bare metal):** poner `audit_anchor_email` en `config.php` (o vía
  `app_settings`) y añadir un cron diario:

  ```
  0 3 * * * php /ruta/a/tourlocate/app/cron/audit-anchor.php
  ```

El ancla protege retroactivamente a partir del **primer** valor enviado.
