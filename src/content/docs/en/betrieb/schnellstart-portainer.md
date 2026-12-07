---
title: Quickstart with Portainer (step by step)
description: Set up a new instance on your own domain in Portainer — via Git build or a prebuilt image.
---

This guide gets a **new instance** running on your own (sub)domain — with
[Portainer](https://www.portainer.io/). There are two ways; pick one:

- **[Variant A — build from Git](#variant-a--build-from-git-repository):**
  Portainer builds the image on your server. Nothing else to set up, always the
  current state.
- **[Variant B — paste a prebuilt image](#variant-b--paste-a-prebuilt-image-web-editor):**
  You paste a ready-made `compose` template and adjust a few values. No server
  build, fixed versions pinnable — but needs a public GHCR image once.

## Requirements (both variants)

- A server with **Docker** and **Portainer**.
- A **domain/subdomain** whose DNS already points at this server (e.g.
  `tour.example.org` → server IP).
- A **reverse proxy with HTTPS** (Apache, nginx, Caddy, Traefik). TLS termination
  is not done by the container — see [Reverse proxy & HTTPS](../reverse-proxy/).
  For a first test it also works without (then `TOURLOCATE_COOKIE_SECURE=false`).

---

## Variant A — build from Git (Repository)

In Portainer: **Stacks → Add stack**, name e.g. `tourlocate`, choose build method
**“Repository”**:

| Field | Value |
|---|---|
| Repository URL | `https://github.com/Tourlocate/tourlocate` |
| Repository reference | `refs/heads/main` |
| Compose path | `docker-compose.yml` |

Below, under **“Environment variables” → “Add environment variable”**, set (only
what you need — everything else has defaults):

| Name | Value |
|---|---|
| `TOURLOCATE_BASE_URL` | `https://tour.example.org` (your domain) |
| `TOURLOCATE_PORT` | `127.0.0.1:8082` (port for the reverse proxy; `127.0.0.1` = local only) |
| `TOURLOCATE_COOKIE_SECURE` | `true` (with HTTPS in front; `false` only for a test without TLS) |
| `TOURLOCATE_PROXY_KEY` | your own value, e.g. `mykey_123` |

Then **“Deploy the stack”** at the bottom — Portainer clones the repo and
**builds** the image (a few minutes the first time).

:::note[Why “Repository” here and not the web editor?]
To **build from source** (`build: .`), Docker needs the repo files as the build
context — only the Repository method provides them. The web editor (pasting YAML)
is used by **Variant B** with a prebuilt image.
:::

---

## Variant B — paste a prebuilt image (Web editor)

Here a **CI-prebuilt image from GHCR** is pulled instead of building.

**One-time:** the GHCR package must be **public** (GitHub → repo → Packages →
Package settings → Change visibility) so Portainer can pull it without
credentials.

Then in Portainer: **Stacks → Add stack**, name e.g. `tourlocate`, build method
**“Web editor”**, and paste the following template. Only the lines marked with
`# ←` need adjusting:

```yaml
services:
  tourlocate:
    image: ghcr.io/tourlocate/tourlocate:latest   # :latest = newest state; alternatively pin :vX.Y.Z
    restart: unless-stopped
    ports:
      # ← Port your reverse proxy points to. The "127.0.0.1:" binds local only
      #    (recommended if the proxy runs on the SAME host). If the proxy runs on
      #    a DIFFERENT host, or you want direct access without a proxy, remove the
      #    "127.0.0.1:" → just "8082:80".
      - "127.0.0.1:8082:80"
    environment:
      TOURLOCATE_BASE_URL: "https://tour.example.org"   # ← YOUR domain (for links in emails)
      TOURLOCATE_COOKIE_SECURE: "true"                  # ← "false" only for a test WITHOUT HTTPS in front
      TOURLOCATE_PROXY_KEY: "mykey_123"                 # ← your own value, only A–Z a–z 0–9 . _ -
      # Optional — email sending (otherwise "forgot password" is inactive). Also
      # more convenient later in the admin area; there the password is encrypted.
      # TOURLOCATE_SMTP_HOST: "smtp.example.org"
      # TOURLOCATE_SMTP_USER: "postbox@example.org"
      # TOURLOCATE_SMTP_PASS: "SECRET"
      # TOURLOCATE_SMTP_FROM: "noreply@example.org"
      # Optional — daily audit anchor to an off-site address:
      # TOURLOCATE_AUDIT_ANCHOR_EMAIL: "audit-archive@other-provider.net"
      # Optional — create the first admin automatically (otherwise GUI setup on
      # first visit). Best remove/change the password afterwards:
      # TOURLOCATE_ADMIN_USERNAME: "chief"
      # TOURLOCATE_ADMIN_EMAIL: "chief@example.org"
      # TOURLOCATE_ADMIN_PASSWORD: "aSecurePassword123"
    volumes:
      - tourlocate_data:/var/lib/tourlocate         # DB + images + key — DO NOT delete
    # Host protection in case the container consumes resources uncontrollably:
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

Then **“Deploy the stack”** at the bottom.

:::tip[For a quick test without a reverse proxy]
In the template change `"127.0.0.1:8082:80"` → `"8082:80"` and set
`TOURLOCATE_COOKIE_SECURE` to `"false"` — then the app is reachable directly at
`http://SERVER-IP:8082/`. **Not** for permanent operation (no HTTPS).
:::

---

## Afterwards (both variants)

### Point the reverse proxy at the port

Configure the reverse proxy so your domain points at the chosen port (here
`127.0.0.1:8082`). Directives for Apache: [Reverse proxy & HTTPS](../reverse-proxy/).

### First admin account

On the **very first visit** to your domain (`/app/`) a **setup form** appears
automatically: enter username, email and password — this account becomes an
administrator immediately. The form then disappears permanently.

**Alternatively (automated):** create the admin already at container startup — by
setting the environment variables `TOURLOCATE_ADMIN_USERNAME`,
`TOURLOCATE_ADMIN_EMAIL` and `TOURLOCATE_ADMIN_PASSWORD`. Only takes effect on the
first start (while no admin exists yet). The password is then visible in the
stack configuration — best remove it or change it in the account afterwards.

:::note[Or classically via CLI]
Still possible too: register, then in the container console
(**Containers → `tourlocate…` → “Console” → “Connect”**)
`php app/make-admin.php you@mail.com`.
:::

### Updating

Open the stack in Portainer → **“Pull and redeploy”** (Variant B: pulls the new
image; Variant A: rebuilds from Git). The **volume `tourlocate_data` is
preserved** — accounts, presentations and keys are still there after the update.
