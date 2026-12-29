---
title: Architektur
description: Überblick über die drei Projektteile und wo die Details stehen.
---

## Die drei Teile

- **Statische App** (`index.html` + `js/`, ES-Module von CDN) — der No-Build-Kern:
  Karte, Stationen, Routing (OSRM via Leaflet Routing Machine), Export/Import
  (GeoJSON, GPX, Ein-Datei-HTML, ZIP). Quelle der Wahrheit ist `map.state.pois`;
  Marker sind nur die Ansicht. Details in `CLAUDE.md`.
- **Multi-User-Version** (`app/`, PHP + SQLite) — Login/Admin/TOTP,
  Präsentationen, Upload, Share-Links (`view.php`), WebDAV-Import-Cron,
  E-Mail/Passwort-Reset, web-basiertes Live-Standort-Teilen (optional mit
  Strecken-Aufzeichnung → GPX bzw. direkt als Präsentation). Architektur- und
  Sicherheitsmodell in `app/DESIGN.md`.
- **Native Android-App** (Capacitor, Repo `tourlocate-android`) — dünne Hülle,
  lädt die Web-App vom Server; native Zusätze: Live-Standort-Vordergrunddienst
  (teilt/zeichnet auch bei gesperrtem Bildschirm auf), Speichern in den
  Download-Ordner, Foto-ins-Album, Server-Auswahl.

## Konventionen

- **Kein Paketmanager/Bundler** in der statischen App; Bibliotheken per
  exaktem Versions-Pin in CDN-URLs.
- **Mehrsprachigkeit (de/en/fr/es):** JS über `js/map-i18n.js` (`t()`), PHP über
  `L('de','en')` + Wörterbücher `app/api/lang/{fr,es}.php` (deutscher Quelltext
  = Schlüssel, fehlt → Deutsch-Fallback). Jeder neue UI-String geht durch diesen
  Mechanismus.
- **UI-Texte und Code-Kommentare auf Deutsch.**

:::note[Maßgebliche Quellen]
Diese Seite ist ein Überblick. Die verbindlichen, gepflegten Details stehen in
`CLAUDE.md` (statische App) und `app/DESIGN.md` (Multi-User-Sicherheitsmodell)
im Haupt-Repo.
:::
