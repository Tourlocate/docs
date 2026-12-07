---
title: Roles y delegado de protección de datos
description: Asignar los roles de admin y DPD y entender sus permisos.
---

Tourlocate tiene dos roles especiales, que se otorgan como una propiedad de una
cuenta normal — **no** hay un inicio de sesión aparte.

## Admin

Acceso completo a la gestión de usuarios, la moderación, los ajustes globales
(SMTP, textos legales, límites) y el registro de auditoría. La primera cuenta de
admin se define en la línea de comandos:

```bash
php app/make-admin.php tu@correo.com       # o vía docker exec
```

Los demás admins los otorga un admin en la zona de administración, a través de la
lista de usuarios.

## Delegado de protección de datos (DPD)

Un **rol de supervisión de solo lectura**: puede consultar el registro de
auditoría — es decir, ver lo que hacen los admins — pero **no** tiene permisos de
admin. Es una separación de poderes deliberada: la supervisión puede ver sin poder
actuar.

### Asignar el DPD

1. Como admin, ve a **Zona de administración → lista de usuarios**.
2. Haz clic en **«Nombrar DPD»** en la cuenta deseada (junto a «Admin»/«Bloquear»).
   La fila recibe una **insignia DPD**.
3. Esa cuenta ve desde entonces, en la parte superior de **su panel**, el enlace
   **«Registro de auditoría»** — análogo al enlace «Administración» de los admins.
   Clic → vista de auditoría de solo lectura con la
   [banner de estado de la cadena](../audit-anker/).

:::tip[Para probar]
El enlace del panel aparece para «DPD **y no** admin». Si le das el rol a tu
propia cuenta de admin, no verás el enlace (los admins acceden a `audit.php`
directamente de todos modos). Para probar de verdad la vista del DPD, crea una
**segunda cuenta, no administrativa** e inicia sesión en ella — que es también el
verdadero sentido del rol.
:::
