# cachettes : objets derrière lesquels les persos se cachent (la tête dépasse). L'objet est balayé quand sa cible est trouvée
# (effet eliminer) ou à "revele".
#   {"action":"cachettes","t":0,"liste":[{"perso":"jaune","type":"tonneau|buisson|caisse|muret","x":190,"pieds_y":1170,
#     "couleur":"#..","h_m":1.25,"l_m":1.3,"revele":"fin-1.2"}]}
from moteur.registre import effet
from moteur.base import Effet, lisse, melange
from moteur.svg import rect, trait

def forme(typ, x, y, w, h, c, K, B, ct, om):
    a, b = x - w / 2, y - h; e = f'stroke="{K}" stroke-width="{ct}" stroke-linejoin="round"'
    ombre = rect(a + w * .78, b, w * .22, h, K, extra=f'opacity="{om}"')
    if typ == "buisson":
        o = [f'<ellipse cx="{x:.0f}" cy="{y - h * .45:.0f}" rx="{w * .52:.0f}" ry="{h * .55:.0f}" fill="{c}" {e}/>']
        o += [f'<circle cx="{x + k * w:.0f}" cy="{y - h * .72:.0f}" r="{h * .3:.0f}" fill="{c}" {e}/>' for k in (-.3, .02, .3)]
        o.append(f'<ellipse cx="{x + w * .22:.0f}" cy="{y - h * .3:.0f}" rx="{w * .25:.0f}" ry="{h * .28:.0f}" fill="{K}" opacity="{om}"/>')
        return "".join(o)
    if typ == "caisse":
        return (rect(a, b, w, h, c, K, ct) + trait([(a + 14, b + 14), (a + w - 14, y - 14)], K, ct * .5) + trait([(a + w - 14, b + 14), (a + 14, y - 14)], K, ct * .5)
                + rect(a + 10, b + 10, w - 20, h - 20, "none", B, 4, 'opacity=".4"') + ombre)
    if typ == "tonneau":
        return (rect(a, b, w, h, c, K, ct, f'rx="{w * .14:.0f}"') + trait([(a, b + h * .25), (a + w, b + h * .25)], K, ct * .6)
                + trait([(a, b + h * .75), (a + w, b + h * .75)], K, ct * .6) + ombre)
    o = [rect(a, b, w, h, c, K, ct)]                                    # muret
    for i in range(1, 4): o.append(trait([(a, b + h * i / 4), (a + w, b + h * i / 4)], K, 4, 'opacity=".4"'))
    o.append(rect(a - 8, b - h * .12, w + 16, h * .14, melange(c, B, .45), K, ct))
    return "".join(o) + ombre

@effet("cachettes")
class Cachettes(Effet):
    def preparer(self, ev, ep):
        ev["_debut"] = 0.0; ev["_fin"] = ep.duree + 1.0
        for c in ev["liste"]:
            ts = [e["_t"] for e in ep.evenements if e["action"] == "eliminer" and e.get("cible") == c["perso"]]
            if "revele" in c: ts.append(ep.temps(c["revele"]))
            c["_te"] = min(ts) if ts else None

    def monde(self, ev, t, S):
        st = S.ctx.style; K, B, ct = st["encre"], st["blanc"], st["contour"]; out = []
        for c in ev["liste"]:
            y = c["pieds_y"] + 14; ppm = S.calage.px_par_m(y); x = c["x"]
            w, h = c.get("l_m", 1.3) * ppm, c.get("h_m", 1.25) * ppm
            te = c["_te"]; u = lisse((t - te + .08) / .16) if te is not None else 0.0
            side = -1 if x < S.ctx.W / 2 else 1
            g = forme(c["type"], x, y, w, h, c["couleur"], K, B, ct, st["ombre_dure"])
            if u > 0: g = f'<g transform="translate({side * w * 1.05 * u:.0f} 0) rotate({side * 40 * u:.0f} {x:.0f} {y:.0f})">{g}</g>'
            out.append((y, g))
        return out
