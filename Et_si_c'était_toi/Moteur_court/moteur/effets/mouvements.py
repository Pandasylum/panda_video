# lignes_vitesse : traits de vitesse qui partent du centre (dans le monde, juste devant le décor).
#   {"action":"lignes_vitesse","t":..,"fin":..,"nombre":26,"couleur":..,"opacite":0.7,"centre":[540,880]}
# main : un bras géant d'un acteur entre par un bord et s'approche d'un point.
#   {"action":"main","t":..,"duree":1.3,"acteur":"gris","epaule":[1300,1750],"de":[1250,1450],"vers":[750,1390],"epaisseur":110}
import random
from moteur.registre import effet
from moteur.base import Effet, lisse, mix
from moteur.svg import membre

@effet("lignes_vitesse")
class LignesVitesse(Effet):
    duree = 1.0
    def monde(self, ev, t, S):
        st = S.ctx.style; cx, cy = ev.get("centre", (S.ctx.W / 2, S.ctx.H / 2)); o = []
        ips = S.ctx.d["format"]["ips"]
        for k in range(ev.get("nombre", 26)):
            rng = random.Random(k + int(t * ips / 2.5) * 31)
            x = rng.uniform(-100, S.ctx.W + 100); y = rng.uniform(S.calage.horizon - 150, S.ctx.H + 100)
            o.append(f'<path d="M{x:.0f} {y:.0f} L{cx + (x - cx) * 1.5:.0f} {cy + (y - cy) * 1.5:.0f}" stroke="{ev.get("couleur", st["blanc"])}" '
                     f'stroke-width="{rng.randint(3, 9)}" opacity="{ev.get("opacite", .7)}"/>')
        return [(-1e8, "".join(o))]

@effet("main")
class Main(Effet):
    duree = 1.3
    def preparer(self, ev, ep):
        super().preparer(ev, ep)
        ev["_fin"] = ep.temps(ev["jusqu_a"]) if "jusqu_a" in ev else ep.prochain("plan", ev["_t"])
    def monde(self, ev, t, S):
        st = S.ctx.style; K = st["encre"]; c = ev.get("couleur", S.ctx.acteurs[ev["acteur"]]["couleur"])
        u = lisse((t - ev["_t"]) / ev.get("duree", self.duree))
        (ex, ey), (ax, ay), (bx, by) = ev["epaule"], ev["de"], ev["vers"]; e = ev.get("epaisseur", 110); f = e / 110
        dr = -1 if bx < ax else 1
        hx, hy = mix(ax, bx, u), mix(ay, by, u)
        o = [membre([(ex, ey), (hx - dr * 130 * f, hy + 40 * f), (hx, hy)], c, K, e, st["contour"])]
        for k in range(4):
            o.append(membre([(hx, hy - 60 * f + k * 40 * f), (hx + dr * 90 * f, hy - 95 * f + k * 55 * f), (hx + dr * 165 * f, hy - 70 * f + k * 62 * f)], c, K, 36 * f, st["contour"]))
        return [(1e8, "".join(o))]
