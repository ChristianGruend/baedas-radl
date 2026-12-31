// Antrieb: Harley Big Twin (45-Grad-V2, Primärkette, Getriebe, Zahnriemen). spec.cams = 2: Twin Cam, 1: Evo.
import * as THREE from 'three';
import { merge, clean, at, rot, cyl, sph, box, torus, rod, tube, lathe, ring, shape, ext, smooth, hull, gear, surf, loft, spring, beltPath } from '../geo.js';

const { sin, cos, PI, sqrt, abs, max, min, hypot } = Math, D = PI / 180, GAB = 22.5 * D;

export function harleyV2({ S, M, part, node, add, ticks, label }) {
  const twinCam = S.cams === 2;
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
  if (twinCam) {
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
    part('deckel-' + c, e(6.6), [['chrome', onCyl(c, box(1.72, 0.24, 1.5, 0.08), y0 + 0.06)], ['chrome', onCyl(c, box(1.62, 0.2, 1.42, 0.09), y0 + 0.27)], ['chrome', onCyl(c, box(twinCam ? 1.36 : 1.5, 0.17, 1.2, 0.08), y0 + 0.43)], ...[-0.7, 0.7].flatMap((o) => [0.6, -0.6].map((z) => ['steel', onCyl(c, cyl(0.05, 0.05, 0.08), y0 + 0.4, o * 0.98, z)]))], { x: 1, s: 0.12 });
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
  const cc = [K[0] + (twinCam ? 0.1 : 0.05), K[1] + 0.58];
  part('nockendeckel', [0, 0, 7.6], [['chrome', at(ext(smooth(twinCam ? [[-0.95, 0.2], [-0.6, 0.72], [0, 0.85], [0.6, 0.72], [0.95, 0.2], [0.72, -0.62], [0, -0.98], [-0.72, -0.62]] : [[-1.0, 0.25], [-0.62, 0.92], [0, 1.12], [0.62, 0.92], [0.98, 0.3], [0.85, -0.45], [0.2, -0.98], [-0.6, -0.85]], 60), 0.62, 0.1), cc[0], cc[1], 1.5)], ['chrome', at(lathe(twinCam ? [[0, 0.26], [0.5, 0.24], [0.6, 0.14], [0.62, 0], [0, 0]] : [[0, 0.4], [0.38, 0.38], [0.44, 0.3], [0.5, 0], [0, 0]], 'z', 40), cc[0], cc[1] - (twinCam ? 0.05 : 0.2), 1.8)], ['dark', at(ring(0.43, 0.39, 0.02, 'z'), cc[0], cc[1] - (twinCam ? 0.05 : 0.2), 1.8 + (twinCam ? 0.25 : 0.39))], [label('', { w: 256, h: 256, draw: (g) => { g.strokeStyle = '#222'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 128, 70, 0, 7); g.stroke(); g.fillStyle = '#222'; g.font = '600 34px Oswald'; g.textAlign = 'center'; g.fillText(twinCam ? 'TWIN CAM' : 'V2', 128, 126); g.fillText(twinCam ? '103' : 'EVO', 128, 162); } }), at(new THREE.CircleGeometry(0.42, 32), cc[0], cc[1] - (twinCam ? 0.05 : 0.2), 1.805 + (twinCam ? 0.262 : 0.402))]], { x: 1, s: 0.06 });
  part('oelpumpe', twinCam ? [0, -3.4, 3.2] : [-0.6, -3.4, 2.6], [['dark', at(twinCam ? cyl(0.42, 0.42, 0.26, 'z') : box(0.7, 0.75, 0.4, 0.08), K[0] - (twinCam ? 0 : 0.62), K[1] - (twinCam ? 0.02 : 0.55), 1.16)], ['steel', at(gear(9, 0.2, 0.06, 0.1), K[0] - (twinCam ? 0 : 0.62), K[1] - (twinCam ? 0.02 : 0.55), twinCam ? 1.32 : 1.4)]], { x: 1, s: 0.36 });
  part('oelfilter', [3.0, -1.6, 0], twinCam ? [['chrome', rot(lathe([[0, 0.55], [0.32, 0.55], [0.38, 0.48], [0.38, -0.5], [0, -0.5]], 'x', 32), 0, 0, -0.2)].map((v, i) => (i ? at(v, K[0] + 1.75, K[1] - 0.72, 0.42) : v))] : [['dark', at(lathe([[0, 0.55], [0.32, 0.55], [0.38, 0.48], [0.38, -0.5], [0, -0.5]], 'x', 32), K[0] + 1.75, K[1] - 0.6, 0.2)]], { s: 0.1 });
  // Ansaugung + Luftfilter
  const ai = [K[0] + 0.12, twinCam ? 5.8 : 5.75];
  part('ansaugung', [0, 1.2, 7.4], [['alu', rod(cp('f', deck + 0.36, -0.75), [K[0], ai[1] - 0.2, 0.25], 0.22, 0.24)], ['alu', rod(cp('r', deck + 0.36, 0.75), [K[0], ai[1] - 0.2, 0.25], 0.22, 0.24)], ['alu', at(cyl(0.33, 0.33, 0.7, 'z'), K[0], ai[1] - 0.1, 0.62)], ['dark', at(box(0.72, 0.62, 0.34, 0.08), K[0], ai[1] - 0.1, 0.72)], ['brass', at(cyl(0.05, 0.05, 0.8, 'x'), K[0], ai[1] + 0.05, 0.75)], ...(twinCam ? [['steel', at(cyl(0.08, 0.08, 1.1, 'x'), K[0], ai[1] + 0.36, 0.35)]] : [['dark', at(cyl(0.27, 0.27, 0.45), K[0], ai[1] - 0.52, 0.72)], ['alu', at(cyl(0.3, 0.22, 0.25), K[0], ai[1] + 0.35, 0.72)]])], { s: 0.16 });
  part('luftfilter', [0, 1.6, 9.6], [['paper', at(ring(0.86, 0.6, 0.34, 'z', 48), ...ai, 1.2)], ['dark', at(cyl(1.0, 1.0, 0.06, 'z', 48), ...ai, 1.0)]], { s: 0.08 });
  part('luftfilterdeckel', [0, 2.0, 12], [['chrome', at(twinCam ? lathe([[0, 0.5], [0.6, 0.47], [0.95, 0.34], [1.12, 0.1], [1.13, -0.16], [1.05, -0.2]], 'z', 56, 1) : lathe([[0, 0.4], [0.3, 0.42], [0.62, 0.36], [0.95, 0.34], [1.1, 0.2], [1.14, 0], [1.14, -0.2], [1.06, -0.22]], 'z', 56, 1), ...ai, 1.36)], ...(twinCam ? [['dark', at(ext(smooth([[-0.62, 0], [-0.55, 0.17], [0, 0.2], [0.55, 0.17], [0.62, 0], [0.55, -0.17], [0, -0.2], [-0.55, -0.17]], 40), 0.06, 0.02), ai[0] + 0.12, ai[1], 1.86)], [label('103', { font: 'italic 600 120px Oswald', w: 256, h: 128, fg: '#e9edf0' }), at(new THREE.PlaneGeometry(0.66, 0.33), ai[0] + 0.28, ai[1], 1.895)], ['chrome', at(ring(0.1, 0.05, 0.05, 'z'), ai[0] - 0.3, ai[1], 1.89)]] : [['dark', at(ring(0.52, 0.47, 0.02, 'z'), ...ai, 1.77)], ['dark', at(cyl(0.12, 0.12, 0.05, 'z'), ...ai, 1.78)]])], { x: 1, s: 0 });
  part('lichtmaschine', [0, 0, -4.9], [['bronze', at(ring(0.74, 0.5, 0.26, 'z', 36), ...K, -1.16)], ['iron', at(ring(0.86, 0.78, 0.32, 'z', 40), ...K, -1.16)]], { s: 0.34 });
  part('oelwanne', [0, -3.6, 0], twinCam ? [['dark', at(box(4.3, 0.3, 2.3, 0.12), -1.0, 1.62, 0)]] : [['dark', at(box(1.9, 0.55, 1.7, 0.1), T[0], 1.85, 0)]], { x: 1, s: 0.3 });

  // ───────── Antrieb links ─────────
  const pz = -1.62, pitch = 0.127, r1 = S.prim[0] * (twinCam ? pitch : 0.159) / (2 * PI), r2 = S.prim[1] * (twinCam ? pitch : 0.159) / (2 * PI);
  const pr = part('primaerkette', [0, 0, -7.2], [], { s: 0.24 }), pk1 = node(pr, [['steel', gear(S.prim[0], r1, 0.24, 0.2, 5)], ['chrome', at(cyl(0.3, 0.24, 0.28, 'z'), 0, 0, -0.2)]], [...K, pz]);
  const ku = part('kupplung', [0, 0, -9.6], [], { s: 0.18 }), kuN = node(ku, [['steel', gear(S.prim[1], r2, 0.24, 0.55)], ['steel', at(gear(102, r2 + 0.13, 0.07, 0.62), 0, 0, 0.2)], ['iron', at(ring(0.78, 0.7, 0.62, 'z'), 0, 0, -0.16)], ...[...Array(9)].map((_, i) => ['paper', at(ring(0.69, 0.42, 0.028, 'z', 36), 0, 0, -0.4 + i * 0.06)])], [...T, pz]), kuI = node(ku, [['alu', at(cyl(0.38, 0.38, 0.5, 'z'), 0, 0, -0.16)], ...[...Array(8)].map((_, i) => ['steel', at(ring(0.67, 0.36, 0.02, 'z', 36), 0, 0, -0.37 + i * 0.06)])], [...T, pz]), kuP = node(kuI, [['alu', at(ring(0.62, 0.12, 0.05, 'z', 36), 0, 0, -0.5)], ['steel', at(cyl(0.12, 0.12, 0.3, 'z'), 0, 0, -0.5)], ...[...Array(6)].map((_, i) => ['brass', at(cyl(0.05, 0.05, 0.08, 'z', 10), 0.48 * cos(i * PI / 3), 0.48 * sin(i * PI / 3), -0.54)])]);
  const chain = (parent, A, ra, B, rb, pit, mat, geo, z) => { const p = beltPath(A, ra, B, rb), n = Math.round(p.L / pit), im = new THREE.InstancedMesh(clean(geo), M[mat], n), mt = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); im.userData.mat = M[mat]; im.frustumCulled = false; parent.add(im);
    return (s) => { for (let i = 0; i < n; i++) { const t = p.at(i * p.L / n + s), t2 = p.at(i * p.L / n + s + pit * 0.6); e.set(0, 0, Math.atan2(t2[1] - t[1], t2[0] - t[0])); q.setFromEuler(e); mt.compose(v.set((t[0] + t2[0]) / 2, (t[1] + t2[1]) / 2, z), q, one); im.setMatrixAt(i, mt); } im.instanceMatrix.needsUpdate = true; }; };
  const pit = twinCam ? pitch : 0.159, moveP = chain(pr, T, r2, K, r1, pit, 'iron', merge([...[-0.12, 0, 0.12].map((z) => at(box(pit * 1.25, 0.085, 0.03, 0), 0, 0, z)), at(cyl(0.035, 0.035, 0.3, 'z', 8), -pit / 2, 0, 0)]), pz);
  add(pr, [['paper', at(box(0.8, 0.09, 0.22, 0.03), (K[0] + T[0]) / 2, 2.32, pz)], ['iron', at(box(0.3, 0.35, 0.2, 0.03), (K[0] + T[0]) / 2, 2.1, pz)]]);
  const hp = hull(T, twinCam ? 1.32 : 1.36, K, 1.12);
  part('primaergehaeuse', [0, 0, -5.9], [['dark', at(ext(shape(hp, [[...K, 0.3], [...T, 0.4]]), 0.14, 0.04), 0, 0, -1.28)]], { x: 1, s: 0.3 });
  part('primaerdeckel', [0, 0, -13], [['chrome', at(ext(hp, 0.62, 0.16), 0, 0, -1.88)], ['chrome', at(lathe([[0, -0.2], [0.7, -0.17], [0.82, -0.06], [0.84, 0.06], [0, 0.06]], 'z', 44), ...T, -2.2)], ['chrome', at(lathe([[0, -0.12], [0.36, -0.1], [0.42, 0.04], [0, 0.04]], 'z', 32), K[0] - 0.1, K[1], -2.2)], ['dark', at(ring(0.62, 0.59, 0.02, 'z'), ...T, -2.375)]], { x: 1, s: 0 });
  part('anlasser', [-1.2, 4.2, 1.2], [['dark', at(cyl(0.38, 0.38, 1.5, 'z'), -0.95, 4.35, -0.2)], ['chrome', at(cyl(0.39, 0.33, 0.2, 'z'), -0.95, 4.35, 0.62)], ['steel', at(gear(10, 0.16, 0.2, 0.05), -0.95, 4.35, -1.1)]], { s: 0.3 });
  // Getriebe
  const ge = part('getriebe', [0, 0, 0]), dist = 0.98, C = [T[0] - 0.1, T[1] - dist], n = S.box.length, dir6 = twinCam ? 1.4 : S.main[1] / S.main[0];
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
  const rx = -S.base, bz = twinCam ? -1.02 : -1.05, fr = S.fin[0] * 0.14 / (2 * PI), rr = S.fin[1] * 0.14 / (2 * PI);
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
  return { K, T, cp, deck, rx };
}
