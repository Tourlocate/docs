---
title: Services et itinéraires
description: Activer et configurer les services optionnels (moteurs d’itinéraire, Overpass, photos de rue) dans l’espace d’administration.
---

La version utilisateur propose plusieurs **services optionnels** que vous activez
individuellement dans l’espace d’administration, sous **« Services/Intégrations »**.
Ils sont désactivés par défaut ; seul ce que vous activez apparaît dans l’éditeur.
Tous puisent dans des sources libres (OpenStreetMap, Wikipédia, etc.).

## Itinéraire (route)

Le type de liaison **« Itinéraire »** calcule un vrai tracé via un moteur
d’itinéraire. Par défaut, c’est la **démo FOSSGIS OSRM** (sans clé) — le calcul
fonctionne immédiatement, sans configuration.

Sous **« Itinéraire (route) »**, vous pouvez changer de moteur :

- **Serveur OSRM propre** — URL de base, p. ex.
  `https://host/routed-{profile}/route/v1` (`{profile}` est remplacé par
  `car`/`bike`/`foot`).
- **GraphHopper** — URL de base avant `/route` (p. ex.
  `https://graphhopper.com/api/1`) + clé API.
- **Valhalla** — URL de base avant `/route`.
- **Aucun itinéraire** — masque l’option « Itinéraire ».

:::tip[Protéger la clé GraphHopper]
Activez **« Utiliser le proxy serveur pour la clé »**. GraphHopper passe alors
par `app/api/route.php` et la clé reste **côté serveur** — elle n’est pas dans le
source de l’éditeur. Sans proxy, une clé saisie ici serait visible dans le
navigateur.
:::

Vérifiez vous-même la **licence / l’usage équitable** de chaque moteur. La démo
FOSSGIS et l’offre gratuite de GraphHopper sont à débit limité.

## Itinéraire par tronçons (automatique)

Rien à configurer ici — cela fonctionne en arrière-plan : le tracé est calculé
**par tronçon** (d’un point à l’autre) et mis en cache. Avantages :

- Lorsque vous déplacez ou ajoutez un point, seuls les **tronçons adjacents**
  sont recalculés — pas tout le parcours.
- La **limite de 5 points** de l’offre gratuite de GraphHopper n’a plus
  d’importance (chaque requête n’a que deux points).
- En mode proxy, le serveur met en cache les réponses réussies (`route_cache`,
  30 jours) **entre les utilisateurs** → moins d’appels d’API.
- L’éditeur enregistre la géométrie du tracé avec la présentation : en la
  rouvrant, rien n’est recalculé (tant que moteur/profil restent identiques).

## Itinéraire hybride (région + repli)

Si vous exploitez **votre propre serveur d’itinéraire pour une seule région**
(p. ex. un département), vous pouvez le combiner avec un **moteur de repli
mondial**. Sous **« Routage hybride (région + repli) »** :

1. Saisissez la **zone de couverture** sous forme de rectangle englobant
   (nord/sud/est/ouest). Un tronçon utilise le moteur principal (choisi ci-dessus)
   uniquement si **ses deux extrémités sont à l’intérieur** ; tous les autres
   tronçons passent au moteur de repli. Les quatre champs vides = **pas** d’hybride.
2. Choisissez le **moteur de repli** (par défaut FOSSGIS OSRM, OSRM propre,
   GraphHopper ou Valhalla) + URL/clé si nécessaire.

:::note
Le repli fonctionne **sans** le proxy serveur — une clé GraphHopper de repli
serait visible dans le source de l’éditeur. Le repli habituel (et recommandé) est
le **moteur FOSSGIS OSRM par défaut** (sans clé, mondial).
:::

## Lieux à proximité (Overpass)

Overpass interroge la **base de données OpenStreetMap** et trouve des
lieux/objets par catégorie ou tag (musées, points de vue, défibrillateurs …) que
l’on peut reprendre comme points. Activez-le sous **« Lieux à proximité (OSM) »**
et saisissez éventuellement un **point d’accès**.

:::caution[Point d’accès propre recommandé]
L’instance publique `overpass-api.de` est souvent surchargée (erreur
« indisponible »/502). Pour un fonctionnement fiable, installez votre propre
serveur Overpass (p. ex. l’image Docker `wiktorn/overpass-api` avec un extrait
OSM régional) et saisissez son URL ici. Le point d’accès doit autoriser **CORS**
(la requête part directement du navigateur).
:::

## Photos de rue et Wikipédia

- **Panoramax** (sans clé, CC-BY-SA) et éventuellement **Mapillary** (jeton
  requis, affichage en direct uniquement) fournissent des couches de carte
  activables avec des marqueurs appareil photo. Activez sous « Photos de rue ».
- **Wikipédia/Commons à proximité** est sans clé et toujours disponible — trouvez
  des articles/photos dans la fiche du point et reprenez-les comme lien ou image
  (avec mention de source/licence).

Les **fonds de carte** optionnels (topo, satellite) proposés par l’éditeur se
règlent également dans la section « Services/Intégrations ».
