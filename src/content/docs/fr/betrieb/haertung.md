---
title: Durcissement et limites
description: Limites de ressources, limites PHP et montée en charge en multi-utilisateurs.
---

Tourlocate est volontairement sobre (SQLite au lieu d'un serveur de base, pas
d'étape de build, aucun service en arrière-plan hormis la boucle cron). Pour un
usage scolaire/associatif avec plusieurs centaines d'utilisateurs, le plus petit
VPS courant suffit.

## Déjà en place (dans `docker-compose.yml` / l'image)

- **Limites de ressources** protégeant l'hôte si le conteneur consomme des
  ressources de façon incontrôlée : `mem_limit` (défaut 1 Go), `cpus` (2),
  `pids_limit` (512), `security_opt: no-new-privileges`. Redéfinissables par ENV.
- **Journaux du conteneur** plafonnés (`json-file`, 10 Mo × 3).
- **Healthcheck** → Docker/Portainer redémarre un Apache figé.
- **SQLite :** `PRAGMA journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`
  (pas de « database is locked » immédiat en accès concurrent).
- **Limites PHP** dans `docker/php-hardening.ini` ; `MaxRequestWorkers` d'Apache
  choisi pour que `workers × memory_limit < RAM du conteneur`.

## Isoler le disque

Par défaut, le volume nommé réside sur le disque racine de l'hôte. Pour une vraie
séparation physique (afin qu'un disque de données plein ne puisse pas mettre
l'hôte à genoux), utilisez un **bind mount vers une partition dédiée** — la ligne
commentée dans le `docker-compose.yml`. La
[limite de photos par présentation](#limites) y contribue également.

## Montée en charge (évaluation)

**SQLite suffit** pour plusieurs centaines de comptes. Le goulot d'étranglement
n'est pas le nombre d'utilisateurs mais les **écrivains** concurrents (un seul
écrivain ; avec WAL, lecteurs et écrivains ne se bloquent pas). Gourmand en
écriture : partage de position en temps réel (un peu plus avec l'enregistrement
de trace — anti-rebond, plafond par session), envoi de photos, enregistrement
automatique de l'éditeur. Un vrai serveur de base (Postgres/MySQL) ne se justifie
qu'avec des milliers d'écrivains très actifs en permanence et simultanément — et
coûte la simplicité de la sauvegarde en un seul fichier. D'ici là, restez sur
SQLite.

## Limites

**Max. de photos par présentation :** configurable par l'admin (Espace admin →
« Limites »), défaut 500 (≈ 100 Mo à ~200 Ko/image). S'applique à l'envoi **et** à
l'import cloud.
