# Calage : une seule ligne d'horizon, une seule loi d'échelle pour tout ce qui pose sur le sol.
#   taille à l'écran = k x (y du pied - horizon),  k = taille réelle / hauteur de l'œil (caméra)
# Aucune taille en pixels n'est saisie à la main.
import math

class Calage:
    def __init__(self, ep, echelle):
        f, e, cam = ep["format"], echelle, ep["camera"]
        self.W, self.H = f["largeur"], f["hauteur"]
        self.horizon = e["horizon_y"]
        self.oeil_m = e["hauteur_oeil_m"]
        m = f["zone_sure"]
        self.sure = (m["gauche"], m["haut"], self.W - m["droite"], self.H - m["bas"])
        self.cam = cam

    def k(self, taille_m): return taille_m / self.oeil_m

    def px_par_m(self, y_pied):
        if y_pied <= self.horizon: raise ValueError(f"pied à y={y_pied} au-dessus de l'horizon ({self.horizon})")
        return (y_pied - self.horizon) / self.oeil_m

    def taille_px(self, y_pied, taille_m): return self.px_par_m(y_pied) * taille_m

    def surplus(self):
        """Rectangle (x0,y0,x1,y1) que le décor doit couvrir pour qu'aucun bord vide n'apparaisse
        au pire cas de la caméra (zoom le plus large, penché au maximum, secousse maximale)."""
        a = math.radians(self.cam["rotation_max_deg"]); z = self.cam["zoom_min"]; s = self.cam["secousse_max_px"]
        hw = (self.W / 2 * math.cos(a) + self.H / 2 * math.sin(a)) / z + s
        hh = (self.W / 2 * math.sin(a) + self.H / 2 * math.cos(a)) / z + s
        cx, cy = self.W / 2, self.H / 2
        return (math.floor(cx - hw), math.floor(cy - hh), math.ceil(cx + hw), math.ceil(cy + hh))

    def verifier(self, boites):
        """boites : [(id, (x0,y0,x1,y1))]. Renvoie la liste des problèmes (vide = calé)."""
        pb = []; x0, y0, x1, y1 = self.sure
        for n, (a, b, c, d) in boites:
            if a < x0 or b < y0 or c > x1 or d > y1:
                pb.append(f"{n} sort de la zone sûre ({a:.0f},{b:.0f})-({c:.0f},{d:.0f})")
        for i, (n1, r1) in enumerate(boites):
            for n2, r2 in boites[i + 1:]:
                w = min(r1[2], r2[2]) - max(r1[0], r2[0]); h = min(r1[3], r2[3]) - max(r1[1], r2[1])
                if w > 0 and h > 0:
                    pb.append(f"{n1} et {n2} se chevauchent ({w:.0f}x{h:.0f} px)")
        return pb
