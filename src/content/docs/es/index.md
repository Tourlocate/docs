---
title: Documentación de Tourlocate
description: Operación, administración y arquitectura de Tourlocate.
---

Tourlocate es una herramienta para planificar recorridos como una secuencia de
puntos en un mapa, añadirles fotos y compartirlos o exportarlos como
presentación. Consta de tres partes:

- **Aplicación estática** (`index.html` + `js/`) — el núcleo sin compilación y,
  a la vez, la demo pública.
- **Versión multiusuario** (`app/`, PHP + SQLite) — inicio de sesión, admin,
  presentaciones, subida de fotos, enlaces para compartir, importación WebDAV,
  compartir la ubicación en tiempo real (opcionalmente con grabación de ruta).
- **Aplicación Android nativa** (Capacitor) — una carcasa fina alrededor de la
  aplicación web.

Esta documentación está dirigida a **operadores y administradores** de la versión
multiusuario. La ayuda de uso para el usuario final está dentro de la propia
aplicación (menú «Ayuda»).

## Para empezar

- **[Despliegue (Docker)](betrieb/deployment/)** — montar una instancia.
- **[Proxy inverso y HTTPS](betrieb/reverse-proxy/)** — poner Apache/Let's Encrypt delante.
- **[Roles y delegado de protección de datos](administration/rollen-und-dpo/)** — asignar los roles de admin y DPD.
- **[Registro de auditoría y ancla externa](administration/audit-anker/)** — registro a prueba de manipulaciones.

:::note[Idioma de origen: alemán]
Esta documentación se mantiene en alemán. Para inglés, francés y español, una
página aún no traducida muestra automáticamente el contenido en alemán con un
aviso.
:::
