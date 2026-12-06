---
title: Audit-Log & externer Anker
description: Manipulationssicheres Admin-Protokoll mit Hash-Kette und externem Anker.
---

Jede Verwaltungsaktion und jeder Einblick in fremde Inhalte wird im **Audit-Log**
protokolliert. Es ist in drei Schichten manipulationssicher aufgebaut — alle
gleichzeitig aktiv.

## Die drei Schichten

1. **Hash-Kette in der Datenbank.** Jeder Eintrag trägt den Hash des vorigen
   (`prev_hash`) und einen eigenen (`entry_hash = SHA-256(prev_hash + Felder)`).
   Wird eine Zeile geändert oder gelöscht, bricht die Kette.
2. **Lokales Append-only-Archiv** (`data/audit-chain.jsonl`) — eine zweite Kopie
   auf dem Server. Macht gelöschte DB-Zeilen sichtbar.
3. **Externer Anker** (optional) — ein täglicher Lauf schickt nur den aktuellen
   Tail-Hash + die Eintragszahl per Mail **außer Haus**.

Die Audit-Ansicht (`audit.php`) zeigt oben einen Status-Banner aus Schicht 1+2
— grün „Kette intakt" oder rot „Manipulation erkannt" (mit Eintrags-ID und
Ursache). **Das funktioniert ohne jede Mail.** Für kleine Bereiche reicht das
Nachschauen im [DSB-Bereich](../rollen-und-dpo/) völlig.

## Wozu der externe Anker?

Die internen Schichten erkennen jede Manipulation — **außer** durch jemanden
mit vollem Server- und Datenbankzugriff (z. B. den Admin selbst), der Kette
*und* lokales Archiv konsistent neu berechnet. Genau dagegen hilft ein Wert, der
außerhalb seiner Reichweite liegt.

:::note[Was die Mail enthält]
Nicht die Logdaten, sondern nur einen winzigen **Prüfwert** (Tail-Hash +
Anzahl) — ein Siegel, keine Kopie. Die eigentlichen Einträge bleiben auf dem
Server. Die Zieladresse sollte ein Postfach bei einem **anderen Anbieter** sein
(nicht zwingend der/die DSB). Eingehende Anker-Mails unverändert aufbewahren —
sie sind der eigentliche Nachweis.
:::

Wird später ein alter Eintrag umgeschrieben, passt die Kette nicht mehr zu den
archivierten Anker-Mails, und die Audit-Ansicht meldet `Manipulation erkannt`
mit Ursache „Anker".

## Einrichten

Voraussetzung: konfiguriertes [SMTP](../smtp/).

- **Mit Docker (empfohlen):** nur `TOURLOCATE_AUDIT_ANCHOR_EMAIL` auf die
  Zieladresse setzen. Der Container verschickt den Anker dann **automatisch
  einmal täglich** — kein eigener Cron nötig. Leer lassen = aus.
- **Ohne Docker (Bare-Metal):** `audit_anchor_email` in `config.php` (oder per
  `app_settings`) setzen und einen täglichen Cron eintragen:

  ```
  0 3 * * * php /pfad/zu/tourlocate/app/cron/audit-anchor.php
  ```

Der Anker schützt rückwirkend ab dem **ersten** verschickten Wert.
