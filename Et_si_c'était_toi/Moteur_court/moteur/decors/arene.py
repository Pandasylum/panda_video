# Décor « arène » : fond dégradé + rayons + un plateau encadré sur lequel on pose une grille de dalles (voir effets/trappe.py).
# Vue de dessus quasi orthographique : pas d'horizon visible, pas de bâtiments. Tout vient du fichier d'épisode.
#   {"type":"arene","fond":["#..","#.."],"rayons":{...},"plateau":{"x0":..,"y0":..,"x1":..,"y1":..,"couleur":"#..","bord":"#..","boulons":"#.."}}
import math
from moteur.registre import decor
from moteur.svg import poly, rect

@decor("arene")
def arene(ctx, d, t=0.0):
    st, cal = ctx.style, ctx.calage
    K, ct = st["encre"], st["contour"]
    X0, Y0, X1, Y1 = cal.surplus(); cx, cy = cal.W / 2, cal.H / 2
    o = []
    gid = ctx.uid("fond")
    stops = "".join(f'<stop offset="{i / max(1, len(d["fond"]) - 1):.3f}" stop-color="{c}"/>' for i, c in enumerate(d["fond"]))
    ctx.defs.append(f'<linearGradient id="{gid}" x1="0" y1="{Y0}" x2="0" y2="{Y1}" gradientUnits="userSpaceOnUse">{stops}</linearGradient>')
    o.append(rect(X0, Y0, X1 - X0, Y1 - Y0, f"url(#{gid})"))
    r = d.get("rayons")
    if r:
        R = 2 * math.hypot(X1 - X0, Y1 - Y0); n = r["nombre"]; v = r.get("vitesse", 0) * t; lw = r.get("largeur", .09)
        for i in range(n):
            g = i * math.tau / n + v
            o.append(poly([(cx, cy), (cx + R * math.cos(g), cy + R * math.sin(g)), (cx + R * math.cos(g + lw), cy + R * math.sin(g + lw))],
                          r["couleur"], K, 0, f'opacity="{r["opacite"]}"'))
    p = d.get("plateau")
    if p:
        w, h = p["x1"] - p["x0"], p["y1"] - p["y0"]
        o.append(rect(p["x0"] + 22, p["y0"] + 26, w, h, K, extra=f'opacity="{st["ombre"]["opacite"]}"'))        # ombre dure
        o.append(rect(p["x0"], p["y0"], w, h, p["couleur"], K, ct * .8))
        o.append(rect(p["x0"] + 14, p["y0"] + 14, w - 28, h - 28, "none", p["bord"], 6))
        for bx in (p["x0"] + 30, p["x1"] - 30):
            for by in (p["y0"] + 30, p["y1"] - 30):
                o.append(f'<circle cx="{bx}" cy="{by}" r="9" fill="{p["boulons"]}" stroke="{K}" stroke-width="4"/>')
    return "".join(o)
