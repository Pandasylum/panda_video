# Musique de « La cour » à la durée voulue.  python musique_cour.py --duree 70 [--silences 30-31.5,52-53] [--sortie musique.wav]
# Nécessite numpy, scipy, soundfile, soxr et le dossier sons_cour/ (sons Earshot) à côté de ce fichier.
import argparse, os, numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfilt
ap = argparse.ArgumentParser(); ap.add_argument('--duree', type=float, default=60); ap.add_argument('--silences', default=''); ap.add_argument('--sortie', default='musique.wav')
A = ap.parse_args(); DUR = A.duree; sr = 44100; N = int(DUR * sr); mu = np.zeros((N, 2)); db = lambda d: 10 ** (d / 20)
ICI = os.path.dirname(os.path.abspath(__file__)); C = {}
SIL = [tuple(map(float, s.split('-'))) for s in A.silences.split(',') if s]
def load(n):
    if n not in C:
        x, s = sf.read(os.path.join(ICI, 'sons_cour', n + '.wav'), always_2d=True)
        if x.shape[1] == 1: x = np.repeat(x, 2, 1)
        if s != sr: x = soxr.resample(x, s, sr)
        C[n] = x / (np.abs(x).max() + 1e-9)
    return C[n]
def put(n, t, g, dur=None, fade=.12, pan=0.):
    x = load(n)
    if dur: x = x[:int(dur * sr)].copy(); f = min(len(x), int(fade * sr)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(t * sr)
    if i < 0 or i >= N: return
    x = x * db(g) * np.array([1 - max(0, pan), 1 + min(0, pan)]); m = min(len(x), N - i); mu[i:i + m] += x[:m]
pad = load('pad'); t = 0
while t < DUR:
    x = pad.copy(); f = int(2 * sr); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(t * sr); m = min(len(x), N - i); mu[i:i + m] += x[:m] * db(-21); t += len(x) / sr - 2
beat = 60 / 112
# intensité selon la position dans la vidéo (part de la durée) : 1 discret, 2 marche, 3 plein
PLAN = [(0, 2), (.12, 1), (.18, 2), (.28, 1), (.35, 2), (.43, 3), (.51, 1), (.59, 2), (.68, 3), (.84, 2), (.94, 1)]
def level(t):
    if any(a <= t < b for a, b in SIL): return 0
    return [l for p, l in PLAN if t / DUR >= p][-1]
notes = ['p_D3', 'p_D3', 'p_F3', 'p_D3', 'p_C3', 'p_D3', 'p_F3', 'p_C3']
n = 0; t = 0
while t < DUR - .5:
    l = level(t); s = n % 8
    if l:
        put(notes[s], t, -19 if l > 1 else -23, dur=beat * 1.6, fade=.25, pan=.15 if n % 2 else -.15)
        if l >= 2:
            if s % 4 == 0: put('kick', t, -13, dur=.5)
            if s % 4 == 2: put('cadre', t, -16)
            put('tic', t + beat / 2, -25)
        if l >= 3:
            if s % 2: put('kick', t + beat / 2, -19, dur=.3)
            if s in (3, 7): put('tom', t + beat * .75, -20)
            put('hat', t + beat / 4, -30); put('hat', t + beat * .75, -30)
    n += 1; t += beat
if DUR > 20: put('rise', DUR * .75 - 2.6, -20, dur=3.9, fade=.1)
mu = sosfilt(butter(2, 5000 / (sr / 2), 'low', output='sos'), mu, axis=0)
f = min(N, sr); mu[-f:] *= np.linspace(1, .4, f)[:, None]
mu *= db(-3) / np.abs(mu).max()
sf.write(A.sortie, mu.astype(np.float32), sr, subtype='PCM_16'); print(A.sortie, DUR, 's')
