# Lecture du fichier d'épisode et calage sur la voix.
# Temps acceptés dans le fichier : 3.2 | "prise:4" (début de la 5e prise de parole, comptée depuis 0) | "prise:4+0.1" | "fin" | "fin-0.5".
# Les prises sont détectées sur les silences du mp3 ; la durée de la vidéo = durée exacte de la voix.
import json, re, subprocess, pathlib, copy
from moteur import registre, tirage

def _duree(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())

def prises(f, seuil_db, silence_min, duree):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", f"silencedetect=noise={seuil_db}dB:d={silence_min}", "-f", "null", "-"],
                       capture_output=True, text=True)
    deb = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    p = [] if deb and deb[0] < 0.02 else [0.0]
    return p + [e for e in fin if e < duree - 0.05]

class Episode:
    def __init__(self, chemin):
        self.chemin = pathlib.Path(chemin).resolve()
        self.brut = json.loads(self.chemin.read_text(encoding="utf-8"))
        self.d = tirage.appliquer(self.brut)            # "$gagnant", "{elimine1}"... remplacés par le tirage enregistré
        self.id = self.d["id"]
        a = self.d["audio"]
        self.voix = (self.chemin.parent / a["voix"]).resolve()
        if not self.voix.is_file(): raise SystemExit(f"voix introuvable : {self.voix}")
        self.duree = _duree(self.voix)
        self.prises = prises(self.voix, a.get("silence_db", -35), a.get("silence_min_s", 0.08), self.duree)
        self.alertes = tirage.alertes_voix(self.brut, self.voix, len(self.prises))
        registre.charger()
        evs = copy.deepcopy(self.d["evenements"])
        for i, ev in enumerate(evs):
            ev["_i"] = i; ev["_t"] = self.temps(ev["t"])
        self.evenements = sorted(evs, key=lambda e: (e["_t"], e["_i"]))
        plan = None
        for ev in self.evenements:                       # plan actif au moment de chaque événement
            if ev["action"] == "plan": plan = ev["plan"]
            ev["_plan"] = plan
        for ev in self.evenements:
            ev["_eff"] = registre.trouver(registre.EFFETS, ev["action"], "Effet")()
            ev["_eff"].preparer(ev, self)

    def temps(self, v):
        if isinstance(v, (int, float)): return float(v)
        m = re.fullmatch(r"(?:prise:(\d+)|fin)([+-][\d.]+)?", v.replace(" ", ""))
        if not m: raise SystemExit(f"temps illisible : {v!r}")
        if m.group(1) is None: return self.duree + float(m.group(2) or 0)
        n = int(m.group(1))
        if n >= len(self.prises):
            raise SystemExit(f"{v} : la voix n'a que {len(self.prises)} prises (0 à {len(self.prises) - 1})" + "".join(f"\n  ! {a}" for a in getattr(self, "alertes", [])))
        return self.prises[n] + float(m.group(2) or 0)

    def prochain(self, action, t, defaut=None):
        """Temps du prochain événement de ce type strictement après t (sinon fin de la voix)."""
        for ev in self.evenements:
            if ev["action"] == action and ev["_t"] > t + 1e-9: return ev["_t"]
        return self.duree if defaut is None else defaut

    def plans_temps(self):
        """[(nom du plan, début, fin)] dans l'ordre."""
        pl = [(e["plan"], e["_t"]) for e in self.evenements if e["action"] == "plan"]
        return [(n, t, pl[i + 1][1] if i + 1 < len(pl) else self.duree) for i, (n, t) in enumerate(pl)]
