# trappe : une dalle de la grille du plan (plan["grille"]) qui clignote en rouge, s'ouvre, laisse tomber son perso dans une lave
# rose fluo (aucun gore : le perso rapetisse, tourne et se fond dans la lave, anneau + gouttes roses), et reste ouverte.
# La chute démarre pile à "t" (début du mot prononcé) ; la dalle s'ouvre juste avant, clignote avant.
#   {"action":"trappe","t":2.616,"case":[2,0],"perso":"mars","texte":"MARS","couleur":"#1fe0c8"}
#   options : "clignote":{"debut":..,"fin":..,"periode":0.14}  (défaut : de t-0.55 à t-0.12)
#             "tremble":[[debut,fin,amplitude_px],...]           (dalle ET perso ; défaut : pendant le clignotement)
# trappe_survie : même dalle, mais elle ne s'ouvre pas : à "t" le perso est sauvé (calme, étoiles, halo qui reste).
# Réglages (couleurs, tailles) : style["trappe"] du fichier d'épisode. Grille : plan["grille"] = {x0,y0,w,h,ecart_x,ecart_y}.
import math, random
from moteur.registre import effet
from moteur.base import Effet, lisse, melange
from moteur.scene import dessiner_perso
from moteur.svg import texte, rect, trait

PROFONDEUR = -1e7            # les dalles sont posées sous tous les persos

def case(g, c, r):
    x0 = g["x0"] + c * (g["w"] + g["ecart_x"]); y0 = g["y0"] + r * (g["h"] + g["ecart_y"])
    return x0, y0, x0 + g["w"], y0 + g["h"]

def _corps(tp, r, coul, txt, K, B, police):
    """La dalle fermée (tranche, face, biseau, hachures, joint central, mois écrit en gros)."""
    x0, y0, x1, y1 = r; w, h = x1 - x0, y1 - y0; e = tp["dalle"]["epaisseur"]; ct = tp["dalle"]["contour"]
    o = [rect(x0, y0 + e, w, h, melange(coul, K, .38), K, ct),
         rect(x0, y0, w, h, coul, K, ct),
         rect(x0 + 12, y0 + 12, w - 24, h - 24, "none", B, 4, 'opacity=".45"'),
         trait([((x0 + x1) / 2, y0 + 10), ((x0 + x1) / 2, y1 - 10)], K, 4, 'opacity=".3"')]
    for i in range(5): o.append(trait([(x1 - 18 - i * 16, y1 - 8), (x1 - 8, y1 - 18 - i * 16)], K, 4, 'opacity=".35"'))
    t = tp["texte"]; m = w - 2 * t["marge"]; taille = min(t["taille"], m / (.52 * len(txt)))
    o.append(texte((x0 + x1) / 2, y0 + 6 + (t["bande"] - 6) / 2 + .36 * taille, txt, taille, B, K, police, 0, 10, largeur_max=m))
    return "".join(o)

def _portes(ctx, r, u, corps, K):
    """Deux battants charnière sur les bords extérieurs, qui se replient (vus de dessus : ils rétrécissent) et s'assombrissent."""
    x0, y0, x1, y1 = r; cx = (x0 + x1) / 2; sx = max(.03, 1 - u); o = []
    for hx, a, b in ((x0, x0 - 30, cx), (x1, cx, x1 + 30)):
        cid = ctx.uid("porte")
        ctx.defs.append(f'<clipPath id="{cid}"><rect x="{a}" y="{y0 - 40}" width="{b - a}" height="{y1 - y0 + 90}"/></clipPath>')
        o.append(f'<g transform="translate({hx} 0) scale({sx:.3f} 1) translate({-hx} 0)"><g clip-path="url(#{cid})">{corps}'
                 f'<rect x="{a}" y="{y0 - 40}" width="{b - a}" height="{y1 - y0 + 90}" fill="{K}" opacity="{.5 * u:.2f}"/></g></g>')
    return "".join(o)

def _lave(ctx, tp, r, t, K):
    x0, y0, x1, y1 = r; w, h = x1 - x0, y1 - y0; L = tp["lave"]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    gid = ctx.uid("lave")
    ctx.defs.append(f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{w * .75}" gradientUnits="userSpaceOnUse">'
                    f'<stop offset="0" stop-color="{L["coeur"]}"/><stop offset=".45" stop-color="{L["clair"]}"/><stop offset="1" stop-color="{L["fond"]}"/></radialGradient>')
    o = [rect(x0 + 6, y0 + 6, w - 12, h - 12, f"url(#{gid})")]
    for i in range(4):                                                   # vagues qui roulent
        yy = y0 + 40 + i * (h - 70) / 3
        pts = [(x, yy + 7 * math.sin(x * .05 + t * 5 + i * 1.7)) for x in range(int(x0 + 10), int(x1 - 9), 12)]
        o.append(trait(pts, L["coeur"], 7, 'opacity=".55"'))
    o.append(rect(x0 + 6, y0 + 6, w - 12, 26, K, extra='opacity=".45"'))  # paroi du fond, dans l'ombre
    o.append(rect(x0 + 6, y0 + 6, 12, h - 12, K, extra='opacity=".22"'))
    o.append(rect(x0, y0, w, h, "none", K, tp["dalle"]["contour"]))
    return "".join(o)

def _bulles(tp, r, t, graine, K):
    x0, y0, x1, y1 = r; L = tp["lave"]; o = []
    for k in range(6):
        rng = random.Random(graine * 10 + k); per = .9 + rng.random() * .8
        ph = (t / per + rng.random()) % 1; bx = x0 + 30 + rng.random() * (x1 - x0 - 60); by = y1 - 24 - ph * (y1 - y0 - 70)
        rr = (6 + rng.random() * 8) * (1 + (.5 if ph > .9 else 0))
        o.append(f'<circle cx="{bx:.0f}" cy="{by:.0f}" r="{rr:.1f}" fill="{L["coeur"]}" stroke="{K}" stroke-width="4" opacity="{.95 if ph < .9 else .5}"/>')
    return "".join(o)

def _halo(tp, r, t, force):
    x0, y0, x1, y1 = r; c = tp["lave"]["fond"]; pul = .75 + .25 * math.sin(t * 7); o = []
    for lw, op in ((10, .55), (22, .32), (36, .18)):
        o.append(rect(x0, y0, x1 - x0, y1 - y0, "none", c, lw, f'opacity="{op * pul * force:.2f}"'))
    return "".join(o)

@effet("trappe")
class Trappe(Effet):
    calage = True          # visible aussi sur la planche de calage
    survit = False

    def preparer(self, ev, ep):
        T = ev["_t"]; cl = ev.get("clignote", {})
        ac = ep.d["acteurs"].get(ev["perso"], {})
        if ev.get("case") == "auto": ev["case"] = ep.d["plans"][ev["_plan"]]["grille"]["cases"][ev["perso"]]   # dalle de ce perso (plan.grille.cases)
        if "couleur_tuile" in ac: ev["couleur"] = ac["couleur_tuile"]                                         # dalle de la couleur du perso
        ev.setdefault("texte", str(ac.get("nom", ev["perso"])).upper())
        ev["_debut"] = ep.temps(ev["entree"]) if "entree" in ev else 0.0
        ev["_fin"] = ep.duree + 1.0
        deb = ep.temps(cl["debut"]) if "debut" in cl else T - .55
        fin = ep.temps(cl["fin"]) if "fin" in cl else T - .12
        ev["_cl"] = (deb, fin, cl.get("periode", .14))
        tr = ev.get("tremble")
        ev["_tr"] = [(ep.temps(a), ep.temps(b), amp) for a, b, amp in tr] if tr is not None else [(deb, T, 6)]

    def _rect(self, ev, S):
        c, r = ev["case"]; return case(S.plan["grille"], c, r)

    def zones(self, ev, S):
        """[(groupe, nom, boîte)] pour le contrôle de calage : le texte du mois (avec les persos), la dalle (avec les dalles)."""
        x0, y0, x1, y1 = self._rect(ev, S); tp = S.ctx.style["trappe"]; t = tp["texte"]; txt = ev["texte"]
        taille = min(t["taille"], (x1 - x0 - 2 * t["marge"]) / (.52 * len(txt))); lg = .52 * taille * len(txt) / 2
        cy = y0 + 6 + (t["bande"] - 6) / 2
        return [("objet", f"texte {txt}", ((x0 + x1) / 2 - lg, cy - .5 * t["bande"] * .9, (x0 + x1) / 2 + lg, cy + .5 * t["bande"] * .9)),
                ("dalle", f"dalle {txt}", (x0, y0, x1, y1 + tp["dalle"]["epaisseur"]))]

    def etat(self, ev, t, S):
        p = S.persos.get(ev["perso"])
        if not p or S.plan_nom != ev["_plan"]: return
        for a, b, amp in ev["_tr"]:
            if a <= t < b: p["tremble"] = amp
        if t >= ev["_t"]:
            if self.survit: p["pose"], p["tremble"], p["balance"] = "debout", 0, None
            else: p["visible"] = False

    def monde(self, ev, t, S):
        ctx = S.ctx; st = ctx.style; K, B, police = st["encre"], st["blanc"], st["police"]; tp = st["trappe"]; L = tp["lave"]
        r0 = self._rect(ev, S); T = ev["_t"]; d = t - T
        amp = max([m for a, b, m in ev["_tr"] if a <= t < b] + [0])
        rng = random.Random(round(t * 1000) + ev["_i"])
        dx, dy = (rng.uniform(-amp, amp) * .6, rng.uniform(-amp, amp) * .6) if amp else (0, 0)
        x0, y0, x1, y1 = (r0[0] + dx, r0[1] + dy, r0[2] + dx, r0[3] + dy); r = (x0, y0, x1, y1)
        deb, fin, per = ev["_cl"]
        rouge = deb <= t < fin and int((t - deb) / (per / 2)) % 2 == 0
        u = 0.0 if self.survit else lisse((t - (T - .14)) / .24)
        coul = tp["alerte"] if rouge else ev["couleur"]
        out = []
        tuile = []
        if u > 0:
            tuile.append(_halo(tp, r, t, 1.0))
            tuile.append(_lave(ctx, tp, r, t, K))
        if u < 1:
            corps = _corps(tp, r, coul, ev["texte"], K, B, police)
            tuile.append(corps if u <= 0 else _portes(ctx, r, u, corps, K))
        if self.survit and d >= 0:
            tuile.append(rect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12 + tp["dalle"]["epaisseur"], "none", tp["survie"]["halo"], 12,
                              f'opacity="{.7 + .3 * math.sin(t * 8):.2f}"'))
        out.append((PROFONDEUR, "".join(tuile)))

        hautes = []
        p = S.persos.get(ev["perso"])
        if not self.survit and d >= 0 and p:
            dur = tp["chute"]["duree"]
            if u > 0 and d < dur + .05:
                px, py = p["x"], p["y"]; side = -1 if ev["case"][0] == 0 else 1
                base = dessiner_perso(S, {**p, "tremble": 0, "balance": None, "pose": "peur", "vitesse": 22})[0]
                dec = tp["chute"]["gravite"] * d * d / 2; sc = 1 - .62 * lisse(d / dur); ang = side * 38 * lisse(d / (dur * .9))
                cid = ctx.uid("trou")
                ctx.defs.append(f'<clipPath id="{cid}"><rect x="{x0 + 6}" y="{y0 + 6}" width="{x1 - x0 - 12}" height="{y1 - y0 - 12}"/></clipPath>')
                fondu = rect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12, L["fond"], extra='opacity="%.2f"' % (lisse((d - .10) / .3) * .92))
                hautes.append(f'<g clip-path="url(#{cid})"><g transform="translate({px + dx:.1f} {py + dy + dec:.1f}) rotate({ang:.1f}) scale({sc:.3f}) translate({-px:.1f} {-py:.1f})">{base}</g>'
                              f'{fondu}{_bulles(tp, r, t, ev["_i"], K)}</g>')
            elif u > 0:
                hautes.append(_bulles(tp, r, t, ev["_i"], K))
            q = (d - .30) / .55                                           # anneau et gouttes quand il touche la lave
            if 0 <= q < 1:
                cx, cy = (x0 + x1) / 2, y0 + (y1 - y0) * .62; rr = 20 + 110 * q
                hautes.append(f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="{rr:.0f}" ry="{rr * .55:.0f}" fill="none" stroke="{L["coeur"]}" stroke-width="{2 + 8 * (1 - q):.1f}" opacity="{1 - q:.2f}"/>')
                g = random.Random(ev["_i"])
                for k in range(7):
                    a = g.uniform(0, math.tau); vx, vy = math.cos(a) * g.uniform(.5, 1), g.uniform(.8, 1.5)
                    hautes.append(f'<circle cx="{cx + vx * q * 80:.0f}" cy="{cy - (vy * q - 1.6 * q * q) * 90:.0f}" r="{9 * (1 - q * .5):.1f}" fill="{L["clair"]}" stroke="{K}" stroke-width="4"/>')
        elif not self.survit and d < 0 and u > 0:
            hautes.append(_bulles(tp, r, t, ev["_i"], K))
        if self.survit and 0 <= d < 1.2 and p:                              # étoiles autour du survivant
            q = d / 1.2; sv = tp["survie"]; cx, cy = p["x"], p["y"] - 90
            for k in range(8):
                a = k * math.tau / 8 + .3; R = 150 * (.35 + q); sx, sy = cx + R * math.cos(a), cy + R * .8 * math.sin(a); s = 24 * (1 - q * .6)
                pts = [(sx, sy - s), (sx + s * .3, sy - s * .3), (sx + s, sy), (sx + s * .3, sy + s * .3), (sx, sy + s), (sx - s * .3, sy + s * .3), (sx - s, sy), (sx - s * .3, sy - s * .3)]
                hautes.append(f'<polygon points="{" ".join(f"{a_:.0f},{b_:.0f}" for a_, b_ in pts)}" fill="{sv["etoiles"]}" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>')
        if hautes: out.append((r0[3] + 1, "".join(hautes)))
        return out


@effet("trappe_survie")
class TrappeSurvie(Trappe):
    survit = True
