---
title: Envoi d'e-mails (SMTP)
description: Configurer le SMTP pour la réinitialisation du mot de passe et l'ancre d'audit.
---

Le SMTP est **un** réglage global utilisé pour tous les e-mails : « mot de passe
oublié » **et** l'[ancre d'audit](../audit-anker/). Il n'y a pas de « SMTP DPD »
distinct.

Sans SMTP configuré, la réinitialisation du mot de passe est simplement inactive
(le formulaire répond tout de même de façon générique), et l'ancre d'audit
n'envoie aucun e-mail.

## Trois voies, prises en compte dans cet ordre

1. **Espace admin → « Envoi d'e-mails (SMTP) » (recommandé) :** saisir hôte,
   port, chiffrement, utilisateur, mot de passe, expéditeur et URL de base dans
   le navigateur, puis vérifier avec « M'envoyer un e-mail de test ». Les valeurs
   se trouvent dans la base de données (volume persistant, survit aux déploiements) ;
   le **mot de passe est stocké chiffré** (sodium).
2. **Variables d'environnement** (`docker-compose.yml` / Portainer) :
   `TOURLOCATE_SMTP_HOST`, `_PORT` (587 STARTTLS / 465 SSL), `_USER`, `_PASS`,
   `_FROM`, `_FROM_NAME`, `_SECURE` (`tls`/`ssl`/`none`), `TOURLOCATE_BASE_URL`.
3. **`app/api/config.php` :** les mêmes valeurs sous `smtp_*` / `base_url`.

:::tip
Utiliser un service de mail transactionnel / relais SMTP (bonne délivrabilité) ;
**ne pas** envoyer directement depuis l'IP du VPS.
:::

Le lien de réinitialisation est valable une heure et à usage unique ; les jetons
ne sont stockés que sous forme de hachage dans la base de données.
