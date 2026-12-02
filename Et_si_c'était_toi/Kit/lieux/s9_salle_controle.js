// lieux/s9_salle_controle.js — LE SIGNAL 9 · salle de contrôle (passerelle). Migré de scenes3d.js (décor de démonstration).
// Plan (vue de dessus, nord = -z) : mur du fond en z = -3 ; porte à deux battants à gauche (x = -2,2) ouvrant sur une pièce sombre
// (figurants), console au centre-droit (x = 1,25), sas au fond à droite (x = 3,2). Le héros se tient en (0, -2).
// Unités : 1 = 1 m ; hauteur sous plafond 3 m (pas de plafond modélisé).
// État (state, piloté par le temps global de l'épisode) :
//   porte 0..1 (ouverture des battants) · alerte (fente lumineuse et lampe rouge actives) · presage (clignotement bref)
//   ecran [lignes de screen3] · ecranK (luminosité de l'écran) · sas 0..1 (le sas éclairé : option B)
lieu({
  id: 's9_salle_controle', serie: 'Le Signal 9', nom: 'Salle de contrôle (passerelle)', version: 1,
  dims: { x: [-5, 5.5], z: [-5, 3], h: 3 },
  env: { fogD: .05, amb: 1.1 },
  repos: { porte: 0, alerte: false, presage: false, ecran: [['CANAL 09', .22], ['1 MESSAGE', .16]], ecranK: 1, sas: .15 },
  anchors: {
    // cadrages : cible [x,y,z], distance (m), angle (rad, 0 = de face côté +z), hauteur (rad)
    'console.gros':      { cible: [1.0, 1.35, -2.3], distance: 1.4, angle: .55, hauteur: .12, ref: true },
    'salle.moyen':       { cible: [.2, 1.05, -2.1], distance: 3.4, angle: .35, hauteur: .1 },
    'salle.large':       { cible: [-.9, .95, -2.4], distance: 7, angle: .1, hauteur: .1, ref: true },
    'porte.moyen':       { cible: [-2.2, 1.35, -3], distance: 2.8, angle: .05, hauteur: .1, ref: true },
    'porte.dos':         { cible: [-1.0, .95, -2.4], distance: 6.8, angle: .12, hauteur: .1 },
    'arriere.large':     { cible: [-2.1, 1.1, -3.6], distance: 5.2, angle: -.2, hauteur: .07 },
    'arriere.visages':   { cible: [-2.35, 1.2, -3.65], distance: 2.5, angle: -.12, hauteur: .05, ref: true },
    'arriere.tetes':     { cible: [-2.2, 1.15, -3.65], distance: 3.8, angle: -.08, hauteur: .06 },
    'avance.large':      { cible: [-1.0, .95, -2.2], distance: 6.2, angle: .3, hauteur: .08 },
    'meneur.gros':       { cible: [-1.45, 1.22, -2.05], distance: 1.7, angle: .95, hauteur: .05 },
    'heros.reaction':    { cible: [0, 1.22, -2.0], distance: 2.0, angle: -1.75, hauteur: .05 },
    'heros.contrechamp': { cible: [0, 1.22, -2.0], distance: 1.8, angle: -1.1, hauteur: .05 },
    // écran de décision : cible basse (les pieds restent au-dessus du texte et des boutons)
    'choix.A':     { cible: [-.75, .5, -2.0], distance: 4.4, angle: .25, hauteur: .1 },
    'choix.B':     { cible: [2.6, .5, -2.9], distance: 4.8, angle: -.35, hauteur: .1 },
    'choix.heros': { cible: [-.3, .5, -2.0], distance: 4.0, angle: 0, hauteur: .1 },
    'choix.large': { cible: [-.4, .5, -2.3], distance: 7.2, angle: .05, hauteur: .1 },
    // places des personnages : pos [x, y, z], ry (0 = face à +z)
    'heros':          { pos: [0, 0, -2.0], ry: 1.8 },
    'arriere.fig1':   { pos: [-2.55, 0, -3.8], ry: Math.PI / 2 },
    'arriere.fig2':   { pos: [-2.2, 0, -3.55], ry: Math.PI / 2 },
    'arriere.fig3':   { pos: [-1.85, 0, -3.8], ry: Math.PI / 2 },
    'avance.arret1':  { pos: [-2.0, 0, -2.4] },
    'avance.arret2':  { pos: [-1.45, 0, -2.05] },
    'avance.arret3':  { pos: [-1.2, 0, -2.0] }
  },
  build(S) {
    const D = {};
    const W = matte('#fff', { map: grimeTex(S9.steel2, 12, [4, 1]) });
    box3(S, matte('#fff', { map: grimeTex(S9.floor, 4, [4, 4], 1.4) }), [12, .1, 9], [0, -.05, -1], { cast: false });
    box3(S, W, [4.5, 3, .12], [.5, 1.5, -3], { cast: false });              // mur du fond, entre la porte et le sas
    box3(S, W, [3, 3, .12], [-4.15, 1.5, -3], { cast: false });
    box3(S, W, [.95, .7, .12], [-2.2, 2.65, -3], { cast: false });           // linteau de la porte
    box3(S, W, [3, 3, .12], [4.65, 1.5, -3], { cast: false });
    box3(S, W, [.95, .7, .12], [3.2, 2.65, -3], { cast: false });            // linteau du sas
    // pièce derrière la porte : sombre, lumière froide en hauteur → figurants à contre-jour
    box3(S, matte(S9.dark), [2.4, 3, .1], [-2.2, 1.5, -4.5], { cast: false });
    box3(S, matte(S9.dark), [.1, 2.98, 1.5], [-3.4, 1.49, -3.75], { cast: false }); box3(S, matte(S9.dark), [.1, 2.98, 1.5], [-1.0, 1.49, -3.75], { cast: false });   // 2,98 : pas de faces confondues avec le mur du fond
    D.inLamp = cone3(S, [-2.2, 2.7, -4.2], [-2.2, 0, -3.6], S9.cold, 10, .7, { vis: .05, shadow: false });
    // porte à deux battants, lampe rouge au-dessus, fente lumineuse
    const dm = matte('#fff', { map: grimeTex('#5a6672', 7, [1, 2]) });
    D.dl = box3(S, dm, [.47, 2.3, .08], [-2.435, 1.15, -2.98]); D.dr = box3(S, dm, [.47, 2.3, .08], [-1.965, 1.15, -2.98]);
    D.gap = box3(S, glow(0xdfe8ff, 1), [.025, 2.2, .02], [-2.2, 1.12, -2.93], { cast: false });
    D.red = pool3(S, [-2.2, 2.42, -2.85], S9.red, 2.5, 3.5, { bulbR: .06 });
    pool3(S, [-1.2, 2.6, -2.2], 0x8fa8c8, 2.2, 5, { bulb: false });
    pool3(S, [-2.2, 1.4, -2.0], 0x7f98b8, 1.6, 2.6, { bulb: false });     // veilleuse froide : la porte se détache du mur
    // console (objet de l'ouverture) et sas (option B)
    D.scr = consoleS9(S, [1.25, 0, -2.3], -.25, { c: S9.cyan, k: 2 });
    box3(S, matte(S9.dark), [.95, 2.3, .1], [3.2, 1.15, -3.5], { cast: false });
    D.sasG = box3(S, glow(0x9fc4e8, 1), [.85, 2.2, .02], [3.2, 1.12, -3.44], { cast: false });   // fond du sas
    D.sasL = cone3(S, [3.2, 2.7, -3.3], [3.2, 0, -3.0], S9.cold, 18, .5, { vis: .08, shadow: false });
    D.warm = pool3(S, [1.1, 2.2, -1.5], S9.warm, 3, 4, { bulb: false });
    D.top = cone3(S, [.5, 2.9, -.6], [.5, 0, -1.4], S9.cold, 14, .5, { vis: .06 });
    // finitions (tâche 2) : plinthes et occlusion au pied du mur du fond, ombre de contact sous la console
    const pl = matte(S9.dark);
    [[-5, -2.68], [-1.72, 2.73], [3.16, 5.5]].forEach(([a, b]) => { aoBande(S, [a, 0, -2.94], [b, 0, -2.94], [0, 1, 0], [0, 0, 1], .26, .34); aoBande(S, [a, 0, -2.94], [b, 0, -2.94], [0, 0, 1], [0, 1, 0], .32, .34);
      box3(S, pl, [b - a, .075, .013], [(a + b) / 2, .0375, -2.9335], { r: .004, cast: false }); });
    contact3(S, [.55, -2.65, 1.95, -1.95], .5);
    return D;
  },
  state(D, t, o) {
    const op = o.porte;
    D.dl.position.x = -2.435 - .45 * op; D.dr.position.x = -1.965 + .45 * op;
    D.gap.material.color.setScalar((o.alerte && op < .9 ? .35 + .3 * noise1(t * 20, 2) : 0) + (o.presage ? .8 : 0) + .02);
    setK(D.red, o.alerte ? .8 + .2 * Math.sin(t * 5) : (o.presage ? 1 : .35));
    D.scr.text(o.ecran, o.ecranK);
    setK(D.inLamp, op); setK(D.sasL, o.sas); D.sasG.material.color.setRGB(.62, .77, .91).multiplyScalar(.08 + .5 * o.sas);
  },
  life(D, t) {
    setK(D.warm, .9 + .1 * noise1(t * 3, 1));                                  // lampe chaude qui respire
    D.scr.leds.forEach((l, i) => { if (i === 2 || i === 6) l.material.color.copy(l.userData.c0 ??= l.material.color.clone()).multiplyScalar(.25 + .75 * (Math.sin(t * (1.3 + i * .21) + i) > .2)); });   // voyants lents
  }
});
