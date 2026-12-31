// Prüft alle Fahrzeuge: vollständiger Steckbrief, gültige Verweise und (wenn die Kataloge in quellen/ liegen) jede Teilenummer.
import { readFileSync, existsSync } from 'node:fs';
import { FAHRZEUGE } from './fahrzeuge/index.js';
import { INFO, GRUPPEN } from './src/texte.js';
import { FARBEN } from './src/farben.js';

const rd = (f) => readFileSync('quellen/' + f, 'utf8'), alt = existsSync('src/jahre.json') ? JSON.parse(readFileSync('src/jahre.json', 'utf8')) : {};
let bad = 0, c = 0; export const jahre = {};
for (const f of FAHRZEUGE) {
  const fail = (m) => { bad++; console.error(`FEHLER ${f.id}: ${m}`); }; if (!/^[a-z][a-z0-9-]*$/.test(f.id || '')) fail('id fehlt oder enthält Sonderzeichen'); if (!f.name) fail('name fehlt'); if (f.bald) continue;
  const info = { ...INFO, ...f.info }, kennt = (id, wo) => { if (!info[id]) fail(`${wo}: unbekanntes Bauteil ${id}`); };
  for (const k of ['spec', 'antrieb', 'karosserie', 'lampen', 'marke', 'modell', 'extra', 'teile']) if (!f[k]) fail(`${k} fehlt`);
  for (const k of ['bore', 'stroke', 'rod', 'prim', 'fin', 'base', 'idle', 'max']) if (!f.spec?.[k]) fail(`spec.${k} fehlt`); if (!f.spec?.gears && !(f.spec?.pairs && f.spec?.main)) fail('spec: gears oder pairs mit main fehlt');
  if (!(f.leistung?.nm?.length > 1 && f.leistung.masse && f.leistung.cwa)) fail('leistung: nm-Kurve, masse oder cwa fehlt');
  for (const [id, i] of Object.entries(f.info || {})) if (!GRUPPEN[i[1]]) fail(`info ${id}: Gruppe ${i[1]} gibt es nicht`);
  for (const [id, a] of Object.entries(f.teile || {})) { kennt(id, 'teile'); c += a.length; }
  for (const t of f.tour || []) for (const id of t[2]) kennt(id, 'Rundgang');
  for (const w of f.wartung || []) kennt(w[4], 'Wartung'); if (f.wartung && !f.wartungTakt) fail('wartungTakt fehlt');
  for (const x of Object.values(f.fluss || {})) for (const id of x.teile) kennt(id, 'Flüssigkeiten');
  if (f.strom) { const { GERAETE: G, KREISE: K, LEITUNGEN: L, ORT: O } = f.strom, fb = { ...FARBEN, ...f.strom.FARBEN }; if (!f.strom.STAMM) fail('strom: STAMM fehlt'); for (const [g, x] of Object.entries(G)) { kennt(x[3], 'Strom'); if (!O[g]) fail(`strom: ${g} hat keinen ORT`); } for (const l of L) { if (!K[l[0]] || !G[l[1]] || !G[l[3]] || l.length !== 7) fail('strom: Leitung ' + l.join(' ')); for (const q of l[5].split('/')) if (!fb[q]) fail('strom: Farbe ' + q); } }
  const p = `fahrzeuge/${f.id}/pruefen.mjs`; if (!existsSync(p)) continue; const m = await import('./' + p);
  if (m.quellen.every((q) => existsSync('quellen/' + q))) jahre[f.id] = m.default({ rd, fail, teile: f.teile }); else { if (alt[f.id]) jahre[f.id] = alt[f.id]; console.log(`${f.id}: Kataloge fehlen, Nummernabgleich übersprungen`); }
}
console.log(`${FAHRZEUGE.length} Fahrzeuge, ${c} Teilenummern geprüft, ${bad} Fehler`); if (bad) process.exit(1);
