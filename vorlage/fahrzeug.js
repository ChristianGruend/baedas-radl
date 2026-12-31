import { harleyV2 } from '../../src/antriebe/harley-v2.js';
import { karosserie } from './karosserie.js';
import { extra, tour } from './texte.js';
import { teile } from './teile.js';

// Was fehlt, blendet die App aus: ohne `wartung`, `strom`, `fluss` gibt es den Menüpunkt nicht.
export default {
  id: '__ID__', name: '__NAME__', zeile: '__MARKE__ __MODELL__', bild: { datei: 'bilder/__ID__.jpg', lage: '50% 50%' },
  rolle: 'anleitung', // oder 'erinnerung': ohne Einkaufszettel und Pflegehinweise
  marke: '__MARKE__', modell: '__MODELL__',
  // PLATZHALTER-WERTE, durch echte ersetzen. Längen in Einheiten zu 100 mm (Bohrung 88,8 mm = 0.888)
  spec: {
    bore: 0.888, stroke: 1.08, rod: 1.887, // Bohrung, Hub, Pleuellänge
    prim: [25, 36], fin: [32, 70], // Zähne Primärtrieb, Endantrieb
    pairs: [[18, 31], [23, 27], [27, 23], [29, 19]], main: [17, 32], // Zahnpaare; alternativ gears: [Gesamtübersetzung je Gang]
    base: 7.96, cams: 1, idle: 950, max: 5000, // Abstand Motor zu Vorderachse, Nockenwellen, Leerlauf, Höchstdrehzahl
    fahrwerk: { raeder: 'speichen', scheiben: 1, sattelHinten: 35, gabel: 6.9 },
  },
  leistung: { nm: [[900, 68], [3600, 94], [5000, 84]], masse: 400, cwa: 0.7 }, // Vollgaskurve [U/min, Nm], kg mit Fahrer, Luftwiderstand cw mal Fläche in m²
  antrieb: harleyV2, karosserie, lack: 0x2a2f36, schuettel: 0.02, ton: 'blue', lampen: [[6.2, 8.4, 0, 7]],
  extra, tour, teile, quelle: { teile: '' },
};
