// Prüft jede Teilenummer gegen die Kataloge in quellen/ und liefert die Baujahre je Touring-Nummer.
import { readFileSync } from 'node:fs';
import { TEILE, INFO, TOUR, WARTUNG } from './src/teile.js';

const q = (f) => new URL('./quellen/' + f, import.meta.url).pathname, rd = (f) => readFileSync(q(f), 'utf8');
let bad = 0; const fail = (m) => { bad++; console.error('FEHLER', m); };
// Softail 2016: umbrochene Nummern ("32362-" / "04A") aus der ersten Spalte zusammensetzen
const L = rd('kath16.txt').split('\n'), nums = new Set(rd('kath16.txt').match(/\b\d{4,8}(?:-\d{2}[A-Z]{0,4})?[A-Z]?\b/g));
L.forEach((l, i) => { const m = l.match(/^\W*(?:\d{1,3}\s+)?(\d{4,6}-)\s/); if (m) for (const n of L.slice(i + 1, i + 4)) { const s = n.match(/^\s*(\d{2}[A-Z]{0,4})\b/); if (s) { nums.add(m[1] + s[1]); break; } } });
const ids = new Set(Object.keys(INFO)); let c = 0;
for (const [id, a] of Object.entries(TEILE.heritage)) { if (!ids.has(id)) fail('unbekanntes Bauteil ' + id); for (const [n] of a) { c++; if (!nums.has(n)) fail(`${n} (${id}) nicht im Softail-Katalog 2016`); } }
// Touring: Baujahre je Nummer, nur Zeilen mit FLHTCU
const jahre = {}, add = (n, y) => (jahre[n] ??= new Set()).add(y), rows = (f) => [...rd(f).matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => [...r[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()));
for (const [f, ys] of [['kat9394.html', [1993, 1994]], ['kat9596.html', [1995, 1996]], ['kat97.html', [1997]]]) for (const r of rows(f)) { if (r.length < 4) continue; const n = r[1].split(/\s|New/)[0], m = r[3].split(',').map((x) => x.trim()); for (const y of ys) if (m.includes('ALL') || m.includes('FLHTCU') || m.includes('FLHTCU ' + y)) add(n, y); }
const k98 = rd('kat98.txt'); for (const n of Object.keys(jahre)) if (k98.includes(n)) add(n, 1998);
const out = {}; for (const [id, a] of Object.entries(TEILE.blue)) { if (!ids.has(id)) fail('unbekanntes Bauteil ' + id); for (const [n] of a) { c++; const y = [...(jahre[n] || [])].sort(); if (!y.length) { fail(`${n} (${id}) nicht in den Touring-Katalogen`); continue; } out[n] = y.length === 1 ? `${y[0]}` : y.at(-1) - y[0] === y.length - 1 ? `${y[0]} bis ${y.at(-1)}` : y.join(', '); } }
for (const k in TOUR) for (const t of TOUR[k]) for (const id of t[2]) if (!ids.has(id)) fail('Rundgang: ' + id);
for (const w of WARTUNG) if (!ids.has(w[4])) fail('Wartung: ' + w[4]);
console.log(`${c} Teilenummern geprüft, ${bad} Fehler`); if (bad) process.exit(1);
export const baujahre = out;
