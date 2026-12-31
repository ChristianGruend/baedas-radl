import { harleyV2 } from '../../src/antriebe/harley-v2.js';
import { karosserie } from './karosserie.js';
import { extra, tour } from './texte.js';
import { teile } from './teile.js';

export default {
  id: 'blue', name: 'Blue Road', zeile: 'Electra Glide Ultra Classic, Evo 1340', bild: { datei: 'bilder/blue.jpg', lage: '50% 58%' }, kennzeichen: ['V2', '1340'],
  rolle: 'erinnerung', marke: 'Harley-Davidson', modell: 'Electra Glide Ultra Classic (FLHTCU)',
  spec: { bore: 0.888, stroke: 1.08, rod: 1.887, prim: [25, 36], fin: [32, 70], pairs: [[18, 31], [23, 27], [27, 23], [29, 19]], main: [17, 32], base: 7.96, cams: 1, idle: 950, max: 5000, fahrwerk: { raeder: 'guss', scheiben: 2, sattelHinten: 35, gabel: 6.9 } },
  // 60 PS bei 5000: moto.it (FLHTCU 1994-98); 94 Nm bei 3600: bikez.com. Kurve dazwischen, Masse (mit 82 kg Fahrer), cwA und Rollwiderstand geschätzt
  leistung: { nm: [[900, 68], [1600, 80], [2500, 89], [3600, 94], [4300, 91], [5000, 84.3]], masse: 454, cwa: 0.85 },
  antrieb: harleyV2, karosserie, lack: 0x174a80, schuettel: 0.055, ton: 'blue', lampen: [[6.45, 8.75, 0, 7], [6.2, 7.75, 1.9, 4], [6.2, 7.75, -1.9, 4]],
  himmel: 'linear-gradient(#0b1420 0,#17283c 40%,#35506a 58%,#131a22 66%,#080b0f 100%)',
  extra, tour, teile, quelle: { teile: 'Aus den Harley-Davidson Touring-Katalogen 1993 bis 1998.' },
  erinnerung: { karte: 'Geschichten mit der Blauen aufschreiben', text: 'Platz für die Geschichten mit der Blauen: Touren, Pannen, schöne Tage.', beispiel: 'Die erste große Tour ging nach …' },
  altSpeicher: ['notiz'],
};
