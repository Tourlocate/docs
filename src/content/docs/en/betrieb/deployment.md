---
title: Deployment (Docker)
description: Set up a Tourlocate instance with Docker Compose.
---

The `docker-compose.yml` in the repo is the complete deployment — also pasteable
directly into Portainer as a stack (Stacks → Add stack → Web editor). The image
(based on `php:8.3-apache`) already ships `php-sqlite3`, `php-gd`, `php-exif` and
`sodium`; the static app runs in the same container automatically.

## System requirements

Tourlocate is deliberately frugal — for private/club use with a handful of users
the smallest common VPS is enough.

| | Minimum | Recommended |
|---|---|---|
| CPU | 1 vCPU (x86_64 or arm64) | 2 vCPU |
| RAM | 512 MB | 1–2 GB (short spikes during GD image downscaling) |
| Storage | ~200 MB for image/code | plus photo library (~200 KB/image → ≈ 5000 images/GB) |
| Software | Docker Engine + Compose v2 — or PHP ≥ 8.1 with the [bare-metal extensions](../ohne-docker/) | current Debian/Ubuntu LTS + HTTPS reverse proxy |

Browsers: current Firefox, Chrome/Chromium, Safari (macOS/iOS), DuckDuckGo
(Android). The location features (own location, live sharing, photo at location)
require HTTPS.

## Image: build or pull

There are two common ways:

- **`build: .` (default, simplest):** Docker builds the image on your server from
  the repo. No registry access needed; rebuilt on every deploy (~1–2 min). The
  normal case for a lean, self-hosted project.
- **Pull a prebuilt image from GHCR:** comment out `build: .` in the
  `docker-compose.yml` and enable the `image:` line. Worth it if you want to pin
  and roll back fixed versions (`:v1.2.0` instead of `:latest`).

The workflow `.github/workflows/docker-image.yml` builds and pushes the tags
`:latest` and `:main-<sha>` on every push to `main`, and additionally the
immutable `:vX.Y.Z` on a Git tag `vX.Y.Z`. **Not every merge is a version:**
`:latest` is the running `main` state; a “version” is deliberately a Git tag. In
production, pin either `:latest` (always the newest `main`) **or** a fixed
`:vX.Y.Z` (you decide when to switch, and can roll back).

:::note[One-time]
After the first CI run, set the GHCR package to **public** (GitHub → repo →
Packages → Package settings → Change visibility) so Portainer can pull it without
credentials. In Portainer run the stack via “Repository” (directly from Git) or
the web editor; “Re-pull image and redeploy” fetches the desired state. The data
volume is preserved.
:::

## Environment variables

All `TOURLOCATE_*` variables have defaults — you set only what you need (in
Portainer under “Environment variables” or in a `.env`).

| Variable | Purpose |
|---|---|
| `TOURLOCATE_PORT` | Published host port (default `8080`). Also as `127.0.0.1:8082` (local only, behind a proxy). |
| `TOURLOCATE_COOKIE_SECURE` | `true` when HTTPS is in front (default). Only `false` for tests without TLS. |
| `TOURLOCATE_BASE_URL` | Public URL, e.g. `https://tour.example.org` — for links in emails. |
| `TOURLOCATE_PROXY_KEY` | Your own key for the static app's WebDAV proxy (only `[A-Za-z0-9._-]`). |
| `TOURLOCATE_SMTP_*` | Email sending — see [SMTP](../../administration/smtp/). Optional. |
| `TOURLOCATE_AUDIT_ANCHOR_EMAIL` | Recipient for the daily audit anchor — see [audit log](../../administration/audit-anker/). Optional. |
| `TOURLOCATE_ADMIN_USERNAME`/`_EMAIL`/`_PASSWORD` | Create the first admin at startup (otherwise the GUI setup on first visit). Optional. |

## Volume

The named volume `tourlocate_data` (mounted at `/var/lib/tourlocate`, outside the
web root) holds the **SQLite database, all images and the automatically generated
encryption key** (`config.php`).

:::danger[Do not delete]
If the volume is deleted, accounts, presentations and the encrypted WebDAV
passwords are gone. For real physical separation from the host disk, use a bind
mount to a dedicated partition (example line in the `docker-compose.yml`).
:::

## First start

1. Open the login (`/app/`) via your URL and register an account.
2. Make this account an admin inside the container:

   ```bash
   docker exec -it <container> php /var/www/html/app/make-admin.php you@mail.com
   ```

Afterwards user management, moderation and the SMTP settings are available in the
admin area.

## Background cron (automatic)

The container runs a background loop (as `www-data`) that handles the **WebDAV
import every 5 minutes** and the **audit anchor once a day** — no system cron
needed. Log at `/var/lib/tourlocate/webdav-cron.log`.
