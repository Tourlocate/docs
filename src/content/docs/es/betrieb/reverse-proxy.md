---
title: Proxy inverso y HTTPS
description: Poner Apache con Let's Encrypt delante del contenedor de Tourlocate.
---

El contenedor solo sirve HTTP en el puerto 80 (dentro del contenedor). El TLS y
la URL pública los asume un proxy inverso delante — aquí con Apache2 como ejemplo.

## En el `docker-compose.yml`

Pon el **puerto de host** en el valor al que hace proxy tu Apache y enlázalo a
`127.0.0.1` para que el contenedor solo sea accesible desde fuera a través del
proxy (no directamente). Esto se hace con la variable de entorno
**`TOURLOCATE_PORT`** — sin editar el archivo compose:

```
TOURLOCATE_PORT          = 127.0.0.1:8082
TOURLOCATE_COOKIE_SECURE = true
TOURLOCATE_BASE_URL      = https://tu-url.example.org
TOURLOCATE_PROXY_KEY     = tu-propio-valor_123
```

`TOURLOCATE_PORT` acepta solo el puerto (`8082`, en todas las interfaces) o
`127.0.0.1:8082` (solo local — recomendado detrás del proxy). `BASE_URL` es lo
único realmente necesario para enlaces correctos en los correos (ver
[SMTP](../../administration/smtp/)); `COOKIE_SECURE` ya es `true` por defecto.

## vHost de Apache

En el `<VirtualHost *:443>` (con tu certificado de Let's Encrypt):

```apache
ProxyPreserveHost On
ProxyPass        /  http://127.0.0.1:8082/
ProxyPassReverse /  http://127.0.0.1:8082/
RequestHeader set X-Forwarded-Proto "https"
```

- `ProxyPreserveHost On` → la app ve tu nombre de host real (para los enlaces para compartir).
- `X-Forwarded-Proto https` → hace robusta la detección del esquema en el servidor;
  mod_proxy **no** lo pone por sí mismo. `X-Forwarded-For` (la IP real del cliente
  para la limitación de tasa), en cambio, lo añade mod_proxy automáticamente.

Módulos necesarios: `a2enmod proxy proxy_http headers`.

## Solución de problemas

Si el primer acceso muestra un **502/503**: normalmente el puerto de destino del
proxy es incorrecto (debe ser exactamente el valor izquierdo de `ports:`, aquí
`8082`), o el contenedor sigue en el `start_period` del healthcheck — espera un
momento y recarga.
