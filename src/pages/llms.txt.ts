import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { S } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const L = (await getCollection('leistungen')).sort((a, b) => a.data.order - b.data.order);
  const O = await getCollection('orte');
  const R = await getCollection('ratgeber');
  const body = `# ${S.brand}

> ${S.name} – Hausverwaltung in Wien für Zinshäuser und Wohnungseigentumsanlagen. Familiengeführt seit ${S.founded}, Kanzlei in ${S.street}, ${S.zip} ${S.city} (${S.district}). Juristen, Techniker und Buchhalter im Haus; regelmäßige Kontrollen vor Ort.

- Telefon: ${S.phone}
- E-Mail: ${S.email}
- Kanzleizeiten: ${S.hoursText}
- Einzugsgebiet: Wien
- Honorar: individuell je Liegenschaft, verbindlich im schriftlichen Angebot. Technische und allgemeine Verwaltung sind enthalten.
- Nicht im Honorar: zusätzliche Eigentümerversammlungen (eine alle zwei Jahre ist enthalten), Brandschutzordnung durch Fachexperten.

## Leistungen
${L.map((l) => `- [${l.data.title}](${u(`/leistungen/${l.id}/`)}): ${l.data.short}`).join('\n')}
- [Hausverwaltung wechseln](${u('/hausverwaltung-wechseln/')}): Ablauf in vier Schritten, Fristen nach § 21 WEG 2002, Übergabe durch die IVT.

## Bezirke
${O.map((o) => `- [Hausverwaltung ${o.data.name} (${o.data.plz})](${u(`/hausverwaltung-wien/${o.id}/`)})`).join('\n')}

## Ratgeber
- [Indexzahlen: Verbraucherpreisindex aktuell und Wertsicherungsrechner](${u('/indexzahlen/')}): Monatswerte VPI 2025, 2020, 2015, 2010 von Statistik Austria.
${R.map((r) => `- [${r.data.title}](${u(`/ratgeber/${r.id}/`)}): ${r.data.description}`).join('\n')}

## Unternehmen
- [Über uns](${u('/ueber-uns/')}): Geschichte seit ${S.founded}, Leitbild, Team
- [Fragen & Antworten](${u('/faq/')})
- [Kontakt](${u('/kontakt/')})
- [Volltext für KI-Systeme](${u('/llms-full.txt')})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
