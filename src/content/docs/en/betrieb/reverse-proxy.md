---
title: Reverse proxy & HTTPS
description: Put Apache with Let's Encrypt in front of the Tourlocate container.
---

The container serves only HTTP on port 80 (inside the container). TLS and the
public URL are handled by a reverse proxy in front — here using Apache2 as an
example.

## In the `docker-compose.yml`

Set the **host port** to the value your Apache proxies to, and bind it to
`127.0.0.1` so the container is reachable from outside only through the proxy
(not directly). This is done via the environment variable **`TOURLOCATE_PORT`**
— no editing of the compose file needed:

```
TOURLOCATE_PORT          = 127.0.0.1:8082
TOURLOCATE_COOKIE_SECURE = true
TOURLOCATE_BASE_URL      = https://your-url.example.org
TOURLOCATE_PROXY_KEY     = your-own-value_123
```

`TOURLOCATE_PORT` accepts just the port (`8082`, on all interfaces) or
`127.0.0.1:8082` (local only — recommended behind the proxy). `BASE_URL` is the
only thing really needed for correct links in emails (see
[SMTP](../../administration/smtp/)); `COOKIE_SECURE` is already `true` by default.

## Apache vHost

In the `<VirtualHost *:443>` (with your Let's Encrypt certificate):

```apache
ProxyPreserveHost On
ProxyPass        /  http://127.0.0.1:8082/
ProxyPassReverse /  http://127.0.0.1:8082/
RequestHeader set X-Forwarded-Proto "https"
```

- `ProxyPreserveHost On` → the app sees your real hostname (for share links).
- `X-Forwarded-Proto https` → makes scheme detection robust server-side;
  mod_proxy does **not** set it on its own. `X-Forwarded-For` (the real client IP
  for rate limiting), by contrast, is added by mod_proxy automatically.

Required modules: `a2enmod proxy proxy_http headers`.

## Troubleshooting

If the first request shows a **502/503**: usually the proxy target port is wrong
(must be exactly the left value from `ports:`, here `8082`), or the container is
still in the healthcheck's `start_period` — wait briefly and reload.
