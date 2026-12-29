---
title: Arquitectura
description: Resumen de las tres partes del proyecto y dónde están los detalles.
---

## Las tres partes

- **Aplicación estática** (`index.html` + `js/`, módulos ES desde CDN) — el núcleo
  sin compilación: mapa, puntos, cálculo de rutas (OSRM vía Leaflet Routing
  Machine), exportación/importación (GeoJSON, GPX, HTML de archivo único, ZIP). La
  fuente de la verdad es `map.state.pois`; los marcadores son solo la vista.
  Detalles en `CLAUDE.md`.
- **Versión multiusuario** (`app/`, PHP + SQLite) — inicio de sesión/admin/TOTP,
  presentaciones, subida, enlaces para compartir (`view.php`), cron de importación
  WebDAV, restablecimiento de correo/contraseña, compartir la ubicación en tiempo
  real desde la web (opcionalmente con grabación de ruta → GPX o directamente
  como presentación). Arquitectura y modelo de seguridad en `app/DESIGN.md`.
- **Aplicación Android nativa** (Capacitor, repo `tourlocate-android`) — una
  carcasa fina que carga la aplicación web desde el servidor; extras nativos:
  servicio en primer plano para la ubicación en tiempo real (comparte/graba
  incluso con la pantalla bloqueada), guardado en la carpeta de Descargas, foto
  al álbum, selección de servidor.

## Convenciones

- **Sin gestor de paquetes/bundler** en la aplicación estática; bibliotecas
  fijadas por versión exacta en las URL del CDN.
- **Multilingüe (de/en/fr/es):** JS vía `js/map-i18n.js` (`t()`), PHP vía
  `L('de','en')` + diccionarios `app/api/lang/{fr,es}.php` (texto fuente alemán =
  clave, si falta → alemán por defecto). Cada nueva cadena de interfaz pasa por
  este mecanismo.
- **Textos de interfaz y comentarios de código en alemán.**

:::note[Fuentes vinculantes]
Esta página es un resumen. Los detalles vinculantes y mantenidos están en
`CLAUDE.md` (aplicación estática) y `app/DESIGN.md` (modelo de seguridad
multiusuario) en el repositorio principal.
:::
