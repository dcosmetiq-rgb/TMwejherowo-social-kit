"""Background music generator: instrumental, no vocals, synthesized in code, so there is no licensing issue.
Usage: python3 render/music.py [warm lofi pulse]  -> render/music/<name>.wav (60 s, loopable)
Tracks:
  warm-note     92 BPM, C major, electric piano + arpeggio, calm and warm (meeting recaps)
  lofi-library  78 BPM, D minor, lo-fi with jazzy chords, intimate (photos, behind the scenes, know-how)
  light-pulse  112 BPM, G major, plucks and claps, energetic (Table Topics, invitations)
Needs: pip install numpy scipy
"""
import numpy as np, os, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'music')
rng = np.random.default_rng(7)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(n):  # 'A4'
    name, octv = n[:-1], int(n[-1]); return 440 * 2 ** ((NOTE[name] + 12 * (octv + 1) - 69) / 12)

def env(n, a, d, s, r, total):
    e = np.zeros(total); a, d, r = int(a * SR), int(d * SR), int(r * SR); n = max(n, a + d)
    e[:a] = np.linspace(0, 1, a, endpoint=False); e[a:a + d] = np.linspace(1, s, d, endpoint=False); e[a + d:n] = s
    e[n:n + r] = np.linspace(s, 0, min(r, total - n)) if n < total else 0
    return e[:total]

def epiano(f, dur, vel=.5):
    n = int(dur * SR); t = np.arange(n + int(1.2 * SR)) / SR; tot = len(t)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + k * 1.3)) for k, a in [(1, 1), (2, .35), (3, .12), (4, .06)])
    x *= 1 + .15 * np.sin(2 * np.pi * 4.5 * t)  # tremolo
    x *= env(n, .005, .2, .7, 1.0, tot)
    return vel * x

def pad(f, dur, vel=.2):
    n = int(dur * SR); t = np.arange(n + int(1.5 * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * dt * t + rng.random() * 6) for dt in (1, 1.003, .997, 2.001))
    return vel * x / 4 * env(n, .8, .4, .8, 1.4, len(t))

def pluck(f, dur, vel=.4):
    # plucked string: harmonics, higher ones decay faster (like Karplus-Strong, vectorised)
    t = np.arange(int((dur + .7) * SR)) / SR
    x = sum((.6 ** (k - 1)) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3 + 2.2 * k)) for k in range(1, 7))
    return vel * x * np.minimum(1, t / .002)

def bass(f, dur, vel=.45):
    n = int(dur * SR); t = np.arange(n + int(.2 * SR)) / SR
    x = np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)
    return vel * x * env(n, .01, .1, .8, .15, len(t))

def kick(vel=.7):
    t = np.arange(int(.35 * SR)) / SR; f = 45 + 90 * np.exp(-t * 30)
    return vel * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)

def hat(vel=.08, dec=60):
    t = np.arange(int(.12 * SR)) / SR; x = rng.uniform(-1, 1, len(t))
    x = sosfilt(butter(4, 6000, 'hp', fs=SR, output='sos'), x); return vel * x * np.exp(-t * dec)

def clap(vel=.18):
    t = np.arange(int(.25 * SR)) / SR; x = rng.uniform(-1, 1, len(t))
    x = sosfilt(butter(2, [900, 4000], 'bp', fs=SR, output='sos'), x)
    e = sum(np.exp(-np.clip(t - d, 0, None) * 120) * (t >= d) for d in (0, .01, .02)) / 3 + np.exp(-t * 18) * .6
    return vel * x * e

def snare_soft(vel=.12):
    t = np.arange(int(.2 * SR)) / SR; x = rng.uniform(-1, 1, len(t))
    x = sosfilt(butter(2, [1200, 5000], 'bp', fs=SR, output='sos'), x)
    return vel * (x * np.exp(-t * 25) + .4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30))

class Mix:
    def __init__(s, sec): s.L = np.zeros(int(sec * SR) + 3 * SR); s.R = s.L.copy(); s.n = int(sec * SR)
    def add(s, x, at, pan=0.):
        i = int(at * SR); j = min(len(s.L), i + len(x)); x = x[:j - i]
        s.L[i:j] += x * np.sqrt((1 - pan) / 2); s.R[i:j] += x * np.sqrt((1 + pan) / 2)

def reverb(x, sec=1.8, wet=.22):
    t = np.arange(int(sec * SR)) / SR; ir = rng.uniform(-1, 1, len(t)) * np.exp(-t * 3.2)
    ir = sosfilt(butter(1, 5000, 'lp', fs=SR, output='sos'), ir); ir /= np.sqrt((ir ** 2).sum())
    return (1 - wet) * x + wet * fftconvolve(x, ir)[:len(x)]

def finish(m, name, lp=None, loop_xfade=1.5):
    L, R = m.L, m.R
    if lp: sos = butter(2, lp, 'lp', fs=SR, output='sos'); L, R = sosfilt(sos, L), sosfilt(sos, R)
    L, R = reverb(L), reverb(R)
    # loop: overlay the tail onto the start so the loop is seamless
    n, x = m.n, int(loop_xfade * SR)
    for ch in (L, R): ch[:len(ch) - n] += ch[n:]
    L, R = L[:n], R[:n]
    st = np.stack([L, R], 1); st /= np.abs(st).max() / .89
    os.makedirs(OUT, exist_ok=True); wavfile.write(os.path.join(OUT, name + '.wav'), SR, (st * 32767).astype(np.int16))
    print('ok', name)

def chord_notes(ch):
    return ch.split()

def track_ciepla():
    bpm = 92; b = 60 / bpm; bars = int(60 / (4 * b)); m = Mix(bars * 4 * b)
    prog = ['C3 E3 G3 B3', 'B2 D3 G3 D4', 'A2 C3 E3 G3', 'F2 A2 C3 E3']
    roots = ['C2', 'B1', 'A1', 'F1']
    arp = [['C4', 'G4', 'E4', 'B4'], ['B3', 'G4', 'D4', 'A4'], ['A3', 'E4', 'C4', 'G4'], ['F3', 'C4', 'A3', 'E4']]
    mel = ['E5', None, 'D5', 'C5', None, 'D5', 'E5', None, 'G5', None, 'E5', 'D5', 'C5', None, None, None]
    for bar in range(bars):
        c = bar % 4; t0 = bar * 4 * b
        for k, nn in enumerate(chord_notes(prog[c])): m.add(epiano(hz(nn), 4 * b - .1, .22), t0 + k * .012, -.2 + k * .13)
        m.add(bass(hz(roots[c]), 2 * b), t0); m.add(bass(hz(roots[c]), 1.5 * b, .35), t0 + 2.5 * b)
        if bar >= 2:
            for e in range(8): m.add(pluck(hz(arp[c][e % 4]), b / 2, .16), t0 + e * b / 2, .35 * (1 if e % 2 else -1))
        if bar >= 4:
            for q in (0, 2): m.add(kick(.5), t0 + q * b)
            for e in range(8):
                if e % 2: m.add(hat(.05), t0 + e * b / 2, .3)
        if bar >= 8 and bar % 8 < 4:
            for i, nn in enumerate(mel[(bar % 4) * 4:(bar % 4) * 4 + 4]):
                if nn: m.add(epiano(hz(nn), b * .9, .13), t0 + i * b, .1)
    finish(m, 'warm-note')

def track_lofi():
    bpm = 78; b = 60 / bpm; bars = int(60 / (4 * b)); m = Mix(bars * 4 * b); sw = b / 2 * .62
    prog = ['D3 F3 A3 C4 E4', 'G2 B2 D3 F3 A3', 'C3 E3 G3 B3 D4', 'A2 C3 E3 G3 B3']
    roots = ['D2', 'G1', 'C2', 'A1']
    for bar in range(bars):
        c = bar % 4; t0 = bar * 4 * b
        for hit, ln in ((0, 1.4), (1.5 + .12, 2.2)):
            for k, nn in enumerate(chord_notes(prog[c])): m.add(epiano(hz(nn), ln * b, .17), t0 + hit * b + k * .02, -.3 + k * .15)
        m.add(bass(hz(roots[c]), 1.3 * b, .4), t0); m.add(bass(hz(roots[c]) * 1.5, .8 * b, .3), t0 + 2.75 * b)
        if bar >= 1:
            m.add(kick(.55), t0); m.add(kick(.4), t0 + 2.5 * b)
            for q in (1, 3): m.add(snare_soft(.11), t0 + q * b, .1)
            for q in range(4):
                m.add(hat(.04, 80), t0 + q * b, -.25); m.add(hat(.03, 80), t0 + q * b + sw, -.25)
        if bar >= 4 and bar % 2 == 1:
            for i, nn in enumerate(['A4', 'C5', 'D5', 'F5'] if c < 2 else ['G4', 'B4', 'C5', 'E5']):
                m.add(pluck(hz(nn), b / 2, .12), t0 + 2 * b + i * b / 2, .4)
    noise = sosfilt(butter(1, 3000, 'lp', fs=SR, output='sos'), rng.normal(0, .004, len(m.L)))
    m.L += noise; m.R += noise[::-1]
    finish(m, 'lofi-library', lp=3800)

def track_puls():
    bpm = 112; b = 60 / bpm; bars = int(60 / (4 * b)); m = Mix(bars * 4 * b)
    prog = ['G3 B3 D4', 'D3 F#3 A3', 'E3 G3 B3', 'C3 E3 G3']
    roots = ['G1', 'D2', 'E2', 'C2']
    pat = [0, 2, 1, 2, 0, 2, 1, 2]  # chord tone indexes (an octave higher)
    for bar in range(bars):
        c = bar % 4; t0 = bar * 4 * b; notes = chord_notes(prog[c])
        for nn in notes: m.add(pad(hz(nn), 4 * b, .09), t0, 0)
        for e in range(8):
            nn = notes[pat[e]]; f = hz(nn) * 2
            m.add(pluck(f, b / 2, .15 if e % 2 else .2), t0 + e * b / 2, .4 * (1 if e % 2 else -1))
        for e in range(8): m.add(bass(hz(roots[c]), b / 2 * .7, .32 if e % 2 else .4), t0 + e * b / 2)
        if bar >= 2:
            for q in range(4): m.add(kick(.45), t0 + q * b)
            for q in (1, 3): m.add(clap(.16), t0 + q * b, .05)
            for e in range(8): m.add(hat(.045 if e % 2 else .025), t0 + e * b / 2, .3)
        if bar >= 6 and bar % 4 == 3:
            for i, nn in enumerate(['D5', 'E5', 'G5', 'B5']): m.add(epiano(hz(nn), b * .5, .1), t0 + 2 * b + i * b / 2, .2)
    finish(m, 'light-pulse')

if __name__ == '__main__':
    which = sys.argv[1:] or ['warm', 'lofi', 'pulse']
    if 'warm' in which: track_ciepla()
    if 'lofi' in which: track_lofi()
    if 'pulse' in which: track_puls()
