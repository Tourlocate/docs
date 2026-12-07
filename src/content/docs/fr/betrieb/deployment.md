---
title: Déploiement (Docker)
description: Mettre en place une instance Tourlocate avec Docker Compose.
---

Le `docker-compose.yml` du dépôt constitue le déploiement complet — collable
aussi directement dans Portainer en tant que stack (Stacks → Add stack → Web
editor). L'image (basée sur `php:8.3-apache`) embarque déjà `php-sqlite3`,
`php-gd`, `php-exif` et `sodium` ; l'application statique tourne automatiquement
dans le même conteneur.

## Configuration requise

Tourlocate est volontairement sobre — pour un usage privé/associatif avec une
poignée d'utilisateurs, le plus petit VPS courant suffit.

| | Minimum | Recommandé |
|---|---|---|
| CPU | 1 vCPU (x86_64 ou arm64) | 2 vCPU |
| RAM | 512 Mo | 1–2 Go (brèves pointes lors du redimensionnement d'images GD) |
| Stockage | ~200 Mo pour l'image/le code | plus la photothèque (~200 Ko/image → ≈ 5000 images/Go) |
| Logiciel | Docker Engine + Compose v2 — ou PHP ≥ 8.1 avec les [extensions bare metal](../ohne-docker/) | Debian/Ubuntu LTS récent + reverse proxy HTTPS |

Navigateurs : Firefox, Chrome/Chromium, Safari (macOS/iOS), DuckDuckGo (Android)
récents. Les fonctions de localisation (position propre, partage en temps réel,
photo sur place) exigent HTTPS.

## Image : construire ou tirer

Il y a deux voies courantes :

- **`build: .` (par défaut, le plus simple) :** Docker construit l'image sur
  votre serveur à partir du dépôt. Aucun accès à un registre nécessaire ;
  reconstruite à chaque déploiement (~1–2 min). Le cas normal pour un projet
  léger auto-hébergé.
- **Tirer une image préconstruite depuis GHCR :** commenter `build: .` dans le
  `docker-compose.yml` et activer la ligne `image:`. Utile si vous voulez épingler
  et revenir à des versions fixes (`:v1.2.0` au lieu de `:latest`).

Le workflow `.github/workflows/docker-image.yml` construit et pousse les tags
`:latest` et `:main-<sha>` à chaque push sur `main`, et en plus l'immuable
`:vX.Y.Z` sur un tag Git `vX.Y.Z`. **Chaque fusion n'est pas une version :**
`:latest` est l'état courant de `main` ; une « version » est volontairement un
tag Git. En production, épinglez soit `:latest` (toujours le plus récent `main`)
**soit** un `:vX.Y.Z` fixe (vous décidez quand changer, et pouvez revenir en
arrière).

:::note[Une seule fois]
Après le premier passage de la CI, passer le paquet GHCR en **public** (GitHub →
dépôt → Packages → Package settings → Change visibility) pour que Portainer puisse
le tirer sans identifiants. Dans Portainer, exécuter le stack via « Repository »
(directement depuis Git) ou l'éditeur web ; « Re-pull image and redeploy » récupère
l'état voulu. Le volume de données est préservé.
:::

## Variables d'environnement

Toutes les variables `TOURLOCATE_*` ont des valeurs par défaut — vous ne définissez
que ce dont vous avez besoin (dans Portainer sous « Environment variables » ou
dans un `.env`).

| Variable | Rôle |
|---|---|
| `TOURLOCATE_PORT` | Port hôte publié (défaut `8080`). Aussi `127.0.0.1:8082` (local uniquement, derrière un proxy). |
| `TOURLOCATE_COOKIE_SECURE` | `true` si HTTPS est devant (défaut). `false` seulement pour des tests sans TLS. |
| `TOURLOCATE_BASE_URL` | URL publique, p. ex. `https://tour.example.org` — pour les liens dans les e-mails. |
| `TOURLOCATE_PROXY_KEY` | Votre propre clé pour le proxy WebDAV de l'app statique (seulement `[A-Za-z0-9._-]`). |
| `TOURLOCATE_SMTP_*` | Envoi d'e-mails — voir [SMTP](../../administration/smtp/). Facultatif. |
| `TOURLOCATE_AUDIT_ANCHOR_EMAIL` | Destinataire de l'ancre d'audit quotidienne — voir [journal d'audit](../../administration/audit-anker/). Facultatif. |
| `TOURLOCATE_ADMIN_USERNAME`/`_EMAIL`/`_PASSWORD` | Créer le premier admin au démarrage (sinon la configuration GUI au premier accès). Facultatif. |

## Volume

Le volume nommé `tourlocate_data` (monté sous `/var/lib/tourlocate`, hors de la
racine web) contient la **base SQLite, toutes les images et la clé de
chiffrement générée automatiquement** (`config.php`).

:::danger[Ne pas supprimer]
Si le volume est supprimé, les comptes, présentations et mots de passe WebDAV
chiffrés sont perdus. Pour une vraie séparation physique du disque hôte, utilisez
un bind mount vers une partition dédiée (ligne d'exemple dans le
`docker-compose.yml`).
:::

## Premier démarrage

1. Ouvrir la connexion (`/app/`) via votre URL et enregistrer un compte.
2. Faire de ce compte un admin dans le conteneur :

   ```bash
   docker exec -it <container> php /var/www/html/app/make-admin.php vous@mail.com
   ```

Ensuite, la gestion des utilisateurs, la modération et les réglages SMTP sont
disponibles dans l'espace admin.

## Cron en arrière-plan (automatique)

Le conteneur fait tourner une boucle en arrière-plan (en tant que `www-data`) qui
effectue l'**import WebDAV toutes les 5 minutes** et l'**ancre d'audit une fois
par jour** — aucun cron système nécessaire. Journal dans
`/var/lib/tourlocate/webdav-cron.log`.
