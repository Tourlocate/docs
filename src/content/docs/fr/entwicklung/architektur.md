---
title: Architecture
description: Vue d'ensemble des trois parties du projet et où en trouver les détails.
---

## Les trois parties

- **Application statique** (`index.html` + `js/`, modules ES depuis un CDN) — le
  cœur sans build : carte, points, calcul d'itinéraire (OSRM via Leaflet Routing
  Machine), export/import (GeoJSON, GPX, HTML en fichier unique, ZIP). La source
  de vérité est `map.state.pois` ; les marqueurs ne sont que la vue. Détails dans
  `CLAUDE.md`.
- **Version multi-utilisateurs** (`app/`, PHP + SQLite) — connexion/admin/TOTP,
  présentations, envoi, liens de partage (`view.php`), cron d'import WebDAV,
  réinitialisation e-mail/mot de passe, partage de position en temps réel côté
  web (avec enregistrement de trace en option → GPX ou directement en
  présentation). Architecture et modèle de sécurité dans `app/DESIGN.md`.
- **Application Android native** (Capacitor, dépôt `tourlocate-android`) — une
  fine coque qui charge l'application web depuis le serveur ; ajouts natifs :
  service de premier plan pour la position en temps réel (partage/enregistre même
  écran verrouillé), enregistrement dans le dossier Téléchargements, photo vers
  l'album, choix du serveur.

## Conventions

- **Pas de gestionnaire de paquets/bundler** dans l'application statique ;
  bibliothèques épinglées par version exacte dans les URL de CDN.
- **Multilingue (de/en/fr/es) :** JS via `js/map-i18n.js` (`t()`), PHP via
  `L('de','en')` + dictionnaires `app/api/lang/{fr,es}.php` (texte source
  allemand = clé, manquant → repli en allemand). Chaque nouvelle chaîne d'UI
  passe par ce mécanisme.
- **Textes d'UI et commentaires de code en allemand.**

:::note[Sources faisant foi]
Cette page est une vue d'ensemble. Les détails contraignants et maintenus se
trouvent dans `CLAUDE.md` (application statique) et `app/DESIGN.md` (modèle de
sécurité multi-utilisateurs) dans le dépôt principal.
:::
