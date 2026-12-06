---
title: Reverse-Proxy & HTTPS
description: Apache mit Let's Encrypt vor den Tourlocate-Container hängen.
---

Der Container liefert nur HTTP auf Port 80 (im Container). TLS und die
öffentliche URL übernimmt ein Reverse-Proxy davor — hier am Beispiel Apache2.

## In der `docker-compose.yml`

Den **Host-Port** auf den Wert legen, zu dem dein Apache proxyt, und auf
`127.0.0.1` binden, damit der Container von außen nur über den Proxy erreichbar
ist (nicht direkt):

```yaml
    ports:
      - "127.0.0.1:8082:80"
    environment:
      TOURLOCATE_COOKIE_SECURE: "true"
      TOURLOCATE_BASE_URL: "https://deine-url.example.org"
      TOURLOCATE_PROXY_KEY: "ein-eigener-wert_123"
```

`BASE_URL` ist das Einzige, das für korrekte Links in E-Mails wirklich nötig
ist (siehe [SMTP](../../administration/smtp/)); `COOKIE_SECURE: "true"` ist
bereits der Default.

## Apache-vHost

Im `<VirtualHost *:443>` (mit deinem Let's-Encrypt-Zertifikat):

```apache
ProxyPreserveHost On
ProxyPass        /  http://127.0.0.1:8082/
ProxyPassReverse /  http://127.0.0.1:8082/
RequestHeader set X-Forwarded-Proto "https"
```

- `ProxyPreserveHost On` → die App sieht deinen echten Hostnamen (für Share-Links).
- `X-Forwarded-Proto https` → macht die Scheme-Erkennung serverseitig robust;
  mod_proxy setzt das **nicht** von allein. `X-Forwarded-For` (reale Client-IP
  fürs Rate-Limit) hängt mod_proxy dagegen automatisch an.

Nötige Module: `a2enmod proxy proxy_http headers`.

## Fehlersuche

Zeigt der erste Aufruf einen **502/503**: meist stimmt der Proxy-Zielport nicht
(muss exakt der linke Wert aus `ports:` sein, hier `8082`), oder der Container
ist noch im `start_period` des Healthchecks — kurz warten und neu laden.
