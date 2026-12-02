# plan : change de plan (décor, échelle, placement, caméra de base).   {"action":"plan","t":...,"plan":"nom"}
# pose : change pose / agitation de persos.   {"action":"pose","cibles":[...]|"tous","pose":"peur","balance":[amp,freq],"tremble":px,"vitesse":v}
# deplacer : déplace au sol (la taille suit le calage).   {"action":"deplacer","cibles":[...],"t":..,"fin":..,"vers":{"x":..,"pieds_y":..} | "decalage":{"x":..,"pieds_y":..}}
# palette : choisit la palette du décor.   {"action":"palette","index":n}
from moteur.registre import effet
from moteur.base import Effet, cibles, lisse, mix

@effet("plan")
class Plan(Effet):
    def preparer(self, ev, ep):
        ev["_debut"] = ev["_t"]; ev["_fin"] = ep.prochain("plan", ev["_t"])
    def etat(self, ev, t, S): S.entrer_plan(ev["plan"])

CHAMPS = ("pose", "balance", "tremble", "vitesse", "sens", "yeux_vides")

@effet("pose")
class Pose(Effet):
    def etat(self, ev, t, S):
        for c in cibles(ev, S):
            if c in S.persos:
                for k in CHAMPS:
                    if k in ev: S.persos[c][k] = ev[k]

@effet("deplacer")
class Deplacer(Effet):
    duree = 1.0
    def etat(self, ev, t, S):
        u = lisse((t - ev["_debut"]) / max(1e-6, ev["_fin"] - ev["_debut"]))
        for c in cibles(ev, S):
            p = S.persos.get(c)
            if not p: continue
            x0, y0 = p["x"], p["y"]
            dec = ev.get("decalage", {}); v = ev.get("vers", {})
            x1 = v.get("x", x0 + dec.get("x", 0)); y1 = v.get("pieds_y", y0 + dec.get("pieds_y", 0))
            p["x"], p["y"] = mix(x0, x1, u), mix(y0, y1, u)
            for k in CHAMPS:
                if k in ev: p[k] = ev[k]

@effet("palette")
class Palette(Effet):
    def etat(self, ev, t, S): S.palette = ev["index"]
