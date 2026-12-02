# Tirage au sort d'un épisode : ordre d'élimination + gagnant, enregistrés dans le fichier d'épisode (bloc "tirage").
#   "tirage": {
#     "candidats": [ids d'acteurs],
#     "texte": ["phrase de la voix avec {elimine1} ... {gagnant}", ...],   une phrase par prise de parole attendue
#     "fixe": false,                     true : la commande tirage ne retire pas au sort (ordre et gagnant fixés à la main)
#     "resultat": {"ordre": [...], "gagnant": "...", "graine": n, "date": "..."},
#     "historique": [{"gagnant": "...", "ordre": [...], "fichier": "...", "date": "..."}]   une ligne par vidéo rendue
#   }
# Dans l'épisode (événements, plans, couverture) :
#   "$gagnant", "$elimine1" ... = id de l'acteur tiré ;
#   "{gagnant}", "{Gagnant}", "{GAGNANT}", "{elimine1}" ... = son nom (acteurs.<id>.nom, sinon l'id), casse recopiée.
# Le gagnant n'est jamais celui de la vidéo précédente (dernière ligne de l'historique).
# Plusieurs tirages dans un épisode : "groupes": {"couleur": {"candidats": [...]}, "porte": {"candidats": [...]}} à la place de "candidats" ;
#   "resultat": {"couleur": {"ordre": [...], "gagnant": ".."}, "porte": {...}, "graine": n, "date": ".."} ;
#   repères suffixés : "$gagnant_couleur", "$elimine1_porte", "{ELIMINE2_PORTE}"...
#   "voix_independante": true : la voix ne cite aucun nom tiré, la date de la voix n'est pas contrôlée.
import json, random, re, copy, datetime, pathlib

def actif(d): return "tirage" in d

def groupes(d, r=None):
    """[(suffixe des repères, candidats, résultat du groupe)] ; un seul groupe sans suffixe dans l'ancien format."""
    t = d["tirage"]
    if "groupes" in t:
        return [("_" + g, spec["candidats"], (r or {}).get(g)) for g, spec in t["groupes"].items()]
    return [("", t["candidats"], r)]

def _noms(d, r):
    nom = lambda i: d["acteurs"][i].get("nom", i)
    n = {}
    for sfx, _, rg in groupes(d, r):
        n[f"gagnant{sfx}"] = (rg["gagnant"], nom(rg["gagnant"]))
        for k, i in enumerate(rg["ordre"], 1): n[f"elimine{k}{sfx}"] = (i, nom(i))
    return n

def _texte(s, noms):
    def f(m):
        k = m.group(1)
        if k.lower() not in noms: return m.group(0)
        v = noms[k.lower()][1]
        return v.upper() if k.isupper() else v[:1].upper() + v[1:] if k[0].isupper() else v
    return re.sub(r"\{(\w+)\}", f, s)

def _remplacer(x, noms):
    if isinstance(x, dict): return {k: _remplacer(v, noms) for k, v in x.items()}
    if isinstance(x, list): return [_remplacer(v, noms) for v in x]
    if isinstance(x, str):
        if x.startswith("$") and x[1:].lower() in noms: return noms[x[1:].lower()][0]
        return _texte(x, noms)
    return x

def verifier(d, r):
    for sfx, c, rg in groupes(d, r):
        inconnus = [i for i in c if i not in d["acteurs"]]
        if inconnus: raise SystemExit(f"tirage : candidats inconnus dans « acteurs » : {inconnus}")
        if not rg or "gagnant" not in rg or "ordre" not in rg:
            raise SystemExit("tirage : aucun résultat dans le fichier d'épisode — lance d'abord : python moteur.py <episode.json> tirage")
        if sorted(rg["ordre"] + [rg["gagnant"]]) != sorted(c):
            raise SystemExit(f"tirage : ordre + gagnant doivent reprendre chaque candidat une fois ({c}) ; trouvé {rg['ordre']} + {rg['gagnant']}")

def appliquer(d):
    """Copie de l'épisode où les repères du tirage sont remplacés par le résultat enregistré."""
    if not actif(d): return d
    r = d["tirage"].get("resultat"); verifier(d, r); noms = _noms(d, r)
    d = copy.deepcopy(d)
    for k in ("evenements", "plans", "couverture"):
        if k in d: d[k] = _remplacer(d[k], noms)
    return d

def texte_voix(d, r):
    return [_texte(p, _noms(d, r)) for p in d["tirage"].get("texte", [])]

def precedent(d, groupe=None):
    """Gagnant de la dernière vidéo rendue (pour un groupe : "couleur", "porte"...)."""
    h = d["tirage"].get("historique") or []
    if not h: return None
    h = h[-1]
    return (h.get("resultat", {}).get(groupe) or {}).get("gagnant") if groupe else h.get("gagnant")

def tirer(d, graine=None):
    t = d["tirage"]
    if graine is None: graine = random.SystemRandom().randrange(10 ** 9)
    rng = random.Random(graine); date = datetime.datetime.now().isoformat(timespec="seconds")
    def un(cands, prec):
        possibles = [c for c in cands if c != prec]
        if not possibles: raise SystemExit("tirage : il faut au moins deux candidats")
        g = rng.choice(possibles); ordre = [c for c in cands if c != g]; rng.shuffle(ordre)
        return {"ordre": ordre, "gagnant": g}
    if "groupes" in t:
        r = {g: un(spec["candidats"], precedent(d, g)) for g, spec in t["groupes"].items()}
        return {**r, "graine": graine, "date": date}
    return {**un(t["candidats"], precedent(d)), "graine": graine, "date": date}

def ecrire(chemin, cle, valeur):
    """Remplace la valeur de tirage.<cle> dans le fichier, sans toucher au reste de sa mise en forme."""
    chemin = pathlib.Path(chemin); s = chemin.read_text(encoding="utf-8")
    i = s.find('"tirage"')
    m = re.compile(r'"%s"\s*:\s*' % re.escape(cle)).search(s, i)
    if i < 0 or not m: raise SystemExit(f'tirage : clé "{cle}" absente du bloc "tirage" de {chemin.name}')
    _, fin = json.JSONDecoder().raw_decode(s, m.end())
    s = s[:m.end()] + json.dumps(valeur, ensure_ascii=False) + s[fin:]
    json.loads(s)
    chemin.write_text(s, encoding="utf-8")

def alertes_voix(d, voix, nb_prises):
    """Ce qui fait douter que la voix corresponde au tirage (vide = cohérent)."""
    if not actif(d): return []
    t = d["tirage"]; r = t.get("resultat") or {}; a = []
    if r.get("date") and not t.get("voix_independante"):
        v = datetime.datetime.fromtimestamp(pathlib.Path(voix).stat().st_mtime)
        if v < datetime.datetime.fromisoformat(r["date"]):
            a.append(f"la voix ({pathlib.Path(voix).name}) est plus ancienne que le tirage du {r['date']} : enregistre la nouvelle voix et mets-la dans audio.voix")
    n = len(t.get("texte", []))
    if n and n != nb_prises:
        a.append(f"la voix a {nb_prises} prises de parole, le texte du tirage en attend {n} (ajuste audio.silence_db / silence_min_s, ou le texte)")
    return a

def resume(d, r):
    noms = _noms(d, r); out = []
    for sfx, _, rg in groupes(d, r):
        g = sfx[1:] or None; ordre = "  ".join(f"{k}. {noms[f'elimine{k}{sfx}'][1]}" for k in range(1, len(rg["ordre"]) + 1))
        out += [f"  {(g + ' : ') if g else ''}ordre d'élimination : {ordre}",
                f"  {(g + ' : ') if g else ''}gagnant : {noms['gagnant' + sfx][1]}" + (f"   (vidéo précédente : {precedent(d, g)})" if precedent(d, g) else "")]
    return out
