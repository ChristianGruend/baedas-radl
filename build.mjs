// Baut eine einzige HTML-Datei, die offline läuft.
//   node build.mjs            private Fassung (nur mit privat/config.json) -> dist/baedas-radl.html
//   node build.mjs --public   öffentliche Fassung                         -> docs/index.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

const offen = process.argv.includes('--public') || !existsSync('privat/config.json');
const C = offen ? {
  kennzeichen: ['V2', '1340'], ziel: 'docs/index.html', bildH: 'bilder/heritage.jpg', bildB: 'bilder/blue.jpg',
  kopf: '<p>Such dir eine aus: Tippe auf ein Motorrad.</p>', subH: 'Heritage Softail Classic, Twin Cam 103B', subB: 'Electra Glide Ultra Classic, Evo 1340',
} : JSON.parse(readFileSync('privat/config.json', 'utf8'));

// Ohne Kataloge (liegen aus Urheberrechtsgründen nicht im Repo) gilt der zuletzt geprüfte Stand
if (existsSync('quellen/kath16.txt')) writeFileSync('src/jahre.json', JSON.stringify((await import('./pruefen.mjs')).baujahre, null, 1) + '\n');
else console.log('Keine Kataloge in quellen/: Nummernprüfung übersprungen');

const b64 = (p, t) => `data:${t};base64,${readFileSync(p).toString('base64')}`, bild = (p) => (existsSync(p) ? b64(p, 'image/jpeg') : '');
const font = (fam, w) => { const f = fam.toLowerCase(); return `@font-face{font-family:${fam};font-weight:${w};font-display:swap;src:url(${b64(`node_modules/@fontsource/${f}/files/${f}-latin-${w}-normal.woff2`, 'font/woff2')}) format("woff2")}`; };
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const put = {
  '/*FONTS*/': font('Oswald', 600) + font('Barlow', 400) + font('Barlow', 600), '/*PLAKAT_H*/': bild(C.bildH), '/*PLAKAT_B*/': bild(C.bildB), '/*KOPF*/': C.kopf, '/*SUB_H*/': C.subH, '/*SUB_B*/': C.subB,
  '/*JAHRE*/': `window.__JAHRE__=${readFileSync('src/jahre.json', 'utf8').trim()};window.__TON__=${readFileSync('src/ton.json', 'utf8')};window.__KENNZEICHEN__=${JSON.stringify(C.kennzeichen)}`,
  '/*APP*/': r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'),
};
let h = readFileSync('src/index.html', 'utf8'); for (const [k, v] of Object.entries(put)) { if (!h.includes(k)) throw new Error('Platzhalter fehlt: ' + k); h = h.replace(k, () => v); }
mkdirSync(dirname(C.ziel), { recursive: true }); writeFileSync(C.ziel, h); console.log(offen ? 'öffentlich:' : 'privat:', C.ziel, (h.length / 1e6).toFixed(2), 'MB');
