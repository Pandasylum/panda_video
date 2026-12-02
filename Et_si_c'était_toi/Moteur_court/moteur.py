"""Moteur « formats courts ». Tout le contenu vient du fichier d'épisode et du mp3.
  python moteur.py <episode.json> prises       liste des prises de parole détectées dans la voix
  python moteur.py <episode.json> calage       une planche de repères par plan        -> out/<id>_calage_<plan>.png
  python moteur.py <episode.json> planche      une image fixe par temps fort          -> out/<id>_planche.png
  python moteur.py <episode.json> image 7.2    une image à un temps donné             -> out/<id>_7.20.png
  python moteur.py <episode.json> couverture                                          -> out/couverture_<id>.png
  python moteur.py <episode.json> tirage [--graine N] [--force]   tire l'ordre d'élimination et le gagnant, les enregistre
                                               dans le json et affiche le texte de la voix à enregistrer
  python moteur.py <episode.json> video [N] [--sortie nom.mp4] [--force]   rendu complet avec le tirage enregistré -> out/<id>.mp4
"""
import sys, pathlib
from moteur import sorties

def main():
    if len(sys.argv) < 3: raise SystemExit(__doc__)
    ep, action, reste = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3:]
    force = "--force" in reste; reste = [r for r in reste if r != "--force"]
    if action == "tirage":
        import json
        from moteur import tirage
        d = json.loads(ep.read_text(encoding="utf-8"))
        if not tirage.actif(d): raise SystemExit("cet épisode n'a pas de bloc « tirage »")
        t = d["tirage"]
        if t.get("fixe") and not force:
            r = t.get("resultat"); tirage.verifier(d, r); print("  tirage fixé dans le json (\"fixe\": true) : pas de nouveau tirage (--force pour retirer)")
        else:
            graine = int(reste[reste.index("--graine") + 1]) if "--graine" in reste else None
            r = tirage.tirer(d, graine); tirage.verifier(d, r); tirage.ecrire(ep, "resultat", r)
            print(f"  nouveau tirage enregistré dans {ep.name} (graine {r['graine']})")
        print("\n".join(tirage.resume(d, r)))
        print("\n  texte de la voix (une ligne = une prise de parole) :")
        for i, l in enumerate(tirage.texte_voix(d, r)): print(f"    {i:2d}  {l}")
        print("\n  à coller dans ElevenLabs :\n  " + " ".join(tirage.texte_voix(d, r)))
        return
    if action == "prises":
        from moteur.episode import Episode
        e = Episode(ep)
        for i, t in enumerate(e.prises): print(f"  prise:{i:<3d} {t:7.3f} s")
        print(f"  voix : {e.duree:.3f} s")
    elif action == "calage":
        fs, pb = sorties.calage(ep)
        print("\n".join(f"  ! {p}" for p in pb) or "  calage OK"); print("\n".join(map(str, fs)))
    elif action == "planche":
        from moteur.episode import Episode
        sorties.annoncer(Episode(ep))
        f, av = sorties.planche(ep)
        print("\n".join(f"  ! {a}" for a in sorted(av))); print(f)
    elif action == "image":
        from moteur.episode import Episode
        from moteur.scene import Ctx, image
        from moteur.rendu import png
        e = Episode(ep); c = Ctx(e); t = float(reste[0]); svg, _ = image(c, t)
        print(png(svg, c.W, c.H, sorties.OUT / f"{e.id}_{t:.2f}.png"))
    elif action == "couverture":
        print(sorties.couverture(ep))
    elif action == "video":
        nom = None
        if "--sortie" in reste:
            i = reste.index("--sortie"); nom = reste[i + 1]; reste = reste[:i] + reste[i + 2:]
        f, av, ecart = sorties.video(ep, int(reste[0]) if reste else 0, nom, force)
        print("\n".join(f"  ! {a}" for a in av)); print(f"  écart max événement / image : {ecart * 1000:.1f} ms"); print(f)
    else:
        raise SystemExit(__doc__)

if __name__ == "__main__":
    main()
