# Tourlocate — Dokumentation

Betriebs-, Administrations- und Architektur-Doku für [Tourlocate](https://github.com/Tourlocate/tourlocate),
gebaut mit [Starlight](https://starlight.astro.build/) (Astro).

Veröffentlicht auf GitHub Pages: **https://tourlocate.github.io/docs/**

## Lokal entwickeln

```bash
npm install
npm run dev        # http://localhost:4321/docs/
npm run build      # statische Ausgabe nach dist/
npm run preview    # gebautes Ergebnis lokal ansehen
```

## Aufbau

- Inhalte: `src/content/docs/` (Markdown). **Deutsch ist die Quellsprache** —
  für en/fr/es zeigt Starlight ohne eigene Übersetzung automatisch den
  deutschen Inhalt mit Hinweis (fallback content).
- Konfiguration (Titel, `base`, Sprachen, Sidebar): `astro.config.mjs`.
- Veröffentlichung: `.github/workflows/deploy.yml` (Pages via GitHub Actions).

## Übersetzen

Eine Seite übersetzen = dieselbe Datei unter dem Sprachpräfix anlegen, z. B.
`src/content/docs/betrieb/deployment.md` → `src/content/docs/en/betrieb/deployment.md`.

## Interne Links

Wegen `base: '/docs'` **relative** Links zwischen Seiten verwenden (nicht
`/…`-absolut), z. B. `../administration/smtp/`.
