// Gleicht die Bestellnummern mit dem Softail-Katalog 2016 ab. Umbrochene Nummern ("32362-" / "04A") werden zusammengesetzt.
export const quellen = ['kath16.txt'];
export default function ({ rd, fail, teile }) {
  const L = rd('kath16.txt').split('\n'), nums = new Set(rd('kath16.txt').match(/\b\d{4,8}(?:-\d{2}[A-Z]{0,4})?[A-Z]?\b/g));
  L.forEach((l, i) => { const m = l.match(/^\W*(?:\d{1,3}\s+)?(\d{4,6}-)\s/); if (m) for (const n of L.slice(i + 1, i + 4)) { const s = n.match(/^\s*(\d{2}[A-Z]{0,4})\b/); if (s) { nums.add(m[1] + s[1]); break; } } });
  for (const [id, a] of Object.entries(teile)) for (const [n] of a) if (!nums.has(n)) fail(`${n} (${id}) nicht im Softail-Katalog 2016`);
}
