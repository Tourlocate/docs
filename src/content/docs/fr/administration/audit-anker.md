---
title: Journal d'audit et ancre externe
description: Journal d'administration infalsifiable avec chaîne de hachage et ancre externe.
---

Chaque action d'administration et chaque consultation du contenu d'autrui est
consignée dans le **journal d'audit**. Il est rendu infalsifiable sur trois
couches — toutes actives en même temps.

## Les trois couches

1. **Chaîne de hachage dans la base de données.** Chaque entrée porte le hachage
   de la précédente (`prev_hash`) et le sien
   (`entry_hash = SHA-256(prev_hash + champs)`). Si une ligne est modifiée ou
   supprimée, la chaîne se rompt.
2. **Archive locale en ajout seul** (`data/audit-chain.jsonl`) — une seconde
   copie sur le serveur. Rend visibles les lignes supprimées de la base.
3. **Ancre externe** (facultative) — un passage quotidien envoie uniquement le
   hachage de queue actuel et le nombre d'entrées par e-mail **hors site**.

La vue d'audit (`audit.php`) affiche en haut une bannière d'état issue des
couches 1+2 — verte « chaîne intègre » ou rouge « falsification détectée » (avec
l'ID d'entrée et la cause). **Cela fonctionne sans aucun e-mail.** Pour les petits
déploiements, une consultation de la [vue DPD](../rollen-und-dpo/) suffit
amplement.

## Pourquoi l'ancre externe ?

Les couches internes détectent toute falsification — **sauf** par quelqu'un
disposant d'un accès complet au serveur et à la base de données (p. ex.
l'administrateur lui-même) qui recalcule la chaîne *et* l'archive locale de façon
cohérente. C'est précisément contre cela qu'aide une valeur conservée hors de sa
portée.

:::note[Ce que contient l'e-mail]
Pas les données du journal, seulement une minuscule **empreinte** (hachage de
queue + nombre) — un sceau, pas une copie. Les entrées elles-mêmes restent sur le
serveur. L'adresse destinataire devrait être une boîte chez un **autre
fournisseur** (pas forcément le DPD). Conservez les e-mails d'ancre reçus sans
les modifier — ce sont la véritable preuve.
:::

Si une ancienne entrée est réécrite plus tard, la chaîne ne correspond plus aux
e-mails d'ancre archivés, et la vue d'audit signale « falsification détectée »
avec la cause « ancre ».

## Mise en place

Prérequis : un [SMTP](../smtp/) configuré.

- **Avec Docker (recommandé) :** définir uniquement `TOURLOCATE_AUDIT_ANCHOR_EMAIL`
  sur l'adresse destinataire. Le conteneur envoie alors l'ancre **automatiquement
  une fois par jour** — pas de cron à soi. Laisser vide = désactivé.
- **Sans Docker (bare metal) :** définir `audit_anchor_email` dans `config.php`
  (ou via `app_settings`) et ajouter un cron quotidien :

  ```
  0 3 * * * php /chemin/vers/tourlocate/app/cron/audit-anchor.php
  ```

L'ancre protège rétroactivement à partir de la **première** valeur envoyée.
