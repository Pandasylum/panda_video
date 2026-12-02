# Bonhomme paramétrable, dessiné en unités (pieds en 0,0 ; hauteur debout = H0), puis mis à l'échelle par le calage.
# Paramètres (fichier d'épisode) : couleur, pose (debout | course | peur | bras_tendus), phase, sens (-1/1), yeux_vides.
import math
from moteur.registre import perso
from moteur.svg import membre, poly, trait

H0 = 430                      # hauteur debout en unités (sommet du crâne)
JAMBE, BRAS = 34, 28          # épaisseurs en unités

def _jambes(pose, ph, hip):
    sw = math.sin(ph); out = []
    for d in (-1, 1):
        if pose == "course":
            k = sw * d; out.append([(d * 25, hip), (d * 45 + k * 28, -62 - max(0, k) * 30), (d * 42 + k * 52, -6 - max(0, k) * 45)])
        elif pose == "peur":
            out.append([(d * 25, hip), (d * 58, -64), (d * 50, -4)])
        elif pose == "bras_tendus":
            k = sw * d * .5; out.append([(d * 25, hip), (d * 40 + k * 28, -62), (d * 40 + k * 46, -4)])
        else:
            out.append([(d * 24, hip), (d * 32, -62), (d * 36, -4)])
    return out

def _bras(pose, ph, sh, sens):
    sw = math.sin(ph); out = []
    for d in (-1, 1):
        if pose == "course":
            out.append([(d * 40, sh), (d * 92, sh + 45 - sw * d * 35), (d * 75, sh - 5 - sw * d * 65)])
        elif pose == "peur":
            out.append([(d * 40, sh), (d * 105, sh - 20), (d * 100 + sw * 20, sh - 110)])
        elif pose == "bras_tendus":
            out.append([(d * 40, sh), (d * 75 + sens * 60, sh + 25), (sens * 145 + d * 25, sh - 5 + sw * d * 12)])
        else:
            out.append([(d * 42, sh), (d * 66, sh + 62), (d * 70, sh + 128)])
    return out

@perso("bonhomme")
def bonhomme(ctx, p, x, y, s):
    st = ctx.style; K = st["encre"]; C = p["couleur"]; ct = st["contour"]
    pose = p.get("pose", "debout"); ph = p.get("phase", 0.0); sens = p.get("sens", 1)
    vide = p.get("yeux_vides", False); peur = pose == "peur"
    b = -abs(math.cos(ph)) * 22 if pose == "course" else 0
    hip, sh = -120 + b, -215 + b; hy = sh - 118
    jambes, bras = _jambes(pose, ph, hip), _bras(pose, ph, sh, sens)
    tete = [(-82, hy - 35), (-55, hy - 86), (20, hy - 96), (76, hy - 55), (84, hy + 20), (46, hy + 78), (0, hy + 96), (-48, hy + 76), (-86, hy + 15)]
    torse = [(-52, sh - 25), (52, sh - 25), (36, hip + 22), (-36, hip + 22)]
    om = st["ombre"]
    o = [f'<ellipse cx="{x + om["decalage"] * s:.1f}" cy="{y + 6 * s:.1f}" rx="{100 * s:.1f}" ry="{20 * s:.1f}" fill="{om["couleur"]}" opacity="{om["opacite"]}"/>',
         f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.4f})">']
    for j in jambes: o.append(membre(j, C, K, JAMBE, ct))
    for j in jambes:                                   # chaussures : semelle dure
        fx, fy = j[-1]; o.append(poly([(fx - 22, fy - 14), (fx + 26, fy - 14), (fx + 30, fy + 6), (fx - 24, fy + 6)], K, K, 4))
    for a in bras: o.append(membre(a, C, K, BRAS, ct))
    o.append(poly(torse, C, K, 9))
    o.append(poly([(18, sh - 25), (52, sh - 25), (36, hip + 22), (8, hip + 22)], K, K, 0, f'opacity="{st["ombre_dure"]}"'))
    for i in range(3): o.append(trait([(-40 + i * 11, hip + 12), (-46 + i * 11, hip - 18)], K, 4))
    o.append(poly(tete, C, K, 10))
    o.append(poly([(40, hy - 76), (76, hy - 55), (84, hy + 20), (46, hy + 78), (8, hy + 93), (48, hy + 30)], K, K, 0, f'opacity="{st["ombre_dure"]}"'))
    for i in range(4): o.append(trait([(-70 + i * 13, hy + 22), (-78 + i * 13, hy + 52)], K, 4))
    for d in (-1, 1):
        o.append(poly([(d * 62, hy - 14), (d * 14, hy + 2), (d * 18, hy + 22), (d * 52, hy + 18)], st["blanc"], K, 6))
        if not vide: o.append(f'<circle cx="{d * 33}" cy="{hy + 9}" r="{6 if peur else 10}" fill="{K}"/>')
        o.append(trait([(d * 68, hy - (18 if peur else 40)), (d * 10, hy - (38 if peur else 12))], K, 12))
    if peur:
        o.append(f'<ellipse cx="0" cy="{hy + 55}" rx="20" ry="26" fill="{K}"/>')
        o.append(f'<path d="M-96 {hy - 40} q-14 22 0 30 q14 -8 0 -30z" fill="{st["blanc"]}" stroke="{K}" stroke-width="5"/>')
    else:
        o.append(f'<path d="M-24 {hy + 55} Q0 {hy + (44 if vide else 66)} 26 {hy + 50}" fill="none" stroke="{K}" stroke-width="8" stroke-linecap="round"/>')
    o.append("</g>")
    # boîte englobante en pixels (pour le contrôle de zone sûre et de chevauchement)
    m = (max(JAMBE, BRAS) + ct) / 2
    P = [q for l in jambes + bras for q in l] + tete + torse
    bx = ([q[0] - m for q in P] + [q[0] + m for q in P] + [-110 if peur else 0])
    by = ([q[1] - m for q in P] + [q[1] + m for q in P])
    boite = (x + min(bx) * s, y + min(by) * s, x + max(bx) * s, y + max(max(by), 6) * s)
    return "".join(o), boite

bonhomme.H0 = H0
