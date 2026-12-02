# Épisode « 3 mini-jeux » : score possible, cartes d'intro, portes, étoile entre les bombes, tableau des titres.
# Réglages (couleurs) : style["mini_jeux"]. Les dalles du jeu 1 sont les effets "trappe" / "trappe_survie" (trappe.py, "case": "auto").
#   score    {"t","fin","jeu":1|2|3|4}   3 pastilles « 1 PT / 2 PTS / 3 PTS » + « SCORE POSSIBLE n / 6 » (jeu 4 : « TON SCORE : ? / 6 »)
#   cartes   {"t","fin","cartes":[{"texte","points","icone":"dalles|portes|etoile","t":..}],"total":{"t"},"titre":{"t"}}
#   portes   {"t","fin","portes":["porte1",..],"gagnant":"$gagnant_porte","ordre":["$elimine1_porte",..],
#             "pointe":[t1,t2,t3] (une porte s'allume à chaque mot),"ouvertures":[t pour ordre[0], ordre[1], gagnant]}
#   defile   {"t","fin","go":t,"passage":t,"vitesse":[lent,vite]}  bombes qui défilent ; l'étoile traverse le cadre à "passage"
#   titres   {"t","fin","liste":[[0,"POISSE LÉGENDAIRE"],..],"balayage":t}  tableau des titres, puis un projecteur qui les parcourt
import math, random
from moteur.registre import effet
from moteur.base import Effet, lisse, borne, melange
from moteur.effets.textes import pop
from moteur.svg import texte, rect, poly, trait

PROF = -1e7 + 1          # au-dessus de l'arène, sous les persos

def etoile_pts(cx, cy, R, r, rot=0.0):
    return [(cx + (R if k % 2 == 0 else r) * math.cos(rot + k * math.pi / 5 - math.pi / 2),
             cy + (R if k % 2 == 0 else r) * math.sin(rot + k * math.pi / 5 - math.pi / 2)) for k in range(10)]

def etoile(cx, cy, R, K, fond="#ffe14d", rot=0.0, ep=10):
    return poly(etoile_pts(cx, cy, R, R * .45, rot), fond, K, ep)

def bombe(cx, cy, R, K, coul, t, k):
    sp = R * .32 * (1 + .3 * math.sin(t * 30 + k))
    o = [trait([(cx + R * .3, cy - R * .8), (cx + R * .5, cy - R * 1.12), (cx + R * .85, cy - R * 1.2)], K, 11),
         etoile(cx + R * .9, cy - R * 1.22, sp * 1.6, K, "#ff9f1c", t * 9 + k, 6),
         etoile(cx + R * .9, cy - R * 1.22, sp * .8, K, "#fff3a0", -t * 7, 3),
         rect(cx - R * .3, cy - R * 1.05, R * .6, R * .3, "#9a93a8", K, 8, 'rx="6"'),
         f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{R:.1f}" fill="{coul}" stroke="{K}" stroke-width="11"/>',
         f'<ellipse cx="{cx - R * .38:.1f}" cy="{cy - R * .4:.1f}" rx="{R * .2:.1f}" ry="{R * .13:.1f}" transform="rotate(-35 {cx - R * .38:.1f} {cy - R * .4:.1f})" fill="#fff" opacity=".4"/>']
    for sx in (-1, 1):
        ex, ey = cx + sx * R * .36, cy - R * .05
        o += [f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="{R * .24:.1f}" fill="#fff" stroke="{K}" stroke-width="6"/>',
              f'<circle cx="{ex - sx * R * .04:.1f}" cy="{ey + R * .04:.1f}" r="{R * .1:.1f}" fill="{K}"/>',
              trait([(ex - sx * R * .3, ey - R * .38 + sx * R * .1), (ex + sx * R * .22, ey - R * .24 - sx * R * .1)], K, 9)]
    o.append(trait([(cx - R * .3, cy + R * .45), (cx - R * .1, cy + R * .35), (cx + R * .1, cy + R * .45), (cx + R * .3, cy + R * .35)], "#fff", 8))
    return "".join(o)

def plaque(x, y, w, h, fond, K, ep=10):
    return rect(x, y, w, h, fond, K, ep, 'rx="22"')

# ---------------------------------------------------------------- score possible
@effet("score")
class Score(Effet):
    couche = 30
    def ecran(self, ev, t, S):
        st = S.ctx.style; m = st["mini_jeux"]; K = st["encre"]; x0, _, x1, _ = S.calage.sure; cx = (x0 + x1) / 2
        j = ev["jeu"]; o = []
        for i, lab in enumerate(("1 PT", "2 PTS", "3 PTS"), 1):
            x = cx + (i - 2) * 215; actif = i == j; fait = i < j or j == 4
            k = pop(t, ev["_t"], .22, .15) if actif else 1.0
            fond = m["pastille_actif"] if actif else m["pastille_fait"] if fait else m["pastille_off"]
            o.append(f'<g transform="translate({x:.0f} 265) scale({k:.3f})">' + plaque(-95, -36, 190, 72, fond, K, 9)
                     + texte(0, 22, ("✓ " if fait else "") + lab, 58, "#fff", K, st["police"], 0, 10) + '</g>')
        msg = "TON SCORE : ? / 6" if j == 4 else f"SCORE POSSIBLE : {(1, 3, 6)[j - 1]} / 6"
        o.append(texte(cx, 352, msg, 50, m["pastille_actif"], K, st["police"], 0, 12))
        return "".join(o)

# ---------------------------------------------------------------- cartes d'intro
def icone(nom, x, y, K, m):
    o = []
    if nom == "dalles":
        for i, c in enumerate(m["dalles"]): o.append(rect(x + (i % 2) * 70, y + (i // 2) * 70, 62, 62, c, K, 6, 'rx="8"'))
    elif nom == "portes":
        for i, c in enumerate(m["portes"]): o.append(rect(x + i * 50, y + 8, 44, 118, c, K, 6, 'rx="8"') + f'<circle cx="{x + i * 50 + 34}" cy="{y + 70}" r="5" fill="#ffe14d"/>')
    else:
        o.append(bombe(x + 38, y + 92, 38, K, m["bombes"][0], 0.3, 1)); o.append(etoile(x + 108, y + 70, 40, K, "#ffe14d", .2, 7))
    return "".join(o)

@effet("cartes")
class Cartes(Effet):
    couche = 10
    def preparer(self, ev, ep):
        super().preparer(ev, ep)
        for c in ev["cartes"]: c["_t"] = ep.temps(c["t"])
        ev["_tot"] = ep.temps(ev["total"]["t"]); ev["_ti"] = ep.temps(ev["titre"]["t"])
    def ecran(self, ev, t, S):
        st = S.ctx.style; m = st["mini_jeux"]; K = st["encre"]; P = st["police"]; o = []
        for i, c in enumerate(ev["cartes"]):
            if t < c["_t"]: continue
            k = pop(t, c["_t"], .2, .16); y = 630 + i * 210
            o.append(f'<g transform="translate(495 {y + 95}) scale({k:.3f}) translate(-495 {-(y + 95)})">'
                     + rect(88, y + 12, 830, 180, K, extra='opacity=".35" rx="22"') + plaque(75, y, 830, 180, m["cartes"][i], K, 12)
                     + icone(c["icone"], 110, y + 22, K, m)
                     + texte(300, y + 108, c["texte"], 84, "#fff", K, P, 0, 14, "start", 390)
                     + plaque(710, y + 38, 180, 104, K, "#fff", 6) + texte(800, y + 108, c["points"], 62, m["pastille_actif"], K, P, 0, 0) + '</g>')
        if t >= ev["_tot"]:
            o.append(f'<g transform="translate(495 1320) scale({pop(t, ev["_tot"], .25, .18):.3f})">' + plaque(-420, -50, 840, 100, K, m["pastille_actif"], 10)
                     + texte(0, 28, "TOTAL : 6 POINTS", 78, m["pastille_actif"], K, P, 0, 0) + '</g>')
        if t >= ev["_ti"]:
            o.append(f'<g transform="translate(495 1435) scale({pop(t, ev["_ti"], .25, .18):.3f})">' + plaque(-420, -42, 840, 84, "#fff", K, 10)
                     + texte(0, 24, "TON TITRE : ???", 66, K, "#fff", P, 0, 0) + '</g>')
        return "".join(o)

# ---------------------------------------------------------------- jeu 2 : les portes
X0P, Y0P, WP, HP, GAP = 70, 700, 250, 520, 50

def _interieur_gagnant(ctx, x0, y0, w, h, K, t, d):
    gid = ctx.uid("tresor"); cx, cy = x0 + w / 2, y0 + h * .72
    ctx.defs.append(f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{h * .8}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff9d00"/></radialGradient>')
    cid = ctx.uid("piece")
    ctx.defs.append(f'<clipPath id="{cid}"><rect x="{x0}" y="{y0}" width="{w}" height="{h}"/></clipPath>')
    o = [rect(x0, y0, w, h, f"url(#{gid})"), f'<g clip-path="url(#{cid})">']
    for i in range(9):
        a = -math.pi / 2 + (i - 4) * .26 + .05 * math.sin(t * 3)
        o.append(poly([(cx, cy), (cx + 700 * math.cos(a - .05), cy + 700 * math.sin(a - .05)), (cx + 700 * math.cos(a + .05), cy + 700 * math.sin(a + .05))], "#fff", K, 0, 'opacity=".45"'))
    o.append("</g>")
    k = 1 + .25 * max(0, 1 - d / .2); by = y0 + h - 70
    o.append(f'<g transform="translate({cx:.0f} {by}) scale({k:.3f}) translate({-cx:.0f} {-by})">'
             + rect(cx - 82, y0 + h - 160, 164, 100, "#c9722b", K, 9, 'rx="10"') + rect(cx - 90, y0 + h - 205, 180, 58, "#e08a3a", K, 9, 'rx="22"')
             + rect(cx - 82, y0 + h - 130, 164, 20, "#ffd23f", K, 6) + rect(cx - 16, y0 + h - 148, 32, 38, "#ffd23f", K, 6, 'rx="6"') + '</g>')
    for dx, dy in ((-96, -34), (94, -36), (-52, -22), (54, -20)):
        o.append(f'<circle cx="{cx + dx:.0f}" cy="{y0 + h + dy:.0f}" r="24" fill="#ffe14d" stroke="{K}" stroke-width="7"/>')
    for j in range(6):
        a = j * 1.1 + t * 2; r = 60 + 25 * (j % 3); s = 14 * (.5 + .5 * math.sin(t * 9 + j * 2))
        o.append(etoile(cx + r * math.cos(a), y0 + h * .42 + r * math.sin(a) * .9, s + 6, K, "#fff", 0, 4))
    return "".join(o)

def _interieur_vide(x0, y0, w, h, K, t, d):
    o = [rect(x0, y0, w, h, "#1a0f2e")]
    for i in range(4): o.append(trait([(x0, y0), (x0 + 40 + i * 45, y0 + 30 + i * 22)], "#cfc7e6", 3, 'opacity=".55"'))
    for i in range(3): o.append(f'<path d="M{x0 + 40 + i * 40} {y0 + 30 + i * 22 * .6:.0f} Q{x0 + 20 + i * 24} {y0 + 24 + i * 34} {x0 + 4} {y0 + 70 + i * 40}" fill="none" stroke="#cfc7e6" stroke-width="3" opacity=".55"/>')
    q = borne(d / .8); cx, cy = x0 + w / 2, y0 + h - 110
    for dx, dy, r in ((-40, 10, 40), (10, -6, 54), (50, 14, 36), (-8, 22, 46)):
        o.append(f'<circle cx="{cx + dx * (1 + .5 * q):.0f}" cy="{cy + dy - 24 * q:.0f}" r="{r * (.7 + .4 * q):.0f}" fill="#b9b3cc" stroke="{K}" stroke-width="7" opacity="{1 - .45 * q:.2f}"/>')
    for sx in (-1, 1): o.append(f'<circle cx="{cx + sx * 18:.0f}" cy="{cy - 6:.0f}" r="10" fill="#fff" stroke="{K}" stroke-width="4"/><circle cx="{cx + sx * 18:.0f}" cy="{cy - 4:.0f}" r="4" fill="{K}"/>')
    return "".join(o)

@effet("portes")
class Portes(Effet):
    def preparer(self, ev, ep):
        super().preparer(ev, ep)
        ev["_pointe"] = [ep.temps(x) for x in ev["pointe"]]
        o = [ep.temps(x) for x in ev["ouvertures"]]; ids = list(ev["ordre"]) + [ev["gagnant"]]
        ev["_ouv"] = dict(zip(ids, o)); ev["_sortie"] = min(o)

    def monde(self, ev, t, S):
        ctx = S.ctx; st = ctx.style; m = st["mini_jeux"]; K, P = st["encre"], st["police"]; out = []; actif = None
        for i, a in enumerate(ev["_pointe"]):
            b = ev["_pointe"][i + 1] if i + 1 < len(ev["_pointe"]) else ev["_sortie"]
            if a <= t < b: actif = (i, a)
        for k, pid in enumerate(ev["portes"]):
            x0 = X0P + k * (WP + GAP); y0 = Y0P; d = t - ev["_ouv"][pid]; u = lisse(d / .28) if d >= 0 else 0.0
            o = [rect(x0 + 18, y0 + 24, WP, HP, K, extra='opacity=".35"'), rect(x0 - 16, y0 - 16, WP + 32, HP + 32, "#3b1f6e", K, 10, 'rx="14"')]
            if u > 0: o.append(_interieur_gagnant(ctx, x0, y0, WP, HP, K, t, d) if pid == ev["gagnant"] else _interieur_vide(x0, y0, WP, HP, K, t, d))
            if u < 1:
                sx = max(.04, 1 - .96 * u); c = m["portes"][k % len(m["portes"])]
                feuille = (rect(x0, y0, WP, HP, melange(c, K, .25 * u), K, 10, 'rx="10"')
                           + rect(x0 + 28, y0 + 34, WP - 56, 190, "none", K, 6, 'rx="8" opacity=".5"') + rect(x0 + 28, y0 + 262, WP - 56, 200, "none", K, 6, 'rx="8" opacity=".5"')
                           + f'<circle cx="{x0 + WP - 40}" cy="{y0 + HP * .52:.0f}" r="15" fill="#ffd23f" stroke="{K}" stroke-width="6"/>')
                o.append(f'<g transform="translate({x0} 0) scale({sx:.3f} 1) translate({-x0} 0)">{feuille}</g>')
            on = bool(actif) and actif[0] == k and d < 0
            if on: o.append(rect(x0 - 26, y0 - 26, WP + 52, HP + 52, "none", m["pastille_actif"], 14, f'rx="18" opacity="{.7 + .3 * math.sin(t * 25):.2f}"'))
            px, py = x0 + WP / 2, y0 - 70
            o.append(f'<g transform="translate({px} {py}) scale({pop(t, actif[1], .45, .2) if on else 1.0:.3f})"><circle r="52" fill="{m["pastille_actif"] if on else "#fff"}" stroke="{K}" stroke-width="10"/>'
                     + texte(0, 26, str(k + 1), 76, K, "#fff", P, 0, 0) + '</g>')
            if on:
                b = 10 * math.sin(t * 20)
                o.append(poly([(px - 26, py - 112 - b), (px + 26, py - 112 - b), (px, py - 72 - b)], m["pastille_actif"], K, 8))
            out.append((PROF, "".join(o)))
        return out

# ---------------------------------------------------------------- jeu 3 : l'étoile entre les bombes
BY = 960

@effet("defile")
class Defile(Effet):
    couche = 10
    def preparer(self, ev, ep):
        super().preparer(ev, ep)
        ev["_go"] = ep.temps(ev["go"]); ev["_tc"] = ep.temps(ev["passage"]); v0, v1 = ev["vitesse"]
        ev["_v"] = (v0, v1); sp = ev.get("pas", 380)
        smax = self._s(ev, ep.duree) + 1300; ps = 495 + self._s(ev, ev["_tc"])
        ev["_etoile"] = ps
        ev["_bombes"] = [p for p in (i * sp - 300 for i in range(int(smax // sp) + 3)) if abs(p - ps) > sp * .8]

    @staticmethod
    def _s(ev, t):
        """Distance parcourue par le tapis : vitesse lente, puis rampe vers la vitesse rapide au GO."""
        v0, v1 = ev["_v"]; a = ev["_t"]; g = ev["_go"] - .15; w = .3
        if t <= a: return 0.0
        n = max(1, int((t - a) / .01)); dt = (t - a) / n
        return sum((v0 + (v1 - v0) * lisse((a + (i + .5) * dt - g) / w)) * dt for i in range(n))

    def ecran(self, ev, t, S):
        st = S.ctx.style; m = st["mini_jeux"]; K, P = st["encre"], st["police"]; W = S.ctx.W; o = []
        o.append(rect(-20, BY - 130, W + 40, 260, m["bande"], K, 12))
        o.append(rect(-20, BY - 112, W + 40, 18, K, extra='opacity=".35"') + rect(-20, BY + 94, W + 40, 18, K, extra='opacity=".35"'))
        s = self._s(ev, t)
        for i, p in enumerate(ev["_bombes"]):
            x = p - s
            if -150 < x < W + 150: o.append(bombe(x, BY + 14 * math.sin(t * 6 + i * 1.7), 74, K, m["bombes"][i % len(m["bombes"])], t, i))
        xs = ev["_etoile"] - s
        if -200 < xs < W + 200:
            ys = BY + 10 * math.sin(t * 9)
            for r, op in ((150, .22), (118, .35)): o.append(f'<circle cx="{xs:.1f}" cy="{ys:.1f}" r="{r}" fill="#ffe14d" opacity="{op}"/>')
            o.append(etoile(xs, ys, 100, K, "#ffe14d", .15 * math.sin(t * 12), 12))
            o.append(f'<ellipse cx="{xs - 28:.0f}" cy="{ys - 28:.0f}" rx="14" ry="9" fill="#fff" opacity=".8"/>')
        if t >= ev["_go"]:
            rng = random.Random(5)
            for k in range(16):
                y = BY - 105 + rng.random() * 210; ln = 160 + rng.random() * 260
                x = (rng.random() * (W + 600) - (t - ev["_go"]) * 3200) % (W + 600) - 300
                o.append(trait([(x, y), (x + ln, y)], "#fff", 5, 'opacity=".35"'))
        cx = 495; pul = 1 + .04 * math.sin(t * 14); hw, hh = 125 * pul, 160 * pul; L = 46
        for sx in (-1, 1):
            for sy in (-1, 1):
                pts = [(cx + sx * hw, BY + sy * (hh - L)), (cx + sx * hw, BY + sy * hh), (cx + sx * (hw - L), BY + sy * hh)]
                o.append(trait(pts, K, 26) + trait(pts, m["pastille_actif"], 14))
        o.append('<g transform="translate(495 800)">' + rect(-40, -34, 24, 68, m["pastille_actif"], K, 7) + rect(16, -34, 24, 68, m["pastille_actif"], K, 7) + '</g>')
        return "".join(o)

# ---------------------------------------------------------------- tableau des titres
@effet("titres")
class Titres(Effet):
    couche = 10
    def preparer(self, ev, ep):
        super().preparer(ev, ep); ev["_bal"] = ep.temps(ev["balayage"])
    def ecran(self, ev, t, S):
        st = S.ctx.style; m = st["mini_jeux"]; K, P = st["encre"], st["police"]; o = []; n = len(ev["liste"]); H = 118
        sel = int((t - ev["_bal"]) / .15) % n if t >= ev["_bal"] else -1
        for i, (pts, nom) in enumerate(ev["liste"]):
            t0 = ev["_t"] + i * ev.get("pas", .1)
            if t < t0: continue
            k = pop(t, t0, .25, .15) * (1.07 if i == sel else 1.0); y = 640 + i * H; c = m["titres"][i]; s_ = i == sel
            o.append(f'<g transform="translate(495 {y + 46}) scale({k:.3f}) translate(-495 {-(y + 46)})">'
                     + rect(80, y + 8, 850, 100, K, extra='opacity=".35" rx="22"') + rect(66, y - 4, 850, 100, "#fff" if s_ else "#2b1180", K, 10, 'rx="22"')
                     + f'<circle cx="128" cy="{y + 46}" r="42" fill="{c}" stroke="{K}" stroke-width="9"/>'
                     + texte(128, y + 74, str(pts), 70, "#fff", K, P, 0, 10)
                     + texte(200, y + 72, nom, 70, K if s_ else c, "#fff" if s_ else K, P, 0, 0 if s_ else 12, "start", 700) + '</g>')
        return "".join(o)
