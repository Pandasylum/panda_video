# resultats.py — story de résultats 1080x1920 + chiffres à reprendre partout.
# Usage : python resultats.py --nom "Le café" --ep 1 --a 12 --b 8 --la "J'ouvre" --lb "Je reste"   [--tirage A] [--quand "demain"] [-o story.png]
import argparse, json, pathlib, re
from playwright.sync_api import sync_playwright

p = argparse.ArgumentParser()
p.add_argument('--nom', required=True); p.add_argument('--ep', type=int, required=True)
p.add_argument('--a', type=int, required=True); p.add_argument('--b', type=int, required=True)
p.add_argument('--la', required=True, help='nom court du choix A'); p.add_argument('--lb', required=True, help='nom court du choix B')
p.add_argument('--tirage', choices=['A', 'B'])
p.add_argument('--suite', help="titre court de l'épisode suivant"); p.add_argument('--couleur', help="couleur de l'histoire, ex. #ff7a3a")
p.add_argument('--embleme', choices=['lift', 'plaque', 'roundel', 'crt', 'cal', 'cle', 'simple'], help='emblème de couverture')
p.add_argument('-o', '--out')
J = vars(p.parse_args())
out = J.pop('out') or f"story_{re.sub(r'[^a-z0-9]+', '_', J['nom'].lower()).strip('_')}_ep{J['ep']}.png"
if J['a'] < 0 or J['b'] < 0 or J['a'] + J['b'] == 0: p.error('votes invalides')
if J['a'] == J['b'] and not J['tirage']: p.error('égalité : faire le tirage au sort puis ajouter --tirage A ou B')

# couleur de l'épisode et emblème de couverture, reconnus d'après le nom de l'histoire
HISTOIRES = {'ascenseur': ('#ff7a3a', 'lift'), 'phare': ('#ffcf4d', 'plaque'), 'ligne zéro': ('#3fd08a', 'roundel'),
             'signal 9': ('#4fd6ff', 'crt'), 'même mardi': ('#f2c14e', 'cal'), 'qui vit chez moi': ('#c08a5e', 'cle')}
c, e = next((v for k, v in HISTOIRES.items() if k in J['nom'].lower()), (None, 'simple'))
J['couleur'] = J['couleur'] or c; J['embleme'] = J['embleme'] or e
if not J['couleur']: p.error('histoire inconnue : ajouter --couleur "#rrggbb"')

page = pathlib.Path(__file__).resolve().parent / 'resultats.html'
with sync_playwright() as pw:
    nav = pw.chromium.launch(); pg = nav.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto(page.as_uri())
    R = pg.evaluate('J => Resultats.story(J, document.body)', J)
    pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    pg.screenshot(path=out); nav.close()

g = R['gagnant']; o = 'B' if g == 'A' else 'A'
tir = f", tirage au sort : {g}" if R['egalite'] else ''
print(out)
print(f"Légende  : Résultat EP{J['ep']} : {g} {R['pct'][g]} % – {o} {R['pct'][o]} %{tir}.")
print(f"CFG      : prevVote: {{ a: {J['a']}, b: {J['b']}, la: {json.dumps(J['la'], ensure_ascii=False)}, lb: {json.dumps(J['lb'], ensure_ascii=False)}, " + (f"tirage: '{g}', " if R['egalite'] else '') + "t: [.3, 2.8] },")
