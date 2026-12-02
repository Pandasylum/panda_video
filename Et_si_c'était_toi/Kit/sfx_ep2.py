exec(open('sfx_ep1_cafe.py').read().split('MORN =')[0])
T0 = 2.15
def at(i): return Ts(i)
# hook télé : souffle d'avance rapide, puis rembobinage
put('whoosh_low', 0.0, -24, dur=1.2, fade=.4); put('whoosh_airy', T0 - .55, -20, dur=1.1, fade=.3)
put('lock_key', Wd(1, 1) - .1, -17)
put('door_opening', Ts(2), -19)
put('door_slam', Ts(4) + .25, -15)
put('door_creak', Ts(6) + .5, -27, dur=1.6, fade=.6)
put('page_turn', Ts(11) + 3.0, -28)
put('lock_latch', Ts(11) + .2, -26)
put('whoosh_airy', Ts(15) - .5, -27, dur=1.0, fade=.4)
put('steps', Ts(15) + .6, -25, dur=3.0, fade=.5)
put('lock_latch', Ts(16) + 1.5, -22)
put('wood_shut', Te(18) + .05, -23)
put('page_turn', Ts(19) + 5.0 if False else Ts(19) + 2.4, -25)
for k in (0, .28, .56): put('door_knock', Ts(20) + .05 + k, -17)
put('door_opening', Ts(21) - .1, -23)
put('keys_jingle', Ts(24) + .3, -20); put('keys_jingle', Ts(25) + .2, -25)
put('door_creak', Ts(28), -27, dur=1.3, fade=.4); put('lock_latch', Ts(28) + 1.35, -19); put('wood_shut', Ts(28) + 1.6, -24)
hb = load('heart_beat'); t = Ts(29) - .1
while t < Ts(30):
    put('heart_beat', t, -26, dur=min(len(hb) / sr, Ts(30) + .8 - t), fade=.5); t += len(hb) / sr
put('lock_latch', Ts(30) + .2, -16); put('lock_latch', Ts(30) + .65, -20)
subprocess.run(f'ffmpeg -v error -y -ss 2 -t {DUR + 2:.1f} -i musique/Interloper.mp3 -ac 2 -ar {sr} musique/_seg.wav', shell=True, check=True)
m, _ = sf.read('musique/_seg.wav', always_2d=True); m = m[:N] if len(m) >= N else np.pad(m, ((0, N - len(m)), (0, 0)))
m = sosfilt(butter(4, 650 / (sr / 2), 'low', output='sos'), m, axis=0); m /= np.sqrt(np.mean(m ** 2)) + 1e-9
from scipy.ndimage import uniform_filter1d
e = np.sqrt(uniform_filter1d((m ** 2).mean(1), int(.6 * sr)) + 1e-12); g = np.clip(np.median(e) / e, .15, 2.0); m = m * uniform_filter1d(g, int(.3 * sr))[:, None]
KP = [(0,-28),(2.5,-34),(Ts(4),-28),(Ts(5),-33),(Ts(11),-35),(Ts(12),-33),(Ts(15),-29),(Ts(18),-25),(Ts(19),-31),(Ts(20),-27),(Ts(24),-25),(Ts(27),-29),(Ts(29),-26),(Ts(30),-23),(DUR,-27)]
amp = 10 ** (uniform_filter1d(np.interp(T, [p[0] for p in KP], [p[1] for p in KP]), int(1.2 * sr)) / 20) * .7
amp *= np.clip(T / .6, 0, 1)
out += m * amp[:, None]
peak = np.max(np.abs(out)); out = out / peak * .7 if peak > .7 else out
sf.write('sfx.wav', out.astype(np.float32), sr, subtype='PCM_16'); print('sfx.wav', f'{DUR:.2f} s')
