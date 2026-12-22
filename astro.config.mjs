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
			// Tourlocate-Look: rundes App-Icon als Logo + Favicon, Blau als Akzent.
			logo: { src: './src/assets/logo.png', alt: 'Tourlocate' },
			favicon: '/favicon.png',
			customCss: ['./src/styles/custom.css'],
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
			// label = Deutsch (Root-Sprache); translations liefert en/fr/es.
			sidebar: [
				{ label: 'Start', link: '/', translations: { en: 'Home', fr: 'Accueil', es: 'Inicio' } },
				{
					label: 'Betrieb',
					translations: { en: 'Operation', fr: 'Exploitation', es: 'Operación' },
					items: [
						{ label: 'Schnellstart mit Portainer', slug: 'betrieb/schnellstart-portainer',
						  translations: { en: 'Quickstart with Portainer', fr: 'Démarrage rapide avec Portainer', es: 'Inicio rápido con Portainer' } },
						{ label: 'Deployment (Docker)', slug: 'betrieb/deployment',
						  translations: { en: 'Deployment (Docker)', fr: 'Déploiement (Docker)', es: 'Despliegue (Docker)' } },
						{ label: 'Ohne Docker (Bare-Metal)', slug: 'betrieb/ohne-docker',
						  translations: { en: 'Without Docker (bare metal)', fr: 'Sans Docker (bare metal)', es: 'Sin Docker (bare metal)' } },
						{ label: 'Reverse-Proxy & HTTPS', slug: 'betrieb/reverse-proxy',
						  translations: { en: 'Reverse proxy & HTTPS', fr: 'Reverse proxy et HTTPS', es: 'Proxy inverso y HTTPS' } },
						{ label: 'WebDAV-/Cloud-Import', slug: 'betrieb/webdav-import',
						  translations: { en: 'WebDAV/cloud import', fr: 'Import WebDAV/cloud', es: 'Importación WebDAV/nube' } },
						{ label: 'Härtung & Grenzen', slug: 'betrieb/haertung',
						  translations: { en: 'Hardening & limits', fr: 'Durcissement et limites', es: 'Endurecimiento y límites' } },
						{ label: 'Backups', slug: 'betrieb/backups',
						  translations: { en: 'Backups', fr: 'Sauvegardes', es: 'Copias de seguridad' } },
						{ label: 'Deinstallieren', slug: 'betrieb/deinstallieren',
						  translations: { en: 'Uninstall', fr: 'Désinstaller', es: 'Desinstalar' } },
					],
				},
				{
					label: 'Administration',
					translations: { en: 'Administration', fr: 'Administration', es: 'Administración' },
					items: [
						{ label: 'E-Mail-Versand (SMTP)', slug: 'administration/smtp',
						  translations: { en: 'Email sending (SMTP)', fr: 'Envoi d’e-mails (SMTP)', es: 'Envío de correo (SMTP)' } },
						{ label: 'Rollen & Datenschutzbeauftragte/r', slug: 'administration/rollen-und-dpo',
						  translations: { en: 'Roles & data protection officer', fr: 'Rôles et délégué à la protection des données', es: 'Roles y delegado de protección de datos' } },
						{ label: 'Audit-Log & externer Anker', slug: 'administration/audit-anker',
						  translations: { en: 'Audit log & external anchor', fr: 'Journal d’audit et ancre externe', es: 'Registro de auditoría y ancla externa' } },
						{ label: 'Dienste & Routing', slug: 'administration/dienste-und-routing',
						  translations: { en: 'Services & routing', fr: 'Services et itinéraires', es: 'Servicios y rutas' } },
					],
				},
				{
					label: 'Entwicklung',
					translations: { en: 'Development', fr: 'Développement', es: 'Desarrollo' },
					items: [
						{ label: 'Architektur', slug: 'entwicklung/architektur',
						  translations: { en: 'Architecture', fr: 'Architecture', es: 'Arquitectura' } },
					],
				},
			],
		}),
	],
});
