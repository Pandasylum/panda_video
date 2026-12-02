# check_lieux.py — verrouillage des lieux (même logique que check_lieux.ps1, pour les machines avec Python + Playwright).
#   python3 check_lieux.py                        vérifie tous les lieux (lieux/*.js)
#   python3 check_lieux.py qvcm_appartement       vérifie un lieu
#   python3 check_lieux.py --valider <id> [--force]   enregistre l'empreinte et les vues de référence (lieux/ref/) après validation à l'œil
# Vérification : empreinte = registre (sinon REFUSÉ, avec les objets ajoutés / déplacés), puis chaque vue de référence est re-rendue
# et comparée (écart signalé au-delà du seuil ; carte des écarts dans lieux/ref/ecarts/). Code de sortie 1 si refus.
import os, sys, json, base64, argparse, datetime, glob
from playwright.sync_api import sync_playwright

os.chdir(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('ids', nargs='*')
ap.add_argument('--valider', action='store_true')
ap.add_argument('--force', action='store_true')
ap.add_argument('--pct', type=float, default=.5)
ap.add_argument('--moy', type=float, default=1.5)
A = ap.parse_args()
REG = 'lieux/registre.json'
reg = json.load(open(REG, encoding='utf-8')) if os.path.exists(REG) else {}
ids = A.ids or sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob('lieux/*.js') if not f.endswith('registre.js'))
os.makedirs('lieux/ref', exist_ok=True)

def save_reg():
    json.dump(dict(sorted(reg.items())), open(REG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    js = "// registre.js — généré par check_lieux (ne pas modifier à la main) : empreintes des lieux validés, lu par core3d.js\nwindow.REGISTRE = {\n"
    js += ',\n'.join(f"  '{k}': {{ hash: '{v['hash']}', valide_le: '{v['valide_le']}' }}" for k, v in sorted(reg.items())) + '\n};\n'
    open('lieux/registre.js', 'w', encoding='utf-8').write(js)

def save_png(data_url, path):
    open(path, 'wb').write(base64.b64decode(data_url.split(',', 1)[1]))

refus = 0
with sync_playwright() as p:
    br = p.chromium.launch(args=['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'])
    pg = br.new_page(viewport={'width': 1100, 'height': 1000})
    for lid in ids:
        pg.goto('file://' + os.path.abspath('voir_lieu.html') + f'?lieu={lid}&export'); pg.wait_for_timeout(300)
        try: r = pg.evaluate('VOIR.report()')
        except Exception as e: print(f'{lid} : le lieu ne se charge pas ({e})'); refus += 1; continue
        for e in r['erreurs']: print('  !', e)
        old = reg.get(lid)
        cur = {h: d for h, d in r['objets']}
        prev = {h: d for h, d in old['objets']} if old else {}
        ajout = [h for h in cur if h not in prev]; perdu = [h for h in prev if h not in cur]
        if A.valider:
            if old and perdu and not A.force:
                print(f'{lid} : {len(perdu)} élément(s) validé(s) déplacé(s) ou supprimé(s) — refusé sans --force :')
                for h in perdu[:12]: print('    -', prev[h])
                refus += 1; continue
            for v in r['vues']: save_png(pg.evaluate(f"VOIR.vue('{v}')"), f'lieux/ref/{lid}_{v}.png')
            reg[lid] = {'nom': r['nom'], 'serie': r['serie'], 'version': r['version'], 'hash': r['hash'], 'valide_le': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'),
                        'vues': r['vues'], 'seuil': {'pct': A.pct, 'moyenne': A.moy}, 'objets': r['objets']}
            save_reg(); print(f"{lid} : VALIDÉ — empreinte {r['hash']}, {len(r['objets'])} éléments, {len(r['vues'])} vues de référence (lieux/ref/)"); continue
        if not old: print(f"{lid} : NON VALIDÉ (empreinte {r['hash']}) — regarder voir_lieu.html?lieu={lid} puis check_lieux.py --valider {lid}"); refus += 1; continue
        ok = True
        if old['hash'] != r['hash']:
            ok = False
            if perdu:
                print(f'{lid} : REFUSÉ — {len(perdu)} élément(s) validé(s) déplacé(s), modifié(s) ou supprimé(s) :')
                for h in perdu[:12]: print('    -', prev[h])
            else: print(f'{lid} : REFUSÉ — décor modifié sans validation ({len(ajout)} ajout(s), rien de déplacé)')
            for h in ajout[:12]: print('    +', cur[h])
        s = old.get('seuil', {'pct': A.pct, 'moyenne': A.moy})
        res = pg.evaluate(f"VOIR.check({s['pct']}, {s['moyenne']})")
        for v, x in res.items():
            if x.get('manque'): print(f'  vue {v} : image de référence absente'); ok = False
            elif x.get('taille'): print(f'  vue {v} : taille différente {x["taille"]}'); ok = False
            elif not x['ok']:
                os.makedirs('lieux/ref/ecarts', exist_ok=True); save_png(x['carte'], f'lieux/ref/ecarts/{lid}_{v}.png')
                print(f"  vue {v} : ÉCART {x['pct']} % des pixels, moyenne {x['moyenne']} (seuil {s['pct']} % / {s['moyenne']}) → lieux/ref/ecarts/{lid}_{v}.png"); ok = False
            else: print(f"  vue {v} : ok ({x['pct']} %, {x['moyenne']})")
        art = pg.evaluate('VOIR.artefacts()')
        if art['zfighting']:
            ok = False; print(f"  Z-FIGHTING : {len(art['zfighting'])} paire(s) de faces confondues (matières différentes) :")
            for z in art['zfighting'][:8]: print('    ·', z)
        else: print('  z-fighting : aucun')
        for v, x in art['acne'].items():
            if not x['ok']:
                ok = False; os.makedirs('lieux/ref/ecarts', exist_ok=True); save_png(x['carte'], f'lieux/ref/ecarts/{lid}_{v}_acne.png')
                print(f"  ACNÉ D'OMBRE vue {v} : {x['pct']} % → lieux/ref/ecarts/{lid}_{v}_acne.png")
            else: print(f"  acné d'ombre vue {v} : {x['pct']} %")
        if ok: print(f"{lid} : OK (empreinte {r['hash']}, validée le {old['valide_le']})")
        else: refus += 1
    br.close()
sys.exit(1 if refus else 0)
