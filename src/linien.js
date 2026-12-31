// Leuchtende Linien durchs Motorrad: Kabel und Flüssigkeiten, mit wandernden Punkten und Beschriftung.
import * as THREE from 'three';
const V = (a) => new THREE.Vector3(...a), N = 160;
export class Linien {
  constructor(scene, host, tipp) { this.g = new THREE.Group(); scene.add(this.g); this.host = host; this.S = []; this.L = []; host.onclick = (e) => { const b = e.target.closest('[data-l]'); if (b) tipp(b.dataset.l); }; }
  get an() { return this.S.length > 0; }
  leer() { for (const o of [...this.g.children]) { o.geometry.dispose(); o.material.dispose(); this.g.remove(o); } this.S = []; this.L = []; this.host.innerHTML = ''; }
  // strang: { p: Punkte, c: [Farbe, Streifen?], r, v: Tempo, tor?: (takt) => bool, hell? }   schild: { id, t, p }
  setze(strang, schild) {
    this.leer(); const m4 = new THREE.Matrix4();
    strang.forEach((s, i) => {
      const k = new THREE.CatmullRomCurve3(s.p.map(V), false, 'catmullrom', 0.2), len = k.getLength(), g = new THREE.TubeGeometry(k, Math.min(140, Math.ceil(len * 7)), s.r, 8), n = g.attributes.position.count, col = new Float32Array(n * 3), a = new THREE.Color(s.c[0]), b = new THREE.Color(s.c[1] || s.c[0]);
      for (let j = 0; j < n; j++) (j % 9 < 3 ? b : a).toArray(col, j * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const t = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: s.deck ?? 0.92, depthTest: false, depthWrite: false, toneMapped: false })); t.renderOrder = 5 + i * 0.001; this.g.add(t);
      const z = Math.max(2, Math.round(len / (s.ab ?? 1.3))), q = new THREE.InstancedMesh(new THREE.SphereGeometry(s.r * 1.75, 10, 8), new THREE.MeshBasicMaterial({ color: s.hell || '#fff3cf', transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), z); q.renderOrder = 6; q.frustumCulled = false; this.g.add(q);
      this.S.push({ q, z, len, o: (i * 0.37) % 1, v: s.v ?? 1.6, tor: s.tor, lut: k.getSpacedPoints(N) });
    });
    if (schild.length) { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: '#efe4cb', transparent: true, depthTest: false, toneMapped: false }), schild.length); q.renderOrder = 7; q.frustumCulled = false; schild.forEach((s, i) => q.setMatrixAt(i, m4.makeTranslation(...s.p))); this.g.add(q); }
    this.L = schild.map((s) => { const e = document.createElement('button'); e.className = 'schild'; e.dataset.l = s.id ?? ''; e.textContent = s.t; this.host.append(e); return { e, p: V(s.p) }; });
    this.tick(0, { f: 0, r: 0 });
  }
  tick(dt, takt) {
    const m = new THREE.Matrix4(), p = new THREE.Vector3();
    for (const s of this.S) { const on = !s.tor || s.tor(takt); if (on) s.o = (s.o + dt * s.v / s.len * (s.tor ? 2.2 : 1)) % 1; s.q.material.opacity = on ? 1 : 0.18; for (let i = 0; i < s.z; i++) { const f = ((s.o + i / s.z) % 1) * N, a = Math.floor(f); p.copy(s.lut[a]).lerp(s.lut[Math.min(a + 1, N)], f - a); s.q.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); } s.q.instanceMatrix.needsUpdate = true; }
  }
  // Schilder nachführen; was sich überlappt oder aus dem Bild läuft, wird ausgeblendet (wichtige stehen vorn)
  schilder(cam, b, h) {
    const da = [], v = new THREE.Vector3();
    for (const l of this.L) {
      v.copy(l.p).project(cam); const w = (l.w ??= l.e.offsetWidth), x = Math.min(Math.max((v.x + 1) / 2 * innerWidth - w / 2, 6), b - w - 6), y = (1 - v.y) / 2 * innerHeight - 42, r = [x, y, x + w, y + 34];
      const ok = v.z < 1 && y > 62 && y + 40 < h && !da.some((q) => r[0] < q[2] + 4 && r[2] > q[0] - 4 && r[1] < q[3] + 3 && r[3] > q[1] - 3); if (ok) da.push(r);
      l.e.style.visibility = ok ? 'visible' : 'hidden'; l.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  }
}
// Kabelweg: vom Gerät zum Hauptkabelbaum unter Tank und Sitz, daran entlang, zum Ziel. Lage vereinfacht.
const STAMM = new THREE.CatmullRomCurve3([[4.3, 8.3, -0.3], [2.6, 7.2, -0.35], [-0.4, 6.75, -0.35], [-2.6, 6.4, -0.4], [-4.6, 6.4, -0.4], [-7.4, 6.8, -0.1], [-10.4, 6.3, 0]].map(V)).getSpacedPoints(60);
export function kabelweg(a, b, j) {
  const A = V(a), B = V(b), nah = (P) => STAMM.reduce((m, q, i) => (q.distanceTo(P) < STAMM[m].distanceTo(P) ? i : m), 0), i = nah(A), k = nah(B), w = j * 2.4, d = 0.055 * Math.sqrt(j), v = new THREE.Vector3(0, Math.cos(w) * d, Math.sin(w) * d);
  if (A.distanceTo(B) < 1.2 * Math.min(A.distanceTo(STAMM[i]), B.distanceTo(STAMM[k])) || A.distanceTo(B) < 1.3) { const m = A.clone().lerp(B, 0.5).add(v); m.z += 0.15 * (j % 3 - 1); return [a, m.toArray(), b]; }
  const p = [a], s = Math.sign(k - i) || 1; p.push(A.clone().lerp(STAMM[i], 0.6).add(v).toArray()); for (let q = i; s > 0 ? q <= k : q >= k; q += s * 4) p.push(STAMM[q].clone().add(v).toArray()); p.push(B.clone().lerp(STAMM[k], 0.6).add(v).toArray(), b); return p;
}
