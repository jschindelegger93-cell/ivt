import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { S, FAQ } from '../lib/site';
import H from '../data/home.json';

export const GET: APIRoute = async ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const L = (await getCollection('leistungen')).sort((a, b) => a.data.order - b.data.order);
  const O = await getCollection('orte');
  const R = await getCollection('ratgeber');
  const out: string[] = [];
  out.push(`# ${S.brand} – Kerninhalte`, '', `${S.name}, ${S.street}, ${S.zip} ${S.city}. Telefon ${S.phone}, ${S.email}. ${S.hoursText}. Gegründet ${S.founded} von ${S.founders.join(' und ')}. ${S.fn}, UID ${S.uid}.`, '');
  out.push('## Ablauf Verwalterwechsel', ...H.steps.items.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`), '');
  out.push('## Grundsätze', ...H.why.items.map((w) => `- ${w.title}: ${w.text}`), '');
  for (const l of L) {
    out.push(`## ${l.data.title} (${u(`/leistungen/${l.id}/`)})`, l.data.answer, '');
    for (const g of l.data.groups) out.push(`### ${g.title}`, ...g.items.map((i) => `- ${i}`), '');
    if (l.data.notIncluded.length) out.push('Nicht enthalten:', ...l.data.notIncluded.map((i) => `- ${i}`), '');
  }
  for (const o of O) out.push(`## Hausverwaltung ${o.data.name}, ${o.data.plz} Wien (${u(`/hausverwaltung-wien/${o.id}/`)})`, o.data.answer, '');
  for (const r of R) out.push(`## ${r.data.title} (${u(`/ratgeber/${r.id}/`)})`, r.data.answer, '', r.body ?? '', '');
  out.push('## Fragen & Antworten');
  for (const g of FAQ) for (const i of g.items) out.push(`F: ${i.q}`, `A: ${i.a}`, '');
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
