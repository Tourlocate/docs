---
title: Rollen & Datenschutzbeauftragte/r
description: Admin- und DSB-Rolle vergeben und ihre Rechte verstehen.
---

Tourlocate kennt zwei Sonderrollen, die als Eigenschaft eines ganz normalen
Kontos vergeben werden — es gibt **keinen** getrennten Login.

## Admin

Vollzugriff auf Nutzerverwaltung, Moderation, globale Einstellungen (SMTP,
Rechtstexte, Grenzen) und Audit-Log. Das erste Admin-Konto wird auf der
Kommandozeile gesetzt:

```bash
php app/make-admin.php du@mail.de       # bzw. via docker exec
```

Weitere Admins vergibt ein Admin im Admin-Bereich über die Nutzerliste.

## Datenschutzbeauftragte/r (DSB / DPO)

Eine **schreibgeschützte Aufsichtsrolle**: Sie darf das Audit-Log einsehen —
also nachvollziehen, was Admins tun —, hat aber **keine** Admin-Rechte. Das ist
bewusste Gewaltenteilung: Die Aufsicht kann sehen, ohne selbst eingreifen zu
können.

### DSB festlegen

1. Als Admin in den **Admin-Bereich → Nutzerliste**.
2. Beim gewünschten Konto auf **„Zum DSB machen"** klicken (neben
   „Admin"/„Sperren"). Die Zeile bekommt ein **DSB-Badge**.
3. Dieses Konto sieht ab sofort auf **seinem Dashboard** oben den Link
   **„Audit-Log"** — analog zum „Administration"-Link bei Admins. Klick →
   schreibgeschützte Audit-Ansicht mit dem [Ketten-Status-Banner](../audit-anker/).

:::tip[Zum Testen]
Der Dashboard-Link erscheint für „DSB **und nicht** Admin". Gibst du die Rolle
deinem eigenen Admin-Konto, siehst du den Link nicht (Admins kommen trotzdem
direkt über `audit.php` hinein). Für einen echten Test der DSB-Sicht am besten
ein **zweites, nicht-administratives Konto** anlegen und dort einloggen — das
ist auch der eigentliche Sinn der Rolle.
:::
