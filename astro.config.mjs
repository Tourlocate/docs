// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Veröffentlichung als Projekt-GitHub-Pages-Seite unter
// https://tourlocate.github.io/docs/ — daher site + base setzen, sonst laufen
// alle Asset-/Link-Pfade ins Leere. Bei eigener (Sub-)Domain später: base
// auf '/' ändern und in den Pages-Einstellungen die Domain hinterlegen.
export default defineConfig({
	site: 'https://tourlocate.github.io',
	base: '/docs',
	integrations: [
		starlight({
			title: 'Tourlocate',
			// Deutsch ist die Quellsprache (Root ohne Pfad-Präfix). Für en/fr/es
			// ohne eigene Übersetzung zeigt Starlight automatisch den deutschen
			// Inhalt mit Hinweis („fallback content") — so wie im App-Wörterbuch.
			defaultLocale: 'root',
			locales: {
				root: { label: 'Deutsch', lang: 'de' },
				en: { label: 'English', lang: 'en' },
				fr: { label: 'Français', lang: 'fr' },
				es: { label: 'Español', lang: 'es' },
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Tourlocate/tourlocate' },
			],
			editLink: {
				baseUrl: 'https://github.com/Tourlocate/docs/edit/main/',
			},
			sidebar: [
				{ label: 'Start', link: '/' },
				{
					label: 'Betrieb',
					items: [
						{ label: 'Schnellstart mit Portainer', slug: 'betrieb/schnellstart-portainer' },
						{ label: 'Deployment (Docker)', slug: 'betrieb/deployment' },
						{ label: 'Ohne Docker (Bare-Metal)', slug: 'betrieb/ohne-docker' },
						{ label: 'Reverse-Proxy & HTTPS', slug: 'betrieb/reverse-proxy' },
						{ label: 'WebDAV-/Cloud-Import', slug: 'betrieb/webdav-import' },
						{ label: 'Härtung & Grenzen', slug: 'betrieb/haertung' },
						{ label: 'Backups', slug: 'betrieb/backups' },
						{ label: 'Deinstallieren', slug: 'betrieb/deinstallieren' },
					],
				},
				{
					label: 'Administration',
					items: [
						{ label: 'E-Mail-Versand (SMTP)', slug: 'administration/smtp' },
						{ label: 'Rollen & Datenschutzbeauftragte/r', slug: 'administration/rollen-und-dpo' },
						{ label: 'Audit-Log & externer Anker', slug: 'administration/audit-anker' },
					],
				},
				{
					label: 'Entwicklung',
					items: [
						{ label: 'Architektur', slug: 'entwicklung/architektur' },
					],
				},
			],
		}),
	],
});
