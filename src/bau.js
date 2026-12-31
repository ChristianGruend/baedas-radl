// Kern: setzt ein Fahrzeug aus Antrieb, Fahrwerk und Karosserie zusammen. Kennt keine Marke.
// Einheit 1 = 100 mm, x vorn, y oben, z rechte Fahrzeugseite.
import * as THREE from 'three';
import { merge } from './geo.js';
import { fahrwerk } from './fahrwerk.js';

const { max, min } = Math;
// Übersetzungen: entweder Zahnpaare (pairs + main) oder fertige Gesamtübersetzungen (gears)
export function rechne(s) {
  s.fix = (s.prim[1] / s.prim[0]) * (s.fin[1] / s.fin[0]);
  s.box = s.pairs ? [...s.pairs.map(([a, b]) => (b / a) * (s.main[1] / s.main[0])), 1] : s.gears.map((g) => g / s.fix);
  s.total = s.box.map((g) => g * s.fix); return s;
}

function label(text, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 256; c.height = o.h || 128;
  const g = c.getContext('2d'); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  if (o.draw) o.draw(g, c); else { g.fillStyle = o.fg || '#fff'; g.font = o.font || 'italic 700 90px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, transparent: !o.bg, metalness: 0.2, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
}

export function materials(lack) {
  const m = (color, metalness, roughness, x = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...x });
  const two = { side: THREE.DoubleSide };
  return {
    chrome: m(0xe8edf2, 1, 0.07, two), alu: m(0xb4bac0, 0.95, 0.34), steel: m(0x8d959c, 0.95, 0.27), dark: m(0x17191c, 0.5, 0.45, two), iron: m(0x3b4046, 0.8, 0.45),
    paint: new THREE.MeshPhysicalMaterial({ color: lack ?? 0x050506, metalness: 0.55, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.03, ...two }), smoke: m(0x1a1412, 0.3, 0.1), cream: m(0xd9d9d2, 0.2, 0.25, two), rubber: m(0x101011, 0, 0.86), white: m(0xe9e4d6, 0, 0.7, two),
    leather: m(0x121113, 0.05, 0.58, two), seat: m(0x161517, 0.02, 0.66), glass: m(0xd5e6f0, 0.1, 0.04, { transparent: true, opacity: 0.24, depthWrite: false, ...two }),
    amber: m(0xff8a1c, 0.1, 0.25, { emissive: 0x5a2400 }), red: m(0xc3131a, 0.15, 0.25, { emissive: 0x3a0204 }), lens: m(0xfff3d4, 0.1, 0.12, { emissive: 0xffdf9e, emissiveIntensity: 0.55 }),
    brass: m(0xc79a4a, 0.95, 0.3), bronze: m(0x9a6a3c, 0.85, 0.42), hot: m(0xd8231f, 0.5, 0.35, { emissive: 0x7a0a08 }), paper: m(0xb5452e, 0, 0.9), belt: m(0x1a1b1d, 0.05, 0.8), fire: new THREE.MeshBasicMaterial({ color: 0xffa53a, transparent: true, opacity: 0, depthWrite: false }),
  };
}
export function bauen(fz) {
  const S = fz.spec, M = materials(fz.lack), root = new THREE.Group(), parts = [], ticks = [];
  const add = (parent, items) => {
    const by = new Map();
    for (const [mt, g] of items) { const k = typeof mt === 'string' ? M[mt] : mt; if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
    for (const [mt, gs] of by) { const me = new THREE.Mesh(merge(gs), mt); me.userData.mat = mt; parent.add(me); }
    return parent;
  };
  // o.x = wird im Röntgenblick durchsichtig, o.s = Startzeitpunkt beim Zerlegen (0..0.6)
  const part = (id, ex, items = [], o = {}) => {
    const g = new THREE.Group(); g.userData = { id, ex: new THREE.Vector3(...ex), xray: !!o.x, s: o.s || 0 }; add(g, items); root.add(g); parts.push(g); return g;
  };
  const node = (p, items, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); add(g, items); p.add(g); return g; };
  const lr = (f) => [...f(1), ...f(-1)];

  // Jeder Baustein bekommt alles, was die vorigen geliefert haben
  const c = { S, M, root, parts, ticks, add, part, node, lr, label };
  Object.assign(c, fz.antrieb(c)); Object.assign(c, (fz.fahrwerk || fahrwerk)(c)); fz.karosserie(c);

  const state = { crank: 0, out: 0, clutch: 1, gear: 0, takt: { f: 0, r: 0 }, fire: true, wheel: 0 };
  const tick = () => { for (const t of ticks) t(state); ticks.hot?.(); };
  const explode = (e) => { for (const p of parts) { const s = p.userData.s, t = min(max((e - s * 0.7) / (1 - 0.35 - 0 * s), 0), 1), k = t * t * (3 - 2 * t); p.position.copy(p.userData.ex).multiplyScalar(k); } };
  const ENG = parts.filter((p) => /^(kurbel|pleuel|kolben|gehaeuse|ausgleich|zylinder|kopf|kerze|deckel-|ventile|stoessel|nocken|oelpumpe|oelfilter|ansaug|luftfilter|licht|hupe)/.test(p.userData.id)), base = ENG.map(() => new THREE.Vector3());
  const shake = (a) => { ENG.forEach((p) => { p.position.x = (p.userData.px ?? p.position.x) + a[0]; p.position.y = (p.userData.py ?? p.position.y) + a[1]; }); }; void base;
  const _ex = explode, explode2 = (e) => { _ex(e); for (const p of ENG) { p.userData.px = p.position.x; p.userData.py = p.position.y; } };
  explode2(0); tick(); return { root, parts, M, S, state, tick, explode: explode2, shake };
}
