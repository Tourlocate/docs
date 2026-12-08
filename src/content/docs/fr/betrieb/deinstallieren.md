---
title: Désinstaller / supprimer entièrement
description: Supprimer une instance, base de données comprise.
---

Tout ce qui compte se trouve dans **un seul** volume Docker nommé
(`tourlocate_data`) : la base SQLite, toutes les images **et** la clé de
chiffrement (`config.php`). « Supprimer entièrement » signifie donc : **retirer
le conteneur/stack *et* le volume** — supprimer le stack seul ne suffit pas, le
volume y survit volontairement.

:::danger[Irréversible]
Supprimer le volume retire définitivement les comptes, présentations, images et
la clé. Si vous pourriez encore en avoir besoin, faites d'abord une
[sauvegarde](../backups/).
:::

## Dans Portainer

1. **Stacks** → votre stack (`tourlocate`) → **Remove**. Cela retire les
   conteneurs et le réseau, mais en général **pas** le volume.
2. **Volumes** → trouver le volume — il s'appelle le plus souvent
   **`<nom-du-stack>_tourlocate_data`** (Portainer préfixe le nom du stack) →
   **Remove**.

Après cela, tout est vraiment parti.

## En ligne de commande

Dans le répertoire contenant le `docker-compose.yml` :

```bash
docker compose down -v
```

Le **`-v`** est décisif — il supprime aussi les volumes déclarés dans le compose.
`docker compose down` **sans** `-v` conserve la base de données.

Ciblé par volume :

```bash
docker volume ls | grep tourlocate        # trouver le nom
docker volume rm <nom-du-stack>_tourlocate_data
```

En option, retirer l'image :

```bash
docker image rm ghcr.io/tourlocate/tourlocate:latest   # ou l'image construite localement
```

## Cas particuliers

- **Bind mount au lieu d'un volume** (si vous aviez pointé `… :/var/lib/tourlocate`
  vers votre propre chemin) : `docker compose down -v` ne supprime **pas** ce
  dossier — retirez-le vous-même, p. ex. `sudo rm -rf /mnt/tourlocate-data`.
- **Bare metal (sans Docker) :** supprimez simplement le répertoire de données
  `app/data/` (BD + envois + `config.php`).
- **Reverse proxy et DNS** vivent hors de Docker : désactivez le vHost
  (`a2dissite …`, puis `systemctl reload apache2`), et retirez le certificat
  Let's Encrypt et l'enregistrement DNS s'ils ne servent plus.
