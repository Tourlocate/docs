---
title: Desinstalar / borrar por completo
description: Eliminar una instancia junto con su base de datos.
---

Todo lo importante está en **un solo** volumen de Docker con nombre
(`tourlocate_data`): la base de datos SQLite, todas las imágenes **y** la clave
de cifrado (`config.php`). Por eso «borrar por completo» significa: **eliminar el
contenedor/stack *y* el volumen** — borrar solo el stack no basta, el volumen
sobrevive a propósito.

:::danger[Irreversible]
Eliminar el volumen borra definitivamente cuentas, presentaciones, imágenes y la
clave. Si aún pudieras necesitar algo, haz antes una [copia de
seguridad](../backups/).
:::

## En Portainer

1. **Stacks** → tu stack (`tourlocate`) → **Remove**. Esto elimina los
   contenedores y la red, pero normalmente **no** el volumen.
2. **Volumes** → busca el volumen — suele llamarse
   **`<nombre-del-stack>_tourlocate_data`** (Portainer antepone el nombre del
   stack) → **Remove**.

Después de eso, todo se ha ido de verdad.

## Por línea de comandos

En el directorio con el `docker-compose.yml`:

```bash
docker compose down -v
```

La **`-v`** es decisiva — también borra los volúmenes declarados en el compose.
`docker compose down` **sin** `-v` conserva la base de datos.

Dirigido por volumen:

```bash
docker volume ls | grep tourlocate        # encontrar el nombre
docker volume rm <nombre-del-stack>_tourlocate_data
```

Opcionalmente, elimina la imagen:

```bash
docker image rm ghcr.io/tourlocate/tourlocate:latest   # o la imagen construida localmente
```

## Casos especiales

- **Bind mount en lugar de un volumen** (si habías apuntado
  `… :/var/lib/tourlocate` a tu propia ruta): `docker compose down -v` **no**
  borra esa carpeta — elimínala tú mismo, p. ej. `sudo rm -rf /mnt/tourlocate-data`.
- **Bare metal (sin Docker):** simplemente borra el directorio de datos
  `app/data/` (BD + subidas + `config.php`).
- **Proxy inverso y DNS** viven fuera de Docker: desactiva el vHost
  (`a2dissite …`, luego `systemctl reload apache2`), y elimina el certificado de
  Let's Encrypt y el registro DNS si ya no se usan.
