# bandeau : texte calé sur la voix, jusqu'au bandeau suivant.  {"action":"bandeau","t":"prise:3","texte":"...","couleur":..|"couleur_de":"acteur"}
# texte : texte libre à l'écran.  {"action":"texte","t":..,"duree":..,"texte":"!","x":540,"y":800,"taille":420,"couleur":..,"rot":8}
# pastilles : une pastille par acteur, barrée quand il est éliminé.  {"action":"pastilles","t":..,"fin":..,"acteurs":[...]}
from moteur.registre import effet
from moteur.base import Effet
from moteur.svg import texte

def pop(t, t0, amp=.28, d=.13): return 1 + amp * max(0, 1 - (t - t0) / d)

def couleur(ev, S, defaut):
    if "couleur_de" in ev: return S.ctx.acteurs[ev["couleur_de"]].get("couleur_texte", S.ctx.acteurs[ev["couleur_de"]]["couleur"])
    return ev.get("couleur", defaut)

@effet("bandeau")
class Bandeau(Effet):
    couche = 30
    def preparer(self, ev, ep):
        ev["_debut"] = ev["_t"]; ev["_fin"] = ep.temps(ev["fin"]) if "fin" in ev else ep.prochain("bandeau", ev["_t"])
    def ecran(self, ev, t, S):
        st = S.ctx.style; b = st["bandeau"]; x0, _, x1, _ = S.calage.sure
        cx = (x0 + x1) / 2; hw = (x1 - x0) / 2; k = pop(t, ev["_t"])
        fond = f'<path d="M{-hw} -125 L{hw + 5} -150 L{hw - 10} 55 L{-hw + 15} 75Z" fill="{b.get("fond", st["encre"])}"/>'
        return (f'<g transform="translate({cx:.0f} {b["y"]}) scale({k:.3f})">{fond}'
                f'{texte(0, 10, ev["texte"], b["taille"], couleur(ev, S, b["couleur"]), st["encre"], st["police"], -1.5, 8, largeur_max=hw * 2 - 60)}</g>')

@effet("texte")
class Texte(Effet):
    duree, couche = 1.0, 40
    def ecran(self, ev, t, S):
        st = S.ctx.style; k = pop(t, ev["_t"], ev.get("pop", .28))
        x, y = ev.get("x", S.ctx.W / 2), ev["y"]
        return (f'<g transform="translate({x} {y}) scale({k:.3f})">'
                f'{texte(0, 0, ev["texte"], ev["taille"], ev.get("couleur", st["blanc"]), st["encre"], st["police"], ev.get("rot", 0), ev.get("contour", 20), largeur_max=S.ctx.W - 120)}</g>')

@effet("pastilles")
class Pastilles(Effet):
    couche = 30
    def ecran(self, ev, t, S):
        st = S.ctx.style; pz = st["pastilles"]; K = st["encre"]; x0, _, x1, _ = S.calage.sure
        ac = ev["acteurs"]; n = len(ac); y = pz["y"]; r = pz["rayon"]; o = []
        for i, a in enumerate(ac):
            x = (x0 + x1) / 2 + (i - (n - 1) / 2) * pz["pas"]; mort = a in S.elimines
            o.append(f'<circle cx="{x:.0f}" cy="{y}" r="{r}" fill="{pz["eteint"] if mort else S.ctx.acteurs[a]["couleur"]}" stroke="{K}" stroke-width="9"/>')
            if mort:
                e = r * .53; o.append(f'<path d="M{x - e:.0f} {y - e:.0f} l{2 * e:.0f} {2 * e:.0f} M{x + e:.0f} {y - e:.0f} l{-2 * e:.0f} {2 * e:.0f}" stroke="{K}" stroke-width="10"/>')
        return "".join(o)
