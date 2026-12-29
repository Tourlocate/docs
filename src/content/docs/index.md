---
title: Tourlocate-Dokumentation
description: Betrieb, Administration und Architektur von Tourlocate.
---

Tourlocate ist ein Werkzeug, um Touren als Folge von Stationen auf einer Karte
zu dokumentieren, mit Fotos zu versehen und als Präsentation zu teilen oder zu
exportieren. Es gibt drei Teile:

- **Statische App** (`index.html` + `js/`) — der No-Build-Kern, zugleich die
  öffentliche Demo.
- **Multi-User-Version** (`app/`, PHP + SQLite) — Login, Admin, Präsentationen,
  Foto-Upload, Share-Links, WebDAV-Import, Live-Standort-Teilen (optional mit
  Strecken-Aufzeichnung).
- **Native Android-App** (Capacitor) — dünne Hülle um die Web-App.

Diese Dokumentation richtet sich an **Betreiber und Administratoren** der
Multi-User-Version. Die Bedienung für Endnutzer steckt kontextnah in der App
selbst (Menü „Hilfe").

## Einstieg

- **[Deployment (Docker)](betrieb/deployment/)** — eine Instanz aufsetzen.
- **[Reverse-Proxy & HTTPS](betrieb/reverse-proxy/)** — Apache/Let's Encrypt davorhängen.
- **[Rollen & Datenschutzbeauftragte/r](administration/rollen-und-dpo/)** — Admin- und DSB-Rolle vergeben.
- **[Audit-Log & externer Anker](administration/audit-anker/)** — manipulationssicheres Protokoll.

:::note[Quellsprache Deutsch]
Diese Doku wird auf Deutsch gepflegt. Für Englisch/Französisch/Spanisch wird —
solange eine Seite noch nicht übersetzt ist — automatisch der deutsche Inhalt
mit Hinweis angezeigt.
:::
