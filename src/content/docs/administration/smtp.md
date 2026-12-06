---
title: E-Mail-Versand (SMTP)
description: SMTP für Passwort-Reset und den Audit-Anker konfigurieren.
---

SMTP ist **eine** globale Einstellung, die für alle Mails genutzt wird:
„Passwort vergessen" **und** den [Audit-Anker](../audit-anker/). Es
gibt kein getrenntes „DSB-SMTP".

Ohne konfiguriertes SMTP ist der Passwort-Reset einfach inaktiv (das Formular
antwortet trotzdem generisch), und der Audit-Anker verschickt keine Mail.

## Drei Wege, in dieser Reihenfolge wirksam

1. **Admin-Bereich → „E-Mail-Versand (SMTP)" (empfohlen):** Host, Port,
   Verschlüsselung, Benutzer, Passwort, Absender und Basis-URL im Browser
   eintragen und mit „Testmail an mich senden" prüfen. Die Werte liegen in der
   Datenbank (persistentes Volume, überleben Deploys); das **Passwort wird
   verschlüsselt** gespeichert (sodium).
2. **Umgebungsvariablen** (`docker-compose.yml` / Portainer):
   `TOURLOCATE_SMTP_HOST`, `_PORT` (587 STARTTLS / 465 SSL), `_USER`, `_PASS`,
   `_FROM`, `_FROM_NAME`, `_SECURE` (`tls`/`ssl`/`none`), `TOURLOCATE_BASE_URL`.
3. **`app/api/config.php`:** dieselben Werte als `smtp_*` / `base_url`.

:::tip
Einen Transaktions-Mail-Dienst / SMTP-Relay verwenden (gute Zustellbarkeit);
**nicht** direkt von der VPS-IP senden.
:::

Der Reset-Link ist eine Stunde gültig und nur einmal verwendbar; die Tokens
liegen nur als Hash in der Datenbank.
