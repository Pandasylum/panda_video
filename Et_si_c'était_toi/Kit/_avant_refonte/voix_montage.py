# voix_montage.py — montage de la voix (modèle : Ascenseur EP5, 23/11). Usage : python3 voix_montage.py voix_orig.mp3 voix.wav
# Les temps (en s) sont ceux du mp3 d'origine : à relever pour chaque épisode (ffmpeg silencedetect + timing.py).
# Outils : bande téléphone (voix enregistrée), voix d'un personnage modulée (rubberband pitch 0,86 + EQ + écho court),
# retrait d'une onomatopée dite, fragment coupé par un grésillement, silences raccourcis ou rallongés. Puis : mp3 → timing.py → env.js.
# Exemple EP5 : retire le « Ding » dit, allonge deux silences, voix du répondeur un peu « téléphone », voix du client modulée.
import subprocess as sp, numpy as np, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
src, out = sys.argv[1], sys.argv[2]
sr = 44100
def dec(path, af=None):
    cmd = ['ffmpeg','-v','error','-i',path] + (['-af',af] if af else []) + ['-ac','1','-ar',str(sr),'-f','f32le','-']
    return np.frombuffer(sp.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)
x = dec(src)
cli = dec(src, 'rubberband=pitch=0.86:tempo=1,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3000:t=q:w=1.2:g=-3,aecho=0.8:0.5:28|61:0.22|0.12')
S = lambda t: int(round(t * sr))
def xf(a, b, n=S(.03)):   # fondu enchaîné court entre deux tableaux de même longueur
    w = np.linspace(0, 1, n); return a[:n] * (1 - w) + b[:n] * w
# 1) répondeur : bande téléphone légère sur 8,62 → 14,78 s
sos = butter(4, [300, 3600], 'band', fs=sr, output='sos')
ph = sosfilt(sos, x) * 1.5
a, b = S(8.62), S(14.78); m = np.zeros(len(x)); m[a:b] = 1
k = S(.04); m[a:a+k] = np.linspace(0, 1, k); m[b-k:b] = np.linspace(1, 0, k)
y = x * (1 - m) + ph * m
# 2) client : 42,72 → 44,32 remplacé par la version modulée (même durée)
c0, c1 = S(42.72), S(44.32); seg = cli[c0:c1].copy()
k = S(.02); seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
y[c0:c1] = seg * 1.05
# 3) montage : après « Ils sont déjà là. », un début de phrase du répondeur (« Ne ch— », repris de « Ne cherche ») coupé par un grésillement,
#    le ding d'ascenseur tombe sur la coupure (bruitage) ; le « Ding » dit est retiré ; +0,40 s après la question du client
sil = lambda d: np.zeros(S(d))
frag = y[S(12.19):S(12.47)].copy()                       # « Ne ch » (déjà en bande téléphone)
k = S(.015); frag[:k] *= np.linspace(0, 1, k)
rs = np.random.RandomState(3); nC = S(.40); tc = np.arange(nC) / sr
cr = rs.randn(nC) * (rs.rand(nC) > .55) * .5 + rs.randn(nC) * .12            # grésillement numérique
cr = sosfilt(butter(4, [500, 6000], 'band', fs=sr, output='sos'), cr) * (1 - tc / .40) ** 1.5
cr *= (np.sin(2 * np.pi * 23 * tc) > -.3)                                     # hachures
cr[:S(.03)] += frag[-S(.03):] * np.linspace(1, 0, S(.03))                     # la voix se noie dans le grésillement
frag[-S(.03):] *= np.linspace(1, .2, S(.03))
cr = cr / (np.max(np.abs(cr)) + 1e-9) * .32
parts = [y[:S(2.52)], y[S(2.82):S(14.95)], sil(.05), frag, cr, sil(1.25), y[S(16.20):S(44.34)], sil(.40), y[S(44.34):]]
o = 14.95 - .30 + .05; open('frag_times.txt', 'w').write(f"{o:.3f} {o + len(frag) / sr:.3f} {o + (len(frag) + nC) / sr:.3f}")
z = np.concatenate(parts)
wavfile.write(out, sr, (np.clip(z, -1, 1) * 32767).astype(np.int16))
print('ok', len(z) / sr)
