# Composition d'une image au temps t : état (plan, persos, caméra, palette) obtenu en rejouant les événements,
# puis décor + persos + couches d'effets triés par profondeur (y des pieds), caméra, et surcouches écran.
import math, random
from moteur import registre
from moteur.calage import Calage

def fusion(a, b):
    """Copie de a où les clés de b remplacent (récursif pour les sous-dictionnaires)."""
    r = dict(a)
    for k, v in b.items(): r[k] = fusion(r[k], v) if isinstance(v, dict) and isinstance(r.get(k), dict) else v
    return r

class Ctx:
    def __init__(self, ep):
        self.ep = ep; self.d = d = ep.d
        self.style, self.acteurs, self.modeles = d["style"], d["acteurs"], d["modeles"]
        self.plans, self.decors = d["plans"], d["decors"]
        self.W, self.H = d["format"]["largeur"], d["format"]["hauteur"]
        self.calage = None; self.defs = []; self._n = 0; self.avert = set(); self.prefixe = ""
    def uid(self, base):
        self._n += 1; return f"{self.prefixe}{base}{self._n}"

class Etat:
    def __init__(self, ctx, t):
        self.ctx, self.t = ctx, t
        self.plan_nom = self.plan = self.calage = None
        self.persos, self.cam = {}, {}
        self.palette, self.vitesse_decor, self.elimines = 0, 1.0, []

    def entrer_plan(self, nom):
        c = self.ctx
        if nom not in c.plans: raise SystemExit(f"plan inconnu : {nom}")
        p = c.plans[nom]; self.plan_nom, self.plan = nom, p
        self.calage = Calage(c.d, p["echelle"])
        self.persos = {}
        for k, pl in enumerate(p.get("placement", [])):
            i = pl.get("id", pl["acteur"])
            self.persos[i] = {"pose": "debout", "vitesse": 0, "visible": True, "k": k, **pl, "y": pl["pieds_y"]}
        cam = p.get("camera", {})
        self.cam = {"zoom": cam.get("zoom", 1.0), "rot": cam.get("rot", 0.0), "cx": c.W / 2, "cy": c.H / 2, "secousse": 0.0}
        if "palette" in p: self.palette = p["palette"]
        self.vitesse_decor = p.get("vitesse_decor", 1.0)

def taille_m(ctx, p):
    ac = ctx.acteurs[p["acteur"]]
    return p.get("taille_m", ac.get("taille_m", ctx.modeles[ac["modele"]]["taille_m"]))

def dessiner_perso(S, p, **sur):
    """p : dict avec acteur, x, y, pose... ; sur : remplacements (couleur, pose...). Renvoie (svg, boîte)."""
    ctx, t = S.ctx, S.t; p = {**p, **sur}
    ac = ctx.acteurs[p["acteur"]]; mod = ctx.modeles[ac["modele"]]
    fn = registre.trouver(registre.PERSOS, mod["type"], "Perso")
    k = p.get("k", 0); x, y = p["x"], p["y"]
    b = p.get("balance")
    if b: x += b[0] * math.sin(t * b[1] + k * 2)
    if p.get("tremble"): x += p["tremble"] * math.sin(t * 50)
    spec = {**mod, **ac, **p, "phase": t * p.get("vitesse", 0) + k * 1.3}
    h = S.calage.taille_px(y, taille_m(ctx, p))
    return fn(ctx, spec, x, y, h / fn.H0)

def taille_px(S, p): return S.calage.taille_px(p["y"], taille_m(S.ctx, p))

def etat(ctx, t):
    S = Etat(ctx, t)
    for ev in ctx.ep.evenements:
        if ev["_debut"] <= t: ev["_eff"].etat(ev, t, S)
    if S.plan is None: raise SystemExit(f"aucun plan actif à t={t:.2f} (il faut un événement « plan » au début)")
    return S

def camera(S):
    """Transformation de la caméra, centre recadré pour que le décor couvre toujours tout l'écran."""
    c, cal, ctx = S.cam, S.calage, S.ctx; W, H = ctx.W, ctx.H
    z = max(c["zoom"], 1e-3); a = math.radians(c["rot"])
    if z < cal.cam["zoom_min"] - 1e-6 or abs(c["rot"]) > cal.cam["rotation_max_deg"] + 1e-6:
        ctx.avert.add(f"caméra hors limites à t={S.t:.2f} (zoom {z:.2f}, penché {c['rot']:.1f}°)")
    rng = random.Random(round(S.t * 1000)); s = c["secousse"]
    dx, dy = rng.uniform(-s, s), rng.uniform(-s, s)
    hw = (W / 2 * abs(math.cos(a)) + H / 2 * abs(math.sin(a)) + abs(dx)) / z
    hh = (W / 2 * abs(math.sin(a)) + H / 2 * abs(math.cos(a)) + abs(dy)) / z
    X0, Y0, X1, Y1 = cal.surplus()
    cx = min(max(c["cx"], X0 + hw), X1 - hw) if X1 - X0 >= 2 * hw else (X0 + X1) / 2
    cy = min(max(c["cy"], Y0 + hh), Y1 - hh) if Y1 - Y0 >= 2 * hh else (Y0 + Y1) / 2
    return f'translate({W / 2 + dx:.1f} {H / 2 + dy:.1f}) rotate({c["rot"]:.2f}) scale({z:.4f}) translate({-cx:.1f} {-cy:.1f})'

def trame(ctx, w, h, x=0, y=0):
    tr = ctx.style.get("trame")
    if not tr: return ""
    pid = ctx.uid("trame")
    ctx.defs.append(f'<pattern id="{pid}" width="{tr["pas"]}" height="{tr["pas"]}" patternUnits="userSpaceOnUse" patternTransform="rotate({tr["angle"]})">'
                    f'<circle cx="{tr["pas"] / 4}" cy="{tr["pas"] / 4}" r="{tr["rayon"]}" fill="{tr["couleur"]}"/></pattern>')
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#{pid})" opacity="{tr["opacite"]}"/>'

def monde(S, actifs):
    """svg du monde (sans caméra) et infos des persos visibles."""
    ctx = S.ctx; ctx.calage = S.calage
    dspec = ctx.decors[S.plan["decor"]]
    pal = dspec.get("palettes", [])
    if pal: dspec = fusion(dspec, pal[min(S.palette, len(pal) - 1)])
    couches = [(-1e9, 0, registre.trouver(registre.DECORS, dspec["type"], "Décor")(ctx, dspec, S.t * S.vitesse_decor))]
    infos = []
    for i, p in S.persos.items():
        if p["visible"]:
            svg, boite = dessiner_perso(S, p)
            couches.append((p["y"], 1, svg)); infos.append(dict(id=i, boite=boite, x=p["x"], y=p["y"], taille_px=taille_px(S, p), k=S.calage.k(taille_m(ctx, p))))
    for n, ev in enumerate(actifs):
        for y, svg in ev["_eff"].monde(ev, S.t, S): couches.append((y, 2 + n, svg))
    couches.sort(key=lambda c: (c[0], c[1]))
    return "".join(c[2] for c in couches), infos

def image(ctx, t, sans=()):
    """svg complet (W x H) au temps t. sans : actions à ne pas dessiner (ex. pour la couverture)."""
    ctx.defs = []; ctx._n = 0; ctx.prefixe = f"i{round(t * 1000)}_"
    S = etat(ctx, t)
    actifs = [ev for ev in ctx.ep.evenements if ev["_debut"] <= t < ev["_fin"] and ev["_plan"] in (S.plan_nom, None) and ev["action"] not in sans]
    corps, _ = monde(S, actifs)
    ecr = sorted(((getattr(ev["_eff"], "couche", 30), n, ev) for n, ev in enumerate(actifs)), key=lambda c: (c[0], c[1]))
    dessus = "".join(ev["_eff"].ecran(ev, t, S) for _, _, ev in ecr)
    tr = trame(ctx, ctx.W, ctx.H)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{ctx.W}" height="{ctx.H}" viewBox="0 0 {ctx.W} {ctx.H}">'
            f'<defs>{"".join(ctx.defs)}</defs><g transform="{camera(S)}">{corps}</g>{tr}{dessus}</svg>'), S
