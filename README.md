# IVT Hausverwaltung – Website

Lead-Gen-Website für die I.V.T. Immobilien-, Treuhand- und Verwaltungsges.m.b.H. (Wien-Döbling).
Gebaut nach dem MASTER WEB PROMPT: **Astro (statisch) + Sveltia CMS + Netlify**.

## Einrichtung in 5 Schritten

1. `npm install` und `npm run dev` (lokal unter http://localhost:4321)
2. Repo ist mit Netlify verbunden: Build `npm run build`, Ausgabe `dist`
3. Inhalte bearbeiten unter `/admin` (Anmeldung mit GitHub-Konto)
4. Netlify → Forms → E-Mail-Benachrichtigung für `angebot`, `kontakt`, `bewerbung` aktivieren
5. Go-live: in `netlify.toml` `PUBLIC_SITE_LIVE = "true"` setzen, `SITE_URL` auf die echte Domain stellen, Domain verbinden, Sitemap in der Google Search Console einreichen

## Klickdummy-Modus

Solange `PUBLIC_SITE_LIVE = "false"`: alle Seiten `noindex`, `robots.txt` sperrt alles. So entsteht kein Duplicate Content zur bestehenden ivt-hv.at.
Das Tracking-Log unten links ist ein Demo-Panel (`SHOW_TRACKING_LOG` in `src/scripts/main.js`).

## Struktur

- `src/data/` – Firmendaten, Startseite, FAQ (im CMS bearbeitbar)
- `src/content/` – Leistungen, Bezirksseiten, Ratgeber (Markdown)
- `src/lib/schema.ts` – Schema.org JSON-LD (RealEstateAgent/LocalBusiness, Service, FAQPage, HowTo, Article, BreadcrumbList)
- `scripts/update-vpi.mjs` – holt vor jedem Build die Indexzahlen von Statistik Austria (Open Data) nach `src/data/vpi.json`
- `src/pages/llms.txt.ts`, `llms-full.txt.ts` – Inhalte für KI-Suchsysteme
- `public/admin/` – Sveltia CMS

## Offene Platzhalter

Siehe Suche nach `[PLATZHALTER]` sowie: Antwortzeit-Versprechen, Geo-Koordinaten, `sameAs`-Profile (Google-Unternehmensprofil), Bewertungen, Teamfotos, Firmenbuchgericht, Datenschutztext.
