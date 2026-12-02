# Kit de production — « ET SI C'ÉTAIT TOI ? » (v4.1, style validé le 19/11/2026)

Les fichiers de ce dossier sont le code complet pour fabriquer un épisode. Pour un nouvel épisode : copier le dossier dans un dossier de travail, remplacer `voix.mp3`, adapter `timing.py` (liste des phrases), `scenes2.js` (plans) et `sfx.py` (bruitages), puis suivre le guide de production.

Fichiers : core.js (moteur et personnage), index.html (page, bandeau, sous-titres, boutons, ambiance), scenes2.js (modèle de scènes), timing.py, sfx.py, sfxlib.py, render.py, build.py, shot.py, sheet.py.
Compléments (pastille à deux lignes, carte « VOUS AVEZ CHOISI », couvertures v3) : voir `kit_complements.md`, qui reste dans le projet.

## Style validé le 19/11
**Personnage : on garde le personnage actuel** (proportions rondes, grosse tête, visage neutre, sweat jaune) pour qu'il reste un avatar du spectateur.
- sourcils fins et discrets ; expressions `neutre` (presque tout l'épisode), `inquiet` (tension), `peur` et `choc` réservées aux 2-3 temps forts (`fig.set({ expr: 'peur' })`) ;
- profil pour marcher de côté (`walkSide`, déplacement de `STRIDE * s` par radian de phase sinon les pieds glissent) ; vers la caméra ou en s'éloignant (`back: true`) : `walkFront` ; `walkPose` est abandonnée ;
- pas d'ombrage sur le visage ; léger ombrage sur le sweat.

**Rendu : terne, sombre, oppressant, mais lisible.**
- Plusieurs lumières possibles, mais chacune n'éclaire que son voisinage (`lightPool`, `lightCone`) avec de grandes zones noires entre elles (`darkness`).
- Couleurs éteintes, teinte froide, rouge `#e8323a` en accent ; décors usés (`grime`).
- Noirs remontés (`lift`), liseré de lumière froide sur le personnage (`figRim`, `rim`) ; jamais de noir total plus d'une seconde.
- Grain, texture, brume, poussières, vignette. Pas de halo (bloom) : écarté.
- Palettes de décor : teintes sourdes plutôt qu'aplats vifs.

## Pipeline
```bash
mkdir -p ep && cd ep
npm init -y && npm i @fontsource/oswald     # police des sous-titres (pas de Google Fonts)
# placer ici : voix.mp3 + tous les fichiers du kit
python3 timing.py                           # calage → timing.json + timing.js
python3 shot.py prev/a 1 5 12 20 ... && python3 sheet.py prev/a prev/sheet.png 5   # contrôle
python3 render.py                           # toutes les images, en parallèle ; écrit dur.txt
python3 sfx.py                              # bruitages → sfx.wav (lit dur.txt et events.json)
python3 build.py episode_<nom>.mp4          # mixage + encodage + vérifications
```
Options : `render.py --start 20 --dur 5 --out fr_test` (extrait), `--fps 60` ; `build.py --sfxvol .55 --crf 22`.

## Options (`CFG`, toutes facultatives)
`fx`, `tr` (`'fade'`), `trDur` (0,22 s), `handheld` (0,6), `grain` (0,08), `pill`, `pillT`, `pillText`, `counter` (`[[Wd(17,6), 'NUIT 47'], …]`), `clock(t)`, `tint(t)`, `loop`, `loopDur` (1 s), `flashAt`.
Ambiance : `sat` (0,74), `lift` (0,035), `shadows` (1,05), `grade` (0,4) avec `gradeTop` / `gradeBottom`, `texture` (0,5), `fog` (0,35) avec `fogColor`, `dust` (0,5), `flicker` (0,4), `figRim` (0,35), `bloom` (0).
Par plan (`shots.push({...})`) : `tr`, `trDur`, `fog`, `dust` ; dans `cam()` : `rot`, `steady: true`. `t1` peut être omis.
Personnage (`fig.set`) : `expr`, `brow`, `browOp`, `pupS`, `sweat`, `tilt`, `breath`, `shadow`, `kneeK`, `elbowK`, `rim`, `rimCol`, `view: 'side'`, `blink: 0` (yeux fixes).
Aides de `core.js` : `easeInOut`, `easeOutBack`, `smooth`, `steps`, `noise1`, `handheld`, `shake`, `autoBlink`, `walkSide`, `walkFront`, `STRIDE`, `lightCone`, `lightPool`, `darkness`, `grime`, `flickerSoft`.
Exemples : marcher de côté `fig.set(Object.assign({ x: x0 + STRIDE * .6 * 9 * lt, y: 628, s: .6 }, walkSide(lt * 9)))` ; regard lissé `gaze: steps(lt, [[0,[-1,0]], [.8,[1,0]]], .15)` ; impact `cam: (lt,d) => { const s = shake(lt + t0, [EV.stop], 7); return { z: 1, px: s[0], py: s[1] }; }` avec `tr: 'cut'`.

## Règles pratiques
- Dans un plan sombre : décor à au moins 30 % de lumière (`R.cor.update(0, .3)`), voile noir à 0,7 maximum, personnage à `op` 0,5 minimum avec `rim` 0,7 à 0,9.
- Textes et chiffres dans un cadre, centrés avec `'dominant-baseline': 'central'`, avec de la marge.
- Coupe sèche sur les ruptures, fondu ailleurs ; image tenue sur les silences longs.
- Pendant les 6 premières secondes, rien d'important entre 15 et 21 % de la hauteur (pastille de vote) ; rien d'important sous le bandeau pendant les zooms.
- 30 i/s est la norme ; le rendu s'exécute toujours en avant-plan.

## Kit 3D (test, série « Le Signal 9 », 22/11)
Même pipeline, même charte : chaque plan 3D est rendu (Three.js) dans une image du plan SVG, donc l'étalonnage, le grain, la texture, la brume, les poussières, la caméra à l'épaule, les fondus, le bandeau, les sous-titres et les boutons s'appliquent tels quels. On peut dessiner par-dessus en SVG (`darkness`, `lightCone`, `grime`, textes).
Fichiers : `three.iife.js` (Three.js), `core3d.js` (moteur, héros, lumières, écrans), `decor_s9.js` (décors du Signal 9), `index3d.html` (page qui charge la 3D et `scenes3d.js`), `scenes3d.js` (modèle : démo de 3 plans). `render.py` et `shot.py` prennent `index3d.html` automatiquement s'il est présent ; les épisodes 2D ne changent pas.
- Plan : `build(g) { return shot3d(g, (S, cam, g) => { ...; return (lt, t) => { ...; look(cam, [x,y,z], [cible]); }; }, { fogD: .09 }); }`.
- Héros : `const h = new Hero3(S)` puis `h.set({ x, z, ry, walk: ph, amp, expr, gaze, look: [y, x], arms, rim })`. Mêmes couleurs, proportions et expressions que le 2D (`neutre`, `inquiet`, `peur`, `choc`). Marche sans glissement : avancer de `STRIDE3 * amp * ph`. `ry: 0` = face caméra, `Math.PI` = dos, `±Math.PI / 2` = profil.
- Lumières (chacune n'éclaire que son voisinage) : `pool3` (flaque), `cone3` (cône avec faisceau visible, `vis` 0,05 à 0,15), `dying(t)` (lampe qui grésille), `setK(lumière, facteur)`.
- Matières : `matte(couleur, { map: grimeTex(base, graine, [rx, ry]) })` (usure, taches, coulures), `glow(couleur)` (néon, écran). Formes : `box3`, `cyl3`.
- Écrans : `screen3` ou `consoleS9(...)` → `scr.text([['CANAL 09', .22], ['O2 17,1 %', .16, '#e8323a']])` dans update (texte centré, dans un cadre, police Osw).
- Décors S9 : `corridorS9(S, { len, dead })`, `capsuleS9(S, [x,y,z], ry, { on })`, `consoleS9(S, [x,y,z], ry, { c, k })`.
- Rendu : ≈ 1 s par image ici sans carte graphique (1080×1920) ; plus rapide sur ton PC. Contrôle en `shot.py` 540 px comme d'habitude. Pour accélérer : `R3.W = 720; R3.H = 1280` en tête de `scenes3d.js`.

## Mise à jour du 23/11 (Ascenseur EP5) — réglages validés, voir `guide_production.md` §3 et §4
- `index.html` intègre désormais la pastille à deux lignes, la carte « VOUS AVEZ CHOISI » (§1 et §2 de `kit_complements.md`) et le texte « COMMENTE A OU B » (`CFG.cta` = temps d'apparition ; sous-titres remontés à 37 % pendant l'appel). Il charge `env.js`, `core.js`, `looks.js` puis le fichier de scènes (`scenes_ep5.js` : renommer la ligne `<script src=…>` pour un autre épisode).
- `timing.py` : durée lue dans le mp3, jetons de ponctuation retirés des sous-titres, phrase coupée (« … — ») gérée.
- `voix_montage.py` : montage de la voix (bande téléphone, voix de personnage modulée, onomatopée dite retirée, fragment coupé par grésillement, silences ajustés). Ensuite : `env.js` (enveloppe de la voix, sert aux lèvres et aux ondes d'écran).
- `scenes_ascenseur_ep5.js` : modèle de référence. À reprendre : `F(cx, cy, z, sx, sy)` (caméra centrée sur un point du décor), un décor par lieu construit une fois et piloté par le temps global (`hall` + `hallUpd`), `briFilter` (contre-jour des figurants), `MIR` / `unflip` (décor en miroir, textes à l'endroit), `turnPose` (têtes qui se tournent ensemble), escalier en perspective (point de fuite commun au sol), ouverture nerveuse, séquence immobile avec poussée + réaction, écran de décision qui suit la voix (`steps` sur la caméra).
- `sfx_ascenseur_ep5.py` : modèle de bruitages (moteur qui monte, cliquetis des portes, ding sur la coupure, pas, drone et battements de fin).
- Machine à 2 cœurs : rendre en deux moitiés (`render.py --start 0 --dur 31 --out frames` puis `--start 31 --out frames_b`, renuméroter), remettre `dur.txt` à la durée totale avant le bruitage.

## Mise à jour du 24/11 — les mêmes réglages en 3D
- `index3d.html` : à jour comme `index.html` (pastille à deux lignes, carte « VOUS AVEZ CHOISI », texte « COMMENTE A OU B », `env.js`).
- `core3d.js` : `new Hero3(S, { sweat, hair, jean })` pour les seconds rôles ; la bande et le col du sweat suivent sa couleur (plus de jaune).
- `scenes3d.js` : nouveau modèle 3D (décor de démonstration Signal 9, calage de l'Ascenseur EP5). À reprendre : `aim(cam, point, distance, angle, hauteur, secousse)` pour viser un point, `camKeys` pour une caméra qui suit la voix, `pushIn` pour les poussées, un décor par lieu (`decor`) + un état piloté par le temps global (`decorUpd`), un plan qui suit un plan proche avec la même fonction de caméra (ex. `CAM5`), figurants qui tournent la tête ensemble, écran de décision (cible basse pour garder les pieds au-dessus du texte et des boutons). L'ancienne démo est gardée dans `scenes3d_demo_s9.js`.
- Distances de caméra en 3D (fov 50, format vertical) : gros plan visage ≈ 1,5-2 m, plan moyen ≈ 3-4 m, plan large ≈ 6-7 m ; ambiance `amb` ≈ 1,1 et une lumière d'appoint près de chaque élément important pour qu'il ne se perde pas dans le noir.
