# render.py v3 — rendu image par image en parallèle (une seule commande)
# Usage : python3 render.py [--fps 30] [--workers N] [--dur D] [--q 95] [--url index.html?export] [--ss 1.5]
#   --ss 1.5 : la 3D est rendue 1,5 fois plus grande puis réduite (bords lisses) — version finale seulement, les aperçus restent à 1×.
# Par défaut : durée lue dans la page (DUR_TOTAL, boucle comprise), autant de processus que de cœurs.
import os, sys, time, base64, argparse, multiprocessing as mp
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--workers', type=int, default=0)
ap.add_argument('--dur', type=float, default=0)
ap.add_argument('--start', type=float, default=0)
ap.add_argument('--q', type=int, default=95)
ap.add_argument('--out', default='frames')
ap.add_argument('--url', default=('index3d.html' if os.path.exists('index3d.html') else 'index.html') + '?export')
ap.add_argument('--ss', type=float, default=1)
ap.add_argument('--force', action='store_true')   # rendre même si un lieu 3D n'est pas validé (essais seulement)
A = ap.parse_args()
URL = 'file://' + os.path.abspath(A.url.split('?')[0]) + ('?' + A.url.split('?')[1] if '?' in A.url else '?export') + (f'&ss={A.ss}' if A.ss != 1 else '')

def open_page(p):
    br = p.chromium.launch(args=['--disable-gpu-vsync', '--disable-frame-rate-limit', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = br.new_page(viewport={'width': 1080, 'height': 1920})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    if errs: raise SystemExit('Erreur JS : ' + errs[0])
    le = pg.evaluate('window.LIEUX_ERREURS || []')   # lieux 3D : refus si non validé ou modifié (check_lieux.py)
    if le and not A.force: raise SystemExit('Rendu refusé : ' + le[0] + ' (--force pour un essai)')
    return br, pg

def work(args):
    a, b = args
    with sync_playwright() as p:
        br, pg = open_page(p)
        cdp = pg.context.new_cdp_session(pg)   # capture directe : ~15 % plus rapide que pg.screenshot
        for i in range(a, b):
            pg.evaluate(f'render({A.start + i / A.fps})')
            d = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': A.q, 'optimizeForSpeed': True})
            with open(f'{A.out}/f_{i:05d}.jpg', 'wb') as f: f.write(base64.b64decode(d['data']))
        for av in (pg.evaluate('window.LIEUX_AVERT || []') or [])[:10]: print('  !', av)   # collisions personnage / décor
        br.close()
    return b - a

if __name__ == '__main__':
    os.makedirs(A.out, exist_ok=True)
    for f in os.listdir(A.out):
        if f.endswith('.jpg'): os.remove(os.path.join(A.out, f))
    dur = A.dur
    if not dur:
        with sync_playwright() as p:
            br, pg = open_page(p); dur = pg.evaluate('window.DUR_TOTAL') - A.start; br.close()
    open('dur.txt', 'w').write(f'{dur:.3f}')   # lu par sfx.py (durée totale, boucle comprise)
    n = int(round(dur * A.fps)); w = A.workers or os.cpu_count() or 2
    cuts = [round(n * k / w) for k in range(w + 1)]
    t0 = time.time()
    with mp.Pool(w) as pool: done = sum(pool.map(work, list(zip(cuts[:-1], cuts[1:]))))
    print(f'{done} images ({dur:.2f} s à {A.fps} i/s) en {time.time() - t0:.0f} s, {w} processus')
