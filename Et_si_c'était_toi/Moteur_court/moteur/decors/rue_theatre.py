# Décor de face, façon théâtre : ciel + rayons, une rangée d'immeubles posés sur une même ligne, trottoir, sol plat.
# Les immeubles suivent la même loi que les persos : hauteur à l'écran = (hauteur_m / œil) x (base_y - horizon).
# Tout (couleurs, nombre, graine...) vient du fichier d'épisode ; le décor couvre le rectangle « surplus » du calage.
import math, random
from moteur.registre import decor
from moteur.svg import poly, rect, trait

@decor("rue_theatre")
def rue_theatre(ctx, d, t=0.0):
    st, cal = ctx.style, ctx.calage
    K, ct = st["encre"], st["contour"]
    X0, Y0, X1, Y1 = cal.surplus(); HZ = cal.horizon
    cx = cal.W / 2
    o = []
    # ciel
    gid = ctx.uid("ciel")
    stops = "".join(f'<stop offset="{i / max(1, len(d["ciel"]) - 1) * d.get("ciel_fin", .35):.3f}" stop-color="{c}"/>' for i, c in enumerate(d["ciel"]))
    ctx.defs.append(f'<linearGradient id="{gid}" x1="0" y1="{Y0}" x2="0" y2="{Y1}" gradientUnits="userSpaceOnUse">{stops}</linearGradient>')
    o.append(rect(X0, Y0, X1 - X0, Y1 - Y0, f"url(#{gid})"))
    # rayons depuis l'horizon
    r = d.get("rayons")
    if r:
        R = 2 * math.hypot(X1 - X0, Y1 - Y0); n = r["nombre"]; v = r.get("vitesse", 0) * t; lw = r.get("largeur", .09)
        for i in range(n):
            g = i * math.tau / n + v
            o.append(poly([(cx, HZ), (cx + R * math.cos(g), HZ + R * math.sin(g)), (cx + R * math.cos(g + lw), HZ + R * math.sin(g + lw))],
                          r["couleur"], K, 0, f'opacity="{r["opacite"]}"'))
    # sol
    sol = d["sol"]; im = d["immeubles"]; base = im["base_y"]; tr = d["trottoir"]
    o.append(rect(X0, HZ, X1 - X0, Y1 - HZ, sol["couleur"]))
    # immeubles, de gauche à droite sur toute la largeur couverte
    rng = random.Random(im["graine"]); ppm = cal.px_par_m(base)
    x = X0 - rng.uniform(0, 40); idx = 0
    while x < X1:
        w = rng.uniform(*im["largeur_m"]) * ppm; h = rng.uniform(*im["hauteur_m"]) * ppm
        col = im["couleurs"][idx % len(im["couleurs"])]; top = base - h
        o.append(rect(x, top, w, h, col, K, ct * .5))
        o.append(rect(x + w * .78, top, w * .22, h, K, extra=f'opacity="{st["ombre_dure"]}"'))         # ombre dure côté droit
        for k in range(int(h / (ppm * 1.2))):                                                           # hachures dans l'ombre
            yy = top + 10 + k * ppm * 1.2
            if yy + ppm * .8 < base: o.append(trait([(x + w * .8, yy + ppm * .8), (x + w * .97, yy)], K, 3))
        corn = ppm * .55
        o.append(rect(x - 6, top - corn, w + 12, corn, im["corniche"], K, ct * .4))                     # corniche
        # fenêtres : grille calée sur les étages
        fw, fh = im["fenetre_m"]; et = im["etage_m"]
        cols = max(1, int((w / ppm - .8) / (fw + .9))); gap = (w - cols * fw * ppm) / (cols + 1)
        etages = int((h / ppm - 1.2) / et)
        for e in range(etages):
            yy = top + corn * .6 + (e + .35) * et * ppm
            for c in range(cols):
                xx = x + gap + c * (fw * ppm + gap)
                allume = rng.random() < im.get("allumees", .5)
                o.append(rect(xx, yy, fw * ppm, fh * ppm, im["fenetres"][1 if allume else 0], K, ct * .35))
        toit = rng.choice(im.get("toits", ["rien"]))
        if toit == "citerne":
            tx = x + w * rng.uniform(.25, .6); tw = ppm * 1.8
            for lx in (tx + 4, tx + tw - 4): o.append(trait([(lx, top - corn), (lx, top - corn - ppm * 1.1)], K, 6))
            o.append(rect(tx, top - corn - ppm * 2.6, tw, ppm * 1.6, im["corniche"], K, ct * .4))
        elif toit == "antenne":
            ax = x + w * rng.uniform(.2, .7)
            o.append(trait([(ax, top - corn), (ax, top - corn - ppm * 3)], K, 6))
            o.append(trait([(ax - ppm * .8, top - corn - ppm * 2.3), (ax + ppm * .8, top - corn - ppm * 2.3)], K, 5))
        x += w + rng.uniform(*im.get("ecart_px", (0, 0))); idx += 1
    # trottoir : bande horizontale entre la base des immeubles et la bordure
    o.append(rect(X0, base, X1 - X0, tr["bas_y"] - base, tr["couleur"], K, ct * .5))
    o.append(rect(X0, tr["bas_y"] - ct * .4, X1 - X0, ct * .8, K))
    for xx in range(int(X0), int(X1), int(tr.get("dalle_px", 120))):
        o.append(trait([(xx, base), (xx - 18, tr["bas_y"])], K, 3))
    # lignes du sol : espacées comme au sol réel (1/distance), plus serrées vers le fond
    lg = sol.get("lignes")
    if lg:
        for n in range(1, 200):
            y = HZ + (Y1 - HZ) / (1 + n * lg["pas"])
            if y <= tr["bas_y"] + 6: break
            o.append(trait([(X0, y), (X1, y)], lg["couleur"], max(2, ct * .4 * (y - HZ) / (Y1 - HZ)), f'opacity="{lg["opacite"]}"'))
    return "".join(o)
