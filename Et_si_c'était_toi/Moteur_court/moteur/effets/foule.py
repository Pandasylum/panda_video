# foule : groupe d'acteurs qui avance du fond vers l'avant en s'écartant (perspective), jusqu'au changement de plan.
#   {"action":"foule","t":..,"acteur":"gris","nombre":7,"de_y":730,"a_y":1000,"duree_entree":1.0,"etalement":0.19,"decalage_y":35,"pose":"course","vitesse":10}
from moteur.registre import effet
from moteur.base import Effet, lisse, mix
from moteur.scene import dessiner_perso

@effet("foule")
class Foule(Effet):
    def preparer(self, ev, ep):
        ev["_debut"] = ev["_t"]; ev["_fin"] = ep.temps(ev["fin"]) if "fin" in ev else ep.prochain("plan", ev["_t"])
    def monde(self, ev, t, S):
        n = ev["nombre"]; a = lisse((t - ev["_debut"]) / ev.get("duree_entree", 1.0))
        hz = S.calage.horizon; cx = S.ctx.W / 2; out = []
        for k in range(n):
            y = mix(ev["de_y"], ev["a_y"], a) + (k % 2) * ev.get("decalage_y", 0)
            u = (k - (n - 1) / 2) * ev.get("etalement", .19)
            p = {"acteur": ev["acteur"], "x": cx + u * (y - hz), "y": y, "pose": ev.get("pose", "course"), "vitesse": ev.get("vitesse", 10), "k": k}
            out.append((y, dessiner_perso(S, p)[0]))
        return out
