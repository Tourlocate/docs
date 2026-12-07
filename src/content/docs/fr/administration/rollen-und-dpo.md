---
title: Rôles et délégué à la protection des données
description: Attribuer les rôles admin et DPD et comprendre leurs droits.
---

Tourlocate connaît deux rôles particuliers, attribués comme une propriété d'un
compte ordinaire — il n'y a **pas** de connexion distincte.

## Admin

Accès complet à la gestion des utilisateurs, à la modération, aux réglages
globaux (SMTP, textes légaux, limites) et au journal d'audit. Le premier compte
admin se définit en ligne de commande :

```bash
php app/make-admin.php vous@mail.com       # ou via docker exec
```

Les autres admins sont attribués par un admin dans l'espace admin, via la liste
des utilisateurs.

## Délégué à la protection des données (DPD)

Un **rôle de supervision en lecture seule** : il peut consulter le journal
d'audit — donc voir ce que font les admins — mais n'a **aucun** droit d'admin.
C'est une séparation des pouvoirs voulue : la supervision peut voir sans pouvoir
agir elle-même.

### Désigner le DPD

1. En tant qu'admin, aller dans **Espace admin → liste des utilisateurs**.
2. Cliquer sur **« Nommer DPD »** pour le compte souhaité (à côté de
   « Admin »/« Bloquer »). La ligne reçoit un **badge DPD**.
3. Ce compte voit dès lors, en haut de **son tableau de bord**, le lien
   **« Journal d'audit »** — analogue au lien « Administration » des admins.
   Clic → vue d'audit en lecture seule avec la
   [bannière d'état de la chaîne](../audit-anker/).

:::tip[Pour tester]
Le lien du tableau de bord apparaît pour « DPD **et pas** admin ». Si vous
attribuez le rôle à votre propre compte admin, vous ne verrez pas le lien (les
admins accèdent de toute façon directement à `audit.php`). Pour tester réellement
la vue du DPD, créez un **deuxième compte, non administratif** et connectez-vous
avec — ce qui est aussi le véritable intérêt du rôle.
:::
