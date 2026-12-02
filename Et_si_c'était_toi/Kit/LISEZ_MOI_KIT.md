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

## Kit 3D (à jour au 24/11)
Même pipeline et même charte que le 2D : chaque plan 3D (Three.js) est affiché dans le plan SVG, donc l'étalonnage, le grain, la brume, la caméra à l'épaule, les fondus, le bandeau, les sous-titres et les boutons s'appliquent tels quels. Les épisodes 2D (`index.html`, `core.js`, `scenes2.js`) ne changent pas.

Fichiers : `three.iife.js`, `core3d.js` (moteur, héros, lumières, lieux), `decor_s9.js` (pièces du Signal 9), `index3d.html` (page), `scenes3d.js` (modèle d'épisode : démo Signal 9), `scenes3d_test_appart.js` (épisode de test de l'appartement), `timing_demo.js` (calage de démonstration, utilisé seulement si `timing.js` est absent), `lieux/` (lieux, plans, registre, vues de référence), `voir_lieu.html`, `voir_plan.html`, `voir_perso.html`, `check_lieux.py` / `.ps1`.

### Lieux persistants
Un lieu = un fichier `lieux/<serie>_<lieu>.js` qui appelle `lieu({ id, serie, nom, version, dims, env, repos, anchors, build, state, life })` :
- `build(S)` construit le décor **une seule fois par épisode** et renvoie `D` (les objets à animer) ;
- `state(D, t, o)` applique l'état au temps global (lumières, portes, écrans) ; `repos` = état par défaut ;
- `life(D, t)` anime l'ambiance en permanence (au moins 2 mouvements discrets par pièce) ;
- `anchors` : cadrages `{ cible: [x,y,z], distance, angle, hauteur, ref }` et places `{ pos: [x,y,z], ry }` (un même nom peut être les deux).
Unités : 1 = 1 m, héros 1,5 m ; angle 0 = caméra au sud (+z) de la cible, −π/2 = à l'ouest ; `ry` 0 = regarde vers +z.
Un lieu complexe part d'un **plan coté validé** (`lieux/plans/<id>.plan.js`, affiché par `voir_plan.html?plan=<id>` avec les images de l'épisode de référence) : le modèle lit ses cotes dans le plan.
Lieux existants : `s9_salle_controle` (démo), `quivitchezmoi_appartement` (Nora, EP1 : entrée, couloir, cuisine-séjour, chambre ; états `moment` nuit/matin, `heure`, lumières `reglette`, `suspension`, `lampadaire`, `plafonnier`, `chevet`, `palier`, portes `entree`, `chambre`, `sdb`, objets `tasse`, `mot`, `cles`, `vapeur`). **v2 (26/11)** : chambre libre au sud du couloir (x 6,4-9,3 ; z 4,6-6,8, intérieur non détaillé), porte fermée de 0,60 m dans le mur sud du couloir entre le cadre et la console (plan : `portesFermees`, posée en applique, le mur existant n'est pas percé), cadrage `couloir.rangement` (vue de référence). Les cadrages `couloir.enfilade` et `couloir.chambre` ne voient pas ce pan de mur (seul le chambranle affleure au bord droit de l'enfilade) : utiliser `couloir.rangement` ou une clé propre à l'épisode. Convention (26/11) : l'immeuble autour n'est pas modélisé, les appartements voisins sont censés s'empiler dans le vide à côté ; une pièce peut donc déborder de l'emprise d'origine tant qu'elle ne chevauche ni le palier (x ≥ 9,5 ; z 2,2-5,5) ni une zone vue par la caméra.

Dans un fichier de scènes :
```js
const L = lieu3d('quivitchezmoi_appartement', {
  ajouts(S, D) { D.hero = new Hero3(S, { nom: 'héros' }); },          // objets de l'épisode (permis), jamais déplacer l'existant
  etat: (D, t, o) => ({ moment: t < 4 ? 'nuit' : 'matin', entree: prog(t, 1, 2) }),
  anime(D, t, o) { D.hero.set(Object.assign(place('cuisine.face'), { expr: 'inquiet' })); }
});
shots.push({ t0: 0, loc: 'CUISINE', cam: () => ({ z: 1 }), build: g => L.plan(g, { cam: (c, lt) => aim(c, 'cuisine.fenetre', { dd: -.2 * lt / 4 }) }) });
```
Les plans ne bougent que la caméra. Caméra : `aim(cam, point, d, angle, hauteur, secousse)` ou `aim(cam, 'zone.cadrage', { d, dd, yaw, dyaw, pitch, dc, j })` ; `ak('zone.cadrage', o)` donne une clé pour `camKeys(t, [[t0, 'ancrage'], [t1, clé]], durée)` ; `pushIn`, `shake3`, `place('nom')` → `{ x, z, ry }`. Options d'un plan : `fov`, `env: { fogD, amb }`, `over(g)` (SVG par-dessus), `life: false`, `ombres: ['nom de lumière', …]`.

### Verrouillage
- Chaque lieu porte une **empreinte** (forme, matière et position au mm de chaque objet, ancrages, ambiance). Le registre `lieux/registre.json` (+ `registre.js` lu par la page) garde l'empreinte validée et la liste des objets.
- `check_lieux` (`python3 check_lieux.py` ou `.\check_lieux.ps1`) : compare l'empreinte au registre (REFUSÉ si modifié, avec les objets ajoutés `+` et déplacés `−`), re-rend les vues de référence `lieux/ref/<id>_<vue>.png` (plan de dessus + cadrages `ref: true`) et signale tout écart au-delà du seuil (0,5 % des pixels / écart moyen 1,5 ; carte dans `lieux/ref/ecarts/`), cherche le **z-fighting** (faces de matières différentes confondues) et l'**acné d'ombre**. Code de sortie 1 si refus.
- Valider après avoir regardé `voir_lieu.html?lieu=<id>` : `check_lieux --valider <id>` (ajouts seulement) ; `--force` si des éléments validés ont été modifiés.
- La page signale un lieu non validé ou modifié ; `render` refuse alors de rendre (`--force` pour un essai). Un épisode qui déplace un objet du lieu dans `ajouts()` déclenche une erreur.
- Collisions : si un personnage (Box3) traverse un mur ou un meuble, `shot` et `render` affichent un avertissement.

### Personnage 3D
`new Hero3(S, { modele, sweat, hair, jean, coiffure, nom, idle, contact, rim, seed })`.
- **Modèle de référence = Nora** (kit validé, `lieux/ref/perso_nora_reference.png`), uniforme pour tous les personnages principaux : tête 0,8, cou dégagé, buste fin, membres ×1,12, sweat uni à petite encolure, yeux ovales, petit nez, joues rosées, sourire au repos. `modele: 'f'` (héroïnes : cheveux longs de Nora, coiffure `'longs'`) ; `modele: 'h'` (héros, défaut : même base, buste un peu plus large, cou plus épais, houppe). `silhouette: 'ancienne'` = l'ancien héros rond. `voir_perso.html?modeles=f,h`.
- Puis `h.set({ x, z, ry, walk: phase, amp, expr, gaze, look: [y, x], arms, tilt, rim })`.
- Coiffure par défaut `'houppe'` (aussi `'frange'`, `'epis'`, `'courte'`) ; `voir_perso.html` montre le personnage (face, 3/4, profil, dos, expressions) ; `?coiffures=houppe,frange`, `?marche`, `?tetes`.
- Marche : avancer de `STRIDE3 * amp * phase` (pieds sans glissement). Repos automatique (appui, tête, respiration, yeux) sauf `idle: false`. Ombre de contact au sol (`contact`, 0 = aucune).

### Rendu et finitions
- La 3D est copiée telle quelle dans le plan (plus de JPEG intermédiaire ; `?jpeg` = ancien mode) ; tramage partout et vignette tramée : pas de bandes dans les noirs.
- Rendu tonal AgX, exposition 1,1 (`?tm=aucun|aces|agx&expo=…` pour un essai). Pas de halo.
- Au plus 2 lumières avec ombres par plan (choisies selon ce que voit la caméra, ou `ombres` du plan).
- Décor : arêtes biseautées automatiquement (`box3(..., { r: 0 })` pour une arête vive), `piece3(S, room, { coupes, plinthe })` (plinthes + occlusion des angles), `contact3(S, [x0,z0,x1,z1])` (ombre sous un meuble), `aoBande(...)`. Cônes `cone3` : poussière 3D dans le faisceau (`poussiere: false` pour l'ôter).
- Lumières : `pool3`, `cone3` (`vis` 0,03 à 0,1), `setK`, `dying`. Matières : `matte`, `glow`, `grimeTex`. Écrans : `screen3(...).text([...])`. Distances : gros plan visage 1,3-2 m, plan moyen 3-4 m, large 6-7 m.

### Commandes
```bash
python3 shot.py prev/a 1 5 12               # captures (540 px)
python3 render.py [--ss 1.5] [--force]      # rendu ; --ss 1.5 = suréchantillonné, version finale seulement
python3 check_lieux.py [id] [--valider id [--force]]
```
Sans Python (Windows, Edge) : `.\shot.ps1 prev/a 1 5 12 [-Query '&scenes=scenes3d_test_appart.js']`, `.\render.ps1 [-SS 1.5] [-Force] [-Query …]`, `.\sheet.ps1 prev/a prev/sheet.png 5`, `.\check_lieux.ps1 …` (utilisent `edge.ps1`). `index3d.html?scenes=autre.js` charge un autre fichier de scènes.
Durée mesurée (RTX 3060 Ti, 1080×1920, rendu + capture) : démo 61 ms par image (93 ms avant la refonte), appartement 72 ms ; `--ss 1.5` ne coûte presque rien sur carte graphique.
## Mise à jour du 23/11 (Ascenseur EP5) — réglages validés, voir `guide_production.md` §3 et §4
- `index.html` intègre désormais la pastille à deux lignes, la carte « VOUS AVEZ CHOISI » (§1 et §2 de `kit_complements.md`) et le texte « COMMENTE A OU B » (`CFG.cta` = temps d'apparition ; sous-titres remontés à 37 % pendant l'appel). Il charge `env.js`, `core.js`, `looks.js` puis le fichier de scènes (`scenes_ep5.js` : renommer la ligne `<script src=…>` pour un autre épisode).
- `timing.py` : durée lue dans le mp3, jetons de ponctuation retirés des sous-titres, phrase coupée (« … — ») gérée.
- `voix_montage.py` : montage de la voix (bande téléphone, voix de personnage modulée, onomatopée dite retirée, fragment coupé par grésillement, silences ajustés). Ensuite : `env.js` (enveloppe de la voix, sert aux lèvres et aux ondes d'écran).
- `scenes_ascenseur_ep5.js` : modèle de référence. À reprendre : `F(cx, cy, z, sx, sy)` (caméra centrée sur un point du décor), un décor par lieu construit une fois et piloté par le temps global (`hall` + `hallUpd`), `briFilter` (contre-jour des figurants), `MIR` / `unflip` (décor en miroir, textes à l'endroit), `turnPose` (têtes qui se tournent ensemble), escalier en perspective (point de fuite commun au sol), ouverture nerveuse, séquence immobile avec poussée + réaction, écran de décision qui suit la voix (`steps` sur la caméra).
- `sfx_ascenseur_ep5.py` : modèle de bruitages (moteur qui monte, cliquetis des portes, ding sur la coupure, pas, drone et battements de fin).
- Machine à 2 cœurs : rendre en deux moitiés (`render.py --start 0 --dur 31 --out frames` puis `--start 31 --out frames_b`, renuméroter), remettre `dur.txt` à la durée totale avant le bruitage.


## Règles 3D à demeure (25/11, retours sur « Qui vit chez moi ? » EP1)
**Plans**
- Une action = un plan continu : quand le personnage se retourne ou se déplace, la caméra le suit dans le même plan (`camKeys` sur le temps global), pas de coupe entre « de dos » et « de face ».
- Un même lieu se montre toujours depuis le même côté : une porte vue du couloir puis de la chambre égare le spectateur. Le jour et la nuit d'un même endroit gardent exactement le même cadrage.
- Pas de gros plans de serrure, de poignée ou de vide-poche (rendu pauvre en 3D) ; un objet se montre en plan moyen, en situation.
- Jamais deux fois le même cadrage dans un épisode, sauf écho voulu et dit (ouverture / fin).
- Le plan d'une option A/B montre ce qu'elle est concrètement (ex. B la caméra : l'objet caméra ou téléphone posé entre les bocaux), jamais un décor vide.
- Transition jour ↔ nuit : fondu par le noir (`tr: 'dip'`, ≈ 0,5 s), jamais une coupe sèche du clair au sombre.
- Plan large : le personnage dans le cadre, recentré (clé de caméra propre à l'épisode), pas l'ancrage brut.
**Personnage**
- Pose couchée : pas de rotation brute du héros (raide, mal posé) ; il faut une vraie pose dans `core3d.js` (`pose: 'couche'` : tête sur l'oreiller, bras le long du corps, jambes sous la couette), sinon ne montrer que la tête et l'oreiller.
- Ombre indistincte (intrus) : matière noire unie (`MeshBasicMaterial` 0x050506), aucun trait du visage.
**Rendu**
- Fenêtres et grilles fines scintillent (crénelage) : rendu final en `--ss 1.5`.
- Plans de nuit : vérifier la lisibilité (décor ≥ 30 %), monter `env.amb` du plan plutôt que d'allumer une lumière invraisemblable.
**Son**
- Bruitages fabriqués avec Earshot (`python -m earshot make --sound <id> -o es/<nom>.wav`, catalogue : `python -m earshot sounds`), jamais de synthèse maison. Bas : ≈ 20 dB sous la voix.
- Pas d'ambiance continue en boucle (`room_tone`) : souffle parasite sur toute la vidéo.
- `floor/creak` sonne comme une braguette : à éviter.
- Musique (Interloper) : passe-bas ≈ 650 Hz (un passe-bas à 230 Hz la rend inaudible sur téléphone), ≈ 6 dB sous la voix, qui monte vers l'appel au vote.
- Voix ElevenLabs inégale d'une phrase à l'autre : compresser la voix avant le mixage (niveau constant), sinon la fin paraît très forte.

## Ajouts communs du 25/11 (EP1 « Le café », corrections)
- `core3d.js` : `Hero3.set({ pose: 'couche', lit: .6 })` — couché sur le dos, (x, z) = centre de la tête sur l'oreiller, corps vers le +z local (`ry: π/2` : pieds vers +x), bras le long du corps, couette bombée et revers du drap (`couette`, `drap` : couleurs) ; collisions ignorées dans cette pose.
- `core3d.js` : `cle3(matière, échelle)` — vraie clé (tête percée, lame crantée, rainures), lame vers +x ; pour une serrure, l'accrocher au groupe de la porte (`D.portes.entree.g`) et la tourner sur x.
- `index3d.html` : `tr: 'dip'` devient un vrai fondu par le noir (le plan précédent s'assombrit sur `trDur`, le nouveau s'éclaircit sur `trDur × 1,6` ; `trDur: .2` ≈ 0,5 s).
- `build.py` : voix compressée par défaut avant le mixage (dynaudnorm + compresseur + limiteur ; `--nocomp` pour l'ancienne voix brute).
- Objet du lieu à animer (ex. poignée) : jamais le déplacer ; le masquer à l'image dans `anime()` et animer une réplique clonée dans `ajouts()`.
- Un geste d'un personnage = un seul plan (il se retourne, la caméra le suit) : un fondu entre deux plans où il apparaît le dédouble.
- Caméra à l'épaule des plans 3D : `CFG.handheld: 0` et `window.HAND3 = .6` (dans `aim`, en 3D). L'ancienne, en 2D sur l'image 3D, était arrondie au pixel : sauts d'1 px toutes les 4 images, saccades visibles sur les fenêtres et les meubles.
- Ombres : les 2 lumières avec ombres sont choisies une fois par plan (`cam.userData.ombresKeep`) ; choisies à chaque image, elles basculaient avec le vacillement des lumières.
- Défaut connu du lieu `quivitchezmoi_appartement` : les fonds « vis-à-vis » des fenêtres cuisine et chambre se chevauchent dans le même plan (x 5,3 à 5,95) → l'immeuble d'en face scintille vu en biais depuis la cuisine. Contourné dans l'épisode (fond de la chambre repoussé par `polygonOffset` dans `anime()`) ; à corriger dans une prochaine version du lieu, si tu le décides.
- `loc` d'un plan peut être une fonction du temps (`t => …`) quand la caméra passe d'une pièce à l'autre dans le même plan.
- Boucle : finir le dernier plan sur le cadrage exact de la 1re image ; le fondu de boucle ne change alors que la lumière.
- Grain : 15 changements par seconde, calés sur les images (`index3d.html`). À 24/s dans une vidéo à 30 i/s, il se figeait 1 image sur 5 : clignotement régulier sur toute la vidéo, très visible sur les zones claires (fenêtres).
- Texture de pellicule (`index3d.html`) générée en 1080 × 1920 avec un vrai bruit 2D : `noise1(x, graine)` est 1D, une graine par ligne dessinait des stries horizontales sur toute l'image en HD. Grain à l'échelle 1:1 (`23.7cqw` = 256 px en 1080).
- `build.py` : encodage `-preset slow -tune film`, `crf` 23, débit max 6 M (≈ 22 Mo pour 63 s, boutons A/B nets ; `--crf 19 --maxrate 12M` ≈ 67 Mo, grain plus fin).

## Résultats de vote (`resultats.js`, 26/11)
Remplace le §2 de `kit_complements.md`. Carte et story ont une seule source : ne plus les styliser ailleurs.
- **Carte vidéo** : `CFG.prevVote = { a, b, la, lb, t: [.3, 2.8] }`, `la` / `lb` = **noms courts des choix** (obligatoires, ceux des boutons de l'épisode voté), `a` / `b` = **nombres de votes** (+ `tirage: 'A'|'B'` si égalité). Copier `resultats.js` avec `index.html` / `index3d.html` dans le dossier de l'épisode.
- **Story** : `python resultats.py --nom "Une nuit dans l'ascenseur" --ep 4 --a 5 --b 1 --la "Écouter le message" --lb "Monter au douze" --suite "Les clients"` (`--tirage`, `-o` ; couleur et emblème de couverture choisis d’après le nom ; `--couleur "#rrggbb"` pour une histoire inconnue, `--embleme` pour forcer ; mise en page modèle Ascenseur EP4) ; affiche aussi la ligne de légende et la ligne CFG. Fichiers : `resultats.py`, `resultats.html`, `resultats.js`.
- Anciennes versions des pages : `_avant_resultats/`.

## Règles d'uniformisation (26/11, Phare EP4) — valables pour tous les épisodes, 2D et 3D
**Écran A/B**
- **Surbrillance des choix** (comme Ascenseur EP5) : pendant l'énoncé de A, l'objet du choix A s'allume **en orange** ; pendant B, celui de B **en bleu** (couleurs des boutons). Sur « A ou B ? », les deux l'un après l'autre, calés sur les mots, puis pulsation alternée. En plus des bulles et de la caméra qui va vers l'option.
- Une courte relance avant « A : … » dans le script (ex. « Que fais-tu ? »).
**Son**
- Bruitages **avec Earshot uniquement** (remplace les bruitages synthétiques `sfxlib.py` du guide §4), discrets ; craquements faibles ; `floor/creak` à éviter.
- Vent d'ambiance accepté s'il reste très léger (exception à « pas d'ambiance en boucle »).
- Balises dites dans le mp3 (`[exhales]`…) : coupées au montage.
- Voix d'une menace (même si elle imite le héros) : traitée (plus grave, doublée, léger écho) **et** montrée comme extérieure : main du héros sur sa bouche, ondes / buée venant d'à côté.
**Image**
- Les actions se lisent et sont crédibles : courir vite pour se cacher, s'agenouiller pour se faire petit, jaillir d'un coup, pousser une porte du bon côté (côté verrou, opposé aux gonds).
- Menace invisible (selon l'histoire, voir son document) : sans lumière, ni forme ni ombre, on la ressent ; son ombre seulement à la lumière.
- Cohérence avec l'épisode précédent (décor, côtés, perspective) vérifiée avant rendu.
**Votes**
- Carte et story via `resultats.js` / `resultats.py` (nombres de votes) ; la ligne « Résultat » de la légende est celle qu'imprime `resultats.py`.
