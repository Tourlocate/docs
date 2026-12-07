---
title: Email sending (SMTP)
description: Configure SMTP for password reset and the audit anchor.
---

SMTP is **one** global setting used for all mail: “forgot password” **and** the
[audit anchor](../audit-anker/). There is no separate “DPO SMTP”.

Without configured SMTP, the password reset is simply inactive (the form still
answers generically), and the audit anchor sends no mail.

## Three ways, applied in this order

1. **Admin area → “Email sending (SMTP)” (recommended):** enter host, port,
   encryption, user, password, sender and base URL in the browser and verify
   with “Send test mail to me”. The values live in the database (persistent
   volume, survive deploys); the **password is stored encrypted** (sodium).
2. **Environment variables** (`docker-compose.yml` / Portainer):
   `TOURLOCATE_SMTP_HOST`, `_PORT` (587 STARTTLS / 465 SSL), `_USER`, `_PASS`,
   `_FROM`, `_FROM_NAME`, `_SECURE` (`tls`/`ssl`/`none`), `TOURLOCATE_BASE_URL`.
3. **`app/api/config.php`:** the same values as `smtp_*` / `base_url`.

:::tip
Use a transactional mail service / SMTP relay (good deliverability); **do not**
send directly from the VPS IP.
:::

The reset link is valid for one hour and single-use; the tokens are stored in
the database only as a hash.
