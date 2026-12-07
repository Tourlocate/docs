---
title: Reverse proxy et HTTPS
description: Placer Apache avec Let's Encrypt devant le conteneur Tourlocate.
---

Le conteneur ne sert que du HTTP sur le port 80 (à l'intérieur du conteneur). Le
TLS et l'URL publique sont assurés par un reverse proxy placé devant — ici avec
Apache2 en exemple.

## Dans le `docker-compose.yml`

Définissez le **port hôte** sur la valeur vers laquelle votre Apache fait proxy,
et liez-le à `127.0.0.1` pour que le conteneur ne soit joignable de l'extérieur
que via le proxy (pas directement). Cela se fait via la variable d'environnement
**`TOURLOCATE_PORT`** — sans éditer le fichier compose :

```
TOURLOCATE_PORT          = 127.0.0.1:8082
TOURLOCATE_COOKIE_SECURE = true
TOURLOCATE_BASE_URL      = https://votre-url.example.org
TOURLOCATE_PROXY_KEY     = votre-propre-valeur_123
```

`TOURLOCATE_PORT` accepte uniquement le port (`8082`, sur toutes les interfaces)
ou `127.0.0.1:8082` (local uniquement — recommandé derrière le proxy). `BASE_URL`
est la seule valeur vraiment nécessaire pour des liens corrects dans les e-mails
(voir [SMTP](../../administration/smtp/)) ; `COOKIE_SECURE` vaut déjà `true` par
défaut.

## vHost Apache

Dans le `<VirtualHost *:443>` (avec votre certificat Let's Encrypt) :

```apache
ProxyPreserveHost On
ProxyPass        /  http://127.0.0.1:8082/
ProxyPassReverse /  http://127.0.0.1:8082/
RequestHeader set X-Forwarded-Proto "https"
```

- `ProxyPreserveHost On` → l'app voit votre véritable nom d'hôte (pour les liens de partage).
- `X-Forwarded-Proto https` → rend robuste la détection du schéma côté serveur ;
  mod_proxy ne le définit **pas** de lui-même. `X-Forwarded-For` (l'IP cliente
  réelle pour la limitation de débit), en revanche, est ajouté automatiquement
  par mod_proxy.

Modules nécessaires : `a2enmod proxy proxy_http headers`.

## Dépannage

Si le premier accès affiche une **502/503** : le plus souvent le port cible du
proxy est erroné (il doit être exactement la valeur de gauche de `ports:`, ici
`8082`), ou le conteneur est encore dans la `start_period` du healthcheck —
patientez un peu et rechargez.
