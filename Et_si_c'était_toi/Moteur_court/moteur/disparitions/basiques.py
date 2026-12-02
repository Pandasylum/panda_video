# Disparitions : f(S, victime, q, d, ev, rng) -> svg. q va de 0 à 1 (puis jusqu'à 1,15 pour finir), d = temps depuis le contact.
# victime["couleur"] est déjà la couleur « touchée ». Couleurs secondaires dérivées (plus claire / plus sombre) ou prises dans ev.
import math
from moteur.registre import disparition
from moteur.base import melange
from moteur.scene import dessiner_perso, taille_px

def _base(S, v):
    h = taille_px(S, v); return v["x"], v["y"], h / 430, S.ctx.style["encre"], S.ctx.style["blanc"]

@disparition("confettis")
def confettis(S, v, q, d, ev, rng):
    x, y, s, K, B = _base(S, v); q = min(q, 1); G = v["couleur"]
    cs = [G, melange(G, B, .45), melange(G, K, .3)]; o = []
    for _ in range(110):
        px = x + rng.uniform(-90, 90) * s + rng.uniform(-340, 340) * q
        py = y - rng.uniform(0, 420) * s - rng.uniform(100, 750) * q + 500 * q * q
        r = rng.uniform(12, 30) * (1 - q * .6); a = rng.randint(0, 90) + q * 300
        o.append(f'<rect x="{px:.0f}" y="{py:.0f}" width="{r:.0f}" height="{r:.0f}" transform="rotate({a:.0f} {px:.0f} {py:.0f})" fill="{rng.choice(cs)}" stroke="{K}" stroke-width="4"/>')
    return "".join(o)

@disparition("gomme")
def gomme(S, v, q, d, ev, rng):
    x, y, s, K, B = _base(S, v); q = min(q, 1)
    h = 470 * s * (1 - q); cid = S.ctx.uid("gomme")
    S.ctx.defs.append(f'<clipPath id="{cid}"><rect x="{x - 220 * s * 2:.0f}" y="{y - h:.0f}" width="{880 * s:.0f}" height="{h + 60 * s:.0f}"/></clipPath>')
    outil = ev.get("outil_couleur", melange(v["couleur"], B, .5))
    gx = x - 110 * s + math.sin(d * 40) * 70 * s
    return (f'<g clip-path="url(#{cid})">{dessiner_perso(S, v, pose="peur")[0]}</g>'
            f'<rect x="{gx:.0f}" y="{y - h - 60 * s:.0f}" width="{170 * s:.0f}" height="{80 * s:.0f}" rx="{12 * s:.0f}" transform="rotate(-12 {x:.0f} {y - h:.0f})" fill="{outil}" stroke="{K}" stroke-width="{max(4, 10 * s):.0f}"/>')

@disparition("eclats")
def eclats(S, v, q, d, ev, rng):
    x, y, s, K, B = _base(S, v); p = q; q = min(q, 1); G = v["couleur"]
    cs = [G, melange(G, K, .3)]; o = []
    for _ in range(46):
        px = x + rng.uniform(-80, 80) * s; py = y - rng.uniform(10, 420) * s
        vx = (px - x) * 4 * q + rng.uniform(-90, 90) * q; vy = -200 * q + 900 * q * q
        r = rng.uniform(30, 62) * s; op = max(0, 1 - max(0, p - .8) * 2.8)
        o.append(f'<polygon points="{px + vx:.0f},{py + vy - r:.0f} {px + vx + r * .8:.0f},{py + vy + r * .3:.0f} {px + vx - r * .6:.0f},{py + vy + r * .6:.0f}" '
                 f'fill="{rng.choice(cs)}" stroke="{K}" stroke-width="6" opacity="{op:.2f}"/>')
    return "".join(o)

@disparition("degonflage")
def degonflage(S, v, q, d, ev, rng):
    x, y, s, K, B = _base(S, v); q = min(q, 1)
    sx = 1 + .5 * math.sin(q * math.pi); sy = max(.04, 1 - q); wob = math.sin(d * 35) * 60 * q * s / .6
    return (f'<g transform="translate({x + wob:.0f} {y}) rotate({math.sin(d * 25) * 25 * q:.0f}) scale({sx * max(.15, 1 - q * .7):.3f} {sy:.3f}) translate({-x} {-y})">'
            f'{dessiner_perso(S, v, pose="peur")[0]}</g>')

@disparition("flaque")
def flaque(S, v, q, d, ev, rng):
    x, y, s, K, B = _base(S, v); q = min(q, 1); sy = max(.03, 1 - q)
    return (f'<ellipse cx="{x}" cy="{y}" rx="{(60 + 190 * q) * s / .6:.0f}" ry="{(12 + 42 * q) * s / .6:.0f}" fill="{v["couleur"]}" stroke="{K}" stroke-width="9"/>'
            f'<g transform="translate({x} {y}) scale({1 + q * .6:.3f} {sy:.3f}) translate({-x} {-y})">{dessiner_perso(S, v, pose="peur")[0]}</g>')
