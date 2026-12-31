// Baut beide Maschinen aus Einzelteilen. Einheit 1 = 100 mm, x vorn, y oben, z rechte Fahrzeugseite.
import * as THREE from 'three';
import { merge, clean, at, rot, cyl, sph, box, torus, rod, tube, lathe, ring, shape, ext, smooth, hull, gear, surf, loft, spring, beltPath } from './geo.js';

const { sin, cos, PI, sqrt, abs, max, min, hypot } = Math;
const D = PI / 180, GAB = 22.5 * D;

export const SPEC = {
  heritage: { bore: 0.984, stroke: 1.111, rod: 1.95, prim: [34, 46], fin: [32, 66], gears: [9.311, 6.454, 4.793, 3.882, 3.307, 2.79], base: 8.175, cams: 2, idle: 950, max: 5500 },
  blue: { bore: 0.888, stroke: 1.08, rod: 1.887, prim: [25, 36], fin: [32, 70], pairs: [[18, 31], [23, 27], [27, 23], [29, 19]], main: [17, 32], base: 7.96, cams: 1, idle: 950, max: 5000 },
};
for (const s of Object.values(SPEC)) {
  s.fix = (s.prim[1] / s.prim[0]) * (s.fin[1] / s.fin[0]);
  if (s.pairs) s.box = [...s.pairs.map(([a, b]) => (b / a) * (s.main[1] / s.main[0])), 1];
  else s.box = s.gears.map((g) => g / s.fix);
  s.total = s.box.map((g) => g * s.fix);
}

function label(text, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 256; c.height = o.h || 128;
  const g = c.getContext('2d'); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  if (o.draw) o.draw(g, c); else { g.fillStyle = o.fg || '#fff'; g.font = o.font || 'italic 700 90px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, transparent: !o.bg, metalness: 0.2, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
}

export function materials(kind) {
  const m = (color, metalness, roughness, x = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...x });
  const two = { side: THREE.DoubleSide };
  return {
    chrome: m(0xe8edf2, 1, 0.07, two), alu: m(0xb4bac0, 0.95, 0.34), steel: m(0x8d959c, 0.95, 0.27), dark: m(0x17191c, 0.5, 0.45, two), iron: m(0x3b4046, 0.8, 0.45),
    paint: m(kind === 'blue' ? 0x174a80 : 0x050506, 0.45, 0.15, two), cream: m(0xd9d9d2, 0.2, 0.25, two), rubber: m(0x101011, 0, 0.86), white: m(0xe9e4d6, 0, 0.7, two),
    leather: m(0x121113, 0.05, 0.58, two), seat: m(0x161517, 0.02, 0.66), glass: m(0xd5e6f0, 0.1, 0.04, { transparent: true, opacity: 0.24, depthWrite: false, ...two }),
    amber: m(0xff8a1c, 0.1, 0.25, { emissive: 0x5a2400 }), red: m(0xc3131a, 0.15, 0.25, { emissive: 0x3a0204 }), lens: m(0xfff3d4, 0.1, 0.12, { emissive: 0xffdf9e, emissiveIntensity: 0.55 }),
    brass: m(0xc79a4a, 0.95, 0.3), bronze: m(0x9a6a3c, 0.85, 0.42), hot: m(0xd8231f, 0.5, 0.35, { emissive: 0x7a0a08 }), paper: m(0xb5452e, 0, 0.9), belt: m(0x1a1b1d, 0.05, 0.8), fire: new THREE.MeshBasicMaterial({ color: 0xffa53a, transparent: true, opacity: 0, depthWrite: false }),
  };
}

export function buildBike(kind) {
  const S = SPEC[kind], her = kind === 'heritage', M = materials(kind), root = new THREE.Group(), parts = [], ticks = [];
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

  // ───────── Motor ─────────
  const K = [0.65, 3.0], R = S.stroke / 2, L = S.rod, T = [-2.15, 3.2];
  const ax = { f: [sin(GAB), cos(GAB)], r: [-sin(GAB), cos(GAB)] };
  const cp = (c, d, o = 0, z = 0) => [K[0] + ax[c][0] * d + ax[c][1] * o, K[1] + ax[c][1] * d - ax[c][0] * o, z]; // d entlang der Zylinderachse, o quer (+ = vorn)
  const onCyl = (c, g, d, o = 0, z = 0) => { rot(g, 0, 0, c === 'f' ? -GAB : GAB); const p = cp(c, d, o, z); return at(g, ...p); };
  const inner = { f: -1, r: 1 }, deck = L + R + 0.33;

  const kw = part('kurbelwelle', [0, 0, 0]);
  const web = () => ext(shape(smooth([[-0.98, 0.1], [-0.62, 0.78], [0, 0.97], [0.62, 0.78], [0.98, 0.1], [0.8, -0.58], [0, -0.98], [-0.8, -0.58]], 48), [[0.45, -0.35, 0.13], [-0.45, -0.35, 0.13], [0, -0.62, 0.13]]), 0.3, 0.03);
  const kwn = node(kw, [['steel', at(web(), 0, 0, 0.37)], ['steel', at(web(), 0, 0, -0.37)], ['alu', at(cyl(0.17, 0.17, 1.05, 'z'), 0, R, 0)], ['alu', at(cyl(0.2, 0.17, 1.05, 'z'), 0, 0, 1.0)], ['alu', at(cyl(0.17, 0.2, 1.3, 'z'), 0, 0, -1.15)]], [...K, 0]);
  const pl = part('pleuel', [0, 0, 0]), ko = part('kolben', [0, 0, 0]), rods = {}, pis = {};
  for (const c of ['f', 'r']) {
    const zs = c === 'f' ? [0] : [0.13, -0.13], w = c === 'f' ? 0.13 : 0.1;
    rods[c] = node(pl, zs.flatMap((z) => [['iron', at(ring(0.31, 0.18, w, 'z', 28), 0, 0, z)]]).concat([['iron', at(ring(0.2, 0.12, 0.26, 'z', 24), 0, L, 0)], ['iron', at(ext([[-0.13, 0.27], [0.13, 0.27], [0.085, L - 0.16], [-0.085, L - 0.16]], 0.13, 0.02), 0, 0, 0)]]));
    const b = S.bore / 2 - 0.008;
    pis[c] = node(ko, [['alu', lathe([[0, 0.3], [b - 0.04, 0.3], [b, 0.26], [b, 0.2], [b - 0.03, 0.2], [b - 0.03, 0.17], [b, 0.17], [b, 0.11], [b - 0.03, 0.11], [b - 0.03, 0.08], [b, 0.08], [b, -0.32], [b - 0.05, -0.34], [b - 0.06, 0.1], [0, 0.14]], 'y', 36)], ['iron', at(ring(b + 0.006, b - 0.05, 0.028), 0, 0.185, 0)], ['iron', at(ring(b + 0.006, b - 0.05, 0.028), 0, 0.095, 0)], ['steel', cyl(0.11, 0.11, 0.8, 'z')]]);
    pis[c].rotation.z = c === 'f' ? -GAB : GAB;
    const fl = node(ko, [['fire', cyl(b * 0.96, b * 0.96, 0.24)]]); fl.rotation.z = pis[c].rotation.z; pis[c].userData.fire = fl;
  }
  const caseS = [[-1.5, -0.2], [-1.2, -0.95], [-0.45, -1.3], [0.55, -1.3], [1.2, -0.9], [1.42, -0.1], [1.45, 0.75], [0.95, 1.4], [0.35, 1.62], [0, 1.45], [-0.35, 1.62], [-0.95, 1.4], [-1.5, 0.7]].map((p) => [p[0] + K[0], p[1] + K[1]]);
  const half = (s) => [['dark', at(ext(shape(caseS, [[K[0], K[1], 0.32]]), 0.09, 0.02), 0, 0, s * 0.86)], ['dark', at(ext(shape(caseS, [[K[0], K[1], 1.08]]), 0.82, 0.03), 0, 0, s * 0.43)], ['alu', at(ring(0.36, 0.22, 0.16, 'z'), ...K, s * 0.88)]];
  part('gehaeuse-r', [0, 0, 3.4], half(1), { x: 1, s: 0.42 });
  part('gehaeuse-l', [0, 0, -3.4], half(-1), { x: 1, s: 0.42 });
  if (her) {
    const ba = part('ausgleich', [0, -2.6, 0], [], { s: 0.5 }), bal = [[-0.95, -0.55], [0.95, -0.55]].map(([x, y]) => node(ba, [['steel', cyl(0.1, 0.1, 1.3, 'z')], ['iron', at(ext([[-0.3, 0], [0.3, 0], [0.22, -0.26], [-0.22, -0.26]], 0.5, 0.02), 0, 0, 0)], ['bronze', at(gear(16, 0.2, 0.08, 0.08), 0, 0, -0.68)]], [K[0] + x, K[1] + y, 0]));
    ticks.push((s) => bal.forEach((b) => { b.rotation.z = s.crank; }));
  }
  // Zylinder, Köpfe, Kipphebeldeckel
  for (const c of ['f', 'r']) {
    const e = (k) => [ax[c][0] * k * 1.5, ax[c][1] * k, 0], r0 = S.bore / 2 + 0.09, it = [['dark', onCyl(c, lathe([[S.bore / 2, -0.9], [r0, -0.9], [r0, 0.62], [S.bore / 2, 0.62], [S.bore / 2, -0.9]], 'y', 36, 0.4), deck - 0.62)]];
    for (let i = 0; i < 11; i++) { const g = box(1.62, 0.045, 1.5, 0.02), y = deck - 1.12 + i * 0.112; it.push([i % 1 ? 'dark' : 'dark', onCyl(c, ring(0.82 + (i > 8 ? 0.02 : 0), S.bore / 2 + 0.03, 0.045, 'y', 32), y)]); it.push(['alu', onCyl(c, ring(0.826 + (i > 8 ? 0.02 : 0), 0.8, 0.018, 'y', 32), y)]); g.dispose(); }
    part('zylinder-' + c, e(2.7), it, { x: 1, s: 0.3 });
    const h = [['dark', onCyl(c, box(1.35, 0.5, 1.2, 0.1), deck + 0.36)]];
    for (let i = 0; i < 6; i++) h.push(['dark', onCyl(c, box(1.78, 0.045, 1.56, 0.02), deck + 0.1 + i * 0.105)], ['alu', onCyl(c, box(1.79, 0.016, 1.57, 0), deck + 0.1 + i * 0.105)]);
    h.push(['alu', onCyl(c, rot(cyl(0.3, 0.3, 0.5, 'x'), 0, 0, 0), deck + 0.36, inner[c] * 0.72)], ['alu', onCyl(c, cyl(0.29, 0.29, 0.4, 'x'), deck + 0.3, -inner[c] * 0.78, 0.25)]);
    part('kopf-' + c, e(4.5), h, { x: 1, s: 0.22 });
    part('kerze-' + c, [e(4.5)[0], e(4.5)[1], 2.2], [['white', onCyl(c, rot(cyl(0.07, 0.06, 0.4, 'z'), -0.45), deck + 0.42, 0, 1.02)], ['steel', onCyl(c, rot(cyl(0.11, 0.11, 0.12, 'z'), -0.45), deck + 0.36, 0, 0.84)], ['dark', onCyl(c, rot(cyl(0.12, 0.1, 0.3, 'z'), -0.45), deck + 0.52, 0, 1.24)]], { s: 0.2 });
    const y0 = deck + 0.76;
    part('deckel-' + c, e(6.6), [['chrome', onCyl(c, box(1.72, 0.24, 1.5, 0.08), y0 + 0.06)], ['chrome', onCyl(c, box(1.62, 0.2, 1.42, 0.09), y0 + 0.27)], ['chrome', onCyl(c, box(her ? 1.36 : 1.5, 0.17, 1.2, 0.08), y0 + 0.43)], ...[-0.7, 0.7].flatMap((o) => [0.6, -0.6].map((z) => ['steel', onCyl(c, cyl(0.05, 0.05, 0.08), y0 + 0.4, o * 0.98, z)]))], { x: 1, s: 0.12 });
  }
  // Ventiltrieb
  const vt = part('ventile', [0, 0, 0], [], { s: 0.2 }), sr = part('stoessel', [0, 0, 2.6], [], { s: 0.25 }), valves = [];
  const cz = 1.13, camC = S.cams === 2 ? { f: [K[0] + 0.42, K[1] + 0.98], r: [K[0] - 0.42, K[1] + 0.98] } : { f: [K[0], K[1] + 0.92], r: [K[0], K[1] + 0.92] };
  const nw = part('nockenwelle', [0, 0, 5.1], [], { s: 0.34 }), camN = {};
  const peak = { ex: 250, in: 470 }, off = { f: 0, r: 315 };
  for (const c of S.cams === 2 ? ['f', 'r'] : ['f']) {
    const it = [['steel', at(cyl(0.1, 0.1, 0.95, 'z'), 0, 0, 0.05)]];
    if (S.cams === 2) it.push(['bronze', at(gear(34, 0.37, 0.07, 0.09, 5), 0, 0, 0.42)]); else it.push(['bronze', at(gear(44, 0.6, 0.12, 0.09, 6), 0, 0, 0.38)]);
    camN[c] = node(nw, it, [...camC[c], cz]);
  }
  if (S.cams === 1) camN.r = camN.f;
  const pinG = node(nw, [['bronze', S.cams === 2 ? gear(17, 0.185, 0.07, 0.1) : gear(22, 0.31, 0.12, 0.12)]], [...K, cz + (S.cams === 2 ? 0.42 : 0.38)]);
  if (S.cams === 2) { const q = (a, ra, b, rb, z) => { const p = beltPath(a, ra, b, rb), pts = []; for (let i = 0; i < 40; i++) { const t = p.at(i / 40 * p.L); pts.push([t[0], t[1], z]); } return tube(pts, 0.028, 100, 6, true); }; add(nw, [['iron', q(camC.r, 0.38, K, 0.2, cz + 0.42)], ['iron', q(camC.r, 0.2, camC.f, 0.2, cz + 0.55)], ['paper', at(box(0.09, 0.4, 0.09, 0.03), K[0] - 0.02, K[1] + 0.5, cz + 0.42)], ['paper', at(box(0.42, 0.08, 0.09, 0.03), K[0], K[1] + 1.22, cz + 0.55)]]); }
  const lobe = () => ext(smooth([[0.17, 0], [0.12, -0.12], [0, -0.17], [-0.12, -0.12], [-0.17, 0], [-0.12, 0.14], [0, 0.3], [0.12, 0.14]], 32), 0.13, 0.01, 6);
  const lift = (c, p) => { let d = ((c - p + 540) % 720 + 720) % 720 - 180; d = ((d + 360) % 720) - 360; d = ((c - p) % 720 + 1080) % 720 - 360; return abs(d) < 125 ? cos(d / 125 * PI / 2) ** 2 : 0; };
  let li = 0;
  for (const c of ['f', 'r']) for (const k of ['in', 'ex']) {
    const sgn = k === 'in' ? inner[c] : -inner[c], z = cz - 0.32 + (S.cams === 2 ? (k === 'in' ? 0.2 : 0) : li * 0.17); li++;
    const pk = (peak[k] + off[c]) / 2; // Nockenspitze oben, wenn das Ventil voll offen ist
    node(camN[c], [['steel', rot(lobe(), 0, 0, pk * D)]], [0, 0, z - cz]);
    const lp = [camC[c][0] + (S.cams === 2 ? 0 : (c === 'f' ? 1 : -1) * 0.18), camC[c][1] + 0.42, z], top = cp(c, deck + 0.98, sgn * 0.42, 0.62), dir = new THREE.Vector3(top[0] - lp[0], top[1] - lp[1], top[2] - lp[2]).normalize();
    const n = node(sr, [['steel', rod(lp, [lp[0] + dir.x * 0.4, lp[1] + dir.y * 0.4, lp[2] + dir.z * 0.4], 0.12)], ['alu', rod(lp, top, 0.045)], ['brass', at(sph(0.06), ...top)]]);
    const vb = cp(c, deck + 0.1, sgn * 0.25, 0), v = node(vt, [['steel', lathe([[0, 0], [(k === 'in' ? 0.235 : 0.2), 0], [(k === 'in' ? 0.235 : 0.2), 0.03], [0.05, 0.13], [0.04, 0.85], [0, 0.85]], 'y', 24)], ['brass', at(cyl(0.12, 0.09, 0.07), 0, 0.8, 0)]], vb);
    v.rotation.z = c === 'f' ? -GAB : GAB; const vs = node(v, [['iron', at(spring(0.12, 0.022, 0.42, 5), 0, 0.21, 0)]], [0, 0.36, 0]);
    const rk = node(vt, [['iron', cyl(0.11, 0.11, 0.5, 'z')], ['iron', at(box(0.3, 0.1, 0.13, 0.04), -sgn * 0.1, 0.02, -0.26)], ['iron', at(box(0.3, 0.1, 0.13, 0.04), sgn * 0.05, 0.02, 0.3)]], cp(c, deck + 1.02, sgn * 0.36, 0.3)); rk.rotation.z = v.rotation.z;
    valves.push({ c, k, n, v, vs, rk, dir, vb, sgn, ad: new THREE.Vector3(...ax[c], 0) });
  }
  ticks.push((s) => {
    const a = -s.crank; kwn.rotation.z = a + GAB; // s.crank = 0: vorderer Zylinder zündet
    const ph = s.crank + GAB - 0, P = [K[0] + R * sin(ph), K[1] + R * cos(ph)]; kwn.rotation.z = -ph;
    for (const c of ['f', 'r']) {
      const u = ax[c], px = P[0] - K[0], py = P[1] - K[1], al = px * u[0] + py * u[1], q = px * u[1] - py * u[0], d = al + sqrt(L * L - q * q), W = [K[0] + u[0] * d, K[1] + u[1] * d];
      rods[c].position.set(P[0], P[1], 0); rods[c].rotation.z = Math.atan2(-(W[0] - P[0]), W[1] - P[1]); pis[c].position.set(W[0], W[1], 0);
      const cy = (((s.crank / D - off[c]) % 720) + 720) % 720, f = pis[c].userData.fire; f.position.set(W[0] + u[0] * 0.43, W[1] + u[1] * 0.43, 0); f.scale.set(1, 1, 1); f.visible = s.fire && cy < 75; if (f.visible) M.fire.opacity = 0.85 * (1 - cy / 75); // nie über mesh.material: dort liegt evtl. das gemeinsame Geistermaterial
      s.takt[c] = cy;
    }
    camN.f.rotation.z = -s.crank / 2; if (S.cams === 2) camN.r.rotation.z = -s.crank / 2; else camN.f.rotation.z = -s.crank / 2; pinG.rotation.z = S.cams === 2 ? -s.crank : s.crank;
    for (const v of valves) { const l = lift(s.takt[v.c], peak[v.k]) * 0.13; v.n.position.copy(v.dir).multiplyScalar(l); v.v.position.set(v.vb[0] - v.ad.x * l, v.vb[1] - v.ad.y * l, 0); v.vs.scale.y = 1 - l / 0.46; v.rk.rotation.z = (v.c === 'f' ? -GAB : GAB) - v.sgn * l * 0 + (v.sgn) * l * 1.2; }
  });
  { const it = []; for (const c of ['f', 'r']) for (const k of [-1, 1]) { const lp = [camC[c][0] + (S.cams === 2 ? 0 : (c === 'f' ? 1 : -1) * 0.18) + k * 0.1, camC[c][1] + 0.5, cz + 0.02 + k * 0.05], top = cp(c, deck + 0.05, inner[c] * 0.42 + k * 0.17, 0.86), md = lp.map((v, i) => v + (top[i] - v) * 0.52); it.push(['chrome', rod(lp, md, 0.12)], ['chrome', rod(md, top, 0.09)], ['rubber', rod(md.map((v, i) => v - (top[i] - lp[i]) * 0.02), md.map((v, i) => v + (top[i] - lp[i]) * 0.02), 0.135)]); } for (const c of ['f', 'r']) it.push(['chrome', at(box(0.52, 0.34, 0.46, 0.08), camC[c][0] + (S.cams === 1 ? (c === 'f' ? 0.26 : -0.26) : 0), camC[c][1] + 0.42, cz)]); part('stoesselrohre', [0, 0, 4.4], it, { x: 1, s: 0.12 }); }
  const cc = [K[0] + (her ? 0.1 : 0.05), K[1] + 0.58];
  part('nockendeckel', [0, 0, 7.6], [['chrome', at(ext(smooth(her ? [[-0.95, 0.2], [-0.6, 0.72], [0, 0.85], [0.6, 0.72], [0.95, 0.2], [0.72, -0.62], [0, -0.98], [-0.72, -0.62]] : [[-1.0, 0.25], [-0.62, 0.92], [0, 1.12], [0.62, 0.92], [0.98, 0.3], [0.85, -0.45], [0.2, -0.98], [-0.6, -0.85]], 60), 0.62, 0.1), cc[0], cc[1], 1.5)], ['chrome', at(lathe(her ? [[0, 0.26], [0.5, 0.24], [0.6, 0.14], [0.62, 0], [0, 0]] : [[0, 0.4], [0.38, 0.38], [0.44, 0.3], [0.5, 0], [0, 0]], 'z', 40), cc[0], cc[1] - (her ? 0.05 : 0.2), 1.8)], ['dark', at(ring(0.43, 0.39, 0.02, 'z'), cc[0], cc[1] - (her ? 0.05 : 0.2), 1.8 + (her ? 0.25 : 0.39))], [label('', { w: 256, h: 256, draw: (g) => { g.strokeStyle = '#222'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 128, 70, 0, 7); g.stroke(); g.fillStyle = '#222'; g.font = '600 34px Oswald'; g.textAlign = 'center'; g.fillText(her ? 'TWIN CAM' : 'V2', 128, 126); g.fillText(her ? '103' : 'EVO', 128, 162); } }), at(new THREE.CircleGeometry(0.42, 32), cc[0], cc[1] - (her ? 0.05 : 0.2), 1.805 + (her ? 0.262 : 0.402))]], { x: 1, s: 0.06 });
  part('oelpumpe', her ? [0, -3.4, 3.2] : [-0.6, -3.4, 2.6], [['dark', at(her ? cyl(0.42, 0.42, 0.26, 'z') : box(0.7, 0.75, 0.4, 0.08), K[0] - (her ? 0 : 0.62), K[1] - (her ? 0.02 : 0.55), 1.16)], ['steel', at(gear(9, 0.2, 0.06, 0.1), K[0] - (her ? 0 : 0.62), K[1] - (her ? 0.02 : 0.55), her ? 1.32 : 1.4)]], { x: 1, s: 0.36 });
  part('oelfilter', [3.0, -1.6, 0], her ? [['chrome', rot(lathe([[0, 0.55], [0.32, 0.55], [0.38, 0.48], [0.38, -0.5], [0, -0.5]], 'x', 32), 0, 0, -0.2)].map((v, i) => (i ? at(v, K[0] + 1.75, K[1] - 0.72, 0.42) : v))] : [['dark', at(lathe([[0, 0.55], [0.32, 0.55], [0.38, 0.48], [0.38, -0.5], [0, -0.5]], 'x', 32), K[0] + 1.75, K[1] - 0.6, 0.2)]], { s: 0.1 });
  // Ansaugung + Luftfilter
  const ai = [K[0] + 0.12, her ? 5.8 : 5.75];
  part('ansaugung', [0, 1.2, 7.4], [['alu', rod(cp('f', deck + 0.36, -0.75), [K[0], ai[1] - 0.2, 0.25], 0.22, 0.24)], ['alu', rod(cp('r', deck + 0.36, 0.75), [K[0], ai[1] - 0.2, 0.25], 0.22, 0.24)], ['alu', at(cyl(0.33, 0.33, 0.7, 'z'), K[0], ai[1] - 0.1, 0.62)], ['dark', at(box(0.72, 0.62, 0.34, 0.08), K[0], ai[1] - 0.1, 0.72)], ['brass', at(cyl(0.05, 0.05, 0.8, 'x'), K[0], ai[1] + 0.05, 0.75)], ...(her ? [['steel', at(cyl(0.08, 0.08, 1.1, 'x'), K[0], ai[1] + 0.36, 0.35)]] : [['dark', at(cyl(0.27, 0.27, 0.45), K[0], ai[1] - 0.52, 0.72)], ['alu', at(cyl(0.3, 0.22, 0.25), K[0], ai[1] + 0.35, 0.72)]])], { s: 0.16 });
  part('luftfilter', [0, 1.6, 9.6], [['paper', at(ring(0.86, 0.6, 0.34, 'z', 48), ...ai, 1.2)], ['dark', at(cyl(1.0, 1.0, 0.06, 'z', 48), ...ai, 1.0)]], { s: 0.08 });
  part('luftfilterdeckel', [0, 2.0, 12], [['chrome', at(her ? lathe([[0, 0.5], [0.6, 0.47], [0.95, 0.34], [1.12, 0.1], [1.13, -0.16], [1.05, -0.2]], 'z', 56, 1) : lathe([[0, 0.4], [0.3, 0.42], [0.62, 0.36], [0.95, 0.34], [1.1, 0.2], [1.14, 0], [1.14, -0.2], [1.06, -0.22]], 'z', 56, 1), ...ai, 1.36)], ...(her ? [['dark', at(ext(smooth([[-0.62, 0], [-0.55, 0.17], [0, 0.2], [0.55, 0.17], [0.62, 0], [0.55, -0.17], [0, -0.2], [-0.55, -0.17]], 40), 0.06, 0.02), ai[0] + 0.12, ai[1], 1.86)], [label('103', { font: 'italic 600 120px Oswald', w: 256, h: 128, fg: '#e9edf0' }), at(new THREE.PlaneGeometry(0.66, 0.33), ai[0] + 0.28, ai[1], 1.895)], ['chrome', at(ring(0.1, 0.05, 0.05, 'z'), ai[0] - 0.3, ai[1], 1.89)]] : [['dark', at(ring(0.52, 0.47, 0.02, 'z'), ...ai, 1.77)], ['dark', at(cyl(0.12, 0.12, 0.05, 'z'), ...ai, 1.78)]])], { x: 1, s: 0 });
  part('lichtmaschine', [0, 0, -4.9], [['bronze', at(ring(0.74, 0.5, 0.26, 'z', 36), ...K, -1.16)], ['iron', at(ring(0.86, 0.78, 0.32, 'z', 40), ...K, -1.16)]], { s: 0.34 });
  part('oelwanne', [0, -3.6, 0], her ? [['dark', at(box(4.3, 0.3, 2.3, 0.12), -1.0, 1.62, 0)]] : [['dark', at(box(1.9, 0.55, 1.7, 0.1), T[0], 1.85, 0)]], { x: 1, s: 0.3 });

  // ───────── Antrieb links ─────────
  const pz = -1.62, pitch = 0.127, r1 = S.prim[0] * (her ? pitch : 0.159) / (2 * PI), r2 = S.prim[1] * (her ? pitch : 0.159) / (2 * PI);
  const pr = part('primaerkette', [0, 0, -7.2], [], { s: 0.24 }), pk1 = node(pr, [['steel', gear(S.prim[0], r1, 0.24, 0.2, 5)], ['chrome', at(cyl(0.3, 0.24, 0.28, 'z'), 0, 0, -0.2)]], [...K, pz]);
  const ku = part('kupplung', [0, 0, -9.6], [], { s: 0.18 }), kuN = node(ku, [['steel', gear(S.prim[1], r2, 0.24, 0.55)], ['steel', at(gear(102, r2 + 0.13, 0.07, 0.62), 0, 0, 0.2)], ['iron', at(ring(0.78, 0.7, 0.62, 'z'), 0, 0, -0.16)], ...[...Array(9)].map((_, i) => ['paper', at(ring(0.69, 0.42, 0.028, 'z', 36), 0, 0, -0.4 + i * 0.06)])], [...T, pz]), kuI = node(ku, [['alu', at(cyl(0.38, 0.38, 0.5, 'z'), 0, 0, -0.16)], ...[...Array(8)].map((_, i) => ['steel', at(ring(0.67, 0.36, 0.02, 'z', 36), 0, 0, -0.37 + i * 0.06)])], [...T, pz]), kuP = node(kuI, [['alu', at(ring(0.62, 0.12, 0.05, 'z', 36), 0, 0, -0.5)], ['steel', at(cyl(0.12, 0.12, 0.3, 'z'), 0, 0, -0.5)], ...[...Array(6)].map((_, i) => ['brass', at(cyl(0.05, 0.05, 0.08, 'z', 10), 0.48 * cos(i * PI / 3), 0.48 * sin(i * PI / 3), -0.54)])]);
  const chain = (parent, A, ra, B, rb, pit, mat, geo, z) => { const p = beltPath(A, ra, B, rb), n = Math.round(p.L / pit), im = new THREE.InstancedMesh(clean(geo), M[mat], n), mt = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); im.userData.mat = M[mat]; im.frustumCulled = false; parent.add(im);
    return (s) => { for (let i = 0; i < n; i++) { const t = p.at(i * p.L / n + s), t2 = p.at(i * p.L / n + s + pit * 0.6); e.set(0, 0, Math.atan2(t2[1] - t[1], t2[0] - t[0])); q.setFromEuler(e); mt.compose(v.set((t[0] + t2[0]) / 2, (t[1] + t2[1]) / 2, z), q, one); im.setMatrixAt(i, mt); } im.instanceMatrix.needsUpdate = true; }; };
  const pit = her ? pitch : 0.159, moveP = chain(pr, T, r2, K, r1, pit, 'iron', merge([...[-0.12, 0, 0.12].map((z) => at(box(pit * 1.25, 0.085, 0.03, 0), 0, 0, z)), at(cyl(0.035, 0.035, 0.3, 'z', 8), -pit / 2, 0, 0)]), pz);
  add(pr, [['paper', at(box(0.8, 0.09, 0.22, 0.03), (K[0] + T[0]) / 2, 2.32, pz)], ['iron', at(box(0.3, 0.35, 0.2, 0.03), (K[0] + T[0]) / 2, 2.1, pz)]]);
  const hp = hull(T, her ? 1.32 : 1.36, K, 1.12);
  part('primaergehaeuse', [0, 0, -5.9], [['dark', at(ext(shape(hp, [[...K, 0.3], [...T, 0.4]]), 0.14, 0.04), 0, 0, -1.28)]], { x: 1, s: 0.3 });
  part('primaerdeckel', [0, 0, -13], [['chrome', at(ext(hp, 0.62, 0.16), 0, 0, -1.88)], ['chrome', at(lathe([[0, -0.2], [0.7, -0.17], [0.82, -0.06], [0.84, 0.06], [0, 0.06]], 'z', 44), ...T, -2.2)], ['chrome', at(lathe([[0, -0.12], [0.36, -0.1], [0.42, 0.04], [0, 0.04]], 'z', 32), K[0] - 0.1, K[1], -2.2)], ['dark', at(ring(0.62, 0.59, 0.02, 'z'), ...T, -2.375)]], { x: 1, s: 0 });
  part('anlasser', [-1.2, 4.2, 1.2], [['dark', at(cyl(0.38, 0.38, 1.5, 'z'), -0.95, 4.35, -0.2)], ['chrome', at(cyl(0.39, 0.33, 0.2, 'z'), -0.95, 4.35, 0.62)], ['steel', at(gear(10, 0.16, 0.2, 0.05), -0.95, 4.35, -1.1)]], { s: 0.3 });
  // Getriebe
  const ge = part('getriebe', [0, 0, 0]), dist = 0.98, C = [T[0] - 0.1, T[1] - dist], n = S.box.length, dir6 = her ? 1.4 : S.main[1] / S.main[0];
  const split = (q) => [dist / (1 + q), dist * q / (1 + q)]; // q = r_vorgelege/r_haupt
  const gzs = n === 6 ? [0.74, 0.43, 0.17, -0.14, -0.4, -0.71] : [0.7, 0.37, 0.08, -0.25, -0.6], gz = (i) => gzs[i], cs = node(ge, [['steel', cyl(0.12, 0.12, 2.1, 'z')]], [...C, -0.1]), ms = node(ge, [['steel', cyl(0.12, 0.12, 2.9, 'z')]], [...T, -0.35]), ga = [];
  for (let i = 0; i < n - 1; i++) { const q = S.box[i] / dir6, [rm, rc] = split(q), z1 = S.pairs ? S.pairs[i][0] : Math.round(rm * 48), z2 = S.pairs ? S.pairs[i][1] : Math.round(rc * 48); ga.push({ q, m: node(ge, [['alu', gear(z1, rm, 0.15, 0.12)]], [...T, gz(i)]), c: node(cs, [['alu', gear(z2, rc, 0.15, 0.12)]], [0, 0, gz(i) + 0.1]) }); }
  const [ro, rcO] = [dist * dir6 / (1 + dir6), dist / (1 + dir6)], outG = node(ge, [['bronze', gear(S.main ? S.main[1] : 28, ro, 0.2, 0.14, 5)]], [...T, gz(n - 1)]), outC = node(cs, [['bronze', gear(S.main ? S.main[0] : 20, rcO, 0.2, 0.12)]], [0, 0, gz(n - 1) + 0.1]);
  // Schaltung: Walze, Gabeln, Schiebemuffen, Fußhebel
  const sw = part('schaltung', [0, 0, 0]), dr = [T[0] - 0.62, T[1] + 0.6], drum = node(sw, [['steel', cyl(0.17, 0.17, 1.75, 'z')], ...[0, 1, 2].map((k) => { const m = k < 2 || n === 6 ? (gz(k * 2) + gz(k * 2 + 1)) / 2 : gz(4) + 0.17; return ['dark', tube([...Array(24)].map((_, i) => { const a = i / 24 * 2 * PI; return [0.17 * cos(a), 0.17 * sin(a), m + 0.05 * sin(a * 2 + k * 2)]; }), 0.025, 60, 5, true)]; })], [...dr, 0]), forks = [];
  for (let k = 0; k < 3; k++) { const m = k < 2 || n === 6 ? (gz(k * 2) + gz(k * 2 + 1)) / 2 : gz(4) + 0.17; forks.push({ m, f: node(sw, [['brass', rod([dr[0] + 0.12, dr[1] - 0.12, 0], [T[0] - 0.24, T[1] + 0.24, 0], 0.045)], ['brass', at(rot(torus(0.33, 0.04, 'z', 8, 24, PI), 0, 0, PI / 4), T[0], T[1], 0)]]), r: node(ms, [['brass', ring(0.29, 0.12, 0.07, 'z', 24)], ...[...Array(5)].map((_, i) => ['brass', at(box(0.07, 0.07, 0.13, 0.01), 0.21 * cos(i * 1.2566), 0.21 * sin(i * 1.2566), 0)])]) }); }
  const pv = [3.3, 2.95, -2.72], sh = part('schalthebel', [1.0, -1.2, -7.6], [], { s: 0.02 }), hebel = node(sh, [['chrome', tube([[0.95, 0.5, -0.1], [0.55, 0.28, 0], [0, 0, 0], [-0.7, 0.2, 0], [-1.35, 0.55, -0.1]], 0.075, 40, 10)], ['rubber', at(cyl(0.12, 0.12, 0.5, 'z'), 0.95, 0.52, -0.12)], ['rubber', at(cyl(0.12, 0.12, 0.5, 'z'), -1.35, 0.57, -0.12)], ['chrome', cyl(0.14, 0.14, 0.3, 'z')], ['chrome', rod([0, 0, 0.1], [0, 0.95, 0.1], 0.06)]], pv), stange = node(sh, [['chrome', rod([0, 0, 0], [T[0] + 0.3 - pv[0], 0.12, 0], 0.05)]], [pv[0], pv[1] + 0.95, pv[2] + 0.1]);
  ticks.push((s) => { s.drum = s.drum ?? 1; const ix = s.gear === 0 ? 1.5 : s.gear; s.drum += (ix - s.drum) * 0.25; drum.rotation.z = -s.drum * PI / 3; forks.forEach((q, k) => { const g = s.gear, on = g === k * 2 + 1 ? 1 : g === k * 2 + 2 && k * 2 + 1 < n ? -1 : n === 5 && k === 2 && g === 5 ? 1 : 0, t = n === 5 && k === 2 ? (on ? -0.05 : 0.03) : on * 0.06; q.z = (q.z || 0) + (t - (q.z || 0)) * 0.25; q.f.position.z = q.m + q.z; q.r.position.z = q.m + q.z + 0.35; }); s.foot = (s.foot || 0) * 0.86; hebel.rotation.z = -s.foot * 0.2; stange.position.x = pv[0] + s.foot * 0.19; });
  part('getriebegehaeuse', [0, 3.2, 3.2], [['dark', at(ext(shape([[-1.15, 0.72], [0.55, 0.78], [0.95, 0.4], [0.9, -1.5], [0.5, -1.72], [-1.0, -1.72], [-1.3, -1.2], [-1.3, 0.3]].map((p) => [p[0] + T[0], p[1] + T[1]])), 1.9, 0.08), 0, 0, -0.02)], ['chrome', at(ext(smooth([[-0.75, 0], [-0.6, 0.45], [0, 0.6], [0.6, 0.45], [0.75, 0], [0.5, -0.85], [-0.4, -0.9]], 44), 0.3, 0.09), T[0], T[1] + 0.02, 1.06)], ['chrome', at(box(1.4, 0.14, 1.3, 0.06), T[0] - 0.25, T[1] + 0.84, 0)]], { x: 1, s: 0.24 });
  // Riemen
  const rx = -S.base, bz = her ? -1.02 : -1.05, fr = S.fin[0] * 0.14 / (2 * PI), rr = S.fin[1] * 0.14 / (2 * PI);
  const ri = part('riemen', [-1.2, 0, -5.2], [], { s: 0.22 }), rA = [rx, 3.24], fp = node(ri, [['steel', gear(S.fin[0], fr, 0.28, 0.18, 5)]], [...T, bz]), bp = node(ri, [['dark', gear(S.fin[1], rr, 0.26, 0.55, 0)], ['alu', ring(0.62, 0.5, 0.2, 'z')], ...[...Array(5)].map((_, i) => ['alu', rod([0.5 * cos(i * 1.2566), 0.5 * sin(i * 1.2566), 0], [1.3 * cos(i * 1.2566), 1.3 * sin(i * 1.2566), 0], 0.09)])], [...rA, bz]);
  const moveB = chain(ri, rA, rr + 0.05, T, fr + 0.05, 0.14, 'belt', merge([box(0.15, 0.05, 0.25, 0), at(box(0.07, 0.05, 0.25, 0), 0, -0.035, 0)]), bz);
  ticks.push((s) => {
    // Verbindung: Kurbelwelle > Kupplungskorb (immer) | Kupplung | Hauptwelle > Gangrad > Vorgelege > Abtrieb > Riemen
    const pq = S.prim[0] / S.prim[1], g = s.gear, spin = (o, a) => { o.rotation.z = -a; }, dK = s.crank - (s._c ?? s.crank), dO = s.out - (s._o ?? s.out); s._c = s.crank; s._o = s.out;
    s.main = (s.main || 0) + (g ? dO * S.box[g - 1] : dK * pq * s.clutch); const wm = s.main; s.aC = -s.out * dir6; s.wheel = s.out * S.fin[0] / S.fin[1];
    spin(pk1, s.crank); spin(kuN, s.crank * pq); spin(kuI, wm); kuP.position.z = -(1 - s.clutch) * 0.16; spin(ms, wm); spin(cs, s.aC); spin(outG, s.out); spin(fp, s.out); spin(bp, s.wheel);
    ga.forEach((x, i) => { spin(x.m, -s.aC * x.q); const on = g === i + 1; for (const o of [x.m, x.c]) o.children[0].userData.hot = on; });
    outG.children[0].userData.hot = outC.children[0].userData.hot = g === n; moveP(s.crank * r1 % pit + 0); moveB((s.out * fr) % 0.14);
  });
  s0(ge); function s0(p) { p.traverse((o) => { if (o.isMesh) o.userData.canHot = true; }); }
  ticks.hot = () => ge.traverse((o) => { if (o.isMesh && !o.userData.lock) { const m = o.userData.hot ? M.hot : o.userData.mat; if (o.material !== m && !o.userData.over) o.material = m; } });

  // ───────── Räder ─────────
  const tire = (w, whitew) => { const a = [], b = [], Rc = 2.66, h = 0.585; for (let i = 0; i <= 28; i++) { const t = -0.62 * PI + i / 28 * 1.24 * PI, e = 0.8; a.push([Rc + h * Math.sign(cos(t)) * abs(cos(t)) ** e, w * Math.sign(sin(t)) * abs(sin(t)) ** e]); } const it = [['rubber', lathe(a, 'z', 64, 1)]]; if (whitew) for (const s of [1, -1]) { const q = []; for (let i = 0; i <= 8; i++) { const r = 2.27 + i / 8 * 0.42, c = (r - Rc) / h, k = abs(c) ** 1.25, z = w * sqrt(max(0, 1 - k * k)) ** 0.8; q.push([r, s * (z + 0.014)]); } it.push(['white', lathe(s > 0 ? q : q.reverse(), 'z', 64, 1)]); }
    for (let i = 0; i < 36; i++) it.push(['dark', rot(at(box(0.05, 0.02, w * 0.34, 0), 0, 3.236, (i % 2 ? 1 : -1) * w * 0.19), 0, 0, i / 36 * 2 * PI)]); return it; };
  const laced = (hubw) => { const it = [['chrome', lathe([[2.02, -0.42], [2.24, -0.46], [2.27, -0.42], [2.08, -0.36], [1.96, -0.12], [1.96, 0.12], [2.08, 0.36], [2.27, 0.42], [2.24, 0.46], [2.02, 0.42], [1.9, 0.12], [1.9, -0.12], [2.02, -0.42]], 'z', 64)], ['chrome', cyl(0.38, 0.38, hubw * 2, 'z')], ['chrome', at(cyl(0.58, 0.58, 0.08, 'z'), 0, 0, hubw - 0.06)], ['chrome', at(cyl(0.58, 0.58, 0.08, 'z'), 0, 0, -hubw + 0.06)]]; for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, a = i / 40 * 2 * PI, b = a + ((i >> 1) % 2 ? 0.52 : -0.52); it.push(['chrome', rod([0.54 * cos(b), 0.54 * sin(b), s * (hubw - 0.06)], [1.93 * cos(a), 1.93 * sin(a), s * 0.05], 0.02, 0.02, 5)]); } return it; };
  const cast = () => { const it = [['dark', lathe([[1.98, -0.42], [2.24, -0.46], [2.27, -0.42], [2.08, -0.34], [1.96, 0], [2.08, 0.34], [2.27, 0.42], [2.24, 0.46], [1.98, 0.42], [1.86, 0], [1.98, -0.42]], 'z', 64)], ['alu', ring(2.29, 2.2, 0.945, 'z', 64)], ['dark', cyl(0.52, 0.52, 0.9, 'z')], ['alu', cyl(0.36, 0.36, 0.98, 'z')]]; for (let i = 0; i < 10; i++) { const a = (Math.floor(i / 2) + (i % 2 ? 0.17 : -0.17)) / 5 * 2 * PI; it.push(['dark', rod([0.4 * cos(a), 0.4 * sin(a), 0], [1.95 * cos(a), 1.95 * sin(a), 0], 0.13, 0.1, 10)]); } return it; };
  const disc = (ro, ri) => { const h = [[0, 0, ri]]; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, r = ro - 0.12 - (i % 4) * 0.09; h.push([r * cos(a), r * sin(a), 0.03]); } return ext(shape([...Array(64)].map((_, i) => [ro * cos(i / 32 * PI), ro * sin(i / 32 * PI)]), h), 0.05, 0.008, 6); };
  const fx = S.base, spinW = [];
  const wheel = (id, x, ex, w, front) => { const p = part(id, ex, [], { s: 0.02 }); spinW.push(node(p, [...(her ? laced(front ? 0.5 : 0.55) : cast())], [x, 3.24, 0])); return p; };
  const tw = (id, x, ex, w) => { const p = part(id, ex, [], { s: 0 }); spinW.push(node(p, tire(w, true), [x, 3.24, 0])); };
  wheel('vorderrad', fx, [6.2, 0, 0], 0.62, true); tw('vorderreifen', fx, [6.2, 0, 6.6], 0.64);
  wheel('hinterrad', rx, [-6.6, 0, 0], 0.68, false); tw('hinterreifen', rx, [-6.6, 0, 6.6], 0.68);
  const db = part('bremsscheibe-v', [6.2, 0, her ? -3.4 : 3.4], [], { s: 0.05 }), dh = part('bremsscheibe-h', [-6.6, 0, 3.3], [], { s: 0.05 });
  spinW.push(node(db, her ? [['steel', at(disc(1.46, 1.02), 0, 0, -0.74)], ['iron', at(ring(1.06, 0.5, 0.05, 'z'), 0, 0, -0.72)]] : [1, -1].flatMap((s) => [['steel', at(disc(1.46, 0.95), 0, 0, s * 0.74)], ['iron', at(ring(1.0, 0.45, 0.05, 'z'), 0, 0, s * 0.72)]]), [fx, 3.24, 0]));
  spinW.push(node(dh, [['steel', at(disc(1.46, 1.0), 0, 0, 0.8)], ['iron', at(ring(1.04, 0.5, 0.05, 'z'), 0, 0, 0.78)]], [rx, 3.24, 0]));
  const cal = (x, a, z) => { const c = [x + 1.24 * cos(a), 3.24 + 1.24 * sin(a), z], g = (h) => rot(h, 0, 0, a); return { b: [['alu', at(g(box(0.62, 1.05, 0.5, 0.14)), ...c)], ['steel', at(g(at(cyl(0.18, 0.18, 0.06, 'z'), 0, 0.24, 0.27 * Math.sign(z))), ...c)], ['steel', at(g(at(cyl(0.18, 0.18, 0.06, 'z'), 0, -0.24, 0.27 * Math.sign(z))), ...c)]], p: [0.075, -0.075].map((o) => ['paper', at(g(box(0.4, 0.8, 0.07, 0.02)), c[0], c[1], z + o)]) }; };
  { const vs = (her ? [-0.74] : [0.74, -0.74]).map((z) => cal(fx, 150 * D, z)), h = cal(rx, her ? 52 * D : 35 * D, 0.8); part('bremssattel-v', [3.0, -1.6, her ? -5 : 5], vs.flatMap((v) => v.b), { x: 1, s: 0.05 }); part('bremsbelag-v', [4.4, -2.6, her ? -3.6 : 3.6], vs.flatMap((v) => v.p), { s: 0.05 }); part('bremssattel-h', [-3.2, -1.2, 5.6], h.b, { x: 1, s: 0.05 }); part('bremsbelag-h', [-4.2, -2.4, 4.4], h.p, { s: 0.05 }); }
  part('achse-v', [6.2, 0, -4.8], [['steel', at(cyl(0.125, 0.125, 2.9, 'z'), fx, 3.24, 0)], ['chrome', at(cyl(0.22, 0.22, 0.14, 'z'), fx, 3.24, 1.48)], ['chrome', at(cyl(0.22, 0.22, 0.14, 'z'), fx, 3.24, -1.48)]], { s: 0.1 });
  part('achse-h', [-6.6, 0, -5.4], [['steel', at(cyl(0.125, 0.125, 3.2, 'z'), rx, 3.24, 0)], ['chrome', at(cyl(0.24, 0.24, 0.14, 'z'), rx, 3.24, 1.62)], ['chrome', at(cyl(0.24, 0.24, 0.14, 'z'), rx, 3.24, -1.62)]], { s: 0.1 });
  if (her) part('nabenkappe', [6.2, 0, 9.6], [['chrome', at(lathe([[0, 0.46], [0.35, 0.44], [0.75, 0.3], [1.0, 0.08], [1.06, 0], [1.0, 0]], 'z', 48, 1.2), fx, 3.24, 0.52)]], { s: 0 });
  ticks.push((s) => spinW.forEach((w) => { w.rotation.z = -s.wheel; }));

  // ───────── Gabel ─────────
  const fa = 31 * D, u = [-sin(fa), cos(fa)], F = (t, z = 0, o = 0) => [fx + u[0] * t + u[1] * o, 3.24 + u[1] * t + sin(fa) * o, z], top = her ? 7.7 : 6.9; // t entlang des Rohrs, o nach vorn
  const fz = 1.16, fe = [3.4, 4.6, 0];
  part('gabelholme', [3.4, 1.2, 0], lr((s) => [['alu', rod(F(-0.25, s * fz), F(3.1, s * fz), 0.3, 0.27, 24)], ['alu', at(cyl(0.3, 0.3, 0.42, 'z'), ...F(0, s * fz, 0))], ['steel', rod(F(3.0, s * fz), F(6.6, s * fz), 0.2, 0.2, 20)], ['rubber', rod(F(3.1, s * fz), F(3.22, s * fz), 0.28)], ['amber', her ? at(rot(box(0.13, 1.15, 0.07, 0.04), 0, 0, fa), ...F(1.45, s * (fz + 0.3), 0)) : at(cyl(0.1, 0.1, 0.05, 'z'), ...F(1.6, s * (fz + 0.29)))]]), { s: 0.12 });
  part('gabelcover', fe, lr((s) => [['chrome', rod(F(3.2, s * fz), F(5.1, s * fz), 0.33, 0.33, 28)], ['chrome', rod(F(5.05, s * fz), F(6.5, s * fz), 0.36, 0.36, 28)]]), { x: 1, s: 0.1 });
  part('gabelbruecke', [2.4, 6.2, 0], [['dark', at(rot(box(1.1, 0.26, 2.9, 0.1), 0, 0, fa), ...F(5.15, 0, -0.3))], ['chrome', at(rot(box(1.1, 0.22, 2.9, 0.1), 0, 0, fa), ...F(6.75, 0, -0.3))], ['steel', rod(F(5.1, 0, -0.62), F(6.85, 0, -0.62), 0.13)]], { s: 0.16 });

  // ───────── Aufbau ─────────
  const fend = (c, Rr, w, a0, a1, dep, m = 'paint', nu = 48) => { const f = (q, v) => { const a = (a0 + (a1 - a0) * q) * D, t = PI * v, d = dep(q), e = 0.55, r = Rr - d + d * abs(sin(t)) ** e; return [c[0] + r * cos(a), c[1] + r * sin(a), -w * Math.sign(cos(t)) * abs(cos(t)) ** 0.62]; }; const g = [[m, surf(f, nu, 26)]]; g.edge = (s, q0, q1, off = 0.03, dv = 0.02) => { const p = []; for (let i = 0; i <= 16; i++) { const b = f(q0 + (q1 - q0) * i / 16, s > 0 ? 1 - dv : dv); p.push([b[0], b[1], b[2] + s * off]); } return p; }; g.f = f; return g; };
  if (her) heritage(); else electra();

  function plate(x, y, txt, tilt = 0.12) { return [[label('', { w: 220, h: 200, bg: '#eceae2', draw: (g) => { g.fillStyle = '#1d4fa3'; g.fillRect(0, 0, 30, 200); g.fillStyle = '#111'; g.font = '600 78px Oswald'; g.textAlign = 'center'; txt.forEach((t, i) => g.fillText(t, 124, 84 + i * 88)); } }), at(rot(new THREE.PlaneGeometry(2.0, 1.8), 0, -PI / 2, -tilt), x, y, 0)], ['dark', at(rot(box(0.04, 1.86, 2.06, 0.02), 0, 0, -tilt), x + 0.04, y, 0)]]; }
  function bars(P, m = 'chrome') { return lr((s) => [[m, tube([[P.x, P.y, s * 0.1], [P.x, P.y, s * 0.6], [P.x - 0.25, P.y + 0.75, s * 1.5], [P.x - 0.9, P.y + 1.15, s * 2.7], [P.x - 1.7, P.y + 0.95, s * 3.6]], 0.13, 40, 12)], ['rubber', rod([P.x - 1.6, P.y + 0.98, s * 3.5], [P.x - 2.35, P.y + 0.8, s * 4.55], 0.19, 0.19, 18)], ['chrome', rod([P.x - 2.35, P.y + 0.8, s * 4.55], [P.x - 2.41, P.y + 0.785, s * 4.63], 0.2)], ['dark', at(rot(box(0.6, 0.38, 0.5, 0.1), 0, s * 0.6, 0), P.x - 1.35, P.y + 1.05, s * 3.2)], ['chrome', tube([[P.x - 1.15, P.y + 1.05, s * 3.25], [P.x - 1.35, P.y + 0.98, s * 3.8], [P.x - 2.0, P.y + 0.82, s * 4.55]], 0.07, 20, 8)]]); }
  function cables(P) { return [['rubber', tube([[P.x - 1.3, P.y + 0.95, 3.05], [P.x + 0.1, P.y + 0.35, 1.9], [P.x + 0.75, P.y - 1.2, 0.95], [4.7, 7.0, 0.6], [4.35, 5.5, 0.55]], 0.055, 60, 8)], ['rubber', tube([[P.x - 1.3, P.y + 0.95, -3.05], [P.x + 0.15, P.y + 0.3, -1.9], [P.x + 0.8, P.y - 1.3, -0.95], [4.5, 6.2, -0.75], [3.7, 3.2, -1.15], [2.7, 1.95, -1.1]], 0.06, 80, 8)], ['rubber', tube([F(6.2, -0.95, -0.55), F(4.5, -1.16, -0.46), F(2.5, -1.16, -0.42), F(1.1, -1.0, -0.4)], 0.05, 40, 8)]]; }
  function mirrors(P) { return lr((s) => [['chrome', tube([[P.x - 1.3, P.y + 1.2, s * 3.2], [P.x - 1.1, P.y + 1.7, s * 3.7], [P.x - 1.35, P.y + 2.0, s * 4.2]], 0.055, 20, 8)], ['chrome', at(rot(sph(0.62, 0.2, 0.56, 1), 0, -s * 0.12, 0), P.x - 1.4, P.y + 2.05, s * 4.35)], ['iron', at(rot(cyl(0.53, 0.53, 0.02, 'x').scale(1, 0.56, 1), 0, -s * 0.12, 0), P.x - 1.525, P.y + 2.05, s * 4.36)]]); }

  function heritage() {
    // Rahmen + Schwinge
    const N = [4.35, 7.9];
    part('rahmen', [0, 0, 0], [['dark', rod([4.75, 7.1, 0], [4.15, 8.4, 0], 0.32, 0.32, 24)], ['dark', tube([[N[0], N[1] - 0.1, 0], [2.6, 7.35, 0], [-0.6, 6.85, 0], [-2.4, 6.2, 0]], 0.26, 40, 14)], ...lr((s) => [['dark', tube([[4.5, 7.3, s * 0.2], [4.15, 5.6, s * 0.62], [3.35, 2.1, s * 0.95], [2.8, 1.5, s * 1.0], [0, 1.4, s * 1.05], [-2.9, 1.5, s * 1.05], [-3.5, 2.2, s * 1.0], [-3.2, 4.4, s * 0.85], [-2.4, 6.2, s * 0.35]], 0.15, 90, 10)], ['dark', tube([[-2.3, 6.2, s * 0.5], [-4.6, 6.25, s * 0.95], [-7.6, 6.4, s * 1.12]], 0.13, 30, 8)]])], { s: 0.5 });
    part('schwinge', [-2.6, -1.0, 0], [...lr((s) => [['dark', rod([-3.55, 3.0, s * 0.95], [rx, 3.24, s * 1.28], 0.17, 0.15)], ['dark', rod([-3.6, 5.6, s * 0.8], [rx, 3.3, s * 1.28], 0.15, 0.14)], ['dark', rod([-3.6, 5.6, s * 0.8], [-3.55, 3.0, s * 0.95], 0.16)], ['steel', at(ext(hull([0, 0], 0.32, [0.5, 0], 0.24), 0.14), rx - 0.2, 3.24, s * 1.3)]]), ['dark', rod([-3.6, 5.6, 0.8], [-3.6, 5.6, -0.8], 0.15)], ['dark', rod([-3.55, 3.0, 1], [-3.55, 3.0, -1], 0.2)]], { s: 0.25 });
    part('federbein', [-1.0, -5.2, 0], lr((s) => [['dark', at(cyl(0.3, 0.3, 1.5, 'x'), -2.6, 1.95, s * 0.52)], ['steel', at(spring(0.33, 0.055, 1.7, 7, 'x'), -1.1, 1.95, s * 0.52)], ['steel', at(cyl(0.1, 0.1, 3.7, 'x'), -1.4, 1.95, s * 0.52)], ['iron', at(torus(0.14, 0.07, 'z'), -3.35, 1.95, s * 0.52)], ['iron', at(torus(0.14, 0.07, 'z'), 0.5, 1.95, s * 0.52)]]), { s: 0.2 });
    // Kraftstofftank
    const tk = loft([{ x: -1.55, y: 7.22, w: 0.1, u: 0.05, d: 0.08 }, { x: -1.2, y: 7.3, w: 0.55, u: 0.2, d: 0.2 }, { x: -0.2, y: 7.55, w: 1.02, u: 0.5, d: 0.42 }, { x: 1.0, y: 7.85, w: 1.36, u: 0.82, d: 0.72, n: 2.5 }, { x: 2.2, y: 8.05, w: 1.5, u: 1.0, d: 0.98, n: 2.6 }, { x: 3.2, y: 8.05, w: 1.46, u: 1.02, d: 1.05, n: 2.7 }, { x: 3.8, y: 8.0, w: 1.2, u: 0.86, d: 0.85, n: 2.6 }, { x: 4.02, y: 7.95, w: 0.72, u: 0.5, d: 0.5, n: 2.4 }], 48, 48);
    part('tank', [0.6, 7.4, 0], [['paint', tk.g]], { x: 1, s: 0.04 });
    const emb = (s) => { const m = label('', { w: 512, h: 160, draw: (g) => { const q = g.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, '#fafafa'); q.addColorStop(1, '#a9b0b6'); g.fillStyle = q; g.beginPath(); g.moveTo(4, 92); g.lineTo(200, 48); g.lineTo(312, 48); g.lineTo(508, 62); g.lineTo(312, 112); g.lineTo(200, 112); g.fill(); g.beginPath(); g.arc(256, 80, 74, 0, 7); g.fillStyle = '#e8e4da'; g.fill(); g.beginPath(); g.arc(256, 80, 64, 0, 7); g.fillStyle = '#b3171d'; g.fill(); g.fillStyle = '#efe9dc'; g.fillRect(194, 58, 124, 44); g.fillStyle = '#111'; g.font = '600 28px Oswald'; g.textAlign = 'center'; g.fillText('HARLEY', 256, 79); g.fillText('DAVIDSON', 256, 100); } }); const g = surf((a, b) => { const q = tk.pt(0.46 + a * 0.27, s > 0 ? 0.955 + b * 0.1 : 0.545 - b * 0.1, 0.02); return q; }, 20, 8), uv = g.attributes.uv; if (s < 0) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); m.side = THREE.DoubleSide; return [m, g]; };
    part('tankemblem', [0.6, 7.4, 3.2], [emb(1), emb(-1)], { s: 0 });
    const co = loft([{ x: -0.7, y: 7.85, w: 0.1, u: 0.04, d: 0.1 }, { x: 0.1, y: 8.12, w: 0.3, u: 0.12, d: 0.2 }, { x: 1.4, y: 8.62, w: 0.46, u: 0.22, d: 0.3 }, { x: 2.5, y: 8.98, w: 0.62, u: 0.26, d: 0.3 }, { x: 3.4, y: 9.05, w: 0.5, u: 0.2, d: 0.3 }, { x: 3.75, y: 8.95, w: 0.12, u: 0.05, d: 0.1 }], 30, 28);
    part('tacho', [0.4, 10.2, 0], [['chrome', co.g], ['chrome', at(rot(cyl(0.6, 0.56, 0.2), 0, 0, 0.3), 2.35, 9.24, 0)], [label('', { w: 256, h: 256, bg: '#101317', draw: (g) => { g.strokeStyle = '#e8e2d0'; g.fillStyle = '#e8e2d0'; g.lineWidth = 4; g.font = '600 26px Oswald'; g.textAlign = 'center'; for (let i = 0; i <= 10; i++) { const a = 2.4 + i * 0.446; g.beginPath(); g.moveTo(128 + 112 * cos(a), 128 + 112 * sin(a)); g.lineTo(128 + 98 * cos(a), 128 + 98 * sin(a)); g.stroke(); g.fillText(String(i * 20), 128 + 78 * cos(a), 138 + 78 * sin(a)); } g.fillText('km/h', 128, 190); g.strokeStyle = '#ff5a2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(70, 176); g.stroke(); } }), at(rot(new THREE.CircleGeometry(0.52, 40), -PI / 2, -PI / 2, 0.3), 2.32, 9.35, 0)], ['chrome', at(cyl(0.3, 0.34, 0.14), 1.3, 8.72, 0.85)], ['chrome', at(cyl(0.3, 0.34, 0.14), 1.3, 8.72, -0.85)]], { s: 0 });
    part('oeltank', [-1.6, 5.4, 1.6], [['chrome', at(ext(smooth([[-0.95, -0.62], [-1.0, 0.4], [-0.75, 0.78], [0.5, 0.85], [0.78, 0.5], [0.66, -0.7], [0, -0.82]], 50), 0.75, 0.16), -3.0, 5.15, 1.05)], ['chrome', at(ext(smooth([[-0.95, -0.62], [-1.0, 0.4], [-0.75, 0.78], [0.5, 0.85], [0.78, 0.5], [0.66, -0.7], [0, -0.82]], 50), 0.75, 0.16), -3.0, 5.15, -1.05)], ['chrome', at(box(0.5, 1.3, 1.6, 0.15), -3.75, 5.15, 0)], ['chrome', at(cyl(0.18, 0.18, 0.3), -2.75, 6.08, 1.05)]], { x: 1, s: 0.12 });
    part('batterie', [-1.8, 8.0, 0], [['dark', at(box(1.05, 1.25, 1.1, 0.06), -2.85, 5.2, 0)], ['bronze', at(cyl(0.09, 0.09, 0.14), -2.5, 5.88, 0.35)], ['bronze', at(cyl(0.09, 0.09, 0.14), -2.5, 5.88, -0.35)]], { s: 0.16 });
    // Sitz, Rückenlehne, Träger
    const se = loft([{ x: -5.6, y: 6.95, w: 0.9, u: 0.12, d: 0.35 }, { x: -5.2, y: 7.0, w: 1.45, u: 0.24, d: 0.62, n: 2.9 }, { x: -4.2, y: 6.72, w: 1.68, u: 0.2, d: 0.7, n: 2.9 }, { x: -3.2, y: 6.62, w: 1.5, u: 0.2, d: 0.52, n: 2.8 }, { x: -2.2, y: 6.95, w: 1.0, u: 0.26, d: 0.55, n: 2.6 }, { x: -1.3, y: 7.22, w: 0.72, u: 0.26, d: 0.6, n: 2.5 }, { x: -0.7, y: 7.32, w: 0.4, u: 0.2, d: 0.4 }], 44, 40);
    const studs = (f, k) => [...Array(k)].map((_, i) => ['chrome', at(sph(0.055, 1, 1, 0.6, 8), ...f(i / (k - 1)))]);
    const concho = (x, y, z, s) => [['chrome', at(lathe([[0, 0.07], [0.13, 0.05], [0.17, 0], [0, 0]].map(([a, b]) => [a, b * s]), 'z', 20), x, y, z)], ['red', at(cyl(0.09, 0.09, 0.05, 'z', 16), x, y, z + s * 0.06)]];
    part('sitz', [-1.0, 6.6, 0], [['seat', se.g], ...lr((s) => [...studs((t) => [-5.1 + t * 1.75, 6.78 - t * 0.3, s * (1.5 + 0.16 * sin(t * PI))], 7), ...concho(-4.5, 6.45, s * 1.68, s)])], { x: 1, s: 0.06 });
    part('soziussitz', [-2.6, 9.6, 0], [['seat', loft([{ x: -8.35, y: 7.6, w: 0.7, u: 0.35, d: 0.35, n: 3 }, { x: -8.1, y: 7.65, w: 1.1, u: 0.55, d: 0.5, n: 3 }, { x: -6.8, y: 7.65, w: 1.3, u: 0.55, d: 0.55, n: 3 }, { x: -5.6, y: 7.6, w: 1.22, u: 0.42, d: 0.6, n: 2.8 }, { x: -5.15, y: 7.4, w: 0.8, u: 0.3, d: 0.4 }], 30, 36).g]], { s: 0.04 });
    part('rueckenlehne', [-4.6, 10.4, 0], [['seat', at(rot(box(1.9, 1.95, 2.35, 0.8).scale(0.34, 1, 1), 0, 0, 0.14), -8.65, 9.5, 0)], ...lr((s) => [['chrome', tube([[-8.0, 6.3, s * 1.18], [-8.35, 7.5, s * 1.15], [-8.75, 8.7, s * 0.7]], 0.1, 24, 8)]])], { s: 0.02 });
    part('gepaecktraeger', [-6.4, 6.2, 0], [...lr((s) => [['chrome', tube([[-8.2, 7.5, s * 0.95], [-9.4, 7.95, s * 1.0], [-10.9, 8.35, s * 0.9], [-11.05, 8.36, 0]], 0.085, 40, 8)]]), ...[-0.6, -0.2, 0.2, 0.6].map((z) => ['chrome', rod([-8.6, 7.65, z], [-10.95, 8.33, z], 0.05)])], { s: 0 });
    // Kotflügel
    const ff = fend([fx, 3.24], 3.62, 0.98, 197, 24, (q) => 1.95 - 0.75 * q);
    part('fender-v', [3.6, 4.4, 0], [...ff, ...lr((s) => [['chrome', tube(ff.edge(s, 0.56, 0.995, 0.02, 0.055), 0.05, 40, 6)]]), ['chrome', at(rot(sph(0.5, 1.4, 0.5, 1.3), 0, 0, -1.0), fx + 3.42 * cos(27 * D), 3.24 + 3.42 * sin(27 * D) + 0.1, 0)], ...lr((s) => { const g = surf((a, b) => { const p = ff.f(0.6 + a * 0.25, s > 0 ? 0.915 - b * 0.085 : 0.085 + b * 0.085); return [p[0], p[1] + 0.02, p[2] + s * 0.07]; }, 16, 4), uv = g.attributes.uv; if (s < 0) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); const m = label('', { w: 640, h: 128, draw: (g) => { g.font = 'italic 700 84px "Dancing Script", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#eef1f4'; const w = g.measureText('Heritage Softail').width; g.translate(320, 64); g.scale(600 / w, 1); g.fillText('Heritage Softail', 0, 0); } }); m.side = THREE.DoubleSide; return [[m, g]]; })], { x: 1, s: 0.02 });
    const fh = fend([rx + 0.05, 3.3], 3.78, 1.12, 38, 184, (q) => 1.9 - 0.4 * q);
    part('fender-h', [-4.6, 5.0, 0], [...fh, ['chrome', at(rot(sph(0.42, 1.2, 0.5, 1.1), 0, 0, 1.45), rx - 3.62, 3.25, 0)]], { x: 1, s: 0.06 });
    part('ruecklicht', [-7.6, 3.2, 0], [['chrome', at(rot(box(0.5, 0.75, 1.0, 0.16), 0, 0, 0.35), rx - 3.05, 5.75, 0)], ['red', at(rot(box(0.24, 0.62, 0.86, 0.1), 0, 0, 0.35), rx - 3.32, 5.86, 0)], ['chrome', rod([rx - 3.0, 5.6, -2.3], [rx - 3.0, 5.6, 2.3], 0.07)], ...lr((s) => [['chrome', at(sph(0.36, 1.1, 1, 1), rx - 3.05, 5.6, s * 2.4)], ['amber', at(cyl(0.31, 0.31, 0.08, 'x'), rx - 3.4, 5.6, s * 2.4)]])], { s: 0 });
    part('kennzeichen', [-8.6, 4.4, 0], plate(-11.2, 7.1, ['', '']), { s: 0 });
    // Satteltaschen
    const bag = (s) => { const z = s * 2.12, b = loft([{ x: -11.86, y: 5.4, z, w: 0.1, u: 0.2, d: 0.2, n: 2.4 }, { x: -11.74, y: 5.35, z, w: 0.5, u: 0.8, d: 0.6, n: 2.8 }, { x: -11.3, y: 5.25, z, w: 0.76, u: 1.35, d: 0.95, n: 3.2 }, { x: -9.5, y: 5.25, z, w: 0.84, u: 1.7, d: 1.55, n: 3.6 }, { x: -7.3, y: 5.25, z, w: 0.82, u: 1.75, d: 1.5, n: 3.4 }, { x: -6.1, y: 5.35, z, w: 0.7, u: 1.6, d: 1.1, n: 3.1 }, { x: -5.75, y: 5.4, z, w: 0.45, u: 0.9, d: 0.6, n: 2.8 }, { x: -5.62, y: 5.45, z, w: 0.1, u: 0.25, d: 0.2, n: 2.4 }], 34, 40), l = loft([{ x: -11.55, y: 6.35, z, w: 0.6, u: 0.35, d: 0.4, n: 3.2 }, { x: -11.2, y: 6.35, z, w: 0.86, u: 0.55, d: 0.42, n: 3.6 }, { x: -9.0, y: 6.45, z, w: 0.94, u: 0.68, d: 0.42, n: 3.8 }, { x: -6.6, y: 6.5, z, w: 0.9, u: 0.68, d: 0.42, n: 3.6 }, { x: -6.0, y: 6.5, z, w: 0.62, u: 0.45, d: 0.35, n: 3.2 }], 28, 36); const f = s * 3.02; return [['leather', b.g], ['leather', l.g], ...studs((t) => [-11.1 + t * 4.6, 6.38 + 0.12 * sin(t * PI) + t * 0.1, f + s * 0.02], 11), ...[-10.4, -7.9].flatMap((x) => [['leather', at(box(0.3, 2.3, 0.07, 0.03), x, 5.35, f + s * 0.02)], ['chrome', at(rot(torus(0.27, 0.045, 'z', 8, 4), 0, 0, PI / 4), x, 5.15, f + s * 0.08)], ...concho(x, 6.52, f + s * 0.05, s)])]; };
    part('tasche-r', [-2.6, 1.0, 8.2], bag(1), { x: 1, s: 0 }); part('tasche-l', [-2.6, 1.0, -8.2], bag(-1), { x: 1, s: 0 });
    // Lenker, Lampen, Scheibe
    const H = { x: 3.75, y: 9.75 };
    part('lenker', [1.6, 10.2, 0], [...bars(H), ...lr((s) => [['chrome', rod([H.x + 0.25, 9.1, s * 0.42], [H.x, H.y + 0.05, s * 0.42], 0.17)]])], { s: 0.04 });
    part('kabel', [2.6, 8.6, 0], cables(H), { s: 0.06 });
    part('soziusrasten', [-2.0, -1.2, 5.6], lr((s) => [['chrome', rod([-3.8, 4.15, s * 1.15], [-4.1, 4.5, s * 1.75], 0.1)], ['rubber', at(box(0.8, 0.16, 1.05, 0.06), -4.15, 4.6, s * 2.35)], ['chrome', at(box(0.86, 0.1, 1.1, 0.04), -4.15, 4.49, s * 2.35)]]), { s: 0.04 });
    part('spiegel', [1.2, 13, 0], mirrors(H), { s: 0 });
    part('scheinwerfer', [7.2, 5.4, 0], [['chrome', at(lathe([[0.05, -0.75], [0.5, -0.68], [0.85, -0.38], [0.98, 0.05], [1.0, 0.35], [0.92, 0.36]], 'x', 44, 1), 5.8, 8.75, 0)], ['chrome', at(rot(surf((a, b) => [b * 0.42 * sin(a * PI) , 0.99 * sin(a * PI), 0.99 * cos(a * PI)], 26, 3), 0, 0, 0), 6.14, 8.75, 0)], ['steel', at(cyl(0.9, 0.9, 0.06, 'x', 40), 6.1, 8.75, 0)], ['lens', at(sph(0.29, 0.5, 1, 1), 6.15, 9.15, 0)], ['lens', at(sph(0.29, 0.5, 1, 1), 6.15, 8.35, 0)], ...lr((s) => [['lens', at(box(0.06, 0.8, 0.14, 0.03), 6.15, 8.75, s * 0.62)]]), ['dark', at(box(0.06, 0.05, 1.7, 0), 6.16, 8.75, 0)], ['chrome', at(ring(0.36, 0.3, 0.08, 'x'), 6.15, 9.15, 0)], ['chrome', at(ring(0.36, 0.3, 0.08, 'x'), 6.15, 8.35, 0)], ['chrome', at(box(1.1, 0.8, 1.9, 0.25), 4.95, 8.35, 0)]], { s: 0 });
    part('zusatzlampen', [6.4, 2.6, 0], [['chrome', tube([[5.7, 7.75, -1.9], [5.95, 7.6, -0.9], [5.95, 7.6, 0.9], [5.7, 7.75, 1.9]], 0.09, 40, 8)], ...lr((s) => [['chrome', at(lathe([[0.05, -0.55], [0.4, -0.45], [0.57, -0.1], [0.6, 0.3], [0.54, 0.3]], 'x', 32, 1), 5.75, 8.4, s * 1.85)], ['steel', at(cyl(0.53, 0.53, 0.05, 'x', 30), 5.93, 8.4, s * 1.85)], ['lens', at(sph(0.3, 0.5, 1, 1), 5.96, 8.4, s * 1.85)], ['dark', at(ring(0.36, 0.3, 0.06, 'x'), 5.97, 8.4, s * 1.85)], ['chrome', at(sph(0.33), 5.5, 7.35, s * 1.95)], ['amber', at(cyl(0.29, 0.29, 0.07, 'x'), 5.81, 7.35, s * 1.95)]])], { s: 0.02 });
    const ws = (a, b) => { const t = sin(b * PI / 2), w = 2.35 * (t < 0.62 ? 0.72 + 0.28 * sin(min(t / 0.45, 1) * PI / 2) : sqrt(max(0, 1 - ((t - 0.62) / 0.38) ** 2.4))), z = (a * 2 - 1) * w; return [5.45 - t * 3.0 - 0.13 * z * z * 0.9, 8.0 + t * 6.0, z]; };
    part('windschild', [5.0, 9.6, 0], [['glass', surf(ws, 30, 44)], ['steel', tube([...Array(49)].map((_, i) => ws(i < 24.5 ? 0 : 1, 1 - abs(i - 24) / 24)), 0.022, 160, 6)], ['chrome', tube([...Array(13)].map((_, i) => { const p = ws(i / 12, 0.276); return [p[0] + 0.05, p[1], p[2]]; }), 0.075, 40, 8)], ...lr((s) => [['chrome', at(rot(box(0.1, 3.1, 0.72, 0.04), 0, 0, 0.46), 4.55, 9.0, s * 1.42)]])], { s: 0 });
    // Auspuff
    const mu = (x0, x1, y, z) => [['chrome', at(cyl(0.42, 0.42, x1 - x0, 'x', 32), (x0 + x1) / 2, y, z)], ['chrome', at(cyl(0.28, 0.42, 0.45, 'x', 32), x1 + 0.22, y, z).scale(1, 1, 1)], ['dark', at(cyl(0.34, 0.34, 0.06, 'x'), x0 - 0.01, y, z)]];
    part('auspuff', [0, -3.4, 6.4], [['chrome', tube([cp('r', deck + 0.3, -0.95, 0.25), [-1.25, 5.35, 1.0], [-1.1, 4.7, 1.75], [-2.4, 4.1, 1.95], [-4.6, 3.5, 1.95], [-5.7, 3.42, 1.95]], 0.27, 80, 16)], ...mu(-10.2, -5.9, 3.42, 1.95), ['chrome', tube([cp('f', deck + 0.3, 0.95, 0.25), [3.15, 5.35, 0.9], [2.95, 4.4, 1.65], [2.2, 2.95, 2.0], [1.1, 2.4, 2.1], [0.4, 2.32, 2.1]], 0.27, 80, 16)], ...mu(-4.1, 0.1, 2.32, 2.1)], { s: 0.02 });
    part('trittbretter', [1.2, -2.8, 4.6], lr((s) => [['rubber', at(ext(hull([0, 0], 0.55, [1.9, 0], 0.5), 0.12, 0.04).rotateX(PI / 2), 2.2, 2.55, s * 2.75)], ['chrome', at(ext(hull([0, 0], 0.6, [1.9, 0], 0.55), 0.14, 0.05).rotateX(PI / 2), 2.2, 2.42, s * 2.75)], ['dark', rod([2.4, 2.2, s * 1.0], [2.6, 2.32, s * 2.5], 0.1)], ['dark', at(box(0.8, 0.5, 0.12, 0.05), 4.0, 3.1, s * 2.5)]]), { s: 0.04 });
    part('sturzbuegel', [4.0, -3.2, 0], lr((s) => [['chrome', tube([[4.45, 5.95, s * 0.35], [4.7, 5.85, s * 1.7], [4.75, 5.0, s * 2.55], [4.6, 3.3, s * 2.6], [4.0, 2.1, s * 1.9], [3.35, 1.9, s * 0.9]], 0.16, 60, 12)]]), { s: 0.04 });
    part('staender', [0.4, -3.4, -3.4], [['dark', rod([2.1, 1.5, -1.1], [1.0, 1.35, -2.4], 0.12)], ['dark', at(cyl(0.22, 0.22, 0.1), 1.0, 1.32, -2.5)]], { s: 0.1 });
    part('hupe', [0.4, 0, -7.4], [['chrome', at(ext(smooth([[0, 0.75], [0.42, 0.3], [0.36, -0.5], [0, -0.75], [-0.36, -0.5], [-0.42, 0.3]], 40), 0.35, 0.12), K[0], 5.7, -1.25)]], { s: 0.02 });
  }

  function electra() {
    const N = [4.3, 7.4];
    part('rahmen', [0, 0, 0], [['dark', rod([4.75, 6.7, 0], [4.05, 8.0, 0], 0.32, 0.32, 24)], ['dark', tube([[N[0], N[1], 0], [2.4, 7.0, 0], [-1.2, 6.75, 0], [-3.4, 6.1, 0]], 0.28, 40, 14)], ...lr((s) => [['dark', tube([[4.5, 7.0, s * 0.2], [4.1, 5.3, s * 0.7], [3.35, 2.1, s * 1.0], [2.8, 1.5, s * 1.05], [0, 1.35, s * 1.1], [-3.2, 1.5, s * 1.1], [-3.9, 2.4, s * 1.05], [-3.7, 4.6, s * 1.0], [-3.3, 6.1, s * 0.6]], 0.16, 90, 10)], ['dark', tube([[-3.4, 6.1, s * 0.9], [-6.5, 6.3, s * 1.15], [-10.4, 6.1, s * 1.15]], 0.13, 30, 8)]])], { s: 0.5 });
    part('schwinge', [-2.6, -1.4, 0], [...lr((s) => [['dark', tube([[-3.6, 3.1, s * 0.85], [-5.0, 3.15, s * 1.2], [rx, 3.24, s * 1.3]], 0.22, 30, 12)]]), ['dark', rod([-3.6, 3.1, 1], [-3.6, 3.1, -1], 0.24)]], { s: 0.25 });
    part('federbein', [-3.0, 3.0, 0], lr((s) => [['dark', rod([-6.9, 3.6, s * 1.5], [-6.4, 6.0, s * 1.5], 0.27)], ['steel', rod([-6.95, 3.4, s * 1.5], [-6.35, 6.25, s * 1.5], 0.12)]]), { s: 0.2 });
    const tk = loft([{ x: -1.3, y: 7.1, w: 0.12, u: 0.05, d: 0.08 }, { x: -0.9, y: 7.2, w: 0.7, u: 0.3, d: 0.25 }, { x: 0.2, y: 7.45, w: 1.2, u: 0.62, d: 0.55, n: 2.6 }, { x: 1.5, y: 7.7, w: 1.45, u: 0.85, d: 0.85, n: 2.7 }, { x: 2.7, y: 7.8, w: 1.5, u: 0.92, d: 1.0, n: 2.8 }, { x: 3.5, y: 7.75, w: 1.35, u: 0.82, d: 0.9, n: 2.8 }, { x: 3.85, y: 7.7, w: 0.8, u: 0.5, d: 0.5, n: 2.4 }], 48, 48);
    part('tank', [0.6, 7.4, 0], [['paint', tk.g]], { x: 1, s: 0.04 });
    const strip = (s) => tk.decal((t) => 0.2 + 0.62 * t, 0, (t) => (s > 0 ? 0.985 : 0.515) + s * 0.0, (t) => (s > 0 ? 0.985 + 0.085 * sin(min(t * 1.25, 1) * PI / 2) : 0.515 - 0.085 * sin(min(t * 1.25, 1) * PI / 2)), 0.015, 30, 8);
    const fixU = (s) => surf((a, b) => { const t = a, v1 = 0.095 * (0.25 + 0.75 * t); return tk.pt(0.2 + 0.6 * t, s > 0 ? 0.985 + b * v1 : 0.515 - b * v1, 0.015); }, 30, 8); void strip;
    part('tankemblem', [0.6, 7.4, 3.2], [['cream', fixU(1)], ['cream', fixU(-1)], ...lr((s) => { const p = tk.pt(0.72, s > 0 ? 1.035 : 0.465, 0.03); return [['chrome', at(cyl(0.46, 0.46, 0.06, 'z', 40), p[0], p[1], p[2])], ['paint', at(cyl(0.4, 0.4, 0.08, 'z', 40), p[0], p[1], p[2])], ['cream', at(box(0.72, 0.16, 0.1, 0.02), p[0], p[1], p[2])]]; })], { s: 0 });
    part('tacho', [0.4, 10.2, 0], [['dark', loft([{ x: -0.6, y: 7.7, w: 0.12, u: 0.05, d: 0.1 }, { x: 0.4, y: 8.12, w: 0.42, u: 0.12, d: 0.25 }, { x: 1.8, y: 8.58, w: 0.55, u: 0.14, d: 0.25 }, { x: 3.0, y: 8.7, w: 0.52, u: 0.12, d: 0.25 }, { x: 3.4, y: 8.62, w: 0.15, u: 0.05, d: 0.1 }], 26, 26).g], ['chrome', at(cyl(0.3, 0.34, 0.1), 1.6, 8.76, 0)]], { s: 0 });
    part('oeltank', [-1.6, 4.4, 2.4], [['paint', at(ext(smooth([[-1.1, -0.8], [-1.05, 0.6], [0.2, 0.8], [1.0, 0.45], [0.7, -0.7], [0, -0.95]], 50), 0.22, 0.09), -3.4, 5.2, 1.25)], ['paint', at(ext(smooth([[-1.1, -0.8], [-1.05, 0.6], [0.2, 0.8], [1.0, 0.45], [0.7, -0.7], [0, -0.95]], 50), 0.22, 0.09), -3.4, 5.2, -1.25)]], { x: 1, s: 0.12 });
    part('batterie', [-1.8, 7.0, 0], [['dark', at(box(1.3, 1.4, 1.7, 0.06), -3.4, 5.15, 0)], ['bronze', at(cyl(0.09, 0.09, 0.14), -3.0, 5.9, 0.6)], ['bronze', at(cyl(0.09, 0.09, 0.14), -3.0, 5.9, -0.6)]], { s: 0.16 });
    part('sitz', [-1.0, 6.6, 0], [['seat', loft([{ x: -8.0, y: 7.5, w: 1.0, u: 0.3, d: 0.5, n: 3 }, { x: -7.4, y: 7.5, w: 1.6, u: 0.42, d: 0.7, n: 3 }, { x: -6.0, y: 7.45, w: 1.7, u: 0.42, d: 0.75, n: 3 }, { x: -5.1, y: 7.2, w: 1.72, u: 0.4, d: 0.7, n: 2.9 }, { x: -4.2, y: 6.85, w: 1.65, u: 0.25, d: 0.6, n: 2.8 }, { x: -3.0, y: 6.75, w: 1.45, u: 0.25, d: 0.5, n: 2.7 }, { x: -1.8, y: 7.05, w: 0.95, u: 0.26, d: 0.5 }, { x: -0.5, y: 7.35, w: 0.5, u: 0.2, d: 0.35 }], 46, 40).g], ...lr((s) => [['chrome', tube([[-4.4, 6.5, s * 1.75], [-5.0, 7.4, s * 1.95], [-6.4, 7.6, s * 1.95], [-7.4, 6.9, s * 1.75]], 0.09, 30, 8)]])], { x: 1, s: 0.06 });
    // Tour-Pak
    const tp = (y, uu, dd, k) => loft([{ x: -12.5, y, w: 1.9 * k, u: uu * 0.6, d: dd * 0.7, n: 4 }, { x: -12.1, y, w: 2.35 * k, u: uu * 0.9, d: dd, n: 4.5 }, { x: -10.2, y, w: 2.5 * k, u: uu, d: dd, n: 5 }, { x: -8.5, y, w: 2.4 * k, u: uu, d: dd, n: 4.5 }, { x: -7.95, y, w: 1.9 * k, u: uu * 0.7, d: dd * 0.8, n: 4 }], 30, 48);
    const tb = tp(8.6, 0.55, 0.85, 1);
    part('tourpak', [-4.6, 7.2, 0], [['paint', tb.g], ...lr((s) => [['cream', at(box(2.1, 0.5, 0.06, 0.02), -9.7, 8.62, s * 2.5)], ['chrome', at(rot(tube([[-0.0, 0, 0], [0.0, 0, 0.01]], 0.02, 2, 4), 0), -9.7, 8.6, s * 2.5)], ['chrome', at(box(0.35, 0.4, 0.16, 0.05), -8.9, 9.15, s * 2.48)], ['chrome', at(box(0.35, 0.4, 0.16, 0.05), -10.7, 9.15, s * 2.48)], ['red', at(box(0.16, 0.6, 1.0, 0.05), -12.57, 8.55, s * 1.55)], ['chrome', at(box(0.14, 0.76, 1.16, 0.05), -12.51, 8.55, s * 1.55)]]), ['cream', at(box(0.1, 0.55, 1.6, 0.03), -12.58, 8.55, 0)]], { x: 1, s: 0 });
    part('tourpakdeckel', [-4.6, 10.6, 0], [['paint', tp(9.32, 0.72, 0.2, 1.01).g], ...[-1.2, -0.4, 0.4, 1.2].map((z) => ['chrome', rod([-11.2, 10.25, z], [-8.4, 10.25, z], 0.05)]), ['chrome', tube([[-11.2, 10.25, -1.5], [-11.2, 10.25, 1.5], [-8.4, 10.25, 1.5], [-8.4, 10.25, -1.5]], 0.07, 60, 8, true, 0.1)], ...lr((s) => [['chrome', rod([-10.8, 9.9, s * 1.45], [-10.8, 10.25, s * 1.45], 0.06)], ['chrome', rod([-8.8, 9.9, s * 1.45], [-8.8, 10.25, s * 1.45], 0.06)]])], { x: 1, s: 0 });
    part('rueckenlehne', [-2.6, 9.6, 0], [['seat', at(rot(box(0.55, 1.5, 3.6, 0.26), 0, 0, 0.12), -7.75, 8.9, 0)], ...lr((s) => [['seat', at(rot(box(1.3, 0.9, 0.45, 0.2), 0, s * 0.35, 0), -7.2, 8.5, s * 2.0)]])], { s: 0.02 });
    const an = part('antennen', [-7.2, 7.4, 0], [...lr((s) => [['steel', rod([-11.7, 8.9, s * 2.25], [-12.3, 14.2, s * 2.3], 0.05, 0.018, 8)], ['chrome', rod([-11.68, 8.6, s * 2.25], [-11.8, 9.8, s * 2.26], 0.09)], ['red', rod([-12.0, 11.6, s * 2.28], [-12.08, 12.3, s * 2.28], 0.06)]]), ...[['dark', 0], ['red', 1], ['brass', 2]].map(([m, i]) => [m === 'dark' ? new THREE.MeshStandardMaterial({ color: 0x111111, side: 2 }) : m === 'red' ? new THREE.MeshStandardMaterial({ color: 0xc1121c, side: 2 }) : new THREE.MeshStandardMaterial({ color: 0xf2b705, side: 2 }), surf((a, b) => [-11.95 - a * 2.0 - 0.06 * (2 - i), 11.55 - (i + b) * 0.42 - a * 0.25 + 0.05 * sin(a * 7), 2.28 + 0.16 * sin(a * 6) * a], 14, 2)])], { s: 0 });
    an.children.forEach((m) => m.geometry.translate(-0.7, 0, 0));
    // Kotflügel
    const ff = fend([fx, 3.24], 3.6, 1.0, 200, 22, (q) => 1.95 - 0.7 * q);
    part('fender-v', [3.6, 4.0, 0], [...ff, ...lr((s) => [['chrome', tube(ff.edge(s, 0.5, 0.995, 0.02, 0.05), 0.05, 40, 6)], ['cream', surf((a, b) => { const p = ff.f(0.3 + a * 0.6, s > 0 ? 0.88 - b * 0.035 : 0.12 + b * 0.035); return [p[0], p[1], p[2] + s * 0.015]; }, 30, 2)]]), ['amber', at(rot(box(0.6, 0.26, 0.4, 0.08), 0, 0, -1.0), fx + 3.5 * cos(25 * D), 3.24 + 3.5 * sin(25 * D), 0)]], { x: 1, s: 0.02 });
    const fh = fend([rx, 3.3], 3.7, 1.12, 40, 190, (q) => 1.7);
    part('fender-h', [-4.2, 3.2, 0], fh, { x: 1, s: 0.06 });
    part('ruecklicht', [-7.0, 1.0, 0], [['chrome', at(sph(0.42, 0.9, 1, 1), -11.55, 5.75, 0)], ['red', at(cyl(0.36, 0.36, 0.14, 'x'), -11.92, 5.75, 0)], ['chrome', rod([-11.5, 5.7, -1.7], [-11.5, 5.7, 1.7], 0.08)], ...lr((s) => [['chrome', at(sph(0.4, 1, 1, 1), -11.55, 5.7, s * 1.35)], ['amber', at(cyl(0.34, 0.34, 0.12, 'x'), -11.92, 5.7, s * 1.35)]]), ['chrome', tube([[-10.9, 4.0, -1.1], [-11.9, 3.9, -1.0], [-11.95, 3.9, 1.0], [-10.9, 4.0, 1.1]], 0.1, 30, 8)], ['red', at(box(0.16, 0.42, 0.8, 0.05), -11.75, 4.55, 0)]], { s: 0 });
    part('kennzeichen', [-8.4, 3.4, 0], plate(-11.95, 7.05, window.__KENNZEICHEN__ || ['', '']), { s: 0 });
    const bag = (s) => { const z = s * 2.35, lo = loft([{ x: -12.1, y: 4.7, z, w: 0.5, u: 0.7, d: 0.7, n: 4 }, { x: -11.7, y: 4.75, z, w: 0.82, u: 0.95, d: 1.15, n: 4.5 }, { x: -9, y: 4.85, z, w: 0.9, u: 0.95, d: 1.45, n: 5 }, { x: -6.4, y: 4.95, z, w: 0.86, u: 0.9, d: 1.5, n: 4.6 }, { x: -5.4, y: 5.1, z, w: 0.55, u: 0.7, d: 1.0, n: 3.6 }], 30, 40), li = loft([{ x: -12.0, y: 5.75, z, w: 0.55, u: 0.3, d: 0.15, n: 3.5 }, { x: -11.6, y: 5.75, z, w: 0.86, u: 0.5, d: 0.16, n: 4 }, { x: -9, y: 5.85, z, w: 0.94, u: 0.62, d: 0.17, n: 4.2 }, { x: -6.3, y: 5.9, z, w: 0.9, u: 0.55, d: 0.16, n: 4 }, { x: -5.5, y: 5.85, z, w: 0.55, u: 0.3, d: 0.12, n: 3.4 }], 28, 40), f = s * 3.27; return [['paint', lo.g], ['paint', li.g], ['chrome', at(box(5.2, 0.62, 0.06, 0.02), -8.8, 4.35, f)], ...[-10.6, -9.4, -8.2, -7.0].map((x) => ['red', at(box(0.85, 0.36, 0.08, 0.03), x, 4.35, f + s * 0.04)]), ['cream', at(box(5.4, 0.04, 0.04, 0), -8.8, 5.15, f - s * 0.02)], ['amber', at(box(0.6, 0.24, 0.06, 0.03), -10.3, 5.4, f - s * 0.02)], ['chrome', tube([[-5.3, 6.1, s * 1.7], [-5.0, 5.6, s * 3.2], [-5.2, 3.6, s * 3.35], [-6.4, 3.3, s * 3.2]], 0.1, 40, 8)], ['chrome', rod([-5.4, 3.75, s * 3.42], [-11.9, 3.75, s * 3.3], 0.07)]]; };
    part('tasche-r', [-2.6, 0.4, 8.2], bag(1), { x: 1, s: 0 }); part('tasche-l', [-2.6, 0.4, -8.2], bag(-1), { x: 1, s: 0 });
    // Verkleidung
    const H = { x: 3.7, y: 8.9 };
    part('lenker', [0.6, 9.2, 0], bars(H), { s: 0.06 });
    part('kabel', [2.0, 7.4, 0], cables(H), { s: 0.06 });
    part('spiegel', [0.6, 12, 0], mirrors({ x: H.x + 0.6, y: H.y + 0.1 }), { s: 0 });
    const bw = (a, b) => { const p = (a * 2 - 1) * 1.45, t = b * 2 - 1, w = 3.05 * (1 - 0.3 * max(0, -t) ** 1.6 - 0.22 * max(0, t) ** 2.2), z = w * sin(p) / sin(1.45), nose = 1.75 * (1 - 0.35 * t * t); return [4.45 + nose * cos(p) ** 0.8 - 0.35 * t, 8.85 + t * (1.25 - 0.25 * abs(p) / 1.45) + 0.12 * cos(p), z]; };
    part('verkleidung', [6.4, 5.0, 0], [['paint', surf(bw, 48, 24)]], { x: 1, s: 0 });
    part('innenverkleidung', [3.4, 7.8, 0], [['dark', at(ext(smooth([[-2.7, 0.1], [-1.9, 0.85], [0, 1.0], [1.9, 0.85], [2.7, 0.1], [1.9, -0.75], [0, -0.95], [-1.9, -0.75]], 60), 0.3, 0.1).rotateY(PI / 2), 4.35, 8.9, 0)], ...[-0.55, 0.55].map((z) => ['chrome', at(cyl(0.42, 0.42, 0.16, 'x', 32), 4.14, 9.2, z)]), ...[-0.55, 0.55].map((z) => ['cream', at(cyl(0.36, 0.36, 0.17, 'x', 32), 4.13, 9.2, z)]), ...[-1.35, -1.95, 1.35, 1.95].map((z) => ['chrome', at(cyl(0.22, 0.22, 0.16, 'x', 24), 4.14, 9.1, z)]), ['iron', at(box(0.12, 0.4, 1.2, 0.04), 4.16, 8.4, 0)], ...lr((s) => [['iron', at(cyl(0.5, 0.5, 0.1, 'x', 32), 4.15, 8.55, s * 1.75)]])], { s: 0.02 });
    part('windschild', [7.0, 9.4, 0], [['glass', surf((a, b0) => { const b = sin(b0 * PI / 2), p = (a * 2 - 1) * 1.05, w = 2.5 * (b < 0.55 ? 1 : sqrt(max(0, 1 - ((b - 0.55) / 0.45) ** 2.6))); return [4.6 + 1.05 * cos(p) - b * 1.9 - 0.2, 10.0 + b * 2.5 - 0.15 * abs(p) * (1 - b), w * sin(p) / sin(1.05)]; }, 30, 26)]], { s: 0 });
    part('scheinwerfer', [8.4, 2.6, 0], [['chrome', at(ring(1.0, 0.86, 0.26, 'x', 44), 6.12, 8.75, 0)], ['lens', at(sph(0.87, 0.28, 1, 1), 6.1, 8.75, 0)]], { s: 0 });
    part('zusatzlampen', [6.4, 1.0, 0], [['chrome', tube([[5.6, 7.3, -1.9], [5.95, 7.2, -0.9], [5.95, 7.2, 0.9], [5.6, 7.3, 1.9]], 0.09, 40, 8)], ...lr((s) => [['chrome', at(lathe([[0.05, -0.55], [0.4, -0.45], [0.55, -0.1], [0.58, 0.25], [0.52, 0.25]], 'x', 32, 1), 5.75, 7.75, s * 1.9)], ['lens', at(sph(0.52, 0.3, 1, 1), 5.95, 7.75, s * 1.9)], ['chrome', at(sph(0.3), 5.6, 6.95, s * 2.0)], ['amber', at(cyl(0.26, 0.26, 0.07, 'x'), 5.88, 6.95, s * 2.0)]])], { s: 0.02 });
    part('beinschilde', [3.6, -1.0, 5.2], lr((s) => [['paint', surf((a, b) => { const y = 6.6 - b * 4.0, w = 1.75 * (0.75 + 0.25 * sin(b * PI)); return [4.55 - b * 0.75 + 0.35 * sin(a * PI) * 0.8, y, s * (0.75 + a * w)]; }, 16, 22)], ['dark', at(box(0.6, 1.5, 1.15, 0.15), 3.95, 5.2, s * 1.75)]]), { x: 1, s: 0.02 });
    part('sturzbuegel', [4.0, -3.2, 0], lr((s) => [['chrome', tube([[4.4, 6.1, s * 0.4], [4.7, 6.0, s * 1.9], [4.75, 5.0, s * 2.7], [4.5, 3.2, s * 2.7], [3.9, 2.1, s * 1.9], [3.35, 1.9, s * 0.95]], 0.16, 60, 12)]]), { s: 0.04 });
    // Auspuff links + rechts
    const mu = (z) => [['chrome', at(cyl(0.45, 0.45, 5.0, 'x', 32), -8.7, 2.75, z)], ['chrome', at(cyl(0.28, 0.45, 0.6, 'x', 32), -5.9, 2.75, z)], ['chrome', at(cyl(0.36, 0.45, 0.7, 'x', 32).rotateY(PI), -11.5, 2.75, z)], ['dark', at(cyl(0.3, 0.3, 0.08, 'x'), -11.84, 2.75, z)]];
    part('auspuff', [0, -3.2, 5.6], [['chrome', tube([cp('f', deck + 0.3, 0.95, 0.25), [3.05, 5.2, 0.95], [2.8, 4.2, 1.5], [1.7, 2.7, 1.8], [-0.6, 2.35, 1.85], [-5.7, 2.75, 1.95]], 0.27, 90, 16)], ['chrome', tube([cp('r', deck + 0.3, -0.95, 0.25), [-1.2, 5.2, 1.0], [-1.1, 4.3, 1.55], [-1.5, 3.1, 1.8], [-2.5, 2.5, 1.85]], 0.26, 60, 16)], ...mu(1.95)], { s: 0.02 });
    part('auspuff-l', [0, -3.2, -5.6], [['chrome', tube([[-1.4, 2.0, 1.4], [-2.2, 1.75, 0], [-3.2, 1.95, -1.5], [-5.7, 2.75, -1.95]], 0.24, 50, 14)], ...mu(-1.95)], { s: 0.02 });
    part('trittbretter', [1.2, -2.8, 4.6], lr((s) => [['rubber', at(ext(hull([0, 0], 0.5, [2.2, 0], 0.5), 0.12, 0.04).rotateX(PI / 2), 1.9, 2.65, s * 2.75)], ['chrome', at(ext(hull([0, 0], 0.55, [2.2, 0], 0.55), 0.14, 0.05).rotateX(PI / 2), 1.9, 2.52, s * 2.75)], ['dark', rod([2.4, 2.2, s * 1.0], [2.6, 2.42, s * 2.5], 0.1)], ['rubber', at(box(1.3, 0.14, 0.8, 0.05), -4.3, 3.75, s * 2.6)]]), { s: 0.04 });
    part('staender', [0.4, -3.4, -3.4], [['dark', rod([2.1, 1.5, -1.1], [1.0, 1.35, -2.4], 0.12)], ['dark', at(cyl(0.22, 0.22, 0.1), 1.0, 1.32, -2.5)]], { s: 0.1 });
    part('hupe', [0.4, 0, -7.4], [['chrome', at(ext(smooth([[0, 0.75], [0.42, 0.3], [0.36, -0.5], [0, -0.75], [-0.36, -0.5], [-0.42, 0.3]], 40), 0.35, 0.12), K[0], 5.7, -1.25)]], { s: 0.02 });
  }

  const state = { crank: 0, out: 0, clutch: 1, gear: 0, takt: { f: 0, r: 0 }, fire: true, wheel: 0 };
  const tick = () => { for (const t of ticks) t(state); ticks.hot(); };
  const explode = (e) => { for (const p of parts) { const s = p.userData.s, t = min(max((e - s * 0.7) / (1 - 0.35 - 0 * s), 0), 1), k = t * t * (3 - 2 * t); p.position.copy(p.userData.ex).multiplyScalar(k); } };
  const ENG = parts.filter((p) => /^(kurbel|pleuel|kolben|gehaeuse|ausgleich|zylinder|kopf|kerze|deckel-|ventile|stoessel|nocken|oelpumpe|oelfilter|ansaug|luftfilter|licht|hupe)/.test(p.userData.id)), base = ENG.map(() => new THREE.Vector3());
  const shake = (a) => { ENG.forEach((p) => { p.position.x = (p.userData.px ?? p.position.x) + a[0]; p.position.y = (p.userData.py ?? p.position.y) + a[1]; }); }; void base;
  const _ex = explode, explode2 = (e) => { _ex(e); for (const p of ENG) { p.userData.px = p.position.x; p.userData.py = p.position.y; } };
  explode2(0); tick(); return { root, parts, M, S, state, tick, explode: explode2, shake };
}
