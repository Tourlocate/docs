---
title: Sauvegardes
description: Sauvegarder le volume de données et répéter une restauration.
---

Tout ce qui compte se trouve dans le volume `tourlocate_data`
(`/var/lib/tourlocate`) : la base SQLite, toutes les images et la clé de
chiffrement (`config.php`). Une sauvegarde de ce volume suffit.

## Sauvegarder de façon cohérente

Ne **pas** simplement copier le fichier SQLite pendant l'exploitation (le WAL
peut être en pleine écriture). Prenez plutôt un instantané cohérent :

```bash
docker exec <container> \
  sqlite3 /var/lib/tourlocate/tourlocate.sqlite \
  ".backup '/var/lib/tourlocate/backup.sqlite'"
```

Sauvegardez ensuite `backup.sqlite` **plus le dossier d'envoi `bilder/`** et
`config.php` depuis le volume. Pour une réplication continue,
[Litestream](https://litestream.io/) convient bien (diffuse la base SQLite vers
S3 ou similaire).

:::danger[Sauvegarder aussi la clé]
Sans `config.php` (la `secret_key_hex`), les mots de passe d'application WebDAV
stockés ne sont plus déchiffrables. La clé a sa place dans la sauvegarde — mais
conservez-la séparément/protégée.
:::

## Répéter la restauration

Une sauvegarde n'en est une qu'une fois la restauration testée : remplir un
volume à partir de la sauvegarde, démarrer le stack, se connecter, ouvrir une
présentation avec une image.

## Les exports comme deuxième niveau

Les utilisateurs peuvent (et devraient) exporter en plus eux-mêmes les parcours
importants en **GeoJSON** ou **ZIP** — le serveur ne garantit aucune conservation
durable.
