---
title: WebDAV-/Cloud-Import
description: Fotos aus einem WebDAV-/Nextcloud-Ordner automatisch als Stationen übernehmen.
---

Ein pro Präsentation hinterlegter WebDAV-/Nextcloud-Ordner wird als Bildquelle
ausgewertet: Neue Fotos darin werden automatisch als Stationen ergänzt —
Position aus den **GPS-EXIF-Daten**, Reihenfolge nach Aufnahmedatum.

## Verhalten & Grenzen

- **Automatischer Abruf (Cron):** standardmäßig **alle 5 Minuten**, höchstens
  **20 neue Bilder pro Lauf und Verbindung** (ein großer Ordner wird über
  mehrere Läufe nachgezogen).
- **Nur einmal pro Foto:** Jedes Cloud-Foto wird genau einmal als Station
  übernommen. Wird die Station gelöscht, bleibt sie gelöscht — weder der Cron
  noch **„Jetzt abrufen"** holen sie zurück (sonst kämen entfernte Fotos ständig
  wieder). Erneut holen: über **„Fotos importieren"** oder, zum Einrichten, den
  Knopf **„Gelöschte erneut einlesen"** im Editor.
- **„Jetzt abrufen" (manuell):** stößt den Import sofort an (in 10er-Schritten,
  bis der Ordner durch ist); verhält sich sonst wie der Cron. Der Editor-Stand
  wird vorher gespeichert.
- **Nur GPS-Fotos, nur JPEG:** Bilder ohne GPS werden übersprungen; HEIC kann
  der Server nicht dekodieren (HEIC importiert der Browser-Weg „Fotos
  importieren"). **Keine Unterordner** (nur Tiefe 1).
- **Grenzen:** max. **30 MB pro Datei** (20 s Timeout je Abruf), max. **500
  Bilder pro Präsentation** ([`max_images_per_presentation`](../haertung/#grenzen)).
  Jedes Bild wird serverseitig auf **~200 KB** verkleinert und von Metadaten
  befreit (Position/Datum landen in der Datenbank).

## App-Passwort

In der Cloud (z. B. Nextcloud: Einstellungen → Sicherheit) ein **App-Passwort**
erzeugen und im Editor hinterlegen — **nie** das Konto-Passwort. Es wird auf dem
Server verschlüsselt gespeichert (sodium), muss aber für den Cron
entschlüsselbar bleiben; ein App-Passwort lässt sich einzeln widerrufen. Bei 2FA
auf dem Cloud-Konto ist ein App-Passwort ohnehin Pflicht.

## Statische App: `webdav-proxy.php`

Die **statische** App (ohne Konten) hat einen eigenen, proxy-basierten
WebDAV-Import. Browser dürfen aus Sicherheitsgründen (CORS) keinen fremden
WebDAV-Server direkt ansprechen; `webdav-proxy.php` reicht die Anfrage
serverseitig weiter.

- Braucht **PHP mit `php-curl`** und muss im selben Verzeichnis wie `index.html`
  liegen.
- Der in `webdav-proxy.php` **und** `js/map-config.js` hinterlegte `PROXY_KEY`
  sollte vor dem produktiven Einsatz in beiden Dateien auf einen eigenen,
  zufälligen Wert geändert werden.
- Im Docker-Image ist `php-curl` bereits enthalten — der Proxy funktioniert dort
  ohne Zusatzkonfiguration.
