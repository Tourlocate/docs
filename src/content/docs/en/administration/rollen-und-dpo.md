---
title: Roles & data protection officer
description: Grant the admin and DPO roles and understand their permissions.
---

Tourlocate has two special roles, granted as a property of an ordinary account —
there is **no** separate login.

## Admin

Full access to user management, moderation, global settings (SMTP, legal texts,
limits) and the audit log. The first admin account is set on the command line:

```bash
php app/make-admin.php you@mail.com       # or via docker exec
```

Further admins are granted by an admin in the admin area via the user list.

## Data protection officer (DPO)

A **read-only oversight role**: it may view the audit log — i.e. see what admins
do — but has **no** admin rights. This is a deliberate separation of powers: the
oversight can see without being able to act.

### Assigning the DPO

1. As an admin, go to **Admin area → user list**.
2. Click **“Make DPO”** on the desired account (next to “Admin”/“Block”). The row
   gets a **DPO badge**.
3. From then on that account sees the **“Audit log”** link at the top of **its
   dashboard** — analogous to the “Administration” link for admins. Click →
   read-only audit view with the [chain status banner](../audit-anker/).

:::tip[For testing]
The dashboard link appears for “DPO **and not** admin”. If you give the role to
your own admin account you won't see the link (admins reach `audit.php` directly
anyway). To really test the DPO view, create a **second, non-administrative
account** and log in there — which is also the actual point of the role.
:::
