# build.py v3 — mixage + encodage + vérifications, en une commande
# Usage : python3 build.py episode_<nom>.mp4 [--fps 30] [--frames frames] [--voix voix.mp3] [--sfx sfx.wav] [--sfxvol .55] [--crf 22] [--maxrate 8M]
# - voix + bruitages : les bruitages s'effacent un peu sous la voix (ducking), puis loudness ramenée à -14 LUFS
# - vidéo : H.264 High, couleurs BT.709 étiquetées (évite les rouges ternes / décalés sur téléphone), réglage « animation »
# - vérifie : 1080x1920, i/s, durée ; extrait la 1re et la dernière image (contrôle de la boucle)
import os, re, sys, json, glob, argparse, subprocess as sp

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--frames', default='frames'); ap.add_argument('--voix', default='voix.mp3')
ap.add_argument('--sfx', default='sfx.wav'); ap.add_argument('--sfxvol', type=float, default=.55)
ap.add_argument('--crf', type=int, default=23)   # 25/11 : 23 avec -preset slow -tune film (boutons A/B nets, ≈ 22 Mo pour 63 s) ; 19 = plus fin mais ≈ 67 Mo      # 22 + débit plafonné : ~13 Mo pour 67 s, sans différence visible (TikTok/Instagram recompressent de toute façon)
ap.add_argument('--maxrate', default='6M')
ap.add_argument('--nocomp', action='store_true')   # 25/11 : voix compressée par défaut (ElevenLabs inégale d'une phrase à l'autre) ; --nocomp pour l'ancienne voix brute
A = ap.parse_args()
run = lambda c: sp.run(c, shell=True, capture_output=True, text=True)

n = len(glob.glob(f'{A.frames}/f_*.jpg')); dur = n / A.fps
assert n, 'aucune image dans ' + A.frames
has_sfx = os.path.exists(A.sfx)

# 0. voix à niveau constant (25/11) : normalisation lente phrase à phrase (dynaudnorm, fenêtre ≈ 6 s, gain ≤ 8×) puis compresseur doux et limiteur.
#    Mesuré sur EP1 « Le café » : écart entre phrases 11 dB → 5 dB, la fin (A / B / appel) n'est plus 6-8 dB au-dessus du reste.
VC = '' if A.nocomp else 'dynaudnorm=f=400:g=15:p=0.7:m=8:r=0.1:s=0,acompressor=threshold=0.1:ratio=3:attack=5:release=200:makeup=1,alimiter=limit=0.9,'
# 1. mixage (48 kHz stéréo) avec ducking des bruitages sous la voix
if has_sfx:
    fc = (f"[0:a]{VC}aresample=48000,aformat=channel_layouts=stereo,apad,asplit=2[v][vk];"
          f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume={A.sfxvol}[s];"
          f"[s][vk]sidechaincompress=threshold=0.04:ratio=3:attack=15:release=350:makeup=1[sd];"
          f"[v][sd]amix=inputs=2:duration=longest:normalize=0[m]")
    inp = f'-i {A.voix} -i {A.sfx}'
else:
    fc = f"[0:a]{VC}aresample=48000,aformat=channel_layouts=stereo,apad[m]"; inp = f'-i {A.voix}'
r = run(f'ffmpeg -y {inp} -filter_complex "{fc}" -map "[m]" -t {dur:.3f} -c:a pcm_s16le _mix.wav')
assert os.path.exists('_mix.wav'), r.stderr[-800:]
# 2. loudness en deux passes (-14 LUFS, crête -1,5 dB)
r = run('ffmpeg -i _mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -')
m = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
# 3. encodage
vf = 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p'
cmd = (f'ffmpeg -y -framerate {A.fps} -i {A.frames}/f_%05d.jpg -i _mix.wav -map 0:v -map 1:a '
       f'-vf "{vf}" -c:v libx264 -preset slow -tune film -crf {A.crf} -maxrate {A.maxrate} -bufsize {int(A.maxrate.rstrip("M")) * 2}M -profile:v high -g {A.fps * 2} '
       f'-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv '
       f'-af "{ln}" -ar 48000 -c:a aac -b:a 192k -t {dur:.3f} -movflags +faststart {A.out}')
r = run(cmd); assert os.path.exists(A.out), r.stderr[-800:]
os.remove('_mix.wav')
# 4. vérifications
pr = json.loads(run(f'ffprobe -v quiet -print_format json -show_streams -show_format {A.out}').stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]
print(f"{A.out} : {v['width']}x{v['height']}, {v['r_frame_rate']} i/s, {float(pr['format']['duration']):.2f} s, "
      f"{os.path.getsize(A.out) / 1e6:.1f} Mo, LUFS d'origine {m['input_i']}")
base = os.path.splitext(A.out)[0]
run(f'ffmpeg -y -i {A.out} -vf "select=eq(n\\,0)" -frames:v 1 {base}_premiere.png')
run(f'ffmpeg -y -sseof -0.05 -i {A.out} -frames:v 1 {base}_derniere.png')
try:
    from PIL import Image, ImageChops, ImageStat
    a, b = Image.open(f'{base}_premiere.png').convert('L'), Image.open(f'{base}_derniere.png').convert('L')
    print(f"boucle : écart moyen première/dernière image = {ImageStat.Stat(ImageChops.difference(a, b)).mean[0]:.1f} / 255 (< 12 : raccord propre)")
except Exception as e: print('contrôle boucle ignoré :', e)
