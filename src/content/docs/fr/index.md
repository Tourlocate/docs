---
title: Documentation Tourlocate
description: Exploitation, administration et architecture de Tourlocate.
---

Tourlocate est un outil pour documenter des parcours sous forme d'une suite de
points sur une carte, y ajouter des photos et les partager ou les exporter sous
forme de présentation. Il comporte trois parties :

- **Application statique** (`index.html` + `js/`) — le cœur sans build, et aussi
  la démo publique.
- **Version multi-utilisateurs** (`app/`, PHP + SQLite) — connexion, admin,
  présentations, envoi de photos, liens de partage, import WebDAV, partage de
  position en temps réel (avec enregistrement de trace en option).
- **Application Android native** (Capacitor) — une fine coque autour de
  l'application web.

Cette documentation s'adresse aux **exploitants et administrateurs** de la
version multi-utilisateurs. L'aide à l'utilisation pour les utilisateurs finaux
se trouve directement dans l'application (menu « Aide »).

## Pour commencer

- **[Déploiement (Docker)](betrieb/deployment/)** — mettre en place une instance.
- **[Reverse proxy et HTTPS](betrieb/reverse-proxy/)** — placer Apache/Let's Encrypt devant.
- **[Rôles et délégué à la protection des données](administration/rollen-und-dpo/)** — attribuer les rôles admin et DPD.
- **[Journal d'audit et ancre externe](administration/audit-anker/)** — journal infalsifiable.

:::note[Langue source : allemand]
Cette doc est maintenue en allemand. Pour l'anglais, le français et l'espagnol,
une page pas encore traduite affiche automatiquement le contenu allemand avec un
avertissement.
:::
