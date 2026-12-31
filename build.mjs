// Baut eine einzige HTML-Datei, die offline läuft.
//   node build.mjs            private Fassung (nur mit privat/config.json) -> dist/baedas-radl.html
//   node build.mjs --public   öffentliche Fassung                         -> docs/index.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

const offen = process.argv.includes('--public') || !existsSync('privat/config.json');
const C = offen ? { ziel: 'docs/index.html', kopf: '<p>Such dir eine aus: Tippe auf ein Motorrad.</p>', fahrzeuge: {} } : JSON.parse(readFileSync('privat/config.json', 'utf8'));
const { FAHRZEUGE } = await import('./fahrzeuge/index.js'), von = (f) => C.fahrzeuge[f.id] || {}; // private Angaben überschreiben den Steckbrief

// Prüft Steckbriefe und, soweit die Kataloge in quellen/ liegen, jede Teilenummer
writeFileSync('src/jahre.json', JSON.stringify((await import('./pruefen.mjs')).jahre, null, 1) + '\n');

const b64 = (p, t) => `data:${t};base64,${readFileSync(p).toString('base64')}`, bild = (p) => (existsSync(p) ? b64(p, 'image/jpeg') : '');
const font = (fam, w) => { const f = fam.toLowerCase(); return `@font-face{font-family:${fam};font-weight:${w};font-display:swap;src:url(${b64(`node_modules/@fontsource/${f}/files/${f}-latin-${w}-normal.woff2`, 'font/woff2')}) format("woff2")}`; };
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const da = FAHRZEUGE.filter((f) => !f.bald), bald = FAHRZEUGE.filter((f) => f.bald), plane = readFileSync('src/plane.svg', 'utf8').trim();
const kachel = (f) => `  <button data-bike="${f.id}"><img alt="" style="object-position:${f.bild?.lage || '50% 50%'}" src="${bild(von(f).bild || f.bild?.datei || '')}"><div><h1>${f.name}</h1><p>${von(f).zeile || f.zeile || ''}</p><span class="los">Ansehen</span></div></button>`;
const schlaf = (f) => `  <button class="s" data-bald="${f.id}" aria-disabled="true">${plane}<div><h1>${f.name}</h1><p>${f.bald}</p></div></button>`;
const kat = offen ? {} : Object.fromEntries(da.filter((f) => existsSync(`privat/katalog/${f.id}.json`)).map((f) => [f.id, JSON.parse(readFileSync(`privat/katalog/${f.id}.json`, 'utf8'))]));
const put = {
  '/*FONTS*/': font('Oswald', 600) + font('Barlow', 400) + font('Barlow', 600), '/*KOPF*/': C.kopf, '/*RASTER*/': `--hoch:auto repeat(${da.length},minmax(170px,1fr))${bald.length ? ` repeat(${bald.length},128px)` : ''};--quer:repeat(${da.length},minmax(220px,1fr))${bald.length ? ` repeat(${bald.length},minmax(150px,.7fr))` : ''}`, '/*GARAGE*/': [...da.map(kachel), ...bald.map(schlaf)].join('\n'),
  '/*JAHRE*/': `window.__JAHRE__=${readFileSync('src/jahre.json', 'utf8').trim()};window.__TON__=${readFileSync('src/ton.json', 'utf8')};window.__KATALOG__=${JSON.stringify(kat)};window.__KENNZEICHEN__=${JSON.stringify(Object.fromEntries(da.map((f) => [f.id, von(f).kennzeichen || f.kennzeichen])))}`,
  '/*APP*/': r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'),
};
let h = readFileSync('src/index.html', 'utf8'); for (const [k, v] of Object.entries(put)) { if (!h.includes(k)) throw new Error('Platzhalter fehlt: ' + k); h = h.replace(k, () => v); }
mkdirSync(dirname(C.ziel), { recursive: true }); writeFileSync(C.ziel, h); console.log(offen ? 'öffentlich:' : 'privat:', C.ziel, (h.length / 1e6).toFixed(2), 'MB');
