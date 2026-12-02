// Holt die Verbraucherpreisindizes von Statistik Austria (Open Data, CC BY 4.0)
// und schreibt src/data/vpi.json. Läuft vor jedem Build (prebuild).
// Schlägt der Abruf fehl, bleibt die vorhandene Datei unverändert und der Build läuft weiter.
import fs from 'node:fs';

const OUT = new URL('../src/data/vpi.json', import.meta.url);
const BASES = {
  2025: 'OGD_vpi25c18_VPI_2025COICOP18_1',
  2020: 'OGD_vpi20c18_VPI_2020COICOP18_1',
  2015: 'OGD_vpi15c18_VPI_2015COICOP18_1',
  2010: 'OGD_vpi10c18_VPI_2010COICOP18_1',
};
const num = (s) => Number(String(s).replace(',', '.'));

async function load(id) {
  const res = await fetch(`https://data.statistik.gv.at/data/${id}.csv`, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
  const months = {}, years = {}, rates = {};
  for (const line of (await res.text()).split(/\r?\n/)) {
    const c = line.split(';');
    if (c[1] !== 'VPICOICOP18-0') continue; // nur Gesamtindex
    const p = c[0].replace('VPIZR-', '');
    const v = num(c[2]);
    if (!(v > 50 && v < 2000)) throw new Error(`${id}: unplausibler Wert ${c[2]} (${p})`);
    if (/^\d{6}$/.test(p)) { months[`${p.slice(0, 4)}-${p.slice(4)}`] = v; rates[`${p.slice(0, 4)}-${p.slice(4)}`] = num(c[6]); }
    else if (/^\d{4}$/.test(p)) years[p] = v;
  }
  if (Object.keys(months).length < 6) throw new Error(`${id}: zu wenige Werte`);
  return { months, years, rates };
}

try {
  const series = {};
  let rates = {};
  for (const [base, id] of Object.entries(BASES)) {
    const d = await load(id);
    series[base] = { dataset: id, months: d.months, years: d.years };
    if (base === '2020') rates = d.rates;
  }
  const latest = Object.keys(series[2020].months).sort().at(-1);
  const data = {
    source: 'Statistik Austria, Verbraucherpreisindex (Open Data, CC BY 4.0)',
    sourceUrl: 'https://data.statistik.gv.at',
    fetched: new Date().toISOString().slice(0, 10),
    latest,
    rates,
    series,
  };
  fs.writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n');
  console.log(`[vpi] aktualisiert, letzter Monat: ${latest}`);
} catch (e) {
  console.warn(`[vpi] Abruf fehlgeschlagen (${e.message}) – vorhandene Daten bleiben.`);
}
