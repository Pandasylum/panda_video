# eliminer : un poursuivant arrive, touche la cible, la cible disparaît (disparition au choix), onomatopée, flash,
# zoom sec + secousse sur la cible, la palette du décor peut passer à la suivante.
#   {"action":"eliminer","t":"prise:4","cible":"jaune","par":"gris","entree":"prise:2","approche_s":0.55,
#    "disparition":"confettis","onomatopee":"FSSH !","zoom":1.48,"penche":7,"secousse":34,"flash":0.07,"palette":"suivante", ...}
import math, random
from moteur import registre
from moteur.registre import effet
from moteur.base import Effet, lisse, mix
from moteur.scene import dessiner_perso, taille_px
from moteur.svg import texte

FLICK, ANIM = 0.18, 0.8         # durée du clignotement au contact, puis de la disparition

def etoile(x, y, r, fond, encre, ep):
    p = []
    for i in range(24):
        a = i * math.tau / 24; rr = r if i % 2 == 0 else r * .55
        p.append(f"{x + rr * math.cos(a):.0f},{y + rr * math.sin(a):.0f}")
    return f'<polygon points="{" ".join(p)}" fill="{fond}" stroke="{encre}" stroke-width="{ep}" stroke-linejoin="round"/>'

@effet("eliminer")
class Eliminer(Effet):
    couche = 10
    def preparer(self, ev, ep):
        ap = ev.get("approche_s", .55)
        ev["_debut"] = ep.temps(ev["entree"]) if "entree" in ev else ev["_t"] - ap - 1.2
        ev["_fin"] = ev["_t"] + max(1.0, FLICK + ANIM * 1.15)

    def _cote(self, ev, S, p):
        return ev.get("cote", -1 if p["x"] <= S.ctx.W / 2 else 1)

    def etat(self, ev, t, S):
        p = S.persos.get(ev["cible"]); td = ev["_t"]; d = t - td
        if not p: return
        if t >= td:
            p["visible"] = False
            if ev["cible"] not in S.elimines: S.elimines.append(ev["cible"])
            if ev.get("palette") == "suivante": S.palette += 1
        if S.plan_nom == ev["_plan"] and -0.2 <= d < 0.75:
            f = lisse((d + .2) / .2) * (1 - lisse((d - .5) / .25)); c = S.cam
            if ev.get("zoom"):
                h = taille_px(S, p)
                c["zoom"] = mix(c["zoom"], ev["zoom"], f)
                c["cx"], c["cy"] = mix(c["cx"], p["x"], f), mix(c["cy"], p["y"] - .55 * h, f)
            c["rot"] += -self._cote(ev, S, p) * ev.get("penche", 0) * f
            if 0 <= d < .35: c["secousse"] = max(c["secousse"], ev.get("secousse", 0) * (1 - d / .35))

    def monde(self, ev, t, S):
        p = S.persos.get(ev["cible"])
        if not p: return []
        ctx = S.ctx; W = ctx.W; td = ev["_t"]; d = t - td; ap = ev.get("approche_s", .55)
        side = self._cote(ev, S, p); hv = taille_px(S, p); out = []
        # poursuivant : entre par le bord, attend, fonce sur la cible, repart
        wait = lisse((t - ev["_debut"]) / 1.2); u = lisse((t - (td - ap)) / ap)
        sx = -.2 * W if side < 0 else 1.2 * W; wx = .05 * W if side < 0 else .95 * W
        ex = p["x"] + side * .41 * hv
        gx = mix(mix(sx, wx, wait), ex, u)
        gy = p["y"] - .5 * hv + .44 * hv * u - (1 - wait) * .46 * hv
        if t > td + .5: gx = mix(ex, sx, lisse((t - td - .5) / .5))
        g = {"acteur": ev["par"], "x": gx, "y": gy, "pose": "bras_tendus", "sens": -side, "vitesse": ev.get("vitesse", 13), "k": 2}
        out.append((gy, dessiner_perso(S, g)[0]))
        # disparition de la cible
        if d >= 0:
            gris = ctx.acteurs[ev["par"]]["couleur"]
            if d < FLICK:
                coul = gris if int(d * 30) % 2 else ctx.acteurs[p["acteur"]]["couleur"]
                out.append((p["y"], dessiner_perso(S, p, couleur=coul, pose="peur", x=p["x"] + (15 if int(d * 60) % 2 else -15))[0]))
            else:
                q = (d - FLICK) / ANIM
                if q < 1.15:
                    fn = registre.trouver(registre.DISPARITIONS, ev.get("disparition", "flaque"), "Disparition")
                    out.append((p["y"], fn(S, {**p, "couleur": gris}, q, d, ev, random.Random(ev["cible"]))))
        return out

    def ecran(self, ev, t, S):
        p = S.persos.get(ev["cible"]); d = t - ev["_t"]
        if not p or d < 0: return ""
        ctx = S.ctx; st = ctx.style; o = []
        on = st.get("onomatopee", {})
        if ev.get("onomatopee") and d < on.get("duree", .6):
            k = 1 + .6 * max(0, 1 - d / .12); x0, _, x1, _ = S.calage.sure
            x = (x0 + x1) / 2 - self._cote(ev, S, p) * on.get("ecart_x", 216)
            coul = ctx.acteurs[p["acteur"]]["couleur"]
            o.append(f'<g transform="translate({x:.0f} {on.get("y", 740)}) scale({k:.2f})">{etoile(0, -50, on.get("rayon", 230), coul, st["encre"], 10)}'
                     f'{texte(0, 0, ev["onomatopee"], on.get("taille", 150), st["blanc"], st["encre"], st["police"], -12, 22, largeur_max=on.get("rayon", 230) * 2.2)}</g>')
        if d < ev.get("flash", 0):
            o.append(f'<rect width="{ctx.W}" height="{ctx.H}" fill="{st["blanc"]}" opacity=".75"/>')
        return "".join(o)
