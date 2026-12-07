---
title: Inicio rápido con Portainer (paso a paso)
description: Montar una nueva instancia en tu propio dominio en Portainer — por build de Git o imagen preconstruida.
---

Esta guía pone en marcha una **nueva instancia** en tu propio (sub)dominio — con
[Portainer](https://www.portainer.io/). Hay dos vías; elige una:

- **[Variante A — construir desde Git](#variante-a--construir-desde-git-repository):**
  Portainer construye la imagen en tu servidor. Nada más que configurar, siempre el
  estado actual.
- **[Variante B — pegar una imagen preconstruida](#variante-b--pegar-una-imagen-preconstruida-web-editor):**
  pegas una plantilla `compose` lista y ajustas algunos valores. Sin build en el
  servidor, versiones fijas fijables — pero necesita una imagen GHCR pública una
  vez.

## Requisitos (ambas variantes)

- Un servidor con **Docker** y **Portainer**.
- Un **dominio/subdominio** cuyo DNS ya apunte a este servidor (p. ej.
  `tour.example.org` → IP del servidor).
- Un **proxy inverso con HTTPS** (Apache, nginx, Caddy, Traefik). La terminación
  TLS no la hace el contenedor — ver [Proxy inverso y HTTPS](../reverse-proxy/).
  Para una primera prueba también funciona sin (entonces `TOURLOCATE_COOKIE_SECURE=false`).

---

## Variante A — construir desde Git (Repository)

En Portainer: **Stacks → Add stack**, nombre p. ej. `tourlocate`, elige el método
de build **«Repository»**:

| Campo | Valor |
|---|---|
| Repository URL | `https://github.com/Tourlocate/tourlocate` |
| Repository reference | `refs/heads/main` |
| Compose path | `docker-compose.yml` |

Debajo, en **«Environment variables» → «Add environment variable»**, define (solo
lo que necesites — todo lo demás tiene valores por defecto):

| Nombre | Valor |
|---|---|
| `TOURLOCATE_BASE_URL` | `https://tour.example.org` (tu dominio) |
| `TOURLOCATE_PORT` | `127.0.0.1:8082` (puerto para el proxy inverso; `127.0.0.1` = solo local) |
| `TOURLOCATE_COOKIE_SECURE` | `true` (con HTTPS delante; `false` solo para una prueba sin TLS) |
| `TOURLOCATE_PROXY_KEY` | tu propio valor, p. ej. `miclave_123` |

Luego **«Deploy the stack»** abajo — Portainer clona el repositorio y **construye**
la imagen (unos minutos la primera vez).

:::note[¿Por qué «Repository» aquí y no el editor web?]
Para **construir desde el código fuente** (`build: .`), Docker necesita los
archivos del repositorio como contexto de build — solo el método Repository los
aporta. El editor web (pegar YAML) lo usa la **Variante B** con una imagen
preconstruida.
:::

---

## Variante B — pegar una imagen preconstruida (Web editor)

Aquí se descarga una **imagen preconstruida por la CI desde GHCR** en lugar de
construir.

**Una sola vez:** el paquete GHCR debe estar en **público** (GitHub → repo →
Packages → Package settings → Change visibility) para que Portainer pueda
descargarlo sin credenciales.

Luego en Portainer: **Stacks → Add stack**, nombre p. ej. `tourlocate`, método de
build **«Web editor»**, y pega la siguiente plantilla. Solo hay que ajustar las
líneas marcadas con `# ←`:

```yaml
services:
  tourlocate:
    image: ghcr.io/tourlocate/tourlocate:latest   # :latest = estado más reciente; alternativamente fija :vX.Y.Z
    restart: unless-stopped
    ports:
      # ← Puerto al que apunta tu proxy inverso. El "127.0.0.1:" enlaza solo en
      #    local (recomendado si el proxy corre en el MISMO host). Si el proxy
      #    corre en OTRO host, o quieres acceso directo sin proxy, quita el
      #    "127.0.0.1:" → solo "8082:80".
      - "127.0.0.1:8082:80"
    environment:
      TOURLOCATE_BASE_URL: "https://tour.example.org"   # ← TU dominio (para los enlaces en los correos)
      TOURLOCATE_COOKIE_SECURE: "true"                  # ← "false" solo para una prueba SIN HTTPS delante
      TOURLOCATE_PROXY_KEY: "miclave_123"               # ← tu propio valor, solo A–Z a–z 0–9 . _ -
      # Opcional — envío de correo (si no, «contraseña olvidada» inactivo). También
      # más cómodo luego en la zona de administración; allí la contraseña se cifra.
      # TOURLOCATE_SMTP_HOST: "smtp.example.org"
      # TOURLOCATE_SMTP_USER: "postbox@example.org"
      # TOURLOCATE_SMTP_PASS: "SECRETO"
      # TOURLOCATE_SMTP_FROM: "noreply@example.org"
      # Opcional — ancla de auditoría diaria a una dirección fuera del servidor:
      # TOURLOCATE_AUDIT_ANCHOR_EMAIL: "auditoria-archivo@otro-proveedor.net"
      # Opcional — crear el primer admin automáticamente (si no, configuración GUI
      # en el primer acceso). Mejor quitar/cambiar la contraseña después:
      # TOURLOCATE_ADMIN_USERNAME: "jefe"
      # TOURLOCATE_ADMIN_EMAIL: "jefe@example.org"
      # TOURLOCATE_ADMIN_PASSWORD: "unaContraseñaSegura123"
    volumes:
      - tourlocate_data:/var/lib/tourlocate         # BD + imágenes + clave — NO eliminar
    # Protección del host por si el contenedor consume recursos de forma descontrolada:
    mem_limit: "1g"
    cpus: 2
    pids_limit: 512
    security_opt:
      - no-new-privileges:true
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    healthcheck:
      test: ["CMD", "php", "-r", "exit(@file_get_contents('http://127.0.0.1/app/index.php')===false?1:0);"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s

volumes:
  tourlocate_data:
```

Luego **«Deploy the stack»** abajo.

:::tip[Para una prueba rápida sin proxy inverso]
En la plantilla cambia `"127.0.0.1:8082:80"` → `"8082:80"` y pon
`TOURLOCATE_COOKIE_SECURE` en `"false"` — entonces la app es accesible
directamente en `http://IP-DEL-SERVIDOR:8082/`. **No** para operación permanente
(sin HTTPS).
:::

---

## Después (ambas variantes)

### Apuntar el proxy inverso al puerto

Configura el proxy inverso para que tu dominio apunte al puerto elegido (aquí
`127.0.0.1:8082`). Directivas para Apache: [Proxy inverso y HTTPS](../reverse-proxy/).

### Primera cuenta de admin

En el **primer acceso** a tu dominio (`/app/`) aparece automáticamente un
**formulario de configuración**: introduce nombre de usuario, correo y contraseña
— esta cuenta se convierte en administrador de inmediato. Después el formulario
desaparece de forma permanente.

**Alternativa (automatizada):** crear el admin ya al arrancar el contenedor —
poniendo las variables de entorno `TOURLOCATE_ADMIN_USERNAME`,
`TOURLOCATE_ADMIN_EMAIL` y `TOURLOCATE_ADMIN_PASSWORD`. Solo surte efecto en el
primer arranque (mientras no exista ningún admin). La contraseña queda entonces
visible en la configuración del stack — mejor quitarla o cambiarla en la cuenta
después.

:::note[O de forma clásica por CLI]
Sigue siendo posible: regístrate y luego, en la consola del contenedor
(**Containers → `tourlocate…` → «Console» → «Connect»**),
`php app/make-admin.php tu@correo.com`.
:::

### Actualizar

Abre el stack en Portainer → **«Pull and redeploy»** (Variante B: descarga la
nueva imagen; Variante A: reconstruye desde Git). El **volumen `tourlocate_data`
se conserva** — las cuentas, presentaciones y claves siguen ahí tras la
actualización.
