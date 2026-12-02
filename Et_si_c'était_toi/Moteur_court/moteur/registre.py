# Registres : un décor, un perso, un effet ou une disparition = un fichier dans le dossier du même nom
# (moteur/decors, moteur/persos, moteur/effets, moteur/disparitions), qui s'inscrit lui-même avec
# @decor("nom"), @perso("nom"), @effet("nom") ou @disparition("nom"). Le reste du moteur ne le connaît pas.
import importlib, pkgutil, pathlib

TABLES = {"decors": {}, "persos": {}, "effets": {}, "disparitions": {}}
DECORS, PERSOS, EFFETS, DISPARITIONS = (TABLES[k] for k in ("decors", "persos", "effets", "disparitions"))

def _inscrire(table, nom):
    def f(fn):
        if nom in table: raise ValueError(f"« {nom} » est déjà inscrit")
        table[nom] = fn; return fn
    return f

decor = lambda nom: _inscrire(DECORS, nom)
perso = lambda nom: _inscrire(PERSOS, nom)
effet = lambda nom: _inscrire(EFFETS, nom)
disparition = lambda nom: _inscrire(DISPARITIONS, nom)

_charge = False
def charger():
    global _charge
    if _charge: return
    racine = pathlib.Path(__file__).parent
    for dossier in TABLES:
        d = racine / dossier
        if d.is_dir():
            for m in pkgutil.iter_modules([str(d)]):
                importlib.import_module(f"moteur.{dossier}.{m.name}")
    _charge = True

def trouver(table, nom, quoi):
    if nom not in table: raise SystemExit(f"{quoi} inconnu : « {nom} » (connus : {', '.join(sorted(table)) or 'aucun'})")
    return table[nom]
