# Sorties : planche (une image fixe par temps fort, avant le rendu complet), calage (repères d'un plan),
# couverture PNG, vidéo MP4 (images rendues en parallèle par plusieurs Edge, puis ffmpeg).
import math, os, time, shutil, subprocess, pathlib, multiprocessing as mp
from moteur.episode import Episode
from moteur import tirage
from moteur.scene import Ctx, image, etat, monde, trame
from moteur.rendu import Navigateur, png
from moteur.svg import texte, rect

RACINE = pathlib.Path(__file__).resolve().parent.parent
OUT = RACINE / "out"

def _interieur(svg):  # contenu d'un <svg> complet, pour l'imbriquer
    return svg[svg.index(">") + 1: svg.rindex("</svg>")]

def planche(chemin, colonnes=5, echelle=1 / 3):
    ep = Episode(chemin); ctx = Ctx(ep); W, H = ctx.W, ctx.H
    colonnes = ep.d.get("planche_colonnes", colonnes)
    if "planche" in ep.d:       # temps forts choisis dans le fichier d'épisode : [{"t":..,"texte":"légende"}]
        marques = [{"_debut": ep.temps(m["t"]), "_fin": ep.temps(m["t"]), "texte": m.get("texte", "")} for m in ep.d["planche"]]
    else:
        marques = [e for e in ep.evenements if e["action"] == "bandeau"] or [{"_debut": a, "_fin": b, "texte": n} for n, a, b in ep.plans_temps()]
    tw, th, eh = round(W * echelle), round(H * echelle), 60
    lignes = math.ceil(len(marques) / colonnes); LW, LH = colonnes * (tw + 16) + 16, lignes * (th + eh + 16) + 16
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{LW}" height="{LH}">', rect(0, 0, LW, LH, "#111")]
    for i, m in enumerate(marques):
        t = (m["_debut"] + m["_fin"]) / 2; svg, _ = image(ctx, t)
        x = 16 + (i % colonnes) * (tw + 16); y = 16 + (i // colonnes) * (th + eh + 16)
        o.append(f'<svg x="{x}" y="{y}" width="{tw}" height="{th}" viewBox="0 0 {W} {H}">{_interieur(svg)}</svg>')
        o.append(texte(x + 4, y + th + 40, f'{t:5.2f} s  {m.get("texte", "")}', 28, "#fff", "#111", ctx.style["police"], ep=0, ancre="start"))
    o.append("</svg>")
    f = png("".join(o), LW, LH, OUT / f"{ep.id}_planche.png")
    return f, ctx.avert

def calage(chemin):
    from moteur.planche import planche_calage
    ep = Episode(chemin); ctx = Ctx(ep); fichiers = []; pbs = []
    for nom, a, b in ep.plans_temps():
        S = etat(ctx, a + 1e-4)
        actifs = [e for e in ep.evenements if getattr(e["_eff"], "calage", False) and e["_plan"] == nom and e["_debut"] <= a + 1e-4 < e["_fin"]]
        svg, w, h, pb = planche_calage(ctx, S, actifs)
        fichiers.append(png(svg, w, h, OUT / f"{ep.id}_calage_{nom}.png")); pbs += [f"[{nom}] {p}" for p in pb]
    return fichiers, pbs

def couverture(chemin):
    ep = Episode(chemin); ctx = Ctx(ep); c = ep.d["couverture"]; st = ctx.style
    svg, S = image(ctx, ep.temps(c["t"]), sans=tuple(c.get("sans", ())))
    ti = c["titre"]; x0, _, x1, _ = S.calage.sure; y = ti["y"]; hgt = ti["hauteur"]; cx = (x0 + x1) / 2
    o = [f'<path d="M{x0} {y + 40} L{x1} {y} L{x1 - 12} {y + hgt - 30} L{x0 + 18} {y + hgt}Z" fill="{ti["fond"]}" stroke="{ti["bord"]}" stroke-width="12"/>']
    for l in ti["lignes"]:
        o.append(texte(cx, y + l["dy"], l["texte"], l["taille"], l["couleur"], st["encre"], st["police"], -2, 8, largeur_max=x1 - x0 - 60))
    svg = svg[:svg.rindex("</svg>")] + "".join(o) + "</svg>"
    return png(svg, ctx.W, ctx.H, OUT / f"couverture_{ep.id}.png")

def _travail(args):
    chemin, a, b, dossier, ips = args
    ep = Episode(chemin); ctx = Ctx(ep)
    with Navigateur(ctx.W, ctx.H) as n:
        for i in range(a, b):
            svg, _ = image(ctx, i / ips)
            (dossier / f"f_{i:05d}.jpg").write_bytes(n.image(svg, "jpeg", 95))
    return sorted(ctx.avert)

def _volume(ep, v):
    """Volume fixe, ou courbe [[temps, volume], ...] (linéaire entre deux points, tenu avant le premier et après le dernier)
    -> expression ffmpeg évaluée sur le temps de la vidéo."""
    if not isinstance(v, list): return f"{v}"
    pts = sorted((ep.temps(t), float(x)) for t, x in v)
    e = f"{pts[-1][1]}"
    for (t0, v0), (t1, v1) in reversed(list(zip(pts, pts[1:]))):
        seg = f"{v0}+({v1}-{v0})*(t-{t0:.4f})/{max(t1 - t0, 1e-4):.4f}"
        e = f"if(lt(t,{t1:.4f}),{seg},{e})"
    return f"if(lt(t,{pts[0][0]:.4f}),{pts[0][1]},{e})"

def mixage(ep):
    """Entrées et filtre ffmpeg : la voix (entrée 1) reste intacte, chaque piste est posée dessous.
    Piste : fichier, debut (temps) ou sur (une action : un exemplaire à chaque événement de ce type) + decalage,
    volume (nombre ou courbe), boucle (répéter le fichier jusqu'à la fin de la voix)."""
    pistes = ep.d["audio"].get("pistes", [])
    if not pistes: return [], ["-map", "0:v", "-map", "1:a"]
    entrees, f, noms = [], [], []
    for k, p in enumerate(pistes):
        if p.get("boucle"): entrees += ["-stream_loop", "-1"]
        entrees += ["-i", str((ep.chemin.parent / p["fichier"]).resolve())]
        if "sur" in p: debuts = [e["_t"] for e in ep.evenements if e["action"] == p["sur"]]
        else: debuts = [ep.temps(p.get("debut", 0))]
        debuts = [max(0.0, t + p.get("decalage", 0)) for t in debuts]
        if not debuts: continue
        src = [f"[{k + 2}:a]"] if len(debuts) == 1 else [f"[s{k}_{i}]" for i in range(len(debuts))]
        if len(debuts) > 1: f.append(f"[{k + 2}:a]asplit={len(debuts)}" + "".join(src))
        for i, (t, sx) in enumerate(zip(debuts, src)):
            n = f"p{k}_{i}"; noms.append(f"[{n}]")
            f.append(f"{sx}aformat=sample_rates=48000:channel_layouts=stereo,adelay={round(t * 1000)}:all=1,"
                     f"volume='{_volume(ep, p.get('volume', .3))}':eval=frame[{n}]")
    f.append("[1:a]aformat=sample_rates=48000:channel_layouts=stereo[v]")
    f.append("[v]" + "".join(noms) + f"amix=inputs={len(noms) + 1}:normalize=0:duration=first,alimiter=limit=0.95:level=false[a]")
    return entrees, ["-filter_complex", ";".join(f), "-map", "0:v", "-map", "[a]"]

def annoncer(ep):
    """Affiche le tirage utilisé (s'il y en a un) et les doutes sur la voix."""
    if tirage.actif(ep.brut):
        r = ep.brut["tirage"]["resultat"]
        print(f'  tirage du {r.get("date", "?")}' + (" (fixé à la main)" if ep.brut["tirage"].get("fixe") else ""))
        print("\n".join(tirage.resume(ep.brut, r)))
    for a in ep.alertes: print(f"  ! {a}")

def video(chemin, processus=0, nom=None, forcer=False):
    ep = Episode(chemin); ips = ep.d["format"]["ips"]; N = math.ceil(ep.duree * ips - 1e-9)
    annoncer(ep)
    if ep.alertes and not forcer: raise SystemExit("  rendu refusé : la voix ne semble pas correspondre au tirage (--force pour rendre quand même)")
    dossier = OUT / f"_images_{ep.id}"
    shutil.rmtree(dossier, ignore_errors=True); dossier.mkdir(parents=True)
    w = processus or max(1, min(8, (os.cpu_count() or 2) - 2))
    coupes = [round(N * k / w) for k in range(w + 1)]
    t0 = time.time()
    with mp.Pool(w) as pool: av = sorted({a for l in pool.map(_travail, [(str(chemin), coupes[k], coupes[k + 1], dossier, ips) for k in range(w)]) for a in l})
    print(f"  {N} images en {time.time() - t0:.0f} s ({w} processus)")
    sortie = OUT / (nom or f"{ep.id}.mp4")
    entrees, carte = mixage(ep)
    cmd = ["ffmpeg", "-y", "-v", "error", "-framerate", str(ips), "-i", str(dossier / "f_%05d.jpg"), "-i", str(ep.voix)] + entrees + carte
    cmd += ["-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
            "-t", f"{ep.duree:.6f}", "-movflags", "+faststart", str(sortie)]
    subprocess.run(cmd, check=True)
    shutil.rmtree(dossier, ignore_errors=True)
    if tirage.actif(ep.brut):   # le prochain tirage exclura ce gagnant
        r = ep.brut["tirage"]["resultat"]; h = list(ep.brut["tirage"].get("historique") or [])
        h.append(({"resultat": {k: v for k, v in r.items() if isinstance(v, dict)}} if "groupes" in ep.brut["tirage"] else {"gagnant": r["gagnant"], "ordre": r["ordre"]})
                 | {"fichier": sortie.name, "date": time.strftime("%Y-%m-%dT%H:%M:%S")})
        tirage.ecrire(ep.chemin, "historique", h)
    ecart = max(abs(math.ceil(e["_t"] * ips - 1e-9) / ips - e["_t"]) for e in ep.evenements)
    return sortie, av, ecart
