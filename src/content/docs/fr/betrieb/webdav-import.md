---
title: Import WebDAV/cloud
description: Transformer automatiquement en points les photos d'un dossier WebDAV/Nextcloud.
---

Un dossier WebDAV/Nextcloud associé à une présentation est analysé comme source
d'images : les nouvelles photos y sont automatiquement ajoutées comme points —
position d'après les **données GPS EXIF**, ordre par date de prise de vue.

## Comportement et limites

- **Récupération automatique (cron) :** par défaut **toutes les 5 minutes**, au
  plus **20 nouvelles images par passage et par connexion** (un grand dossier est
  rapatrié sur plusieurs passages).
- **Une seule fois par photo :** chaque photo du cloud est importée comme point
  exactement une fois. Si le point est supprimé, il reste supprimé — ni le cron ni
  **« Récupérer maintenant »** ne le ramènent (sinon les photos retirées
  reviendraient sans cesse). Pour la récupérer : via **« Importer des photos »**
  ou, pour la configuration, le bouton **« Relire les éléments supprimés »** dans
  l'éditeur.
- **« Récupérer maintenant » (manuel) :** déclenche l'import immédiatement (par
  lots de 10 jusqu'à épuisement du dossier) ; se comporte sinon comme le cron.
  L'état de l'éditeur est enregistré au préalable.
- **Photos GPS uniquement, JPEG uniquement :** les images sans GPS sont ignorées ;
  le serveur ne sait pas décoder le HEIC (le HEIC passe par la voie navigateur
  « Importer des photos »). **Pas de sous-dossiers** (profondeur 1 seulement).
- **Limites :** max. **30 Mo par fichier** (délai de 20 s par récupération), max.
  **500 images par présentation**
  ([`max_images_per_presentation`](../haertung/#limites)). Chaque image est
  réduite côté serveur à **~200 Ko** et débarrassée de ses métadonnées
  (position/date vont dans la base de données).

## Mot de passe d'application

Dans le cloud (p. ex. Nextcloud : Paramètres → Sécurité), créez un **mot de passe
d'application** et renseignez-le dans l'éditeur — **jamais** le mot de passe du
compte. Il est stocké chiffré sur le serveur (sodium) mais doit rester
déchiffrable pour le cron ; un mot de passe d'application peut être révoqué
individuellement. Avec la 2FA sur le compte cloud, un mot de passe d'application
est de toute façon obligatoire.

## App statique : `webdav-proxy.php`

L'application **statique** (sans comptes) a son propre import WebDAV basé sur un
proxy. Pour des raisons de sécurité (CORS), les navigateurs ne peuvent pas
contacter directement un serveur WebDAV tiers ; `webdav-proxy.php` relaie la
requête côté serveur.

- Nécessite **PHP avec `php-curl`** et doit se trouver dans le même répertoire que
  `index.html`.
- La `PROXY_KEY` présente à la fois dans `webdav-proxy.php` **et**
  `js/map-config.js` devrait être remplacée par votre propre valeur aléatoire dans
  les deux fichiers avant une mise en production.
- L'image Docker inclut déjà `php-curl` — le proxy y fonctionne sans configuration
  supplémentaire.
