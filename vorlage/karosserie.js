// Einfaches Grundgerüst zum Weiterbauen. Einheit 1 = 100 mm, x vorn, y oben, z rechts.
// part(id, [Richtung beim Zerlegen], [[Material, Geometrie], ...], { x: im Röntgen durchsichtig, s: Startzeitpunkt })
import * as THREE from 'three';
import { merge, clean, at, rot, cyl, sph, box, torus, rod, tube, lathe, ring, shape, ext, smooth, hull, gear, surf, loft, spring, beltPath } from '../../src/geo.js';

const { sin, cos, PI, sqrt, abs, max, min, hypot } = Math, D = PI / 180, GAB = 22.5 * D;

export function karosserie({ part, lr, label, K, cp, deck, rx, fx, F, fend, plate, bars, cables, mirrors }) {
  const N = [3.9, 7.6]; // Lenkkopf
  part('rahmen', [0, 0, 0], [['dark', tube([[N[0], N[1], 0], [2.0, 6.9, 0], [-1.6, 6.5, 0], [-4.2, 5.6, 0]], 0.2, 50, 12)], ...lr((s) => [['dark', tube([[N[0], 7.0, s * 0.2], [3.5, 4.6, s * 0.7], [3.0, 1.7, s * 0.95], [0, 1.4, s * 1.0], [-3.2, 1.6, s * 1.0], [-4.0, 3.4, s * 0.95], [-4.2, 5.6, s * 0.4]], 0.14, 80, 12)]])]);
  part('schwinge', [-2.4, -1.4, 0], lr((s) => [['dark', rod([-3.6, 2.9, s * 0.95], [rx, 3.24, s * 0.95], 0.17)]]), { s: 0.1 });
  part('federbein', [-2.2, 1.6, 0], lr((s) => [['chrome', rod([-5.4, 5.6, s * 1.25], [rx + 0.4, 3.3, s * 1.25], 0.08)], ['steel', rod([-5.5, 5.4, s * 1.25], [rx + 1.0, 3.9, s * 1.25], 0.22)]]), { s: 0.12 });
  part('tank', [0.6, 7.4, 0], [['paint', loft([{ x: 3.3, y: 7.8, z: 0, w: 0.3, u: 0.3, d: 0.3, n: 2.4 }, { x: 2.7, y: 7.75, z: 0, w: 1.05, u: 0.75, d: 0.6, n: 2.4 }, { x: 1.0, y: 7.55, z: 0, w: 1.4, u: 0.85, d: 0.65, n: 2.4 }, { x: -1.0, y: 7.1, z: 0, w: 0.85, u: 0.5, d: 0.35, n: 2.4 }, { x: -1.5, y: 6.95, z: 0, w: 0.2, u: 0.15, d: 0.15, n: 2.4 }]).g]], { x: 1, s: 0.04 });
  part('sitz', [-1.0, 6.6, 0], [['seat', loft([{ x: -1.3, y: 6.9, z: 0, w: 0.5, u: 0.15, d: 0.2, n: 2.6 }, { x: -2.6, y: 6.6, z: 0, w: 1.4, u: 0.35, d: 0.35, n: 2.6 }, { x: -4.4, y: 6.7, z: 0, w: 1.45, u: 0.4, d: 0.4, n: 2.6 }, { x: -7.0, y: 7.2, z: 0, w: 0.9, u: 0.35, d: 0.3, n: 2.6 }, { x: -7.4, y: 7.25, z: 0, w: 0.2, u: 0.1, d: 0.1, n: 2.6 }]).g]], { x: 1, s: 0.06 });
  part('fender-v', [3.6, 4.4, 0], fend([fx, 3.24], 3.6, 0.85, 175, 40, () => 0.9), { s: 0.04 });
  part('fender-h', [-4.6, 5.0, 0], fend([rx, 3.24], 3.7, 1.1, 185, 25, () => 1.3), { x: 1, s: 0.06 });
  part('lenker', [0.6, 9.2, 0], bars({ x: 3.4, y: 9.0 }), { s: 0.06 });
  part('scheinwerfer', [6.0, 3.0, 0], [['chrome', at(lathe([[0.1, -0.7], [0.6, -0.5], [0.85, 0], [0.9, 0.3], [0.8, 0.3]], 'x', 40), 5.6, 8.4, 0)], ['lens', at(cyl(0.8, 0.8, 0.06, 'x', 40), 5.86, 8.4, 0)]], { s: 0 });
  part('ruecklicht', [-7.6, 3.2, 0], [['chrome', at(box(0.35, 0.5, 0.9, 0.1), rx - 3.3, 5.6, 0)], ['red', at(box(0.14, 0.4, 0.75, 0.06), rx - 3.52, 5.6, 0)]], { s: 0 });
  part('auspuff', [0, -3.4, 6.4], ['r', 'f'].flatMap((c, i) => [['chrome', tube([cp(c, deck + 0.3, i ? 0.95 : -0.95, 0.25), [i ? 3.0 : -1.3, 5.2, 1.0], [i ? 2.6 : -1.2, 3.6 - i * 0.6, 1.8], [i ? 0.6 : -3.0, 3.0 - i * 0.7, 2.0], [i ? -4 : -10, 3.0 - i * 0.7, 2.0]], 0.25, 80, 14)]]), { s: 0.02 });
}
