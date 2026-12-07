---
title: Démarrage rapide avec Portainer (pas à pas)
description: Mettre en place une nouvelle instance sur votre domaine dans Portainer — via build Git ou image préconstruite.
---

Ce guide fait tourner une **nouvelle instance** sur votre propre (sous-)domaine —
avec [Portainer](https://www.portainer.io/). Il y a deux voies ; choisissez-en
une :

- **[Variante A — construire depuis Git](#variante-a--construire-depuis-git-repository) :**
  Portainer construit l'image sur votre serveur. Rien d'autre à configurer,
  toujours l'état courant.
- **[Variante B — coller une image préconstruite](#variante-b--coller-une-image-préconstruite-web-editor) :**
  vous collez un modèle `compose` prêt à l'emploi et ajustez quelques valeurs. Pas
  de build serveur, versions fixes épinglables — mais nécessite une fois une image
  GHCR publique.

## Prérequis (les deux variantes)

- Un serveur avec **Docker** et **Portainer**.
- Un **domaine/sous-domaine** dont le DNS pointe déjà vers ce serveur (p. ex.
  `tour.example.org` → IP du serveur).
- Un **reverse proxy avec HTTPS** (Apache, nginx, Caddy, Traefik). La terminaison
  TLS n'est pas faite par le conteneur — voir [Reverse proxy et HTTPS](../reverse-proxy/).
  Pour un premier test, cela marche aussi sans (alors `TOURLOCATE_COOKIE_SECURE=false`).

---

## Variante A — construire depuis Git (Repository)

Dans Portainer : **Stacks → Add stack**, nom p. ex. `tourlocate`, choisir la
méthode de build **« Repository »** :

| Champ | Valeur |
|---|---|
| Repository URL | `https://github.com/Tourlocate/tourlocate` |
| Repository reference | `refs/heads/main` |
| Compose path | `docker-compose.yml` |

En dessous, sous **« Environment variables » → « Add environment variable »**,
définissez (seulement ce dont vous avez besoin — tout le reste a des valeurs par
défaut) :

| Nom | Valeur |
|---|---|
| `TOURLOCATE_BASE_URL` | `https://tour.example.org` (votre domaine) |
| `TOURLOCATE_PORT` | `127.0.0.1:8082` (port pour le reverse proxy ; `127.0.0.1` = local uniquement) |
| `TOURLOCATE_COOKIE_SECURE` | `true` (avec HTTPS devant ; `false` seulement pour un test sans TLS) |
| `TOURLOCATE_PROXY_KEY` | votre propre valeur, p. ex. `macle_123` |

Puis **« Deploy the stack »** en bas — Portainer clone le dépôt et **construit**
l'image (quelques minutes la première fois).

:::note[Pourquoi « Repository » ici et pas l'éditeur web ?]
Pour **construire depuis le code source** (`build: .`), Docker a besoin des
fichiers du dépôt comme contexte de build — seule la méthode Repository les
fournit. L'éditeur web (coller du YAML) est utilisé par la **Variante B** avec une
image préconstruite.
:::

---

## Variante B — coller une image préconstruite (Web editor)

Ici, une **image préconstruite par la CI depuis GHCR** est tirée au lieu d'être
construite.

**Une seule fois :** le paquet GHCR doit être **public** (GitHub → dépôt →
Packages → Package settings → Change visibility) pour que Portainer puisse le
tirer sans identifiants.

Puis dans Portainer : **Stacks → Add stack**, nom p. ex. `tourlocate`, méthode de
build **« Web editor »**, et collez le modèle suivant. Seules les lignes marquées
`# ←` sont à ajuster :

```yaml
services:
  tourlocate:
    image: ghcr.io/tourlocate/tourlocate:latest   # :latest = état le plus récent ; sinon épingler :vX.Y.Z
    restart: unless-stopped
    ports:
      # ← Port vers lequel pointe votre reverse proxy. Le "127.0.0.1:" lie en
      #    local uniquement (recommandé si le proxy tourne sur le MÊME hôte). Si le
      #    proxy tourne sur un AUTRE hôte, ou pour un accès direct sans proxy,
      #    retirer le "127.0.0.1:" → juste "8082:80".
      - "127.0.0.1:8082:80"
    environment:
      TOURLOCATE_BASE_URL: "https://tour.example.org"   # ← VOTRE domaine (pour les liens dans les e-mails)
      TOURLOCATE_COOKIE_SECURE: "true"                  # ← "false" seulement pour un test SANS HTTPS devant
      TOURLOCATE_PROXY_KEY: "macle_123"                 # ← votre propre valeur, seulement A–Z a–z 0–9 . _ -
      # Facultatif — envoi d'e-mails (sinon « mot de passe oublié » inactif). Plus
      # pratique aussi plus tard dans l'espace admin ; là le mot de passe est chiffré.
      # TOURLOCATE_SMTP_HOST: "smtp.example.org"
      # TOURLOCATE_SMTP_USER: "postbox@example.org"
      # TOURLOCATE_SMTP_PASS: "SECRET"
      # TOURLOCATE_SMTP_FROM: "noreply@example.org"
      # Facultatif — ancre d'audit quotidienne vers une adresse hors site :
      # TOURLOCATE_AUDIT_ANCHOR_EMAIL: "audit-archive@autre-fournisseur.net"
      # Facultatif — créer le premier admin automatiquement (sinon configuration GUI
      # au premier accès). Retirer/changer le mot de passe ensuite de préférence :
      # TOURLOCATE_ADMIN_USERNAME: "chef"
      # TOURLOCATE_ADMIN_EMAIL: "chef@example.org"
      # TOURLOCATE_ADMIN_PASSWORD: "unMotDePasseSur123"
    volumes:
      - tourlocate_data:/var/lib/tourlocate         # BD + images + clé — NE PAS supprimer
    # Protection de l'hôte si le conteneur consomme des ressources de façon incontrôlée :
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

Puis **« Deploy the stack »** en bas.

:::tip[Pour un test rapide sans reverse proxy]
Dans le modèle, changez `"127.0.0.1:8082:80"` → `"8082:80"` et mettez
`TOURLOCATE_COOKIE_SECURE` à `"false"` — l'app est alors joignable directement à
`http://IP-DU-SERVEUR:8082/`. **Pas** pour un usage permanent (pas de HTTPS).
:::

---

## Ensuite (les deux variantes)

### Faire pointer le reverse proxy vers le port

Configurez le reverse proxy pour que votre domaine pointe vers le port choisi
(ici `127.0.0.1:8082`). Directives pour Apache : [Reverse proxy et HTTPS](../reverse-proxy/).

### Premier compte admin

Au **tout premier accès** à votre domaine (`/app/`), un **formulaire de
configuration** apparaît automatiquement : saisissez nom d'utilisateur, e-mail et
mot de passe — ce compte devient immédiatement administrateur. Le formulaire
disparaît ensuite définitivement.

**En variante (automatisé) :** créer l'admin dès le démarrage du conteneur — en
définissant les variables d'environnement `TOURLOCATE_ADMIN_USERNAME`,
`TOURLOCATE_ADMIN_EMAIL` et `TOURLOCATE_ADMIN_PASSWORD`. N'a d'effet qu'au premier
démarrage (tant qu'aucun admin n'existe). Le mot de passe est alors visible dans
la configuration du stack — à retirer ou changer dans le compte ensuite de
préférence.

:::note[Ou classiquement en CLI]
Toujours possible aussi : s'inscrire, puis dans la console du conteneur
(**Containers → `tourlocate…` → « Console » → « Connect »**)
`php app/make-admin.php vous@mail.com`.
:::

### Mettre à jour

Ouvrir le stack dans Portainer → **« Pull and redeploy »** (Variante B : tire la
nouvelle image ; Variante A : reconstruit depuis Git). Le **volume
`tourlocate_data` est préservé** — comptes, présentations et clés sont toujours là
après la mise à jour.
