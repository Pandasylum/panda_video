# Décor « place_crepuscule » : ciel dégradé + rayons + soleil, sapins en silhouette, lampadaires, grande place pavée (fuyantes + lignes au sol).
#   {"type":"place_crepuscule","ciel":[..],"rayons":{...},"soleil":{"haut":..,"r":..,"couleur":"#..","halo":"#.."},
#    "arbres":{"couleur":"#..","graine":n},"lampes":[x,..],"sol":{"couleur":"#..","lignes":"#..","pas":0.35}}
import math, random
from moteur.registre import decor
from moteur.svg import poly, rect, trait

@decor("place_crepuscule")
def place(ctx, d, t=0.0):
    st, cal = ctx.style, ctx.calage; K, ct = st["encre"], st["contour"]
    X0, Y0, X1, Y1 = cal.surplus(); HZ = cal.horizon; cx = cal.W / 2; o = []
    gid = ctx.uid("ciel"); n = len(d["ciel"])
    stops = "".join(f'<stop offset="{i / max(1, n - 1):.3f}" stop-color="{c}"/>' for i, c in enumerate(d["ciel"]))
    ctx.defs.append(f'<linearGradient id="{gid}" x1="0" y1="{Y0}" x2="0" y2="{HZ}" gradientUnits="userSpaceOnUse">{stops}</linearGradient>')
    o.append(rect(X0, Y0, X1 - X0, HZ - Y0 + 2, f"url(#{gid})"))
    r = d.get("rayons")
    if r:
        R = 2 * math.hypot(X1 - X0, Y1 - Y0); v = r.get("vitesse", 0) * t; lw = r.get("largeur", .09)
        for i in range(r["nombre"]):
            g = i * math.tau / r["nombre"] + v
            o.append(poly([(cx, HZ), (cx + R * math.cos(g), HZ + R * math.sin(g)), (cx + R * math.cos(g + lw), HZ + R * math.sin(g + lw))],
                          r["couleur"], K, 0, f'opacity="{r["opacite"]}"'))
    s = d.get("soleil")
    if s:
        sy = HZ - s["haut"]
        o.append(f'<circle cx="{cx}" cy="{sy}" r="{s["r"] * 1.35:.0f}" fill="{s["halo"]}" opacity=".35"/>')
        o.append(f'<circle cx="{cx}" cy="{sy}" r="{s["r"]}" fill="{s["couleur"]}" stroke="{K}" stroke-width="{ct}"/>')
    a = d["arbres"]; rng = random.Random(a["graine"]); x = X0 - 40
    while x < X1:
        w = rng.uniform(110, 210); h = rng.uniform(170, 330)
        o.append(poly([(x, HZ + 4), (x + w * .5, HZ - h * .7), (x + w, HZ + 4)], a["couleur"], K, ct * .5))
        o.append(poly([(x + w * .12, HZ - h * .4), (x + w * .5, HZ - h * 1.1), (x + w * .88, HZ - h * .4)], a["couleur"], K, ct * .5))
        x += w * rng.uniform(.5, .85)
    sol = d["sol"]
    o.append(rect(X0, HZ, X1 - X0, Y1 - HZ, sol["couleur"], K, ct * .5))
    for lx in d.get("lampes", []):
        by = HZ + 70
        o.append(trait([(lx, by), (lx, by - 330)], K, 12))
        o.append(f'<circle cx="{lx}" cy="{by - 345}" r="70" fill="#ffe14d" opacity=".28"/>')
        o.append(f'<circle cx="{lx}" cy="{by - 345}" r="30" fill="#fff6b0" stroke="{K}" stroke-width="8"/>')
    for i in range(-16, 17):
        o.append(trait([(cx + i * 28, HZ), (cx + i * 300, Y1)], sol["lignes"], 4, 'opacity=".5"'))
    for k in range(1, 60):
        y = HZ + (Y1 - HZ) / (1 + k * sol.get("pas", .35))
        if y < HZ + 6: break
        o.append(trait([(X0, y), (X1, y)], sol["lignes"], max(2, 6 * (y - HZ) / (Y1 - HZ)), 'opacity=".5"'))
    return "".join(o)
