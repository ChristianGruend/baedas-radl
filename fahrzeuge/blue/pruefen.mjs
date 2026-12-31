// Gleicht die Bestellnummern mit den Touring-Katalogen ab und liefert die Baujahre je Nummer (nur Zeilen mit FLHTCU).
export const quellen = ['kat9394.html', 'kat9596.html', 'kat97.html', 'kat98.txt'];
export default function ({ rd, fail, teile }) {
  const jahre = {}, add = (n, y) => (jahre[n] ??= new Set()).add(y), rows = (f) => [...rd(f).matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => [...r[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()));
  for (const [f, ys] of [['kat9394.html', [1993, 1994]], ['kat9596.html', [1995, 1996]], ['kat97.html', [1997]]]) for (const r of rows(f)) { if (r.length < 4) continue; const n = r[1].split(/\s|New/)[0], m = r[3].split(',').map((x) => x.trim()); for (const y of ys) if (m.includes('ALL') || m.includes('FLHTCU') || m.includes('FLHTCU ' + y)) add(n, y); }
  const k98 = rd('kat98.txt'); for (const n of Object.keys(jahre)) if (k98.includes(n)) add(n, 1998);
  const out = {}; for (const [id, a] of Object.entries(teile)) { for (const [n] of a) { const y = [...(jahre[n] || [])].sort(); if (!y.length) { fail(`${n} (${id}) nicht in den Touring-Katalogen`); continue; } out[n] = y.length === 1 ? `${y[0]}` : y.at(-1) - y[0] === y.length - 1 ? `${y[0]} bis ${y.at(-1)}` : y.join(', '); } }
  return out;
}
