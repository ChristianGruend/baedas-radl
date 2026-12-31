// Motorklang aus echten Harley-Aufnahmen: einzelne Motorzyklen (720 Grad) werden im Takt der Drehzahl aneinandergesetzt.
// Dadurch bleibt der ungleichmäßige Schlag erhalten, ohne dass die Aufnahme wie ein beschleunigtes Band klingt.
const HANN = Float32Array.from({ length: 33 }, (_, i) => 0.5 - 0.5 * Math.cos(i / 32 * 2 * Math.PI));
export class Sound {
  constructor() { this.mute = false; this.duck = false; this.next = 0; this.last = -1; }
  init() {
    if (this.c) { this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); c.resume();
    this.out = c.createGain(); this.out.gain.value = 0.9; const k = c.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 4; this.out.connect(k).connect(c.destination);
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 3000; this.lp.connect(this.out);
    const T = window.__TON__, buf = (p) => { const s = atob(p), n = s.length >> 1, b = c.createBuffer(1, n, T.sr), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const v = s.charCodeAt(2 * i) | (s.charCodeAt(2 * i + 1) << 8); d[i] = (v > 32767 ? v - 65536 : v) / 32768; } return b; };
    this.set = {}; if (T) { for (const q of Object.keys(T).filter((k) => T[k].pcm)) this.set[q] = { b: buf(T[q].pcm), m: T[q].m, c: T[q].c }; this.st = buf(T.start); }
    this.no = c.createBuffer(1, c.sampleRate, c.sampleRate); const e = this.no.getChannelData(0); for (let i = 0; i < e.length; i++) e[i] = Math.random() * 2 - 1;
  }
  korn(q, when, P, vol) {
    if (vol < 0.02) return; const c = this.c, r0 = q.c / P, rate = r0 < 1 ? r0 : Math.sqrt(r0), h = Math.min(q.c / rate, P); let i; do i = Math.floor(Math.random() * q.m.length); while (i === this.last && q.m.length > 1); this.last = i;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = q.b; s.playbackRate.value = rate; g.gain.value = 0; g.gain.setValueCurveAtTime(HANN.map((v) => v * vol), when, 2 * h); s.connect(g).connect(this.lp); s.start(when, Math.max(0, q.m[i] - h * rate)); s.stop(when + 2 * h);
  }
  update(rpm, load, thr, run, ton) {
    const c = this.c; if (!c || !this.set?.hoch) return; if (!run || this.mute || this.duck || rpm < 200) { this.next = 0; return; }
    const t = c.currentTime; if (this.next < t + 0.005) this.next = t + 0.02;
    this.lp.frequency.setTargetAtTime(2200 + thr * 6000 + load * 2500, t, 0.06);
    const x = Math.min(Math.max((rpm - 1500) / 1300, 0), 1), w = x * x * (3 - 2 * x), v = 0.62 + thr * 0.38, P = 120 / rpm; let g = 0;
    while (this.next < t + 0.15 && g++ < 30) { this.korn(this.set[ton] || this.set.blue, this.next, P, v * Math.cos(w * Math.PI / 2)); this.korn(this.set.hoch, this.next, P, v * 0.9 * Math.sin(w * Math.PI / 2)); this.next += P * (1 + (Math.random() - 0.5) * 0.02); }
  }
  burst(f, q, dur, vol, type = 'bandpass', when = 0) { const c = this.c; if (!c || this.mute) return; const t = c.currentTime + when, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.no; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl).connect(g).connect(this.out); s.start(t); s.stop(t + dur); }
  tone(f, dur, vol, type = 'sine', when = 0) { const c = this.c; if (!c || this.mute) return; const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol, t + Math.max(0.013, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur); }
  clunk(v) { this.tone(88, 0.11, 0.5 * v); this.burst(900, 2, 0.05, 0.6 * v); this.burst(240, 1.5, 0.09, 0.8 * v, 'bandpass', 0.02); }
  grind() { for (let i = 0; i < 11; i++) this.burst(1500 + (i % 3) * 380, 5, 0.045, 0.9, 'bandpass', i * 0.036); }
  crank(on) { const c = this.c; if (this.an) { this.an.g.gain.setTargetAtTime(0, c.currentTime + 0.25, 0.15); this.an = null; } if (!on || !c || this.mute || !this.st) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.st; s.connect(g).connect(this.out); s.start(); this.an = { g }; }
  horn() { this.tone(349, 0.55, 0.13, 'sawtooth'); this.tone(440, 0.55, 0.11, 'sawtooth'); }
}
