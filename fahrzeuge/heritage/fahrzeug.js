import { harleyV2 } from '../../src/antriebe/harley-v2.js';
import { karosserie } from './karosserie.js';
import { extra, tour } from './texte.js';
import { teile } from './teile.js';
import { wartung } from './wartung.js';
import { fluss } from './fluss.js';
import { katalogAuch } from './katalog.js';
import * as strom from './strom.js';

export default {
  id: 'heritage', name: 'Black Heritage', zeile: 'Heritage Softail Classic, Twin Cam 103B', bild: { datei: 'bilder/heritage.jpg', lage: '50% 38%' },
  rolle: 'anleitung', kennzeichen: ['V2', '103'], marke: 'Harley-Davidson', modell: 'Heritage Softail Classic (FLSTC)',
  spec: { bore: 0.984, stroke: 1.111, rod: 1.95, prim: [34, 46], fin: [32, 66], gears: [9.311, 6.454, 4.793, 3.882, 3.307, 2.79], base: 8.175, cams: 2, idle: 950, max: 5500, fahrwerk: { raeder: 'speichen', scheiben: 1, sattelHinten: 52, nabenkappe: true, gabel: 7.7, reflektor: 'lang' } },
  // 132 Nm bei 3000 und 342 kg fahrbereit: H-D Datenblatt 2016; 75 PS bei 5010: 2ri.de. Kurve dazwischen, cwA und Rollwiderstand geschätzt. Masse mit 82 kg Fahrer
  leistung: { nm: [[900, 95], [1500, 112], [2200, 125], [3000, 132], [3600, 129], [4300, 119], [5010, 105], [5500, 88]], masse: 424, cwa: 0.75 },
  antrieb: harleyV2, karosserie, lack: 0x1d1815, schuettel: 0.007, ton: 'heritage', lampen: [[6.35, 8.75, 0, 7], [6.15, 8.4, 1.85, 4], [6.15, 8.4, -1.85, 4]], vonLinks: /brems\w+-v/,
  extra, tour, teile, katalogAuch, wartung, wartungTakt: { erst: 1600, alle: 8000 }, strom, fluss,
  quelle: {
    teile: 'Aus dem Harley-Davidson Softail-Teilekatalog 2016. Vor dem Bestellen mit der Fahrgestellnummer beim Händler abgleichen.', katalog: 'Harley-Davidson Softail-Teilekatalog 2016',
    wartung: 'Auszug aus dem Wartungsplan im Harley-Davidson-Handbuch 2016 für Softail-Modelle.', wartungEnde: [80000, 'Die Tabelle im Handbuch endet bei 80.000 km, danach rechnet die App im gleichen Abstand weiter.'],
    strom: 'Übertragen aus dem Harley-Davidson-Werkstatthandbuch 2015 für Softail-Modelle. Beim Modelljahr 2016 hat der Hauptkabelbaum eine andere Nummer, einzelne Leitungen können abweichen. Vor Arbeiten an der Elektrik mit dem Plan zum Baujahr vergleichen und die Batterie abklemmen. Alarmanlage und Funkantenne sind nicht enthalten.',
  },
  altSpeicher: ['liste', 'wartung'],
};
