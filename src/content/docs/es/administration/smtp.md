---
title: Envío de correo (SMTP)
description: Configurar SMTP para el restablecimiento de contraseña y el ancla de auditoría.
---

SMTP es **un** ajuste global que se usa para todo el correo: «contraseña
olvidada» **y** el [ancla de auditoría](../audit-anker/). No hay un «SMTP de DPD»
aparte.

Sin SMTP configurado, el restablecimiento de contraseña simplemente está inactivo
(el formulario responde de forma genérica de todos modos) y el ancla de auditoría
no envía ningún correo.

## Tres vías, aplicadas en este orden

1. **Zona de administración → «Envío de correo (SMTP)» (recomendado):** introduce
   servidor, puerto, cifrado, usuario, contraseña, remitente y URL base en el
   navegador y comprueba con «Enviarme un correo de prueba». Los valores se
   guardan en la base de datos (volumen persistente, sobreviven a los despliegues);
   la **contraseña se guarda cifrada** (sodium).
2. **Variables de entorno** (`docker-compose.yml` / Portainer):
   `TOURLOCATE_SMTP_HOST`, `_PORT` (587 STARTTLS / 465 SSL), `_USER`, `_PASS`,
   `_FROM`, `_FROM_NAME`, `_SECURE` (`tls`/`ssl`/`none`), `TOURLOCATE_BASE_URL`.
3. **`app/api/config.php`:** los mismos valores como `smtp_*` / `base_url`.

:::tip
Usa un servicio de correo transaccional / relé SMTP (buena entregabilidad); **no**
envíes directamente desde la IP del VPS.
:::

El enlace de restablecimiento es válido una hora y de un solo uso; los tokens se
guardan en la base de datos solo como hash.
