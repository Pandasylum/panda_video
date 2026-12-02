# camera : rampe de zoom / penché (valeurs gardées après la fin) et secousse (seulement pendant l'événement).
#   {"action":"camera","t":..,"fin":..,"zoom":[de,a],"rot":[de,a],"secousse":[de,a],"centre":[x,y] | [[x,y],[x,y]]}
# flash : éclair plein écran.   {"action":"flash","t":..,"duree":0.07,"couleur":..,"opacite":0.75}
from moteur.registre import effet
from moteur.base import Effet, lisse, mix, borne

@effet("camera")
class Camera(Effet):
    duree = 0.5
    def etat(self, ev, t, S):
        d = ev["_fin"] - ev["_debut"]; u = lisse((t - ev["_debut"]) / d) if d > 0 else 1.0
        for k in ("zoom", "rot"):
            if k in ev: S.cam[k] = mix(ev[k][0], ev[k][1], u)
        if "centre" in ev:                      # [x, y] fixe, ou [[x, y], [x, y]] : glissement du centre pendant l'événement
            c = ev["centre"]
            if isinstance(c[0], (list, tuple)): S.cam["cx"], S.cam["cy"] = mix(c[0][0], c[1][0], u), mix(c[0][1], c[1][1], u)
            else: S.cam["cx"], S.cam["cy"] = c
        if "secousse" in ev and t < ev["_fin"]:
            S.cam["secousse"] = max(S.cam["secousse"], mix(ev["secousse"][0], ev["secousse"][1], borne((t - ev["_debut"]) / d) if d > 0 else 1))

@effet("flash")
class Flash(Effet):
    duree, couche = 0.07, 20
    def ecran(self, ev, t, S):
        st = S.ctx.style
        return f'<rect width="{S.ctx.W}" height="{S.ctx.H}" fill="{ev.get("couleur", st["blanc"])}" opacity="{ev.get("opacite", .75)}"/>'
