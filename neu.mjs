// Legt ein neues Fahrzeug aus der Vorlage an und trägt es ein:  node neu.mjs <kürzel> ["Name"] ["Marke"] ["Modell"]
// Ein vorhandener Platzhalter (nur `bald`) wird dabei zum richtigen Fahrzeug.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const [id, name = id && id[0].toUpperCase() + id.slice(1), marke = 'Marke', modell = 'Modell'] = process.argv.slice(2), ziel = `fahrzeuge/${id}`;
const stopp = (m) => { console.error(m); process.exit(1); };
if (!/^[a-z][a-z0-9-]*$/.test(id || '')) stopp('Aufruf: node neu.mjs <kürzel> ["Name"] ["Marke"] ["Modell"]. Das Kürzel besteht aus kleinen Buchstaben, Ziffern und Bindestrichen.');
if (existsSync(`${ziel}/fahrzeug.js`) && !(await import(`./${ziel}/fahrzeug.js`)).default.bald) stopp(`${ziel} gibt es schon.`);
mkdirSync(ziel, { recursive: true }); const js = (t) => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
for (const f of readdirSync('vorlage')) writeFileSync(`${ziel}/${f}`, readFileSync(`vorlage/${f}`, 'utf8').replaceAll('__ID__', id).replaceAll('__NAME__', js(name)).replaceAll('__MARKE__', js(marke)).replaceAll('__MODELL__', js(modell)));
let t = readFileSync('fahrzeuge/index.js', 'utf8'); const v = id.replace(/-(.)/g, (_, c) => c.toUpperCase());
if (!t.includes(`'./${id}/fahrzeug.js'`)) { t = t.replace('\nexport const FAHRZEUGE', `import ${v} from './${id}/fahrzeug.js';\n\nexport const FAHRZEUGE`).replace(/\n\nimport/g, '\nimport').replace('\n];', `\n  ${v},\n];`); writeFileSync('fahrzeuge/index.js', t); }
console.log(`${ziel} angelegt. Weiter mit NEUES-FAHRZEUG.md, dann: node build.mjs`);
