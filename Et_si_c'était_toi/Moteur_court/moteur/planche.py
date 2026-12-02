# Planche de calage d'un plan : à gauche l'image telle qu'elle sortira (sans effets), à droite la même scène avec les repères
# (horizon, zone sûre, cadre dans le décor couvert, tailles k x (y - horizon)).
# Les couleurs des repères sont celles de l'outil de contrôle : elles n'apparaissent jamais dans une vidéo.
from moteur.scene import monde, trame, camera
from moteur.svg import texte, rect, trait

REP = {"horizon": "#00e5ff", "sure": "#ff2d55", "cadre": "#ffffff", "boite": "#ffe600", "texte": "#ffffff", "fond": "#000000"}
ECART = 40

def planche_calage(ctx, S, actifs=()):
    """actifs : événements dessinés dans le monde (ceux dont l'effet a .calage = True, ex. les dalles). Leur .zones(ev, S) donne
    [(groupe, nom, boîte)] : groupe « objet » = vérifié avec les persos (pas de chevauchement), « dalle » = vérifié entre dalles."""
    cal = S.calage; W, H = cal.W, cal.H; st = ctx.style
    ctx.defs = []; ctx.prefixe = "c_"
    corps, infos = monde(S, list(actifs))
    X0, Y0, X1, Y1 = cal.surplus(); sw, sh = X1 - X0, Y1 - Y0
    pw = round(sw * H / sh)
    libres = {i for i, p in S.persos.items() if p.get("cadrage") == "libre"}
    zones = [z for ev in actifs for z in ev["_eff"].zones(ev, S)]
    objets = [(i["id"], i["boite"]) for i in infos if i["id"] not in libres] + [(n, b) for g, n, b in zones if g == "objet"]
    pb = cal.verifier(objets) + cal.verifier([(n, b) for g, n, b in zones if g == "dalle"])
    police = st["police"]
    lab = lambda x, y, s, taille=30, anc="start", c=REP["texte"]: texte(x, y, s, taille, c, REP["fond"], police, ep=8, ancre=anc)

    g = []
    g.append(f'<path d="M{X0} {Y0}H{X1}V{Y1}H{X0}Z M0 0V{H}H{W}V0Z" fill="{REP["fond"]}" fill-rule="evenodd" opacity=".45"/>')
    g.append(rect(0, 0, W, H, "none", REP["cadre"], 6, 'stroke-dasharray="24 14"'))
    sx0, sy0, sx1, sy1 = cal.sure
    g.append(f'<path d="M0 0H{W}V{H}H0Z M{sx0} {sy0}V{sy1}H{sx1}V{sy0}Z" fill="{REP["sure"]}" fill-rule="evenodd" opacity=".22"/>')
    g.append(rect(sx0, sy0, sx1 - sx0, sy1 - sy0, "none", REP["sure"], 5, 'stroke-dasharray="16 10"'))
    g.append(lab(sx0 + 12, sy0 + 40, "ZONE SÛRE", 34, c=REP["sure"]))
    g.append(trait([(X0, cal.horizon), (X1, cal.horizon)], REP["horizon"], 5, 'stroke-dasharray="30 12"'))
    g.append(lab(X0 + 20, cal.horizon - 14, f"HORIZON  y = {cal.horizon}", 34, c=REP["horizon"]))
    for i in infos:
        a, b, c, d = i["boite"]
        g.append(rect(a, b, c - a, d - b, "none", REP["boite"], 4, 'stroke-dasharray="10 8"' if i["id"] in libres else ""))
        mx = c + 12
        g.append(trait([(mx, i["y"]), (mx, i["y"] - i["taille_px"])], REP["boite"], 5))
        for yy in (i["y"], i["y"] - i["taille_px"]): g.append(trait([(mx - 10, yy), (mx + 10, yy)], REP["boite"], 5))
        g.append(lab(mx + 14, i["y"] - i["taille_px"] / 2, f'{i["taille_px"]:.0f}', 30))
    for g_, n, (a, b, c, d) in zones:
        g.append(rect(a, b, c - a, d - b, "none", REP["cadre"] if g_ == "objet" else REP["horizon"], 3, 'stroke-dasharray="8 8"'))
    cam = cal.cam
    ks = sorted({f'{i["k"]:.3f}' for i in infos})
    g.append(lab(X0 + 20, Y0 + 44, f'plan « {S.plan_nom} » · taille px = k x (y pieds - {cal.horizon}), k = taille / œil {cal.oeil_m} m = {", ".join(ks)}', 30))
    g.append(lab(X0 + 20, Y0 + 84, f'(penché ±{cam["rotation_max_deg"]}°, secousse ±{cam["secousse_max_px"]} px, zoom ≥ {cam["zoom_min"]})', 28))
    g.append(lab(X0 + 20, Y1 - 80, f'décor couvert : {sw} x {sh} px' + (f' · cadrage libre : {", ".join(sorted(libres))}' if libres else ""), 30))
    g.append(lab(X0 + 20, Y1 - 30, "CALAGE OK" if not pb else f"{len(pb)} PROBLÈME(S) — voir console", 40, c=REP["boite"] if not pb else REP["sure"]))

    tr = trame(ctx, W, H)
    total = W + ECART + pw
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{total}" height="{H}"><defs>{"".join(ctx.defs)}</defs>'
           f'{rect(0, 0, total, H, REP["fond"])}'
           f'<svg x="0" y="0" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><g transform="{camera(S)}">{corps}</g>{tr}</svg>'
           f'<svg x="{W + ECART}" y="0" width="{pw}" height="{H}" viewBox="{X0} {Y0} {sw} {sh}">{corps}{"".join(g)}</svg></svg>')
    return svg, total, H, pb
