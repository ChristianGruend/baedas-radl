// Geometrie-Werkzeuge. Einheit: 1 = 100 mm. x = vorn, y = oben, z = rechte Fahrzeugseite.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
export const clean = (g) => {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return g;
};
export const merge = (gs) => mergeGeometries(gs.map(clean), false);
export const at = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
export const rot = (g, x = 0, y = 0, z = 0) => { if (x) g.rotateX(x); if (y) g.rotateY(y); if (z) g.rotateZ(z); return g; };
const toAxis = (g, ax) => (ax === 'x' ? g.rotateZ(-Math.PI / 2) : ax === 'z' ? g.rotateX(Math.PI / 2) : g);
const crease = (g, a = 0.6) => toCreasedNormals(g, a);

export const cyl = (r1, r2, h, ax = 'y', seg = 28) => toAxis(new THREE.CylinderGeometry(r2, r1, h, seg), ax);
export const sph = (r, sx = 1, sy = 1, sz = 1, seg = 24) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.66)).scale(sx, sy, sz);
export const box = (w, h, d, r = 0.05) => (r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d));
export const torus = (R, r, ax = 'z', s1 = 12, s2 = 48, arc = Math.PI * 2) => {
  const g = new THREE.TorusGeometry(R, r, s1, s2, arc);
  return ax === 'y' ? g.rotateX(Math.PI / 2) : ax === 'x' ? g.rotateY(Math.PI / 2) : g;
};
export const rod = (a, b, r1, r2 = r1, seg = 14) => {
  const A = V(a), B = V(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r1, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
};
export const tube = (pts, r, seg = 48, rad = 10, closed = false, ten = 0.35) => {
  const c = new THREE.CatmullRomCurve3(pts.map(V), closed, 'catmullrom', ten);
  const g = new THREE.TubeGeometry(c, seg, r, rad, closed);
  if (closed) return g;
  const cap = (p, t) => { const s = new THREE.SphereGeometry(r, rad, 6); return s.translate(p.x, p.y, p.z); };
  return merge([g, cap(c.getPoint(0)), cap(c.getPoint(1))]);
};
// Drehkörper: Profil [[r,h],...], Achse wählbar
export const lathe = (pts, ax = 'y', seg = 40, cr = 0.6) => toAxis(crease(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(p[0], 0.0001), p[1])), seg), cr), ax);
export const ring = (ro, ri, h, ax = 'y', seg = 40) => lathe([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]], ax, seg, 0.4);
export const shape = (pts, holes = []) => {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of holes) { const p = new THREE.Path(); p.absarc(h[0], h[1], h[2], 0, Math.PI * 2, true); s.holes.push(p); }
  return s;
};
// Extrusion in der x-y-Ebene, um z zentriert
export const ext = (s, d, bev = 0.03, cs = 16) => {
  if (Array.isArray(s)) s = shape(s);
  const b = Math.min(bev, d / 2.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: cs });
  return crease(g.translate(0, 0, -(d - 2 * b) / 2), 0.35);
};
export const smooth = (pts, n = 60) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], 0)), true, 'catmullrom', 0.5).getPoints(n).slice(0, -1).map((p) => [p.x, p.y]);
// Stadion-Umriss um zwei Kreise (Primärdeckel)
export const hull = (a, ra, b, rb, n = 28) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), be = Math.acos((ra - rb) / d), o = [];
  for (let i = 0; i <= n; i++) { const t = th + be + (2 * Math.PI - 2 * be) * i / n; o.push([a[0] + ra * Math.cos(t), a[1] + ra * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = th - be + 2 * be * i / n; o.push([b[0] + rb * Math.cos(t), b[1] + rb * Math.sin(t)]); }
  return o;
};
export const gear = (z, rp, w, bore, holes = 0) => {
  const m = 2 * rp / z, ra = rp + m * 0.9, rf = rp - m * 1.15, p = [], st = 2 * Math.PI / z;
  for (let i = 0; i < z; i++) for (const [f, r] of [[-0.29, rf], [-0.13, ra], [0.13, ra], [0.29, rf]]) p.push([r * Math.cos((i + f) * st), r * Math.sin((i + f) * st)]);
  const h = [[0, 0, bore]];
  for (let i = 0; i < holes; i++) { const a = i / holes * 2 * Math.PI + 0.3, R = (rf + bore) / 2; h.push([R * Math.cos(a), R * Math.sin(a), (rf - bore) * 0.27]); }
  return ext(shape(p, h), w, 0.012, 8);
};
export const surf = (fn, nu, nv) => {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// Loft entlang x aus Superellipsen: {x,y,z,w,u,d,n}  (w halbe Breite, u nach oben, d nach unten, n Eckigkeit)
export const loft = (S, nu = 40, nv = 40) => {
  const sec = (u) => {
    const f = Math.min(Math.max(u, 0), 1) * (S.length - 1), i = Math.min(Math.floor(f), S.length - 2), t = f - i, o = {};
    const g = (k) => Math.min(Math.max(k, 0), S.length - 1);
    for (const k of ['x', 'y', 'z', 'w', 'u', 'd', 'n']) { const v = (q) => S[g(q)][k] ?? (k === 'n' ? 2.4 : 0); o[k] = cr(v(i - 1), v(i), v(i + 1), v(i + 2), t); }
    o.w = Math.max(o.w, 0.001); return o;
  };
  const pt = (u, v, off = 0) => {
    const o = sec(u), a = v * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = 2 / o.n;
    return [o.x, o.y + (s > 0 ? o.u + off : o.d + off) * Math.sign(s) * Math.abs(s) ** e, o.z + (o.w + off) * Math.sign(c) * Math.abs(c) ** e];
  };
  const body = surf((u, v) => pt(u, v), nu, nv), cap = (u) => { const o = sec(u), c = [o.x, o.y, o.z]; return surf((r, v) => pt(u, u ? v : 1 - v).map((q, k) => c[k] + (q - c[k]) * r), 1, nv); };
  const g = crease(merge([body, cap(0), cap(1)]), 0.75);
  // Aufkleberfläche auf derselben Haut
  const decal = (u0, u1, v0, v1, off = 0.012, a = 24, b = 10) => surf((s, t) => pt(typeof u0 === 'function' ? u0(s) : u0 + (u1 - u0) * s, (typeof v0 === 'function' ? v0(s) : v0) + ((typeof v1 === 'function' ? v1(s) : v1) - (typeof v0 === 'function' ? v0(s) : v0)) * t, off), a, b);
  return { g, pt, decal };
};
export const spring = (r, w, h, turns, ax = 'y') => {
  const p = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * 2 * Math.PI; p.push(new THREE.Vector3(r * Math.cos(a), -h / 2 + h * i / (turns * 14), r * Math.sin(a))); }
  return toAxis(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), turns * 16, w, 6), ax);
};
// Offener Riemen-/Kettenweg um zwei Räder; s>0 läuft oben nach vorn
export const beltPath = (A, ra, B, rb) => {
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / d, uy = (B[1] - A[1]) / d, nx = -uy, ny = ux, sb = (ra - rb) / d, be = Math.asin(sb), cb = Math.cos(be), len = d * cb;
  const m1 = Math.atan2(uy * sb + ny * cb, ux * sb + nx * cb), l1 = len, l2 = l1 + rb * (Math.PI - 2 * be), l3 = l2 + len, L = l3 + ra * (Math.PI + 2 * be), m2 = m1 - (Math.PI - 2 * be);
  return { L, at(s) {
    s = ((s % L) + L) % L; let m, x, y;
    if (s < l1) { m = m1; const t = s / len; x = A[0] + ra * Math.cos(m) + (B[0] - A[0] + (rb - ra) * Math.cos(m)) * t; y = A[1] + ra * Math.sin(m) + (B[1] - A[1] + (rb - ra) * Math.sin(m)) * t; }
    else if (s < l2) { m = m1 - (s - l1) / rb; x = B[0] + rb * Math.cos(m); y = B[1] + rb * Math.sin(m); }
    else if (s < l3) { m = m2; const t = (s - l2) / len; x = B[0] + rb * Math.cos(m) + (A[0] - B[0] + (ra - rb) * Math.cos(m)) * t; y = B[1] + rb * Math.sin(m) + (A[1] - B[1] + (ra - rb) * Math.sin(m)) * t; }
    else { m = m2 - (s - l3) / ra; x = A[0] + ra * Math.cos(m); y = A[1] + ra * Math.sin(m); }
    return [x, y, m];
  } };
};
