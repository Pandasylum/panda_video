// scenes3d_ep1_cafe.js — « QUI VIT CHEZ MOI ? » · EP1 « Le café » (refonte 3D du 24/11, voix de Nora, musique Interloper)
// Lieu persistant : quivitchezmoi_appartement (validé, jamais modifié : les plans ne déplacent que la caméra).
// Calage : phrases de phrases_ep1.py (numéros ci-dessous). 0 « Quelqu'un est entré » · 1 « Pendant que je dormais » · 2 « m'a préparé mon café »
// 3 « tasse encore chaude » · 4 « Sans sucre… comme je le bois » · 5 « Je vis seule » · 6 « verrouillé » · 7 « aucune trace » · 8 « une clé »
// 9 « passée devant ma chambre » · 10 « porte entrouverte » · 11 « me regarder dormir » · 12 « un petit mot » · 13 le mot · 14 « cette écriture »
// 15 « J'espère que je me trompe » · 16 « mes clés » · 17 « un double » · 18 « elle peut entrer » · 19 « une décision » · 20 A · 21 B · 22 « dis-moi » · 23 « Parce que… »
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const DURV = Te(23) + .2;
const envAt = t => ENV[Math.max(0, Math.min(ENV.length - 1, Math.round(t * 30)))] || 0;
const EV = {
  open0: 0, open1: 1.5,                 // la porte d'entrée s'ouvre sur le palier (nuit)
  morning: Ts(2) - .02,                   // « Et cette personne m'a préparé mon café » : le matin, le café
  cup: Ts(3), face: Ts(4) - .05,          // Nora à la tasse puis face caméra
  worry: Wd(4, 7),                        // « Exactement comme je le bois »
  night2: Ts(11) - .08, night2e: Te(11) + .25,   // retour sur la nuit : « à me regarder dormir »
  read: Ts(14), last: Ts(23)              // « Cette écriture… » · « Parce que… » : la porte d'entrée bouge d'un cran
};
const T6 = Ts(6) - .05, T7 = Ts(7) - .05, T8 = Ts(8) - .05, T9 = Ts(9) - .05, T17 = Ts(17) - .05, T18 = Ts(18) - .05, T20 = Ts(20) - .15, T21 = Ts(21) - .15;
const LOCK1 = Wd(6, 5) - .05, LOCK2 = Wd(6, 5) + .42;   // double tour (mêmes temps que les bruits lock_key de sfx_ep1_cafe.py)
const H1 = T7 + .45, H2 = T7 + 1.2;                       // la poignée s'abaisse deux fois (bruits lock_latch)
const pulse = (t, a) => Math.min(easeOut(prog(t, a, a + .1)), 1 - easeInOut(prog(t, a + .42, a + .6)));
const KEY_ARM = [-1.5, -.15, -.75], PHONE_ARM = [-1.2, .5, -2.35], REST_ARM = [0, .12, -.12];
const PA0 = Wd(22, 2) - .05, PA1 = Wd(22, 4) - .05;      // écran de vote : sur « A », Nora porte de nouveau le téléphone à l'oreille   // bras gauche : la clé devant le visage · le téléphone à l'oreille
const TURN0 = EV.face - .45, TURN1 = EV.face + .4;   // Nora se retourne (≈ 0,85 s)
const night = t => t < EV.morning || (t > EV.night2 && t < EV.night2e);
window.HAND3 = .6;   // caméra à l'épaule en 3D (continue) à la place de celle en 2D (arrondie au pixel)
const CFG = {
  handheld: 0,
  clock: t => { const n = t < EV.morning ? 3 * 3600 + 17 * 60 : t > EV.night2 && t < EV.night2e ? 3 * 3600 + 17 * 60 + 40 : 7 * 3600 + 4 * 60 + Math.floor(Math.max(0, t - EV.morning)); return fmt(n); },
  pillEp: 'ÉPISODE 1 · QUI VIT CHEZ MOI ?', pillEpCol: '#c08a5e',
  btnT: [Ts(20), Ts(21)], pA: [Ts(20), Te(20)], pB: [Ts(21), Te(21)], both: Ts(22), cta: Ts(22) - .1,
  labelA: 'LA POLICE', labelB: 'LA CAMÉRA', loop: Te(23) + .12,
  gradeTop: '#5a5048', gradeBottom: '#141a26', fogColor: '170,165,160'
};
const RED = ['entré', 'nuit', 'café', 'chaude', 'clé', 'entrouverte', 'dormir', 'mot', 'double', 'police', 'caméra', 'seule', 'décision', 'entrer'];

// ---------- lieu : l'appartement de Nora ----------
const L = lieu3d('quivitchezmoi_appartement', {
  ajouts(S, D) {
    D.nora = new Hero3(S, { modele: 'f', rim: .7, nom: 'Nora' });
    D.intrus = new Hero3(S, { sweat: 0x2a2c33, hair: 0x15161a, rim: .3, glow: 0, nom: 'intrus' });
    D.intrus.root.traverse(m => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: 0x050506 }); });   // ombre indistincte : on découvrira plus tard que c'est sa meilleure amie
    // option B : petite caméra posée entre les bocaux de l'étagère (dessus 1,58 m, bocaux à x 2,6 et 2,78), objectif vers la porte, voyant rouge
    const cg = D.camB = new THREE.Group(); cg.position.set(2.69, 1.58, .222); cg.rotation.y = .3; S.add(cg);
    box3(S, matte('#d9d6cf', { m: { roughness: .45 } }), [.066, .066, .05], [0, .035, 0], { r: .014, p: cg });                 // boîtier blanc
    box3(S, matte('#121316', { m: { roughness: .3 } }), [.054, .054, .004], [0, .037, .0255], { r: .01, p: cg, cast: false });   // face noire
    const ob = cyl3(S, matte('#2a2c31', { m: { roughness: .3, metalness: .5 } }), [.017, .019, .01, 24], [0, .039, .03], { p: cg }); ob.rotation.x = Math.PI / 2;
    const vr = cyl3(S, new THREE.MeshStandardMaterial({ color: 0x1a2a44, roughness: .05, metalness: .7 }), [.011, .011, .002, 24], [0, .039, .0355], { p: cg, cast: false }); vr.rotation.x = Math.PI / 2;
    D.ledB = box3(S, glow(0xe8323a, 1.4), [.007, .007, .002], [.019, .061, .0285], { r: 0, p: cg, cast: false });
    box3(S, matte('#bdb9b1'), [.04, .006, .036], [0, .003, 0], { r: .002, p: cg });                                                // pied
    const brass = new THREE.MeshStandardMaterial({ color: 0xd2b26a, metalness: .5, roughness: .3, emissive: 0x3a2c10 }), nickel = new THREE.MeshStandardMaterial({ color: 0xc9c7c1, metalness: .5, roughness: .3, emissive: 0x262626 });
    const realKey = cle3;   // vraie clé du kit (core3d.js)
    // 0:17 · la clé dans la serrure haute de la porte d'entrée (côté intérieur), qui fait un double tour
    const PE = D.portes.entree.g;
    D.keyLock = new THREE.Group(); D.keyLock.position.set(-.017, 1.25, .8); PE.add(D.keyLock);
    const kl = realKey(brass, 1.1); D.keyLock.add(kl);   // lame dans le cylindre et la porte (+x local), tête qui dépasse de 3 cm côté pièce
    // 0:18 · poignée qui s'abaisse (tentative d'ouverture) : réplique exacte de la poignée du lieu, montée sur un axe ; l'originale est masquée à l'image
    D.knobOrig = PE.children.filter(m => m.isMesh && Math.abs(m.position.y - 1.0) < .002 && Math.abs(m.position.x + .03) < .006);
    const ros = D.knobOrig.find(m => m.geometry.type === 'CylinderGeometry') || D.knobOrig[0];
    D.knob = new THREE.Group(); D.knob.position.copy(ros.position); PE.add(D.knob);
    D.knobOrig.forEach(m => { const c = m.clone(); c.position.sub(ros.position); D.knob.add(c); });
    // 0:20 · la clé de Nora dans sa main gauche ; 0:36 · le trousseau dans le vide-poche (remplace les clés sommaires du lieu, masquées par l'état cles: false)
    D.keyHand = realKey(nickel, 1.75); D.keyHand.position.set(0, -.25, .075);   // lame entre les doigts, tête dressée au-dessus de la main, à plat face à nous
    D.keyHand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0))); D.nora.arms[1].el.add(D.keyHand);
    const kp = D.cles.position, tr = D.trousseau = new THREE.Group(); tr.position.set(kp.x, kp.y + .004, kp.z); S.add(tr);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.013, .0016, 8, 28), nickel); ring.rotation.x = Math.PI / 2; tr.add(ring);
    [[brass, .25, .003], [nickel, -.65, .006], [brass, 2.4, .009]].forEach(([m, a, y]) => { const k = realKey(m); k.rotation.x = -Math.PI / 2; k.position.x = .021 + .013; const h = new THREE.Group(); h.rotation.y = a; h.position.y = y; h.add(k); tr.add(h); });
    // A · le téléphone de Nora (main gauche, à l'oreille)
    const ph = D.phone = new THREE.Group(); D.nora.arms[1].el.add(ph); ph.position.set(.0, -.26, .035); ph.scale.setScalar(1.15);
    box3(S, new THREE.MeshStandardMaterial({ color: 0xe9e4dc, roughness: .4, emissive: 0x2a2724 }), [.074, .15, .012], [0, 0, 0], { r: .01, p: ph });   // coque claire : lisible sur les cheveux et le fond sombre
    box3(S, new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: .4, roughness: .3 }), [.026, .04, .003], [-.017, .044, .0065], { r: .006, p: ph, cast: false });   // bloc photo
    box3(S, glow(0x8fb4ff, .9), [.066, .14, .002], [0, 0, -.0065], { r: 0, p: ph, cast: false });   // écran allumé (côté joue)
  },
  etat: (D, t, o) => {
    if (t < EV.morning) return { moment: 'nuit', heure: '03:17', plafonnier: 0, reglette: 0, palier: 1, entree: easeInOut(prog(t, EV.open0, EV.open1)) * .95, tasse: false, mot: false, vapeur: 0, cles: false, chambre: .22 };
    if (t > EV.night2 && t < EV.night2e) return { moment: 'nuit', heure: '03:17', plafonnier: .7, reglette: 0, palier: .5, entree: 0, tasse: false, mot: false, vapeur: 0, cles: false, chambre: .3 };
    // matin : « Parce que… » la porte d'entrée bouge d'un cran (un fait du lieu, compatible avec A et B)
    return { cles: false, entree: .035 * easeOut(prog(t, EV.last + .1, EV.last + .7)) };
  },
  anime(D, t, o) {
    // intrus : silhouette sur le palier derrière la porte qui s'ouvre (la nuit seulement)
    const n2 = t > EV.night2 && t < EV.night2e, I = place(n2 ? 'couloir.porte_chambre' : 'palier.intrus'); D.intrus.root.visible = (t < EV.morning && t > .45) || n2;
    D.intrus.set({ x: I.x, z: I.z, ry: I.ry, expr: 'neutre' });
    D.camB.visible = t > Ts(21) - .3; D.ledB.visible = D.camB.visible && Math.floor(t * 1.25) % 2 === 0;   // la caméra n'existe qu'à partir de l'option B
    // clé dans la serrure : seulement le temps du gros plan (« hier soir »), double tour calé sur les deux bruits de verrou
    D.keyLock.visible = t > T6 - .3 && t < T7 + .3;
    D.keyLock.rotation.x = -2 * Math.PI * (smooth(prog(t, LOCK1, LOCK1 + .34)) + smooth(prog(t, LOCK2, LOCK2 + .34)));
    D.knobOrig.forEach(m => m.visible = false);
    // défaut du lieu (25/11) : les fonds « vis-à-vis » des fenêtres cuisine et chambre se chevauchent dans le même plan (x 5,3 à 5,95)
    // → conflit de profondeur, l'immeuble d'en face scintille vu en biais depuis la cuisine (0:13, 0:40). Le fond de la chambre passe derrière.
    D.fenetres.forEach(f => { if (/chambre/.test(f.nom) && !f.ciel.material.polygonOffset) { Object.assign(f.ciel.material, { polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 }); f.ciel.material.needsUpdate = true; } });
    D.knob.rotation.x = -.62 * Math.max(pulse(t, H1), .75 * pulse(t, H2));
    D.trousseau.visible = !(t > T8 - .3 && t < T9 + .3);   // la clé est dans la main de Nora à 0:20
    D.nora.root.visible = true;
    if (night(t)) { D.nora.set({ x: 5.66, z: 1.62, ry: Math.PI / 2, pose: 'couche', lit: .6, blink: 1, expr: 'neutre', look: [0, 0], arms: null }); return; }
    // 0:07 (25/11) une action = un plan continu : Nora quitte le comptoir et se retourne vers nous (pas de coupe dos / face)
    const A = place('cuisine.comptoir'), B = place('cuisine.face'), tk = easeInOut(prog(t, TURN0, TURN1)), dist = Math.hypot(B.x - A.x, B.z - A.z);
    const atCup = t < TURN0, P = { x: lerp(A.x, B.x, tk), z: lerp(A.z, B.z, tk), ry: lerp(A.ry, B.ry, tk) };
    const reading = t > EV.read && t < Ts(16);
    const keyT = t > T8 - .3 && t < T9 + .3, dbl = t > T17 && t < T18;
    const pw = Math.max(Math.min(smooth(prog(t, T20 + .05, T20 + .55)), 1 - smooth(prog(t, T21 - .1, T21 + .2))),
                        Math.min(smooth(prog(t, PA0 - .3, PA0 + .15)), 1 - smooth(prog(t, PA1 - .15, PA1 + .2)))), phoneT = pw > 0;   // elle porte le téléphone à l'oreille
    D.keyHand.visible = keyT; D.phone.visible = phoneT;
    const arm1 = keyT ? KEY_ARM : phoneT ? REST_ARM.map((v, i) => lerp(v, PHONE_ARM[i], pw)) : null;
    D.nora.set(Object.assign({ x: P.x, z: P.z, ry: P.ry, walk: tk > 0 && tk < 1 ? dist * tk / (STRIDE3 * .6) : undefined, amp: .6,
      expr: t > TURN0 ? 'inquiet' : 'neutre',   // déjà inquiète quand elle se retourne (0:07), comme à 0:10
      arms: atCup && t > EV.cup ? [[-.75, .1, -.7], null] : arm1 ? [null, arm1] : null,
      look: keyT ? [.1, .45] : phoneT ? [.12 * pw, .05 * pw] : dbl ? [-.55, .05] : [0, reading ? .35 : 0],
      gaze: keyT ? [.2, -.6] : dbl ? [-.7, 0] : reading ? [0, -.5] : [0, 0], tilt: phoneT ? -.12 * pw : 0 }, o.nora ? o.nora(t) : {}));
  }
});
const WIDE = [3.1, .5, 1.0, 3.8, -.38, .1];   // cuisine large recentré sur Nora (cuisine.face)
const DECIDE = [3.4, .7, 1.2, 3.4, .35, .45];   // la décision : plongée depuis le séjour côté sud-est (0:12 est pris du sud-ouest, à hauteur), Nora seule au centre — cadrage propre à ce plan
const P = (t0, loc, o, extra = {}) => shots.push(Object.assign({ t0, loc, cam: () => ({ z: 1 }), build: g => L.plan(g, o) }, extra));

// ===================== PLANS =====================
const OPEN0 = () => ak('entree.ouverte', { dd: .3, dyaw: .22, dpitch: .02 });   // cadrage de la 1re image (repris à la fin pour la boucle)
// 0 · conséquence dès 0,3 s : la porte s'ouvre sur le palier, une silhouette
P(0, 'ENTRÉE', { cam: (c, lt, t) => aim(c, 'entree.ouverte', { dd: .3 - .9 * easeIn(clamp(lt / 1.8)), dyaw: .22, dpitch: .02, j: shake3(t, [.15], .02) }) });
// 1 · Nora endormie dans la nuit (pose couchée)
const LIT = [5.95, .68, 1.6, 2.1, 1.0, .55];   // Nora endormie : clé propre, recentrée sur la tête et le buste (l'ancrage chambre.lit la coupait au bord)
P(Ts(1) - .05, 'CHAMBRE', { env: { amb: 1.8 }, cam: (c, lt) => aimK(c, mix(LIT, LIT.map((v, i) => i === 3 ? v - .45 : v), easeInOut(clamp(lt / 1.6)))) }, { tr: 'cut' });
// 2 · le matin : la tasse, la vapeur (nuit → jour : fondu par le noir)
P(EV.morning, 'CUISINE', { cam: (c, lt) => aim(c, 'cuisine.tasse', { dd: -.06 * lt / 2.2 }) }, { tr: 'dip', trDur: .2 });
// 3-4 · un seul plan (25/11) : Nora de dos, la main près de la tasse, puis elle se retourne et la caméra vient sur son visage
//       (sans sucre, avec une touche de lait ; l'inquiétude monte sur « comme je le bois ») — entrée en fondu lent depuis la tasse
P(Ts(3) - .25, 'CUISINE', { cam: (c, lt, t) => {
  const dos = ak('cuisine.comptoir_dos'), dos2 = ak('cuisine.comptoir_dos', { dd: -.3 }), vis = ak('cuisine.visage', { dd: .15 }), vis2 = ak('cuisine.visage', { dd: -.05 });
  const k1 = smooth(prog(t, Ts(3) - .25, TURN0 + .15)), k2 = easeInOut(prog(t, TURN0 + .15, TURN1 + .45)), k3 = prog(t, TURN1 + .45, Ts(5));
  aimK(c, mix(mix(mix(dos, dos2, k1), vis, k2), vis2, k3)); } }, { trDur: .6 });
// 5 · seule dans l'appartement
P(Ts(5) - .05, 'CUISINE', { env: { amb: 1.6 }, cam: (c, lt) => aimK(c, mix(WIDE, WIDE.map((v, i) => i === 3 ? v - .5 : v), clamp(lt / 4.5))) });
// 6 · gros plan : la clé fait un double tour dans la serrure (« Hier soir, j'ai verrouillé à double tour »), pris du côté nord-ouest du couloir
P(T6, 'ENTRÉE', { env: { amb: 1.7 }, cam: (c, lt) => aimK(c, [9.265, 1.25, 4.19, .34 - .04 * lt / 2.6, -2.15, .1]) });
// 7 · plan rapproché, même côté : la porte et sa poignée, qui s'abaisse deux fois (« Aucune trace d'effraction ») — quelqu'un essaie d'ouvrir
P(T7, 'ENTRÉE', { env: { amb: 1.4 }, cam: (c, lt) => aimK(c, [9.28, 1.08, 4.0, 1.35 - .12 * smooth(clamp(lt / 1.7)), -1.95, .06]) });
// 8 · « Cette personne avait une clé » : Nora regarde sa propre clé (cuisine, 3/4 droit, rapproché)
P(T8, 'CUISINE', { cam: (c, lt) => aimK(c, [3.45, 1.15, 1.2, 1.4 - .12 * smooth(clamp(lt / 1.7)), .5, .1]) }, { tr: 'cut' });
// 9-11 · la chambre : porte entrouverte, vue de l'intérieur, puis la nuit : une silhouette devant la porte
P(Ts(9) - .05, 'COULOIR', { cam: (c, lt) => aim(c, 'couloir.chambre', { dd: -.4 * easeIn(clamp(lt / 2.4)) }) });
P(Ts(10) - .05, 'CHAMBRE', { env: { amb: 1.4 }, cam: (c, lt) => aim(c, 'chambre.porte', { dd: -.35 * lt / 2.6 }) });
P(EV.night2, 'CHAMBRE', { env: { amb: 1.5 }, cam: (c, lt) => aim(c, 'chambre.porte', { dd: -.9 * easeIn(clamp(lt / 3)) }) }, { tr: 'dip', trDur: .2 });
// 12-13 · le mot ; 14-15 · Nora lit l'écriture
P(EV.night2e, 'CUISINE', { cam: (c, lt) => aim(c, 'cuisine.mot', { dd: -.2 * lt / 3.5 }) }, { tr: 'dip', trDur: .2 });
P(Ts(14) - .1, 'CUISINE', { cam: (c, lt) => aim(c, 'cuisine.visage', { dd: -.15 - .2 * smooth(clamp(lt / 3)), dyaw: -.22 }) });   // pas le même cadrage qu'à 0:08
// 16 · le trousseau (vraies clés) dans le vide-poche, en situation sur la console
P(Ts(16) - .05, 'ENTRÉE', { cam: (c, lt) => aim(c, 'entree.cles', { dd: .25 - .2 * smooth(clamp(lt / 2.6)), dyaw: .25 }) }, { tr: 'cut' });
// 17 · « Alors comment a-t-elle eu un double ? » : Nora, inquiète, le regard vers l'entrée (3/4 gauche)
P(T17, 'CUISINE', { cam: (c, lt) => aimK(c, [3.4, 1.15, 1.2, 1.75 - .2 * smooth(clamp(lt / 2)), -.6, .04]) });
// 18 · l'enfilade du couloir vers la porte : elle peut entrer quand elle veut (le filet du palier vacille)
P(Ts(18) - .05, 'COULOIR', { cam: (c, lt) => aim(c, 'couloir.enfilade', { dd: -.9 * easeIn(clamp(lt / 3.6)) }) });
// 19 · la décision : Nora, seule au milieu de l'appartement
P(Ts(19) - .05, 'CUISINE', { fov: 60, cam: (c, lt) => aimK(c, mix(DECIDE, DECIDE.map((v, i) => i === 3 ? v - .2 : v), easeInOut(clamp(lt / 2.4)))) });
// 20-21 · A : Nora appelle la police, le téléphone à l'oreille ; B : la petite caméra posée entre les bocaux (ajouts)
const PHONE = [3.5, 1.3, 1.2, 1.3, 1.2, .1];   // A : la tête et le téléphone, côté téléphone
P(T20, 'CUISINE', { cam: (c, lt) => aimK(c, PHONE.map((v, i) => i === 3 ? v - .25 * smooth(clamp(lt / 4.5)) : v)) });
P(Ts(21) - .15, 'CUISINE', { cam: (c, lt) => aim(c, 'cuisine.etageres', { dc: [.09, .05, .07], dd: -.72 * easeInOut(clamp(lt / 4.8)) }) });
// 22-23 · écran de décision vivant : la caméra suit la voix, puis « Parce que… » : la porte bouge d'un cran
P(Ts(22) - .15, t => t > Ts(23) - .05 ? 'ENTRÉE' : 'CUISINE', {
  cam: (c, lt, t) => aimK(c, camKeys(t, [[0, ak('cuisine.visage', { dd: .9, dyaw: .25 })], [Wd(22, 2) - .05, PHONE], [Wd(22, 4) - .05, ak('cuisine.etageres', { dc: [.09, .05, .07], dd: -.5 })], [Wd(22, 5) - .05, ak('cuisine.visage')], [Ts(23) - .25, OPEN0()]], .6)) });   // « Parce que… » : on finit sur le cadrage exact de l'ouverture → la boucle ne change que la lumière (jour → nuit)
