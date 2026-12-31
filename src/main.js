import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FAHRZEUGE } from '../fahrzeuge/index.js';
import { bauen, rechne } from './bau.js';
import { INFO as BASIS, GRUPPEN } from './texte.js';
import { Sound } from './sound.js';
import { Linien, kabelweg, setzeStamm } from './linien.js';
import { FARBEN as KABEL } from './farben.js';

// Das geöffnete Fahrzeug und seine Daten; gesetzt in waehle()
let fz = null, INFO = BASIS, FARBEN = KABEL, GERAETE = {}, KREISE = {}, LEITUNGEN = [], ORT = {}, FLUSS = {}, WARTUNG = [], KAT = null;
const anleitung = () => fz.rolle !== 'erinnerung';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('br.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('br.' + k, JSON.stringify(v)); } catch { /* privater Modus */ } } };
const nf = new Intl.NumberFormat('de-DE');
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ───────── Szene ─────────
const cv = $('#cv'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.5, 500), oc = new OrbitControls(cam, cv);
oc.enableDamping = true; oc.dampingFactor = 0.09; oc.minDistance = 5; oc.maxDistance = 190; oc.maxPolarAngle = Math.PI * 0.62;
{ // Dämmerungsstudio: dunkler Boden, warmer Horizont, kühler Himmel, zwei Lichtbänder für das Chrom
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#f3f7fd'], [0.22, '#8fa9c8'], [0.4, '#a9bcd2'], [0.488, '#ffe6c8'], [0.505, '#3a332d'], [0.56, '#0e0f12'], [0.8, '#15181d'], [1, '#2b3038']].forEach(([a, b]) => q.addColorStop(a, b)); g.fillStyle = q; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#fff'; g.filter = 'blur(10px)'; g.fillRect(90, 60, 250, 80); g.fillRect(620, 70, 250, 70); g.fillRect(420, 130, 60, 90);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromEquirectangular(t).texture; scene.environmentIntensity = 1.55;
}
const sun = new THREE.DirectionalLight(0xfff0dc, 3.1); sun.position.set(12, 22, 18); const rim = new THREE.DirectionalLight(0x9fc3ff, 2.2); rim.position.set(-20, 12, -18); scene.add(sun, rim);
const floor = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(0,0,0,.85)'); q.addColorStop(0.55, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(33, 12), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -0.02; scene.add(m); return m; })();
const ghost = new THREE.MeshStandardMaterial({ color: 0x9fb6cc, transparent: true, opacity: 0.085, depthWrite: false, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), ghost2 = ghost.clone(); ghost2.opacity = 0.045; ghost2.side = THREE.FrontSide;
const hl = new Map(), hlOf = (m) => { if (!hl.has(m)) { const c = m.clone(); if (c.emissive) { c.emissive.set(0xd8231f); c.emissiveIntensity = 0.55; } hl.set(m, c); } return hl.get(m); };

let fokus = null, kind = null, bike = null, sel = null, tab = 'menu', group = 'alle', xray = false, iso = null, ex = 0, exT = 0, dirty = 3, tween = null;
const S = { rpm: 0, run: false, thr: 0, gear: 0, clutch: 1, wo: 0, slow: 1, auto: true, held: false, shifting: 0, starter: 0 };
const snd = new Sound();
const cache = {};
// Licht: leuchtende Einsätze plus Lichthof vor jeder Lampe, die Umgebung wird dunkler
let licht = false; const schein = new THREE.Group(); scene.add(schein);
const hof = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,244,220,1)'); q.addColorStop(0.18, 'rgba(255,226,170,.55)'); q.addColorStop(0.5, 'rgba(255,190,110,.13)'); q.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }); })();
function setLicht(v) {
  licht = v; schein.clear(); if (!bike) return; if (v) for (const [x, y, z, s] of fz.lampen) { const p = new THREE.Sprite(hof); p.position.set(x, y, z); p.scale.set(s, s, 1); schein.add(p); }
  bike.M.lens.emissiveIntensity = v ? 3 : 0.55; bike.M.red.emissive.set(v ? 0xb00a0c : 0x3a0204); scene.environmentIntensity = v ? 0.75 : 1.55; sun.intensity = v ? 1.1 : 3.1; dirty = 3;
}

// ───────── Darstellung ─────────
const FREI = /^(auspuff|ansaugung|luftfilter|tankemblem|tacho|trittbretter|sturzbuegel|batterie|oelfilter|kerze-|anlasser|soziussitz|beinschilde|abs-|laderegler|steuergeraet|zuendspule|benzinpumpe|fussbremse|riemenschutz|kabelbaum)/;
function paint() {
  if (!bike) return;
  for (const p of bike.parts) {
    const id = p.userData.id, g = INFO[id][1]; p.visible = iso ? iso.includes(id) : group === 'alle' || g === group || (group === 'motor' && id === 'auspuff');
    const gh = fokus ? !fokus.includes(id) && id !== sel : xray && (p.userData.xray || (tab === 'fahren' && FREI.test(id))) && id !== sel && !iso, on = id === sel; p.userData.ghost = gh;
    p.traverse((o) => { if (!o.isMesh) return; const b = o.userData.mat; o.userData.over = gh || on; o.material = gh ? (fokus ? ghost2 : ghost) : on ? hlOf(b) : b; o.renderOrder = gh ? 2 : 0; });
  }
  dirty = 3;
}
const boxOf = (ids) => { const b = new THREE.Box3(), t = new THREE.Box3(); for (const p of bike.parts) if (ids ? ids.includes(p.userData.id) : p.visible) { t.setFromObject(p); b.union(t); } return b; };
// frei: Nutzer hat selbst gedreht oder gezoomt, dann bleibt die Kamera beim Zerlegen stehen
let frei = false, merk = null;
const winkel = () => { const p = cam.position.clone().sub(oc.target); return { az: Math.atan2(p.x, p.z) * 180 / Math.PI, el: Math.asin(p.y / p.length()) * 180 / Math.PI }; };
const mitgehen = () => { if (!frei) blick(winkel()); };
// Teil sanft in die Mitte holen: Blickwinkel bleibt, höchstens ein Viertel näher heran
function anschauen(id, az) {
  if (!merk) merk = { q: oc.target.clone(), p: cam.position.clone() }; const r = merk.p.distanceTo(merk.q), w = winkel(), b = boxOf([id]), c = b.getCenter(new THREE.Vector3()), box = new THREE.Box3().setFromCenterAndSize(oc.target.clone().lerp(c, 0.65), new THREE.Vector3(1, 1, 1));
  flyTo({ box, az: az ?? w.az, el: w.el, r: Math.max(r * (az === undefined ? 0.9 : 0.75), 16) });
}
// Knöpfe am Bild: größer, kleiner, zurücksetzen, Hilfe
function zoom(f) { const w = winkel(), box = new THREE.Box3().setFromCenterAndSize(oc.target.clone(), new THREE.Vector3(1, 1, 1)); flyTo({ box, ...w, r: clamp(cam.position.distanceTo(oc.target) * f, 7, 150) }); frei = true; }
const hinweis = (an) => { $('#geste').classList.toggle('an', an); if (!an) store.set('geste', 1); };
$('#lupe').addEventListener('click', (e) => { const q = e.target.closest('button')?.dataset; if (!q) return; if (q.zoom) zoom(+q.zoom); if ('ganz' in q) { frei = false; merk = null; blick(); } if ('hilfe' in q) hinweis(!$('#geste').classList.contains('an')); });
$('#geste').addEventListener('click', () => hinweis(false)); cv.addEventListener('pointerdown', () => { if ($('#geste').classList.contains('an')) hinweis(false); });
function zurueckblicken() { if (!merk) return; const m = merk; merk = null; if (frei) return; const p = m.p.clone().sub(m.q), box = new THREE.Box3().setFromCenterAndSize(m.q, new THREE.Vector3(1, 1, 1)); flyTo({ box, r: p.length(), az: Math.atan2(p.x, p.z) * 180 / Math.PI, el: Math.asin(p.y / p.length()) * 180 / Math.PI }); }
function flyTo(o = {}) {
  const e0 = ex; bike.explode(exT); bike.root.updateMatrixWorld(true); const b = o.box || boxOf(o.ids), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); bike.explode(e0);
  const az = (o.az ?? 38) * Math.PI / 180, elv = (o.el ?? 11) * Math.PI / 180, dir = new THREE.Vector3(Math.sin(az) * Math.cos(elv), Math.sin(elv), Math.cos(az) * Math.cos(elv));
  const f = Math.tan(cam.fov * Math.PI / 360), v = free(), W = Math.abs(s.x * Math.cos(az)) + Math.abs(s.z * Math.sin(az)), Hh = s.y * Math.cos(elv) + (Math.abs(s.z * Math.cos(az)) + Math.abs(s.x * Math.sin(az))) * Math.sin(elv);
  const d = Math.max(W / 2 / (f * innerWidth / innerHeight * (v.w / innerWidth)), Hh / 2 / (f * (v.h / innerHeight))) * (o.pad ?? (land() ? 1.05 : 0.86)) + Math.min(s.x, s.z) * 0.3;
  frei = false; const r1 = o.r ?? Math.max(d, 7), a = new THREE.Spherical().setFromVector3(cam.position.clone().sub(oc.target)), z = new THREE.Spherical().setFromVector3(dir.clone().multiplyScalar(r1));
  z.theta = a.theta + ((z.theta - a.theta + Math.PI * 3) % (Math.PI * 2)) - Math.PI; tween = { t: still ? 1 : 0, a, z, q0: oc.target.clone(), p1: c.clone().addScaledVector(dir, r1), q1: c };
}
const land = () => innerWidth > innerHeight && innerWidth > 640;
const oben = () => ($('#app').classList.contains('mit-leiste') ? 112 : 60);
const free = () => { const b = $('#blatt'), d = b?.classList.contains('auf') && !land() ? b : $('#dock'); if (!d || !d.offsetHeight) return { w: innerWidth, h: innerHeight }; return land() ? { w: innerWidth - d.offsetWidth, h: innerHeight - 56 } : { w: innerWidth, h: innerHeight - d.offsetHeight - oben() }; };
function size() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; offs(true); }
const off = [0, 0]; function offs(now) { const w = innerWidth, h = innerHeight, v = free(), t = land() ? [(w - v.w) / 2, 0] : [0, (h - v.h) / 2 - oben()]; if (!now && Math.hypot(t[0] - off[0], t[1] - off[1]) < 0.5) return; for (const i of [0, 1]) off[i] += (t[i] - off[i]) * (now || still ? 1 : 0.16); cam.setViewOffset(w, h, off[0], off[1], w, h); cam.updateProjectionMatrix(); dirty = 3; }
let quer = land(); addEventListener('resize', () => { size(); if (bike && land() !== quer) home(); quer = land(); });
const home = (o = {}) => flyTo({ az: land() ? 40 : 54, el: 9, ...o });

// ───────── Fahrphysik auf dem Rollenprüfstand ─────────
// Drehmoment bei Vollgas aus der Kurve im Steckbrief; 1 PS = 7022 Nm/min
const volles = (rpm) => { const k = fz.leistung.nm; let i = 1; while (i < k.length - 1 && k[i][0] < rpm) i++; const [a, b] = [k[i - 1], k[i]]; return Math.max(0, a[1] + (b[1] - a[1]) * clamp((rpm - a[0]) / (b[0] - a[0]), 0, 1.3)); }, PS = (nm, rpm) => nm * rpm / 7022, RAD = 0.324;
// Stoppuhr: läuft bei jeder Anfahrt mit. lauf = 'hundert' oder 'max' fährt selbst mit Vollgas und schaltet
const uhr = { t: 0, an: false, h: null, v: 0, ruhe: 0, lauf: null };
const bestwert = (k, v, besser) => { const b = store.get('best.' + kind, {}); if (b[k] === undefined || besser(v, b[k])) { b[k] = v; store.set('best.' + kind, b); return true; } return false; };
function messen(dt) {
  const v = S.wo * RAD * 3.6; if (v < 0.5) { uhr.steht = true; uhr.an = false; } else if (v > 8 && !uhr.an) uhr.steht = false;
  if (uhr.steht && S.gear && S.thr > 0.05 && S.run) Object.assign(uhr, { steht: false, an: true, t: 0, h: null, v: 0, ruhe: 0 }); if (!uhr.an) return;
  uhr.t += dt; if (uhr.h === null && v >= 100) { uhr.h = uhr.t; const neu = bestwert('hundert', uhr.t, (a, b) => a < b); if (uhr.lauf === 'hundert') { laufEnde(); toast(`0 auf 100 in ${nf.format(+uhr.h.toFixed(1))} Sekunden.${neu ? ' Bestwert!' : ''}`); } }
  if (v > uhr.v + 0.15) { uhr.v = v; uhr.ruhe = 0; } else uhr.ruhe += dt;
  if (uhr.lauf === 'max' && uhr.ruhe > 2.5) { bestwert('max', uhr.v, (a, b) => a > b); laufEnde(); toast(`Schluss bei ${Math.round(uhr.v)} km/h nach ${Math.round(uhr.t - uhr.ruhe)} Sekunden.`); }
}
function laufEnde() { uhr.lauf = null; S.thr = 0; const t = $('#thr'); if (t) t.value = 0; ui(); }
function messfahrt(ziel) {
  if (uhr.lauf) return laufEnde(); snd.init(); Object.assign(S, { auto: true, held: false, slow: 1, gear: 0, wo: 0, thr: 0, shifting: 0 }); Object.assign(uhr, { lauf: ziel, an: false, t: 0, h: null }); if (!S.run) { S.run = false; start(); } dock();
}
function fahrer() {
  if (!uhr.lauf || !S.run || S.shifting) return; if (!S.gear) { if (S.rpm > fz.spec.idle * 0.8) { shift(-1); S.thr = 1; const t = $('#thr'); if (t) t.value = 1; } return; } if (S.thr < 1) { S.thr = 1; const t = $('#thr'); if (t) t.value = 1; }
  const B = fz.spec.box, g = S.gear; if (g < B.length && S.clutch > 0.95 && (S.rpm > fz.spec.max * 0.97 || volles(S.rpm * B[g] / B[g - 1]) * B[g] > volles(S.rpm) * B[g - 1])) { S.gear = g + 1; S.shifting = 0.28; bike.state.foot = 1; snd.clunk(0.55); ui(); }
}
function sim(dt) {
  if (!bike) return; const P = fz.spec, n = P.box.length, tot = S.gear ? P.total[S.gear - 1] : 0, w = S.rpm * Math.PI / 30; let we = w;
  fahrer(); S.shifting = Math.max(0, S.shifting - dt); const wi = P.idle * Math.PI / 30;
  const want = S.auto ? (S.shifting ? 0 : S.gear && S.rpm < P.idle * 1.9 ? clamp((S.rpm - P.idle * 0.96) / (P.idle * 0.9), 0, 1) * (S.thr > 0.03 || S.rpm > P.idle * 1.2 ? 1 : 0) : 1) : S.held ? 0 : 1;
  S.clutch += clamp(want - S.clutch, -dt * 9, dt * (S.auto ? 5 : S.thr > 0.05 ? 1.5 : 3.2));
  const N = 8, h = dt / N, E = fz.leistung, KF = Math.max(...E.nm.map((x) => x[1])) * 1.8; let stall = false;
  for (let i = 0; i < N; i++) {
    const rpm = we * 30 / Math.PI, reib = 6 + we * 0.045, gas = S.auto && S.shifting ? 0 : S.thr; let T = -reib;
    if (S.run) { T += rpm < P.max ? gas * (volles(rpm) + reib) : -20; S.nm = Math.max(0, T); if (S.thr < 0.04 || rpm < P.idle) T += clamp((wi - we) * 1.6 + 10, 0, 17); } else if (S.starter > 0) T += clamp((26 - we) * 6, 0, 60);
    let Tc = 0; const ww = S.wo; if (S.gear) Tc = clamp((we - ww * tot) * 26, -KF * S.clutch, KF * S.clutch);
    we = Math.max(0, we + (T - Tc) / 0.24 * h); const vm = S.wo * RAD, drag = S.wo > 0.05 ? (0.6 * E.cwa * vm * vm + 0.015 * E.masse * 9.81) * RAD : 0; S.wo = Math.max(0, S.wo + (Tc * tot * (Tc > 0 ? 0.87 : 1) - drag) / (E.masse * RAD * RAD + 1.6) * h);
    if (S.run && we < 44) { stall = true; break; }
  }
  messen(dt); if (!S.run) S.nm = 0;
  if (S.starter > 0) { S.starter -= dt; if (S.starter <= 0) { S.run = true; we = wi * 1.25; snd.crank(false); } }
  if (stall) { S.run = false; we = 0; snd.clunk(0.9); toast('Abgewürgt! Kupplung ziehen oder in den Leerlauf, dann neu starten.'); ui(); }
  S.rpm = we * 30 / Math.PI; if (S.rpm < 5 && !S.run) S.rpm = 0;
  const k = S.slow > 1 ? 1 / S.slow : Math.min(1, (36 + we * 0.1) / Math.max(we, 1)), st = bike.state; // Bild bleibt auch bei hoher Drehzahl lesbar
  st.crank += we * dt * k; st.out += S.wo * P.fin[1] / P.fin[0] * dt * k; st.gear = S.gear; st.clutch = S.clutch; st.fire = S.run;
  bike.n = n; snd.update(S.rpm, S.rpm / P.max, S.thr, S.run && S.slow === 1, fz.ton);
}
const ORDER = (n) => [1, 0, ...Array.from({ length: n - 1 }, (_, i) => i + 2)];
function shift(d) {
  const P = fz.spec, o = ORDER(P.box.length), i = o.indexOf(S.gear) + d; bike.state.foot = d; dirty = 30; if (i < 0 || i >= o.length) return;
  if (!S.auto && S.clutch > 0.5 && S.run) { snd.grind(); toast('Krrrk! Erst die Kupplung ziehen.'); return; }
  const g = o[i]; if (g && S.wo * P.total[g - 1] * 30 / Math.PI > P.max * 1.08) { toast('Dafür bist du noch zu schnell.'); return; }
  S.gear = g; S.shifting = 0.28; snd.clunk(g === 1 ? 1 : 0.55); ui();
}
function start() { snd.init(); if (S.run) { uhr.lauf = null; S.run = false; S.thr = 0; const t = $('#thr'); if (t) t.value = 0; ui(); return; } if (S.gear && !(S.held && !S.auto)) { S.gear = 0; toast('Leerlauf eingelegt, Motor startet.'); } S.starter = 1.7; snd.crank(true); ui(); }

const takt = (c) => (c < 180 ? ['Arbeiten', 'a'] : c < 360 ? ['Ausstoßen', ''] : c < 540 ? ['Ansaugen', ''] : ['Verdichten', '']);
let hud = 0, cz = 0, ct = '';
// Hilfszeile: sagt immer den nächsten sinnvollen Handgriff an und markiert den passenden Knopf
function coach() {
  const P = fz.spec, n = P.box.length, t = bike.state.takt;
  if (S.starter > 0) return ['Der Anlasser dreht …'];
  if (!S.run) return ['Tippe auf „Motor starten“.', '[data-start]'];
  if (S.slow > 1) return ['Zeitlupe. ' + Object.entries(fz.zylinder || { f: 'Vorderer Zylinder', r: 'Hinterer Zylinder' }).map(([k, n]) => `${n}: ${takt(t[k])[0]}.`).join(' ')];
  if (!S.gear) return S.wo > 1.5 ? ['Leerlauf. Sie rollt aus.'] : [S.auto ? 'Sie läuft! Tippe auf „Gang runter“, dann ist der 1. Gang drin.' : 'Kupplung gedrückt halten und dabei „Gang runter“ tippen.', S.auto || S.held ? '[data-s="-1"]' : '#kupp'];
  if (S.thr < 0.04) return S.wo < 1.5 ? [S.auto || !S.held ? `${S.gear}. Gang ist drin. Schieb jetzt das Gas nach rechts.` : 'Gang ist drin. Etwas Gas geben, dann Kupplung loslassen.', '#thr'] : ['Sie rollt. Gib wieder Gas oder schalte runter.', '#thr'];
  if (S.gear < n && S.rpm > 2700) return ['Zeit für den nächsten Gang: „Gang hoch“ tippen.', '[data-s="1"]'];
  if (S.gear > 1 && S.rpm < 1350) return ['Der Motor quält sich. Tippe auf „Gang runter“.', '[data-s="-1"]'];
  return [S.gear === n ? 'Höchster Gang. Gute Fahrt!' : 'Läuft! Mehr Gas macht dich schneller.'];
}
let pruef = false;
const KX = (r) => 4 + r / fz.spec.max * 142, KY = (v) => 41 - v / (Math.max(...fz.leistung.nm.map((x) => x[1])) * 1.08) * 37;
const spitze = () => { let p = [0, 0], n = [0, 0]; for (let r = 900; r <= fz.spec.max; r += 10) { const m = volles(r); if (PS(m, r) > p[0]) p = [PS(m, r), r]; if (m > n[0]) n = [m, r]; } return { p, n }; };
function kurve() {
  const R0 = fz.leistung.nm[0][0], rs = Array.from({ length: 60 }, (_, i) => R0 + (fz.spec.max - R0) * i / 59), li = (f) => rs.map((r) => `${KX(r).toFixed(1)},${KY(f(r)).toFixed(1)}`).join(' '), { p, n } = spitze(), rund = (r) => nf.format(Math.round(r / 50) * 50);
  return `<div class="pzeile"><span class="ps"><b id="ps">0</b>PS<small>max. ${Math.round(p[0])}</small></span><span class="nm"><b id="nm">0</b>Nm<small>max. ${Math.round(n[0])}</small></span><svg class="kurve" viewBox="0 0 150 44" role="img" aria-label="${Math.round(p[0])} PS bei ${rund(p[1])}, ${Math.round(n[0])} Nm bei ${rund(n[1])} Umdrehungen"><path d="M4 42H146" class="achse"/><polyline class="kps" points="${li((r) => PS(volles(r), r))}"/><polyline class="knm" points="${li(volles)}"/><circle id="pps" r="3"/><circle id="pnm" r="3"/></svg><span class="zeit"><b id="zeit">0,0</b>s<small id="best"></small></span></div>`;
}
function pruefstand() {
  const r = S.rpm, m = S.nm || 0, p = PS(m, r); if (!$('#ps')) return; $('#ps').textContent = Math.round(p); $('#nm').textContent = Math.round(m); $('#zeit').textContent = (uhr.an || uhr.h !== null ? (uhr.lauf || uhr.h === null ? uhr.t : uhr.h) : 0).toFixed(1).replace('.', ',');
  for (const [q, v] of [['#pps', p], ['#pnm', m]]) { $(q).setAttribute('cx', KX(Math.min(r, fz.spec.max))); $(q).setAttribute('cy', KY(v)); }
  const b = store.get('best.' + kind, {}); $('#best').textContent = uhr.lauf === 'max' || (uhr.lauf !== 'hundert' && !b.hundert) ? (b.max ? `Spitze ${Math.round(b.max)}` : '0 auf 100') : b.hundert ? `Best ${nf.format(+b.hundert.toFixed(1))}` : '0 auf 100';
}
function readout(t, now) {
  if (tab !== 'fahren' || (!now && t - hud < 90)) return; hud = t; const r = $('#rpm'); if (!r) return;
  r.textContent = nf.format(Math.round(S.rpm / 10) * 10); $('#kmh').textContent = Math.round(S.wo * 0.324 * 3.6); $('#nadel').style.width = clamp(S.rpm / fz.spec.max * 100, 0, 100) + '%'; const k = $('#kbar'); if (k) k.style.transform = `scaleX(${S.clutch})`;
  if (pruef) pruefstand(); if (!$('#coach')) return; const [m, q] = coach(); if (m !== ct && (now || S.slow > 1 || t - cz > 900)) { cz = t; ct = m; $('#coach').textContent = m; $$('#dock .dran').forEach((e) => e.classList.remove('dran')); if (q) $(q)?.classList.add('dran'); }
}

let last = performance.now();
R.setAnimationLoop((t) => {
  const dt = Math.min((t - last) / 1000, 0.05); last = t; if (!bike || document.hidden) return;
  const mv = S.run || S.starter > 0 || S.rpm > 0 || S.wo > 0.02; if (mv) { sim(dt); dirty = Math.max(dirty, 2); readout(t); } else snd.update(0, 0, 0, false);
  if (Math.abs(exT - ex) > 0.0005) { ex += (exT - ex) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(exT - ex) < 0.001) ex = exT; bike.explode(ex); floor.material.opacity = 1 - ex * 0.8; dirty = 2; }
  if (tween) { tween.t = Math.min(1, tween.t + dt / 0.9); const k = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2; oc.target.lerpVectors(tween.q0, tween.q1, k); const { a, z } = tween, far = Math.abs(z.theta - a.theta) > 1 ? Math.sin(k * Math.PI) * 14 : 0; cam.position.setFromSphericalCoords(a.radius + (z.radius - a.radius) * k + far, a.phi + (z.phi - a.phi) * k, a.theta + (z.theta - a.theta) * k).add(oc.target); if (tween.t >= 1) tween = null; dirty = 2; }
  offs(); schein.visible = licht && ex < 0.02 && !fokus && !iso && (group === 'alle' || group === 'aufbau'); if (oc.update()) dirty = 2; if (lin.an && !still) { lin.tick(dt, bike.state.takt); dirty = 2; }
  if (dirty > 0) { dirty--; bike.tick(); if (S.run && ex < 0.02 && !still) { const a = (fz.schuettel ?? 0.02) * clamp(1500 / Math.max(S.rpm, 700), 0.25, 1.6), q = bike.state.crank; bike.shake([Math.sin(q) * a, Math.cos(q) * a * 0.7]); } else bike.shake([0, 0]); R.render(scene, cam); if (lin.an) { const v = free(); lin.schilder(cam, v.w, land() ? innerHeight : v.h + oben()); } }
});
oc.addEventListener('start', () => { tween = null; }); cv.addEventListener('wheel', () => { frei = true; }, { passive: true }); cv.addEventListener('pointermove', (e) => { if (e.buttons && down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) frei = true; });

// ───────── Antippen ─────────
const ray = new THREE.Raycaster(); let down = null;
cv.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9 || performance.now() - down[2] > 450) return; const v = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v, cam); const hit = ray.intersectObjects(bike.parts.filter((p) => p.visible && !p.userData.ghost), true)[0]; if (!hit) return pick(null); let o = hit.object; while (o && !o.userData.id) o = o.parent; pick(o.userData.id); });
function pick(id, fly) { sel = id; if (id && fly && hidden(id) && !xray) { xray = true; dock(); } if (iso && id && !iso.includes(id)) iso = null; paint(); sheet(id); if (id === 'hupe') { snd.init(); snd.horn(kind); } if (id) anschauen(id, fly ? azOf(id) : undefined); else zurueckblicken(); }
const LEFT = /^(primaer|zuendspule|kabelbaum|kupplung|riemen|lichtmaschine|gehaeuse-l|tasche-l|hupe|auspuff-l|schalthebel|anlasser)/, azOf = (id) => (LEFT.test(id) || fz.vonLinks?.test(id) ? 205 : /ruecklicht|kennz/.test(id) ? -70 : 35);
const has = (id) => bike.parts.some((p) => p.userData.id === id);

// ───────── Teileblatt, Merkliste ─────────
const extra = (id) => fz.extra[id] || fz.extra[id.replace(/-[frvh]$/, '')] || '';
const JAHRE = window.__JAHRE__ || {};
// Vollständiger Teilekatalog (nur private Fassung): [{ n: Name, g: Obergruppe, t: Bauteil, s: Seite, p: [[Pos., Nummer, Name, Menge, Zusatz, Kleinteil?]] }]
const OBER = { motor: 'Motor', antrieb: 'Antrieb', fahrwerk: 'Fahrwerk und Bremsen', aufbau: 'Außenteile', elektrik: 'Elektrik' }, esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const gruppenVon = (id) => (KAT ? KAT.map((g, i) => i).filter((i) => KAT[i].t === id || (fz.katalogAuch || []).some(([r, n]) => n === KAT[i].n && r.test(id))) : []);
function merken(b) { let L = list(); const n = b.dataset.add, d = L.some((x) => x.n === n); if (d) L = L.filter((x) => x.n !== n); else L.push({ n, t: b.dataset.t, q: 1 }); store.set('liste.' + kind, L); for (const e of $$(`[data-add="${n}"]`)) { e.classList.toggle('drin', !d); e.textContent = d ? 'Auf den Einkaufszettel' : '✓ Auf dem Einkaufszettel'; } if (tab === 'menu') dock(); }
const list = () => store.get('liste.' + kind, []);
function numbers(id) {
  const a = fz.teile[id]; if (!a) return `<p class="leer">Im ausgewerteten Katalog keine Nummer zu diesem Teil gefunden.</p>`;
  const L = list(); return `<details><summary>Bestellnummern anzeigen (${a.length})</summary><ul class="nr">${a.map(([n, t, h]) => { const d = L.some((x) => x.n === n); return `<li><div><span>${t}${h ? `, ${h}` : ''}${JAHRE[kind]?.[n] ? `, Baujahre ${JAHRE[kind][n]}` : ''}</span><b>${n}</b></div>${anleitung() ? `<button data-add="${n}" data-t="${t}" class="${d ? 'drin' : ''}">${d ? '✓ Auf dem Einkaufszettel' : 'Auf den Einkaufszettel'}</button>` : ''}<a href="https://www.google.com/search?q=${encodeURIComponent(`${fz.marke} "${n}"`)}" target="_blank" rel="noopener">Im Internet suchen</a></li>`; }).join('')}</ul><p class="quelle">${fz.quelle?.teile || ''}</p></details>`;
}
function sheet(id) {
  const s = $('#blatt'); $('#app').classList.toggle('blatt', !!id); if (!id) { s.classList.remove('auf'); return; }
  const [n, g, was, acht] = INFO[id], x = extra(id);
  s.innerHTML = `<header><div><small>${GRUPPEN[g]}</small><h2>${n}</h2></div><button class="zu">Schließen</button></header><div class="inhalt"><p>${was}</p>${x ? `<p>${x}</p>` : ''}${acht && anleitung() ? `<h3>Darauf achten</h3><p>${acht}</p>` : ''}<div class="reihe"><button data-iso>${iso ? 'Ganzes Motorrad zeigen' : 'Nur dieses Teil zeigen'}</button><button data-hin>Näher ran</button></div>${numbers(id)}${gruppenVon(id).map((i) => `<button data-bg="${i}" class="bg">Alle ${KAT[i].p.length} Teile: ${KAT[i].n}</button>`).join('')}</div>`;
  s.classList.add('auf'); s.scrollTop = 0;
}
$('#blatt').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('zu')) schliessen(); else if ('iso' in b.dataset) { iso = iso ? null : [sel]; paint(); sheet(sel); flyTo(iso ? { ids: [sel], pad: 2, az: azOf(sel) } : {}); } else if ('hin' in b.dataset) flyTo({ ids: [sel], pad: 2.1, az: azOf(sel) });
  else if (b.dataset.bg) pageGruppe(+b.dataset.bg); else if (b.dataset.add) merken(b);
});
function schliessen() { iso = null; pick(null); if (tab === 'menu') { xray = false; paint(); } }
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); } catch { const a = el('<textarea style="position:fixed;opacity:0"></textarea>'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch { /* nichts */ } a.remove(); } toast(msg); }
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('an'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('an'), 2800); }

// ───────── Vollbildseiten ─────────
let zurSeite = null; const seiteZu = () => { const f = zurSeite; zurSeite = null; if (f) f(); else $('#seite').classList.remove('auf'); };
function page(html, on, rueck) { zurSeite = rueck || null; const p = $('#seite'); p.innerHTML = `<button class="zu">‹ Zurück</button><div class="innen">${html}</div>`; p.onclick = null; p.classList.add('auf'); p.scrollTop = 0; $('.zu', p).onclick = (e) => { e.stopPropagation(); seiteZu(); setTimeout(arm, 0); }; on?.(p); }
function pageParts(q0 = '') {
  const K = KAT, ids = Object.keys(INFO).filter(has), row = (id) => `<button data-id="${id}"><b>${INFO[id][0]}</b><span>${GRUPPEN[INFO[id][1]]}</span></button>`, platt = (t) => t.toLowerCase().replace(/[\s-]/g, '');
  const alle = K ? K.flatMap((g, i) => g.p.map((p, k) => ({ i, k, p, s: platt(p[1] + ' ' + p[2] + ' ' + p[4]) }))) : [];
  const treffer = (q) => {
    if (!q) return ids.map(row).join(''); const w = q.toLowerCase().split(/\s+/).map(platt).filter(Boolean), A = ids.filter((id) => { const t = platt(INFO[id][0] + ' ' + (fz.teile[id] || []).flat().join(' ')); return w.every((x) => t.includes(x)); }), Z = alle.filter((e) => w.every((x) => e.s.includes(x))).sort((a, b) => a.p[5] - b.p[5]);
    return (A.length ? `<h3>Am Motorrad</h3>${A.map(row).join('')}` : '') + (Z.length ? `<h3>${Z.length === 1 ? 'Ein Teil' : `${nf.format(Z.length)} Teile`} im Katalog</h3>${Z.slice(0, 50).map((e) => `<button data-bg="${e.i}" data-pos="${e.k}"><b>${e.p[2]}<small>${e.p[1]}${e.p[4] ? ', ' + e.p[4] : ''}</small></b><span>${K[e.i].n}</span></button>`).join('')}${Z.length > 50 ? '<p class="leer">Es gibt noch mehr. Schreib ein zweites Wort dazu, zum Beispiel „vorn“.</p>' : ''}` : '') || '<p class="leer">Nichts gefunden. Versuch es mit einem kürzeren Begriff.</p>';
  };
  page(`<h2>Welches Teil suchst du?</h2><input id="such" type="search" placeholder="Zum Beispiel: Ölfilter" aria-label="Teile suchen" value="${esc(q0)}">${K ? `<button data-alle class="gross alleteile">Alle ${nf.format(alle.length)} Teile nach Baugruppen</button>` : ''}<div class="liste">${treffer(q0.trim())}</div>`, (p) => {
    const such = $('#such', p); such.oninput = () => { $('.liste', p).innerHTML = treffer(such.value.trim()); };
    p.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('alle' in b.dataset) return pageGruppen(); const q = such.value; if (b.dataset.bg) return pageGruppe(+b.dataset.bg, +b.dataset.pos, () => pageParts(q)); if (b.dataset.id) amRad(b.dataset.id); };
  });
}
function amRad(id) { zurSeite = null; $('#seite').classList.remove('auf'); if (group !== 'alle' && INFO[id][1] !== group) group = 'alle'; dock(); pick(id, true); }
function pageGruppen() {
  page(`<h2>Alle Baugruppen</h2>${Object.entries(OBER).map(([k, n]) => `<h3 class="ober">${n}</h3><div class="liste">${KAT.map((g, i) => (g.g === k ? `<button data-bg="${i}"><b>${g.n}</b><span>${g.p.length} ${g.p.length === 1 ? 'Teil' : 'Teile'}</span></button>` : '')).join('')}</div>`).join('')}`, (p) => { p.onclick = (e) => { const i = e.target.closest('[data-bg]')?.dataset.bg; if (i) pageGruppe(+i, null, pageGruppen); }; }, () => pageParts());
}
function pageGruppe(i, pos = null, rueck = null) {
  const g = KAT[i], L = list(), zeile = (p, k) => { const d = L.some((x) => x.n === p[1]); return `<li data-z="${k}" class="${k === pos ? 'treffer' : ''}"><div><span class="nam">${p[2]}</span>${p[4] || p[3] > 1 ? `<span>${[p[3] > 1 ? `${p[3]} Stück verbaut` : '', p[4]].filter(Boolean).join(', ')}</span>` : ''}<b>${p[1]}</b></div><button data-add="${p[1]}" data-t="${esc(p[2] + (p[4] ? ', ' + p[4] : ''))}" class="${d ? 'drin' : ''}">${d ? '✓ Auf dem Einkaufszettel' : 'Auf den Einkaufszettel'}</button></li>`; };
  const gr = g.p.map((p, k) => (p[5] ? '' : zeile(p, k))).join(''), kl = g.p.map((p, k) => (p[5] ? zeile(p, k) : '')).join(''), nk = g.p.filter((p) => p[5]).length, offen = !gr || (pos !== null && g.p[pos]?.[5]);
  page(`<h2>${g.n}</h2>${g.t && has(g.t) ? '<button data-rad class="voll gross">Am Motorrad zeigen</button>' : ''}${gr ? `<ul class="nr">${gr}</ul>` : ''}${kl ? `<details ${offen ? 'open' : ''}><summary>Schrauben und Kleinteile (${nk})</summary><ul class="nr">${kl}</ul></details>` : ''}<p class="quelle">${fz.quelle.katalog}, ab Seite ${g.s}. Stehen mehrere Ausführungen da, entscheidet die Fahrgestellnummer. Frag vor dem Bestellen beim Händler nach.</p>`, (p) => {
    p.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('rad' in b.dataset) amRad(g.t); else if (b.dataset.add) merken(b); };
    if (pos !== null) $(`[data-z="${pos}"]`, p)?.scrollIntoView({ block: 'center' });
  }, rueck);
}
const hidden = (id) => /^(kurbelwelle|pleuel|kolben|ausgleich|ventile|stoessel|nockenwelle|oelpumpe|luftfilter|lichtmaschine|primaerkette|kupplung|getriebe|schaltung|batterie|benzinpumpe|abs-h|steuergeraet)$/.test(id);
function pageList() {
  const L = list(), txt = () => `Teile für: ${fz.marke} ${fz.modell}\n${list().map((x) => `${x.q}x ${x.n}  ${x.t}`).join('\n')}`;
  page(`<h2>Einkaufszettel</h2>${L.length ? `<ul class="merk">${L.map((x, i) => `<li><div><b>${x.n}</b><span>${x.t}</span></div><button data-m="${i}" aria-label="weniger">−</button><em>${x.q}</em><button data-p="${i}" aria-label="mehr">+</button></li>`).join('')}</ul><div class="reihe"><button id="teil" class="voll">Zettel verschicken</button><button id="kop">Kopieren</button></div><p class="quelle">Vor dem Bestellen mit der Fahrgestellnummer beim Händler abgleichen. Nummern werden manchmal ersetzt.</p>` : '<p class="leer">Noch leer. So kommt etwas drauf: Teil am Motorrad antippen, „Bestellnummern anzeigen“ und dann „Auf den Einkaufszettel“.</p>'}`, (p) => {
    p.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const L2 = list(); if (b.dataset.p) L2[b.dataset.p].q++; else if (b.dataset.m) { if (--L2[b.dataset.m].q < 1) L2.splice(b.dataset.m, 1); } else if (b.id === 'kop') return copy(txt(), 'Zettel kopiert'); else if (b.id === 'teil') { if (navigator.share) navigator.share({ text: txt() }).catch(() => {}); else copy(txt(), 'Zettel kopiert'); return; } else return; store.set('liste.' + kind, L2); dock(); pageList(); };
  });
}

// ───────── Bedienfeld ─────────
let ti = 0;
const karte = (d, t) => `<button ${d}>${t}</button>`;
// Ein Regler für alles: derselbe auf der Hauptansicht und bei laufendem Motor
const OFFEN = 0.02, gruppen = () => ['alle', ...Object.keys(GRUPPEN)].map((g) => `<button data-g="${g}" aria-pressed="${group === g}">${{ alle: 'Alles', aufbau: 'Außen' }[g] || GRUPPEN[g]}</button>`).join('');
const zregler = () => `<label class="regler"><span>Ganz</span><input id="ex" type="range" min="0" max="1" step="0.001" value="${exT}" aria-label="Motorrad zerlegen"><span>Zerlegt</span></label>`;
let rv = false; // Röntgen-Stellung vor dem Zerlegen: zerlegt sind alle Teile massiv, danach gilt wieder die alte Stellung
function zerlege(v) {
  const vor = exT > OFFEN, nun = v > OFFEN; exT = v; dirty = 3; if (vor === nun) return;
  if (nun) { rv = xray; xray = false; } else xray = rv; paint(); $('#dock [data-x]')?.setAttribute('aria-pressed', xray);
}
const blick = (o = {}) => (tab === 'fahren' && exT <= OFFEN && group === 'alle' ? flyTo({ ...MOTORBLICK, ...o }) : home(o));
function dock() {
  const d = $('#dock'), anl = anleitung(); let h = '';
  $('#titel').textContent = { menu: fz.name, fahren: 'Motor starten', tour: 'Technik erklärt', wartung: 'Wartung', strom: 'Strom', fluss: 'Flüssigkeiten' }[tab];
  if (tab === 'menu') { const n = list().length; h = `${zregler()}<p class="tipp">Tippe auf ein Teil. Zum Drehen wischen.</p><button data-los class="voll gross">Motor starten</button><div class="menu">${fz.tour?.length ? karte('data-tab="tour"', 'Technik erklärt', `In ${fz.tour.length} Schritten`) : ''}${WARTUNG.length ? karte('data-seite="wartung"', 'Wartung', 'Was ist wann dran?') : ''}${arten.strom.length ? karte('data-seite="strom"', 'Strom', 'Mit Schaltplan') : ''}${arten.fluss.length ? karte('data-seite="fluss"', 'Flüssigkeiten', 'Benzin, Öl, Bremse') : ''}${karte('data-seite="teile"', 'Teil suchen', anl ? (KAT ? 'Bis zur Schraube' : 'Mit Bestellnummer') : 'Nach Namen')}${anl ? karte('data-seite="zettel"', n ? `Einkaufszettel (${n})` : 'Einkaufszettel') : ''}${fz.erinnerung ? karte('data-seite="erinnerung"', 'Erinnerungen', fz.erinnerung.karte) : ''}</div>`; }
  if (tab === 'fahren') { const o = ORDER(fz.spec.box.length), an = S.run || S.starter > 0; h = `${zregler()}${pruef ? kurve() : '<p id="coach" class="coach" aria-live="polite"></p>'}<div class="uhr"><div><b id="rpm">0</b><span>U/min</span></div><div class="gang">${o.map((g) => `<i class="${g === S.gear ? 'da' : ''}">${g || 'N'}</i>`).join('')}</div><div><b id="kmh">0</b><span>km/h</span></div></div><div class="skala"><i id="nadel"></i></div><div class="fahr"><button data-start class="voll">${an ? 'Motor aus' : 'Motor starten'}</button><button data-s="-1">Gang runter</button><button data-s="1">Gang hoch</button></div><label class="regler gas"><span>Gas</span><input id="thr" type="range" min="0" max="1" step="0.01" value="${S.thr}" aria-label="Gas"></label>${S.auto ? '' : '<button id="kupp" class="kupp"><i id="kbar"></i><span>Kupplung: hier gedrückt halten</span></button>'}${pruef ? `<div class="reihe"><button data-lauf="hundert">${uhr.lauf === 'hundert' ? 'Abbrechen' : '0 auf 100'}</button><button data-lauf="max">${uhr.lauf === 'max' ? 'Abbrechen' : '0 auf Max'}</button></div>` : ''}<div class="vier"><button data-x aria-pressed="${xray}">Röntgen</button><button data-pruef aria-pressed="${pruef}">Prüfstand</button><button data-slow aria-pressed="${S.slow > 1}">Zeitlupe</button><button data-mehr>Mehr</button></div>`; }
  if (tab === 'tour') { const T = fz.tour, t = T[ti]; h = `<div class="tour"><small>Schritt ${ti + 1} von ${T.length}</small><h3>${t[0]}</h3><p>${t[1]}</p></div><div class="reihe"><button data-t="-1" ${ti ? '' : 'disabled'}>Vorheriger</button><button data-t="1" class="voll">${ti < T.length - 1 ? 'Nächster Schritt' : 'Fertig'}</button></div>`; }
  if (tab === 'wartung' && ws.L.length) { const { i, w } = ws.L[ws.i], ok = fertig(i, ws.s), acht = INFO[w[4]][3]; h = `<div class="tour"><small>Inspektion ${nf.format(ws.s)} km, Arbeit ${ws.i + 1} von ${ws.L.length}</small><h3>${w[0]}</h3><p>${[w[5], acht].filter(Boolean).join(' ')}</p></div><button data-ok class="gross ${ok ? 'fertig' : 'voll'}">${ok ? '✓ Erledigt' : 'Als erledigt abhaken'}</button><div class="reihe"><button data-wn="-1" ${ws.i ? '' : 'disabled'}>Vorheriges</button><button data-wn="1">${ws.i < ws.L.length - 1 ? 'Nächstes' : 'Zur Übersicht'}</button></div><button data-teil>Mehr zum Teil und Bestellnummern</button>`; }
  if (tab === 'strom' || tab === 'fluss') h = liniendock();
  const mitLeiste = tab === 'menu' || tab === 'fahren'; $('#app').classList.toggle('mit-leiste', mitLeiste); $('#leiste').innerHTML = mitLeiste ? gruppen() : '';
  d.innerHTML = `<div class="feld">${h}</div>`; ct = ''; if (bike) readout(performance.now(), true);
  if (cam.aspect !== innerWidth / innerHeight) size(); dirty = 3;
}
// Nur Anzeigen auffrischen: ein Neuaufbau würde Gasgriff und Kupplung unter den Fingern wegziehen
const ui = () => { if (tab !== 'fahren') return; for (const b of $$('[data-lauf]')) b.textContent = uhr.lauf === b.dataset.lauf ? 'Abbrechen' : b.dataset.lauf === 'max' ? '0 auf Max' : '0 auf 100'; const o = ORDER(fz.spec.box.length); $$('.gang i').forEach((e, i) => e.classList.toggle('da', o[i] === S.gear)); $('[data-start]').textContent = S.run || S.starter > 0 ? 'Motor aus' : 'Motor starten'; readout(performance.now(), true); };
$('#dock').addEventListener('input', (e) => { if (e.target.id === 'ex') zerlege(+e.target.value); if (e.target.id === 'thr') { S.thr = +e.target.value; } });
$('#dock').addEventListener('change', (e) => { if (e.target.id === 'ex') mitgehen(); });
let finger = null; const hold = (v) => (e) => { if (v ? !e.target.closest?.('#kupp') : e.pointerId !== finger) return; finger = v ? e.pointerId : null; S.held = v; $('#kupp')?.classList.toggle('zieht', v); if (v) e.preventDefault(); };
addEventListener('pointerdown', hold(true)); addEventListener('pointerup', hold(false)); addEventListener('pointercancel', hold(false)); addEventListener('contextmenu', (e) => { if (e.target.closest?.('#kupp,#cv')) e.preventDefault(); });
$('#leiste').addEventListener('click', (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (!g) return; group = g; iso = null; sel = null; sheet(null); paint(); $('#leiste').innerHTML = gruppen(); merk = null; blick(winkel()); });
$('#dock').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
  if (q.tab) return setTab(q.tab); if (q.seite) return { wartung, erinnerung, teile: () => pageParts(), zettel: pageList, strom: () => auswahl('strom'), fluss: () => auswahl('fluss') }[q.seite]();
  if (q.ln) { const A = arten[tab], i = A.indexOf(lk) + +q.ln; return i >= A.length ? zurueck() : i >= 0 && zeige(tab, A[i]); } if ('plan' in q) return schaltplan(lk); if ('kreis' in q) return zeige('strom', lk); if (q.pteil) return pick(q.pteil);
  if ('los' in q) { setTab('fahren'); return start(); }
  if ('x' in q) { xray = !xray; paint(); dock(); }
  if ('start' in q) start(); if (q.s) shift(+q.s); if ('pruef' in q) { pruef = !pruef; dock(); if (!frei) blick(winkel()); } if (q.lauf) messfahrt(q.lauf); if ('licht' in q) { setLicht(!licht); b.setAttribute('aria-pressed', licht); } if ('slow' in q) { S.slow = S.slow > 1 ? 1 : 25; b.setAttribute('aria-pressed', S.slow > 1); readout(performance.now(), true); } if ('mehr' in q) mehr();
  if ('teil' in q) pick(ws.L[ws.i].w[4]);
  if (q.wn) { const n = ws.i + +q.wn; if (n >= ws.L.length) zurueck(); else if (n >= 0) wgang(n); }
  if ('ok' in q) { const w = wdat(), { i } = ws.L[ws.i]; if (fertig(i, ws.s)) delete w.log[i]; else w.log[i] = { km: w.km, t: Date.now() }; store.set('wartung.' + kind, w); dock(); }
  if (q.t) { const n = fz.tour.length; ti += +q.t; if (ti >= n) return setTab('menu'); ti = Math.max(ti, 0); tour(); }
});
function mehr() {
  const z = (k, an, t, u) => `<button data-k="${k}" class="schalter" aria-pressed="${an}"><span><b>${t}</b>${u}</span><em>${an ? 'An' : 'Aus'}</em></button>`;
  page(`<h2>Mehr Einstellungen</h2>${z('x', xray, 'In den Motor schauen', 'Macht die Gehäuse durchsichtig.')}<button data-k="hupe" class="schalter"><span><b>Hupe</b>Einmal kräftig drücken.</span></button>${z('licht', licht, 'Licht', 'Scheinwerfer und Rücklicht.')}${z('ton', !snd.mute, 'Ton', 'Motor, Schaltung und Hupe.')}${z('auto', !S.auto, 'Selbst kuppeln', 'Für Geübte: mit einem Finger die Kupplung halten, mit dem anderen schalten.')}`, (p) => {
    p.onclick = (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; if (k === 'x') { xray = !xray; paint(); } if (k === 'hupe') { snd.init(); snd.horn(kind); return; } if (k === 'licht') setLicht(!licht); if (k === 'ton') { snd.init(); snd.mute = !snd.mute; } if (k === 'auto') { S.auto = !S.auto; S.held = false; } dock(); mehr(); };
  });
}
addEventListener('keydown', (e) => { if (tab !== 'fahren' || e.target.tagName === 'INPUT' && e.target.type !== 'range') return; if (e.key === 'ArrowUp') { shift(1); e.preventDefault(); } if (e.key === 'ArrowDown') { shift(-1); e.preventDefault(); } });
function tour() {
  const [, , ids, o] = fz.tour[ti]; iso = null; sel = null; sheet(null); group = 'alle'; xray = !!o.x; fokus = ids.length && !o.e ? ids : null; exT = o.e ?? 0; if (o.run && !S.run) { S.run = true; S.rpm = fz.spec.idle; S.gear = 0; } S.slow = o.run ? 25 : 1; if (o.demo) { S.gear = 2; S.auto = true; S.thr = 0.14; } else S.thr = 0; if (!o.run) S.run = false; snd.duck = true; paint(); dock(); flyTo(ids.length ? { ids, pad: 1.35, az: o.az ?? 28, el: o.el ?? 9 } : { az: o.az ?? 48 });
}
const MOTORBLICK = { ids: ['kurbelwelle', 'kolben', 'getriebe', 'schaltung', 'nockenwelle', 'ventile'], pad: 1.0, az: 26, el: 10 };
function setTab(t) {
  merk = null; uhr.lauf = null; uhr.an = false; uhr.h = null; if (t !== 'fahren') pruef = false;
  lin.leer(); lk = lg = null;
  Object.assign(S, { run: false, starter: 0, thr: 0, gear: 0, slow: 1, rpm: 0, wo: 0, held: false }); xray = false; if (!(/menu|fahren/.test(t) && /menu|fahren/.test(tab))) { exT = 0; group = 'alle'; } if (t === 'fahren' && /fahrwerk|aufbau/.test(group)) group = 'alle'; fokus = null; iso = null; sel = null; tab = t; snd.duck = /tour|fluss/.test(t); if (t !== 'fahren' && licht) setLicht(false); sheet(null); snd.update(0, 0, 0, false);
  if (t === 'tour') { ti = 0; tour(); return; }
  if (t === 'fahren') { snd.init(); rv = true; xray = exT <= OFFEN; paint(); dock(); blick(); return; }
  rv = false; paint(); dock(); home();
}
// Wartung: 1. Kilometerstand, 2. passende Inspektion, 3. Teil für Teil am Motorrad
const WL = { 'kerze-f': ['kerze-f', 'kerze-r'], 'bremsbelag-v': ['bremsbelag-v', 'bremsscheibe-v', 'bremssattel-v', 'bremsbelag-h', 'bremsscheibe-h', 'bremssattel-h'], vorderreifen: ['vorderreifen', 'hinterreifen', 'vorderrad', 'hinterrad'], vorderrad: ['vorderrad', 'hinterrad'], 'bremssattel-v': ['bremssattel-v', 'bremssattel-h', 'lenker'], 'achse-v': ['achse-v', 'achse-h'], scheinwerfer: ['scheinwerfer', 'zusatzlampen', 'ruecklicht', 'hupe'], kabel: ['kabel', 'lenker'] };
const wdat = () => { const w = store.get('wartung.' + kind, {}); return { km: w.km || 0, log: w.log || {} }; }, JAHR = 31557600000;
let ws = { s: 0, L: [], i: 0 };
const faellig = ([, a, iv, , , , plan], s) => (plan ? plan.includes(s) || (s > plan.at(-1) && (s - plan.at(-1)) % iv === 0) : iv > 0 && (s === a || (s >= iv && s % iv === 0)));
const fertig = (i, s) => { const l = wdat().log[i], [, , iv, yr] = WARTUNG[i]; return !!l && (iv ? l.km >= s - fz.wartungTakt.alle / 5 : l.t + yr * JAHR > Date.now()); };
const stufen = (km) => { const { erst, alle } = fz.wartungTakt; return km <= erst ? [erst, alle] : [km < alle ? erst : Math.floor(km / alle) * alle, (Math.floor(km / alle) + 1) * alle]; };
const arbeiten = (s) => WARTUNG.map((w, i) => ({ i, w })).filter(({ w }) => faellig(w, s) || !w[2]);
function wartung() {
  const W = wdat(); page(`<h2>Wie viele Kilometer hat sie drauf?</h2><form id="kmf"><input id="km" inputmode="numeric" aria-label="Kilometerstand" value="${W.km ? nf.format(W.km) : ''}" placeholder="zum Beispiel 24500"><button class="voll gross">Weiter</button></form><p class="quelle">Steht im Tacho. Danach siehst du, welche Inspektion dran ist.</p>`, (p) => {
    $('#kmf', p).onsubmit = (e) => { e.preventDefault(); const km = +$('#km', p).value.replace(/\D/g, ''); if (!km) { toast('Bitte gib zuerst die Kilometer ein.'); return; } const w = wdat(); w.km = km; store.set('wartung.' + kind, w); const [a, b] = stufen(km); ws.s = km - a <= 1500 && km >= a && arbeiten(a).some(({ i, w: x }) => x[2] && !fertig(i, a)) ? a : km <= fz.wartungTakt.erst ? a : b; plan(); };
  });
}
function plan() {
  const { km, log } = wdat(), s = ws.s, L = arbeiten(s), ok = L.filter(({ i }) => fertig(i, s)).length, d = s - km;
  const zeile = ({ i, w }, n) => `<button data-w="${n}" class="${fertig(i, s) ? 'ok' : ''}"><i>${fertig(i, s) ? '✓' : n + 1}</i><span><b>${w[0]}</b>${w[2] ? w[5] : w[5] || 'Nach Zeit, nicht nach Kilometern.'}${log[i] ? `<small>Zuletzt am ${new Date(log[i].t).toLocaleDateString('de-DE')} bei ${nf.format(log[i].km)} km</small>` : ''}</span></button>`;
  page(`<h2>Inspektion bei ${nf.format(s)} km</h2><p>${d > 0 ? `Noch ${nf.format(d)} km bis dahin.` : d < 0 ? `Seit ${nf.format(-d)} km dran.` : 'Genau jetzt dran.'} ${ok} von ${L.length} Arbeiten erledigt.</p><button id="los" class="voll gross">Teil für Teil durchgehen</button><p class="tipp">Andere Inspektion ansehen:</p><div class="reihe">${stufen(km).map((x) => `<button data-stufe="${x}" aria-pressed="${x === s}">${nf.format(x)} km</button>`).join('')}</div><div class="plan">${L.map(zeile).join('')}</div><p class="quelle">${fz.quelle?.wartung || ''}${s > (fz.quelle?.wartungEnde?.[0] ?? Infinity) ? ' ' + fz.quelle.wartungEnde[1] : ''} Handbuch und Werkstatt gehen vor.</p>`, (p) => {
    p.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.stufe) { ws.s = +b.dataset.stufe; plan(); } else if (b.id === 'los') { const n = L.findIndex(({ i }) => !fertig(i, s)); wgang(Math.max(n, 0)); } else if (b.dataset.w) wgang(+b.dataset.w); };
  });
}
function wgang(n) {
  $('#seite').classList.remove('auf'); $('#seite').onclick = null; ws.L = arbeiten(ws.s); ws.i = n; if (tab !== 'wartung') setTab('wartung'); const id = ws.L[n].w[4]; sel = null; sheet(null); fokus = WL[id] || [id]; paint(); dock(); flyTo({ ids: [id], pad: 2.3, az: azOf(id) });
}
// ───────── Strom und Flüssigkeiten ─────────
const lin = new Linien(scene, $('#schilder'), (id) => { if (tab === 'strom' && id) zeige('strom', lk, id); });
const arten = { get strom() { return Object.keys(KREISE); }, get fluss() { return Object.keys(FLUSS); } }; let lk = null, lg = null;
const SICHTBAR = /^(batterie|anlasser|lichtmaschine|hupe|scheinwerfer|zusatzlampen|ruecklicht|tacho|lenker|kerze-f|staender|steuergeraet|abs-v|abs-h|zuendspule|benzinpumpe|laderegler)$/;
const draehte = (k) => LEITUNGEN.filter((l) => l[0] === k), wichtig = (W) => { const n = {}; for (const l of W) for (const g of [l[1], l[3]]) n[g] = (n[g] || 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a]); };
function auswahl(art) {
  const st = art === 'strom', Z = st ? KREISE : FLUSS;
  page(`<h2>${st ? 'Welcher Stromkreis?' : 'Welche Flüssigkeit?'}</h2><div class="liste gross-liste">${arten[art].map((k) => `<button data-k="${k}"><b>${st ? Z[k][0] : Z[k].n}</b><span>${st ? `${draehte(k).length} Leitungen` : Z[k].kurz}</span></button>`).join('')}</div>`, (p) => { p.onclick = (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) zeige(art, k); }; });
}
function zeige(art, k, g = null) {
  $('#seite').classList.remove('auf'); $('#seite').onclick = null; if (tab !== art) setTab(art); lk = k; lg = g; sel = null; sheet(null); const box = new THREE.Box3();
  if (art === 'strom') {
    const W = draehte(k), G = wichtig(W), M = g ? W.filter((l) => l[1] === g || l[3] === g) : W; fokus = [...new Set((g ? [g] : G).map((x) => GERAETE[x][3]).filter((x) => SICHTBAR.test(x)))]; if (!fokus.length) fokus = ['-'];
    lin.setze(M.map((l, i) => ({ p: kabelweg(ORT[l[1]], ORT[l[3]], i), c: l[5].split('/').map((c) => FARBEN[c][1]), r: 0.045, v: 2.2, ab: 2 })), (g ? [g, ...wichtig(M).filter((x) => x !== g)] : G).map((x) => ({ id: x, t: GERAETE[x][0].replace(/ \(.*/, ''), p: ORT[x] })));
    if (g) box.setFromCenterAndSize(new THREE.Vector3(...ORT[g]), new THREE.Vector3(5, 5, 5)); else for (const x of G) box.expandByPoint(new THREE.Vector3(...ORT[x])); box.expandByScalar(0.8); setLicht(k === 'licht');
  } else {
    const f = FLUSS[k]; fokus = f.teile; lin.setze(f.s, f.l.map(([t, p]) => ({ t, p }))); Object.assign(S, { run: !!f.run, rpm: f.run ? fz.spec.idle : 0, gear: k === 'getriebe' ? 2 : 0, thr: k === 'getriebe' ? 0.14 : 0, slow: f.run ? 25 : 1 }); for (const q of f.s) for (const p of q.p) if (k !== 'gemisch' || p[0] > -2.5) box.expandByPoint(new THREE.Vector3(...p)); box.expandByScalar(0.5);
  }
  paint(); dock(); flyTo({ box, az: art === 'strom' ? (/blinker|hupe/.test(k) ? -40 : 34) : FLUSS[k].az, el: 10, pad: 1.05 });
}
function liniendock() {
  if (!lk) return ''; const A = arten[tab], i = A.indexOf(lk), nav = `<div class="reihe"><button data-ln="-1" ${i ? '' : 'disabled'}>Vorheriger</button><button data-ln="1">${i < A.length - 1 ? 'Nächster' : 'Zur Übersicht'}</button></div>`.replace(/Vorheriger|Nächster/g, (m) => (tab === 'fluss' ? m.slice(0, -1) : m));
  if (tab === 'fluss') { const f = FLUSS[lk]; return `<div class="tour"><small>${i + 1} von ${A.length}</small><h3>${f.n}</h3><p>${f.t}</p></div><div class="farben">${f.f.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div><dl class="werte">${f.d.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${nav}`; }
  if (lg) { const [n, st, ort, teil] = GERAETE[lg]; return `<div class="tour"><small>${KREISE[lk][0]}</small><h3>${n}</h3><p>${ort}.${st ? ` Stecker ${st}.` : ''}</p></div><div class="reihe"><button data-kreis class="voll">Ganzer Stromkreis</button>${has(teil) ? `<button data-pteil="${teil}">Mehr zum Teil</button>` : ''}</div>`; }
  const [n, t, x] = KREISE[lk]; return `<div class="tour"><small>Stromkreis ${i + 1} von ${A.length}. Tippe auf ein Schild.</small><h3>${n}</h3><p>${t}</p><p><b>Geht etwas nicht?</b> ${x}</p></div><button data-plan class="voll gross">Schaltplan ansehen</button>${nav}`;
}
// Schaltplan als Tabelle aus Kästen und farbigen Drähten: Das Gerät mit den meisten Leitungen steht rechts
function schaltplan(k) {
  let W = draehte(k), out = ''; const kasten = (g, cl) => `<button class="${cl}" data-g="${g}"><b>${GERAETE[g][0]}</b>${GERAETE[g][1] ? `<small>Stecker ${GERAETE[g][1]}</small>` : ''}</button>`;
  while (W.length) {
    const hub = wichtig(W)[0], M = W.filter((l) => l[1] === hub || l[3] === hub), by = {}; W = W.filter((l) => !M.includes(l)); for (const l of M) (by[l[1] === hub ? l[3] : l[1]] ??= []).push(l);
    out += `<section class="netz"><div>${Object.entries(by).map(([g, L]) => `<div class="paar">${kasten(g, 'ger')}<div>${L.map((l) => { const hin = l[1] !== hub, [a, b] = hin ? [l[2], l[4]] : [l[4], l[2]], c = l[5].split('/'); return `<div class="draht"><b>${l[6]}</b><i style="--a:${FARBEN[c[0]][1]};--b:${FARBEN[c[1] || c[0]][1]}" class="${hin ? 'hin' : 'her'}"></i><span><em>${a}</em>${c.map((q) => FARBEN[q][0]).join('/')}<em>${b}</em></span></div>`; }).join('')}</div></div>`).join('')}</div>${kasten(hub, 'hub')}</section>`;
  }
  page(`<h2>${KREISE[k][0]}</h2><p>Jeder Strich ist ein Kabel in seiner echten Farbe. Links und rechts darunter stehen die Kontakte im Stecker. Tippe auf einen Kasten, dann siehst du, wo das Teil sitzt.</p><div class="papier">${out}</div><p class="quelle">${fz.quelle?.strom || ''}</p>`, (p) => { p.onclick = (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) zeige('strom', k, g); }; });
}
function erinnerung() {
  page(`<img class="plakat" src="${$(`[data-bike="${kind}"] img`).src}" alt="${fz.name}"><h2>Weißt du noch?</h2><p>${fz.erinnerung.text} Was du hier schreibst, bleibt auf diesem Handy.</p><textarea id="notiz" rows="9" aria-label="Erinnerungen" placeholder="${fz.erinnerung.beispiel || ''}">${(store.get('notiz.' + kind, '') + '').replace(/</g, '&lt;')}</textarea>`, (p) => { $('#notiz', p).oninput = (e) => store.set('notiz.' + kind, e.target.value); });
}

// ───────── Garage ─────────
// Alte, noch gemeinsame Einträge einmalig dem richtigen Fahrzeug zuordnen
for (const f of FAHRZEUGE) for (const k of f.altSpeicher || []) { const v = store.get(k, null); if (v !== null && store.get(`${k}.${f.id}`, null) === null) store.set(`${k}.${f.id}`, v); }
function waehle(k) {
  fz = FAHRZEUGE.find((f) => f.id === k); kind = k; if (!fz.spec.total) rechne(fz.spec); INFO = { ...BASIS, ...fz.info }; FLUSS = fz.fluss || {}; WARTUNG = fz.wartung || []; KAT = window.__KATALOG__?.[k] || null;
  ({ GERAETE = {}, KREISE = {}, LEITUNGEN = [], ORT = {} } = fz.strom || {}); FARBEN = { ...KABEL, ...fz.strom?.FARBEN }; if (fz.strom?.STAMM) setzeStamm(fz.strom.STAMM);
  document.body.style.setProperty('--himmel', fz.himmel || ''); if (!fz.himmel) document.body.style.removeProperty('--himmel');
}
function open(k) {
  $('#garage').classList.add('weg'); $('#lade').classList.add('an');
  setTimeout(() => {
    if (bike) scene.remove(bike.root); waehle(k); bike = cache[k] || (cache[k] = bauen(fz)); scene.add(bike.root); setLicht(false); lin.leer(); Object.assign(S, { rpm: 0, run: false, thr: 0, gear: 0, wo: 0, clutch: 1, slow: 1, auto: true, starter: 0 });
    tab = 'menu'; group = 'alle'; xray = false; fokus = null; iso = null; sel = null; ex = 1; exT = 1; bike.explode(1); paint(); dock(); sheet(null); $('#app').classList.add('an'); flyTo({ az: 48, el: 9 }); tween.t = 1; cam.position.copy(tween.p1); oc.target.copy(tween.q1); exT = 0; dock(); home(); $('#lade').classList.remove('an'); if (!store.get('geste', 0)) hinweis(true); arm();
  }, 60);
}
$$('[data-bike]').forEach((b) => { b.onclick = () => open(b.dataset.bike); });
$$('[data-bald]').forEach((b) => { b.onclick = () => toast(FAHRZEUGE.find((f) => f.id === b.dataset.bald).gag || 'Kommt noch.'); });
// Ein Schritt zurück: gilt für den Knopf oben und für die Zurück-Taste vom Handy
const auf = (q) => $(q).classList.contains('auf'), ebene = () => ($('#garage').classList.contains('weg') ? 1 + (tab !== 'menu') + auf('#blatt') : 0) + auf('#seite');
function zurueck() {
  if (auf('#seite')) return seiteZu(); if (auf('#blatt')) return schliessen(); if (tab === 'wartung') { setTab('menu'); return plan(); } if (tab === 'strom' && lg) return zeige('strom', lk); if (tab === 'strom' || tab === 'fluss') { const a = tab; setTab('menu'); return auswahl(a); } if (tab !== 'menu') return setTab('menu');
  setLicht(false); snd.update(0, 0, 0, false); $('#app').classList.remove('an'); $('#garage').classList.remove('weg');
}
let tiefe = 0; function arm() { try { while (tiefe < ebene()) { history.pushState({ t: ++tiefe }, ''); } } catch { /* nicht überall erlaubt */ } }
addEventListener('click', () => setTimeout(arm, 0)); addEventListener('popstate', () => { tiefe = Math.max(0, tiefe - 1); if (ebene()) { zurueck(); setTimeout(arm, 0); } else if (tiefe) history.back(); });
$('#zur').onclick = zurueck;
document.addEventListener('visibilitychange', () => { if (document.hidden) snd.update(0, 0, 0, false); last = performance.now(); dirty = 3; });
const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('600 40px Oswald'), document.fonts.load('400 16px Barlow')]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve(); fonts.then(() => document.body.removeAttribute('data-warte'));
window.__app = { get frei() { return frei; }, get tween() { return !!tween; }, S, uhr, messfahrt, cam, coach, zurueck, snd, get tab() { return tab; }, lin, zeige, arten, sim, list, open, shift, start, setTab, pick, get bike() { return bike; }, get kind() { return kind; }, get ex() { return ex; }, info: () => R.info.render };
