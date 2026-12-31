"""Schneidet aus echten Aufnahmen (Freesound, CC0) einzelne Motorzyklen und legt sie in src/ton.json ab.
351281 lupole: 2016 Street Bob | 869327 valeriocn: Road King"""
import base64, json, subprocess, sys
import numpy as np

SR = 24000
Q = 'quellen/sound/'

def load(i):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{Q}{i}.mp3', '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=28', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(float) / 32768

def pack(x, peak=0.9):
    x = x / np.abs(x).max() * peak
    return base64.b64encode((x * 32767).astype('<i2').tobytes()).decode()

def zyklen(i, a, b, rpm):
    x = load(i); T = 120 / rpm * SR; s, e = int(a * SR), int(b * SR)
    k = int(SR * .004); env = np.convolve(np.abs(x), np.ones(k) / k, 'same')
    m = [s + int(np.argmax(env[s:s + int(T)]))]; r = []
    while m[-1] + 2.2 * T < e:
        h = int(T * .5); ref = x[m[-1] - h:m[-1] + h]; best = (-2, 0)
        for d in range(int(T * .88), int(T * 1.12)):
            w = x[m[-1] + d - h:m[-1] + d + h]; c = float(ref @ w / (np.linalg.norm(ref) * np.linalg.norm(w) + 1e-9))
            if c > best[0]: best = (c, d)
        r.append(best[0]); m.append(m[-1] + best[1])
    o = int(m[0] - 1.1 * T); end = int(m[-1] + 1.1 * T); cyc = float(np.mean(np.diff(m)))
    print(f'{i} {a}-{b}s: {len(m)} Zyklen, {120 / (cyc / SR):.0f} U/min, Ähnlichkeit {np.mean(r):.2f}', file=sys.stderr)
    return dict(pcm=pack(x[o:end]), m=[round((q - o) / SR, 5) for q in m], c=round(cyc / SR, 5))

st = load(869327)[int(3.0 * SR):int(5.7 * SR)].copy(); n = int(.35 * SR); st[-n:] *= np.linspace(1, 0, n)
json.dump(dict(sr=SR, heritage=zyklen(351281, 5.4, 8.2, 1262), blue=zyklen(869327, 9.9, 12.7, 1080), hoch=zyklen(869327, 24.9, 26.1, 3640), start=pack(st)), open('src/ton.json', 'w'))
