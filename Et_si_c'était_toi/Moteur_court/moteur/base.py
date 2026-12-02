# Outils communs aux effets. Un effet = une classe inscrite avec @effet("nom") dans moteur/effets/.
# Le moteur appelle, pour chaque événement du fichier d'épisode :
#   preparer(ev, ep)    une fois : fixe ev["_debut"] et ev["_fin"] (temps déjà résolus en secondes)
#   etat(ev, t, S)      à chaque image si t >= _debut : modifie l'état (persos, caméra, palette...) ; peut durer après _fin
#   monde(ev, t, S)     si _debut <= t < _fin et même plan : [(profondeur y, svg)] dessinés sous la caméra
#   ecran(ev, t, S)     idem : svg dessiné par-dessus, hors caméra (textes, flash)

def borne(x): return max(0.0, min(1.0, x))
def lisse(x): x = borne(x); return x * x * (3 - 2 * x)
def mix(a, b, u): return a + (b - a) * u

def melange(c1, c2, u):
    """Mélange deux couleurs #rrggbb (u=0 -> c1, u=1 -> c2)."""
    p = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(mix(a, b, u)):02x}" for a, b in zip(p(c1), p(c2)))

class Effet:
    duree = 0.0
    def preparer(self, ev, ep):
        ev["_debut"] = ev["_t"]
        ev["_fin"] = ep.temps(ev["fin"]) if "fin" in ev else ev["_t"] + ev.get("duree", self.duree)
    def etat(self, ev, t, S): pass
    def monde(self, ev, t, S): return []
    def ecran(self, ev, t, S): return ""

def cibles(ev, S):
    c = ev.get("cibles", ev.get("cible"))
    if c in (None, "tous"): return list(S.persos)
    return [c] if isinstance(c, str) else list(c)
