---
title: Services et itinéraires
description: Activer et configurer les services optionnels (moteurs d’itinéraire, Overpass, photos de rue) dans l’espace d’administration.
---

La version utilisateur propose plusieurs **services optionnels** que vous activez
individuellement dans l’espace d’administration, sous **« Services/Intégrations »**.
Ils sont désactivés par défaut ; seul ce que vous activez apparaît dans l’éditeur.
Tous puisent dans des sources libres de l’**écosystème OpenStreetMap**
(OpenStreetMap, Wikipédia, Panoramax, etc.) — une ressource formidable, maintenue
par la communauté, qui vit de la participation et de l’auto-hébergement. Héberger
votre **propre instance** (OSRM, Overpass, tuiles vectorielles …) est généralement
la solution la plus fiable et la plus équitable, et soulage les serveurs de
démonstration publics.

:::danger[Licences & usage équitable — sans garantie]
Toutes les informations de licence, d’attribution et d’usage équitable de cette
documentation **et** de l’espace d’administration ne sont qu’une **orientation
indicative, sans aucune garantie**. Elles peuvent être incomplètes ou obsolètes,
et les conditions des fournisseurs peuvent changer à tout moment. **En tant
qu’exploitant, vous êtes seul responsable** de vérifier **vous-même** les
conditions d’utilisation, licences et limites d’usage équitable/débit de chaque
source avant de l’utiliser — y compris si l’intégration dans des fichiers exportés
(GeoJSON/GPX/HTML/ZIP) est autorisée pour votre cas. Tourlocate n’assume **aucune
responsabilité** à cet égard.
:::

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

### Configurer GraphHopper (pas à pas)

Après avoir créé un [compte GraphHopper](https://www.graphhopper.com/), la clé
d’API se trouve dans le tableau de bord GraphHopper. Dans l’espace d’administration
Tourlocate, sous **« Services/Intégrations » → « Routing (itinéraire routier) »** :

1. Passer le **moteur (Engine)** de « Standard (démo FOSSGIS-OSRM) » à
   **« GraphHopper »**.
2. Saisir l’**URL de base** : `https://graphhopper.com/api/1`
   (la base **avant** `/route`, sans `/route` à la fin).
3. Coller la **clé d’API** de votre tableau de bord GraphHopper.
4. Cocher **« Utiliser le proxy serveur pour la clé »** (recommandé — voir ci-dessus).
5. **Enregistrer**. Dans l’éditeur, créer un parcours avec le mode de liaison
   **« Route »** ; après l’enregistrement, **recharger** le navigateur de force
   (Ctrl/Cmd + Maj + R) pour charger la nouvelle configuration.

![Espace d’administration : routing réglé sur GraphHopper — moteur « GraphHopper », URL de base https://graphhopper.com/api/1, clé d’API et proxy serveur activé.](../../../../assets/graphhopper-admin.png)

:::danger[Erreur fréquente : le moteur reste sur « Standard »]
Il ne suffit **pas** de saisir seulement l’URL et la clé. Tant que le **moteur**
est réglé sur « Standard (démo FOSSGIS-OSRM) », l’application continue de router
via **OSRM** et ignore vos paramètres GraphHopper — le tableau de bord GraphHopper
affiche alors **0 requête/crédit**. Réglez d’abord le **moteur** sur « GraphHopper ».
:::

Vous pouvez vérifier que cela fonctionne dans le tableau de bord GraphHopper sous
**Analytics/Usage** : après quelques calculs d’itinéraire, le nombre de requêtes
augmente. (**Chaque requête** compte — selon la taille de bloc, une requête couvre
plusieurs tronçons, voir ci-dessous.)

## Itinéraire par tronçons & regroupement (automatique)

Rien à configurer ici — cela fonctionne en arrière-plan. Le tracé est calculé
**par tronçon** (d’un point à l’autre), mis en cache et interrogé **par lots** :

- Lorsque vous déplacez ou ajoutez un point, seuls les **tronçons adjacents**
  sont recalculés — pas tout le parcours.
- Plusieurs tronçons consécutifs non encore enregistrés sont **regroupés en une
  seule requête multipoint**, puis la réponse est redécoupée par tronçon. Ainsi,
  le **premier calcul complet ne coûte qu’une fraction des requêtes** (au lieu
  d’une par tronçon), tandis que l’édition reste économique.
- En mode proxy, le serveur met en cache les réponses réussies (`route_cache`,
  30 jours) **entre les utilisateurs** → moins d’appels d’API.
- L’éditeur enregistre la géométrie du tracé avec la présentation : en la
  rouvrant, rien n’est recalculé (tant que moteur/profil restent identiques).

### Taille de bloc (regroupement des requêtes)

Le nombre de tronçons placés dans **une** requête est réglé par **« Max.
waypoints per routing request »**. **Vide = automatique** selon le moteur
(GraphHopper gratuit **5**, votre propre OSRM/Valhalla bien plus).

- **Plus élevé** = moins de requêtes = moins de charge/crédits — idéal lorsque le
  parcours n’est presque plus modifié.
- En revanche, un bloc en échec concerne **plus de tronçons à la fois**.
- **GraphHopper gratuit autorise au maximum 5 points** — n’y saisissez rien de
  plus élevé (les instances propres en tolèrent davantage).

L’édition reste économique dans tous les cas : grâce au redécoupage par tronçon,
même avec une grande taille de bloc, seuls les tronçons **modifiés** sont
recalculés.

### Comportement en cas d’erreur / de quota épuisé

Si le moteur refuse un tronçon (p. ex. quota quotidien épuisé, limite de débit
passagère), **« Behavior on error / exhausted quota »** détermine ce qui se passe :

- **Ligne droite (par défaut) :** les tronçons concernés sont tracés en **ligne
  droite** — de façon transparente, et **aucun autre service n’est sollicité sans
  demande**. Les tronçons déjà calculés gardent leur itinéraire réel ; après la
  réinitialisation du quota, le routage normal reprend automatiquement. Un bref
  avis apparaît dans l’affichage de l’itinéraire.
- **Moteur de repli :** les tronçons concernés sont tentés via le **moteur de
  repli** configuré sous **« Itinéraire hybride »** (typiquement FOSSGIS-OSRM,
  sans clé). Cela conserve un véritable itinéraire routier même lorsque le quota
  du moteur principal est épuisé.

:::note
La « ligne droite » est délibérément la valeur par défaut : c’est le comportement
le plus honnête et il ne consomme aucun quota tiers. Le « moteur de repli » est
optionnel — vérifiez vous-même les conditions d’usage équitable du moteur de repli.
:::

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

## Recherche (géocodeur)

Le champ de recherche (en haut à gauche) trouve des adresses et des lieux. Le
moteur de recherche est sélectionnable sous **« Services/Intégrations » →
« Recherche (géocodeur) »** :

- **Nominatim** (par défaut) : recherche précise d’adresses et de lieux ; les
  résultats apparaissent dès que l’on appuie sur **Entrée**.
- **Photon** (Komoot) : conçu pour l’**autocomplétion** — les suggestions
  apparaissent **pendant la frappe**, tolérant aux fautes et fluide (comme le fait
  osmapp). Agréable pour la recherche rapide d’adresses avec rue et numéro.

Les deux sont sans clé. **Laisser vide** = instance publique
(`nominatim.openstreetmap.org` ou `photon.komoot.io`) ; pour votre propre instance,
saisissez l’URL de base (pour Photon **sans** `/api` à la fin).

:::caution[Usage équitable]
Les points d’accès publics ont des limites d’utilisation. Pour un usage intensif,
hébergez votre **propre instance**. Vérifiez vous-même la licence / les conditions
— sans garantie.
:::

## Lieux à proximité (Overpass)

Overpass interroge la **base de données OpenStreetMap** et trouve des lieux/objets
par catégorie ou par **tag OSM** libre (musées, points de vue, défibrillateurs …)
que l’on peut reprendre comme points. Activez-le sous **« Lieux à proximité
(OSM) »** et saisissez éventuellement un **point d’accès**.

Deux entrées dans l’éditeur (uniquement si Overpass est activé) :

- Le bouton **📍 « Découvrir les lieux à proximité »** (en haut à droite sur la
  carte) : choisir une catégorie (ou son propre tag) → résultats dans la vue
  actuelle.
- Le **champ de recherche** : en tapant un terme de catégorie
  (« défibrillateur », « café » …), une entrée de catégorie « — dans la vue »
  apparaît à côté des adresses.

Les résultats apparaissent **à la fois sous forme de liste et de marqueurs
cliquables sur la carte** (liste et carte sont liées) — on voit ainsi *où* ils se
trouvent et on sélectionne précisément ceux que l’on veut pour le parcours. Les
objets **sans nom** sont également trouvés : défibrillateurs, bancs, eau potable,
etc. ont rarement un tag `name` dans OSM — ils reçoivent le nom de la catégorie
plus un détail (p. ex. exploitant ou adresse), au lieu d’être ignorés comme avant.
**« Plus d’infos »** sur un résultat ouvre un panneau de détails (horaires, contact,
photo/court texte depuis Wikipédia/Wikidata …) — le même panneau s’ouvre aussi en
cliquant sur un objet du fond de carte **« OSM interactif »**.

:::caution[Point d’accès propre recommandé]
L’instance publique `overpass-api.de` est souvent surchargée (erreur
« indisponible »/502). Pour un fonctionnement fiable, installez votre propre
serveur Overpass (p. ex. l’image Docker `wiktorn/overpass-api` avec un extrait
OSM régional) et saisissez son URL ici. Le point d’accès doit autoriser **CORS**
(la requête part directement du navigateur).
:::

:::note[Bascule automatique (UE)]
Tourlocate interroge les instances **dans l’ordre** : d’abord votre point d’accès
(s’il est défini), puis des **instances publiques de l’UE** intégrées
(`overpass-api.de` et `overpass.private.coffee` — sans clé, avec des données
mondiales). Si l’une est surchargée (429/5xx) ou indisponible, la suivante est
essayée automatiquement. « Overpass indisponible » ne se produit donc presque
plus — mais votre **propre** serveur reste l’option la plus rapide et figure en
tête de la chaîne.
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
