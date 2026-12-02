# sfxlib.py v3 — finition des bruitages : réverbération, stéréo, limiteur doux
# Dans sfx.py, la fin du fichier est : from sfxlib import master; master(out, sr, 'sfx.wav')
import numpy as np
from scipy.signal import fftconvolve, butter, lfilter
from scipy.io import wavfile

def _ir(sr, size, seed):
    rs = np.random.RandomState(seed); n = int(size * sr); t = np.arange(n) / sr
    ir = rs.randn(n) * np.exp(-t / (size / 6.5))
    b, a = butter(2, 5000 / (sr / 2), 'low'); ir = lfilter(b, a, ir)
    ir[:int(.012 * sr)] = 0                      # petit pré-délai
    return ir / np.sqrt(np.sum(ir ** 2))

def master(out, sr, path='sfx.wav', wet=.16, size=1.6, width=.6, peak=.55):
    """out : signal mono numpy. wet : part de réverbération (0 = sec). size : taille de la pièce en s.
    width : largeur stéréo de la réverbération. peak : niveau final (comme l'ancien 0.55)."""
    x = out / (np.max(np.abs(out)) + 1e-9)
    L = fftconvolve(x, _ir(sr, size, 1))[:len(x)]; R = fftconvolve(x, _ir(sr, size, 2))[:len(x)]
    mid, side = (L + R) / 2, (L - R) / 2 * width
    st = np.stack([x + wet * (mid + side), x + wet * (mid - side)], 1)
    st = np.tanh(st * 1.4) / np.tanh(1.4)       # limiteur doux : les chocs restent ronds
    st = st / np.max(np.abs(st)) * peak
    wavfile.write(path, sr, (st * 32767).astype(np.int16)); print('sfx ok', path, f'{len(x) / sr:.2f} s')
