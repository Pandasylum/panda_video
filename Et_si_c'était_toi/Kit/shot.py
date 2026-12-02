# shot.py v3 — captures de contrôle : python3 shot.py prev/a 1.5 4.3 ...   (ajouter v2 en 1er temps pour comparer : python3 shot.py prev/b v2 1.5 4.3)
import sys, os
from playwright.sync_api import sync_playwright
args = sys.argv[2:]; q = '?export'
if args and args[0] == 'v2': q = '?export&v2'; args = args[1:]
times = [float(x) for x in args]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 540, 'height': 960})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'voix.mp3' not in m.text and 'ERR_FILE' not in m.text else None)
    pg.goto('file://' + os.path.abspath('index3d.html' if os.path.exists('index3d.html') else 'index.html') + q); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    for t in times:
        pg.evaluate(f'render({t})'); pg.screenshot(path=f'{sys.argv[1]}_{t:05.1f}.png')
    print(errs[:5] or 'aucune erreur')
    for a in (pg.evaluate('window.LIEUX_AVERT || []') or [])[:10]: print('  !', a)   # collisions personnage / décor
    b.close()
