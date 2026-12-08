---
title: Uninstall / delete completely
description: Remove an instance including its database entirely.
---

Everything important is in **one** named Docker volume (`tourlocate_data`): the
SQLite database, all images **and** the encryption key (`config.php`). “Delete
completely” therefore means: **remove the container/stack *and* the volume** —
deleting the stack alone is not enough; the volume survives that on purpose.

:::danger[Irreversible]
Deleting the volume permanently removes accounts, presentations, images and the
key. If you might still need something, make a [backup](../backups/) first.
:::

## In Portainer

1. **Stacks** → your stack (`tourlocate`) → **Remove**. This removes containers
   and the network, but usually **not** the volume.
2. **Volumes** → find the volume — it's usually named
   **`<stackname>_tourlocate_data`** (Portainer prefixes the stack name) →
   **Remove**.

After that everything is really gone.

## On the command line

In the directory with the `docker-compose.yml`:

```bash
docker compose down -v
```

The **`-v`** is crucial — it also deletes the volumes declared in the compose.
`docker compose down` **without** `-v` keeps the database.

Targeted by volume:

```bash
docker volume ls | grep tourlocate        # find the name
docker volume rm <stackname>_tourlocate_data
```

Optionally remove the image:

```bash
docker image rm ghcr.io/tourlocate/tourlocate:latest   # or the locally built image
```

## Special cases

- **Bind mount instead of a volume** (if you pointed `… :/var/lib/tourlocate` at
  your own path): `docker compose down -v` does **not** delete that folder —
  remove it yourself, e.g. `sudo rm -rf /mnt/tourlocate-data`.
- **Bare metal (without Docker):** simply delete the data directory `app/data/`
  (DB + uploads + `config.php`).
- **Reverse proxy & DNS** live outside Docker: disable the vhost (`a2dissite …`,
  then `systemctl reload apache2`), and remove the Let's Encrypt certificate and
  the DNS record if no longer needed.
