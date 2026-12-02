# sfx_ep1_cafe.py — bruitages Earshot + lit de musique (Interloper) de « Qui vit chez moi ? » EP1 « Le café » (v2, 25/11).
# Les sons viennent d'Earshot (dossier es/, fabriqués par fabriquer_sons_ep1.bat ou `python -m earshot make --sound … -o es/….wav`).
# Lit timing.json et dur.txt. Sortie : sfx.wav (stéréo), puis build.py episode_<nom>.mp4 --sfxvol .8
# Niveaux : bruitages discrets (sous la voix), musique audible mais sans aigu (passe-bas), qui monte avec la tension.
#   python3 sfx_ep1_cafe.py [--music 1.0] [--fx 1.0]
import numpy as np, json, sys, os, subprocess
import soundfile as sf, soxr
from scipy.signal import butter, sosfilt
TM = json.load(open('timing.json')); Ts = lambda i: TM[i]['start']; Te = lambda i: TM[i]['end']; Wd = lambda i, k: TM[i]['words'][k][1]
arg = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
MUS, FX = arg('--music', 0.7), arg('--fx', 1.0)
sr = 44100; DUR = float(open('dur.txt').read()); N = int(DUR * sr); T = np.arange(N) / sr
out = np.zeros((N, 2))
db = lambda d: 10 ** (d / 20)
def load(n):
    x, s = sf.read(f'es/{n}.wav', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    if s != sr: x = soxr.resample(x, s, sr)
    return x / (np.max(np.abs(x)) + 1e-9)
def put(n, t0, g_db, dur=None, fade=.15, pan=0.):
    x = load(n)
    if dur: x = x[:int(dur * sr)].copy(); f = min(len(x), int(fade * sr)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    x = x * db(g_db) * FX; x[:, 0] *= 1 - max(0, pan); x[:, 1] *= 1 + min(0, pan)
    i = int(t0 * sr)
    if i >= N: return
    n2 = min(len(x), N - i); out[i:i + n2] += x[:n2]
MORN = Ts(2) - .02; N2, N2E = Ts(11) - .08, Te(11) + .25
# (25/11) plus d'ambiance continue en boucle (room_tone) : souffle parasite sur toute la vidéo
# 0 · la porte d'entrée s'ouvre (discrète : on est la nuit)
put('door_opening', .0, -24)
# 2 · le matin : la tasse posée
put('cup_set', MORN + .12, -22)
# 6-8 · le couloir : ses pas, le verrou (double tour), les clés
put('steps', Ts(6) - .05, -25)
put('lock_key', Wd(6, 5) - .05, -20); put('lock_key', Wd(6, 5) + .42, -21)
# 7 · la poignée s'abaisse deux fois (tentative d'ouverture) : loquet à l'aller et au retour (mêmes temps que H1, H2 de scenes3d_ep1_cafe.js)
for h, g in ((Ts(7) + .4, -21), (Ts(7) + 1.15, -23)):
    put('lock_latch', h, g, pan=.25); put('lock_latch', h + .45, g - 4, pan=.25)
# 8 · Nora regarde sa clé : un petit tintement
put('keys_jingle', Ts(8) + .05, -27, fade=.3)
# 10 · la porte de la chambre grince à peine
put('door_creak', Ts(10) + .05, -29, dur=1.6, fade=.6)
# 11 · la nuit : (25/11) plus de floor_creak, qui sonne comme une braguette — le silence suffit
# 12 · le mot : le papier
put('page_turn', Ts(12) + .2, -26)
# 22 · battements de cœur (sourds) de « Alors, dis-moi » jusqu'à « Parce que… »
hb = load('heart_beat'); t = Ts(22) - .1
while t < Ts(23) + .2:
    g = -27 + 3 * min(1, (t - Ts(22)) / 3); put('heart_beat', t, g, dur=min(len(hb) / sr, Ts(23) + .9 - t), fade=.5); t += len(hb) / sr
# 23 · « Parce que… » : une clé tourne dans la serrure, au bout du couloir
put('lock_key', Ts(23) + .35, -19, pan=.3)
# ---------- lit musical : Interloper (Kevin MacLeod, CC BY 4.0), sans aigu, qui monte avec la tension ----------
if MUS > 0 and os.path.exists('musique/Interloper.mp3'):
    subprocess.run(f'ffmpeg -v error -y -ss 2 -t {DUR + 2:.1f} -i musique/Interloper.mp3 -ac 2 -ar {sr} musique/_seg.wav', shell=True, check=True)
    m, _ = sf.read('musique/_seg.wav', always_2d=True); m = m[:N] if len(m) >= N else np.pad(m, ((0, N - len(m)), (0, 0)))
    m = sosfilt(butter(4, 650 / (sr / 2), 'low', output='sos'), m, axis=0)   # garde les graves et les médiums sourds, coupe les aigus
    m /= np.sqrt(np.mean(m ** 2)) + 1e-9                                      # niveau RMS de référence

    from scipy.ndimage import uniform_filter1d as _uf
    _e = np.sqrt(_uf((m ** 2).mean(1), int(.6 * sr)) + 1e-12); _g = np.clip(np.median(_e) / _e, 0.15, 2.0); _g = _uf(_g, int(.3 * sr)); m = m * _g[:, None]
    KP = [(0,-36),(5,-36),(7.5,-38),(11.8,-35),(15.7,-32),(18.3,-29),(21.7,-27),(25,-26),(27.8,-31),(30.4,-31),(32.5,-29),(36.2,-27),(38.9,-26),(40.8,-24),(44,-28),(46.8,-33),(51.9,-33),(57.4,-30),(60,-26),(61.5,-23),(DUR,-26)]
    dbc = np.interp(T, [p[0] for p in KP], [p[1] for p in KP])
    from scipy.ndimage import uniform_filter1d
    dbc = uniform_filter1d(dbc, int(1.2 * sr))
    amp = 10 ** (dbc / 20) * MUS
    amp *= np.clip(T / 1.5, 0, 1); amp *= np.where(T > DUR - 1.0, np.clip((DUR - T) / 1.0, 0, 1) * .5 + .5, 1)
    out += m * amp[:, None]
peak = np.max(np.abs(out)); out = out / peak * .7 if peak > .7 else out
sf.write('sfx.wav', out.astype(np.float32), sr, subtype='PCM_16'); print('sfx.wav', f'{DUR:.2f} s, crête {min(peak, .7):.2f}')
