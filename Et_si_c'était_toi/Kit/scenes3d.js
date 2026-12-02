// scenes3d.js — MODÈLE 3D (23/11) : réglages validés sur l'Ascenseur EP5, transposés en 3D (décor de démonstration : Signal 9).
// Structure identique au 2D (CFG, EV, RED, shots ; plans calés sur Ts / Te / Wd). Calage de démonstration : timing de l'Ascenseur EP5
// (0 « Vous avez choisi », 1 « mais… », 2-4 voix enregistrée, 5-6 coupure, 7 la porte s'ouvre, 8-10 les figurants,
// 11-16 l'un d'eux s'avance et parle, 17 « Il te reste deux choix », 18 A, 19 B, 20 « Alors, dis-moi », 21 « Réponds », 22 « Parce que… »).
// À reprendre pour un épisode 3D :
//   • UN lieu persistant (lieux/s9_salle_controle.js), construit une seule fois et partagé par tous les plans : lieu3d(id, { ajouts, etat, anime }).
//     L'épisode y ajoute ses personnages (ajouts), traduit son calage en état du lieu (etat) et anime les personnages (anime) ;
//     les plans ne déplacent que la caméra, de préférence depuis les ancrages du lieu : aim(cam, 'porte.moyen', { d, j }) ;
//   • caméra : aim() (viser un point ou un ancrage), camKeys() (trajet lissé d'une clé à l'autre, calé sur les mots) ; un plan qui suit
//     un plan proche reprend EXACTEMENT sa caméra de fin (même fonction de temps global, ex. CAM5) : pas de coupe brutale ;
//   • ouverture nerveuse, séquence immobile avec poussée + réaction, écran de décision qui suit la voix (guide_production §3).
// Seconds rôles : new Hero3(S, { sweat, hair }) — jamais de jaune (bande et col suivent la couleur du sweat).
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const DURV = Te(22) + .2;
const envAt = t => ENV[Math.max(0, Math.min(ENV.length - 1, Math.round(t * 30)))] || 0;
const EV = {
  play: .45,                       // la conséquence du vote : le geste, dès l'ouverture
  wake: Wd(1, 2) - .05,            // le mot du « mais » : la menace s'active (mouvement brusque)
  open: Wd(7, 7) - .25, hturn: Wd(7, 7) + .3,     // la porte s'ouvre dans ton dos, tu te retournes
  heads: Wd(10, 4),                // les figurants tournent la tête ensemble
  adv0: Wd(11, 2), adv1: Te(11) + .3, stop0: Ts(15), stop1: Wd(15, 1) + .4,   // l'un d'eux s'avance, s'arrête
  last: Ts(22) + .05               // « Parce que… » : la menace avance d'un cran
};
const CFG = {
  clockBase: 2 * 3600 + 14 * 60, counter: [[-1, 'JOUR 212']],
  pillEp: 'ÉPISODE 2 · LE SIGNAL 9', pillEpCol: '#4fd6ff', prevVote: { a: 40, b: 60, t: [.3, 2.8] },
  btnT: [Ts(18), Ts(19)], pA: [Ts(18), Te(18)], pB: [Ts(19), Te(19)], both: Ts(20), cta: Ts(20) - .1,
  labelA: 'L’APPROCHER', labelB: 'LE SAS', loop: Te(22) + .12,
  gradeTop: '#4a5a70', gradeBottom: '#0e1a2a', fogColor: '150,190,220'
};
const RED = ['bruit', 'sortir', 'là', 'dos', 'immobiles', 'tournent', 'toi', 'nous'];

// ---------- caméra : aim, ak, aimK, camKeys, shake3, pushIn sont dans core3d.js ----------

// ---------- lieu : salle de contrôle (lieux/s9_salle_controle.js), construit une fois pour tout l'épisode ----------
const FIG = [ // figurants derrière la porte (jamais de jaune), dans la pièce sombre ; places = ancrages du lieu
  { at: 'arriere.fig1', sweat: 0x3f8f8a, hair: 0x2a1a14 }, { at: 'arriere.fig2', sweat: 0x7a68a8, hair: 0x17151c, lead: true }, { at: 'arriere.fig3', sweat: 0x6f8a58, hair: 0xc9c6c0 }
];
const L = lieu3d('s9_salle_controle', {
  // personnages de l'épisode (ajouts : permis ; ne jamais déplacer le décor existant)
  ajouts(S, D) {
    D.figs = FIG.map((f, i) => Object.assign(new Hero3(S, { sweat: f.sweat, hair: f.hair, rim: .9, rimCol: 0xcfe0ff, glow: .05, seed: i + 3, nom: 'figurant ' + (i + 1) }), { f }));
    D.hero = new Hero3(S, { rim: .85, nom: 'héros' });
  },
  // calage de l'épisode → état du lieu (temps global : raccords automatiques d'un plan à l'autre)
  etat: (D, t, o) => ({
    porte: easeOut(prog(t, EV.open, EV.open + 1.1)), alerte: t >= EV.wake,
    presage: t > 1.95 && t < 2.3 && Math.sin(t * 90) > 0,                   // présage discret avant le « mais »
    ecran: t < EV.play ? [['CANAL 09', .22], ['1 MESSAGE', .16]] : t < Ts(5) ? [['CANAL 09', .22], ['● LECTURE', .16, '#e8323a']] : [['CANAL 09', .22], ['– – : – –', .16]],
    ecranK: t < Te(6) ? 1 : .15, sas: o.sas ?? .15 }),
  anime(D, t, o) {
    // héros : face à la console, sursaut au « mais », se retourne vers la porte quand elle s'ouvre
    const k = clamp((t - EV.hturn) / .6), back = t > EV.wake + .1 && t < EV.wake + 1.6, H = place('heros');
    D.hero.set(Object.assign({ x: H.x, z: H.z, ry: lerp(H.ry, Math.PI * 2 - 2.0, smooth(k)), expr: t > EV.heads ? 'peur' : t > EV.wake ? 'inquiet' : 'neutre',
      look: [back && k === 0 ? .7 : 0, 0], arms: t < EV.wake ? [[-1.1, .1, -.5], null] : null, gaze: [0, 0] }, o.hero ? o.hero(t) : {}));
    // figurants : de profil (regard ailleurs) → ensemble vers toi ; le meneur s'avance, puis d'un cran sur « Parce que… »
    const hp = D.hero.root.position;
    D.figs.forEach((h, i) => {
      const kk = clamp((t - EV.heads - i * .03) / .3), f = h.f, p0 = place(f.at);
      let x = p0.x, z = p0.z, ph = null;
      if (f.lead) {
        const a1 = place('avance.arret1'), a2 = place('avance.arret2'), a3 = place('avance.arret3');
        const seg = [[EV.adv0, EV.adv1, p0, a1], [EV.stop0, EV.stop1, a1, a2], [EV.last, EV.last + .55, a2, a3]];
        for (const [a, b, q0, q1] of seg) { if (t >= b) { x = q1.x; z = q1.z; } else if (t > a) { const e = easeInOut(prog(t, a, b)); x = lerp(q0.x, q1.x, e); z = lerp(q0.z, q1.z, e); ph = e * 6; break; } else break; }
      }
      const face = Math.atan2(hp.x - x, hp.z - z);
      h.set({ x, z, ry: lerp(p0.ry, face, smooth(kk)), walk: ph, amp: .7, rim: f.lead && t > EV.adv0 ? .5 : .9,
        mouth: f.lead && t > Ts(16) && t < Te(16) ? envAt(t) * .6 : 0, blink: t > EV.heads && t < EV.heads + 2.5 ? 0 : undefined });
    });
  }
});
const P = (t0, o, extra = {}) => shots.push(Object.assign({ t0, loc: 'PASSERELLE', cam: () => ({ z: 1 }), build: g => L.plan(g, o) }, extra));

// ===================== PLANS =====================
// 1. Conséquence du vote dès 0,3 s : la main sur la console, la caméra avance
P(0, { cam: (c, lt, t) => aim(c, 'console.gros', { d: lerp(1.9, 1.4, easeOut(clamp(lt / 1.4))), j: shake3(t, [EV.play], .02) }) });
// 2. Dès ≈ 1,4 s : le lieu, la menace visible mais inactive (porte sombre à gauche) ; présage vers 2 s ; au « mais », recul brusque + secousse
const CAM2 = t => { const r = easeInOut(prog(t, EV.wake + .05, EV.wake + .6)); return mix(ak('salle.moyen'), ak('salle.large'), r); };
P(Wd(0, 3) - .08, { cam: (c, lt, t) => aimK(c, CAM2(t), shake3(t, [EV.wake], .08)) }, { tr: 'cut' });
// 3. La porte : la fente s'allume, la lampe rouge
P(Wd(1, 8) - .1, { cam: (c, lt, t) => aim(c, 'porte.moyen', { d: pushIn(lt, 2.6, 3.8, 2.8), j: [noise1(t * 25, 3) * .015, 0] }) }, { tr: 'cut' });
// 4. La porte s'ouvre dans ton dos, tu te retournes
P(Ts(7) - .2, { cam: (c, lt, t) => aim(c, 'porte.dos', { dd: -.5 * easeInOut(clamp(lt / 3)) }) });
// 5 → 5b. Séquence immobile : poussée continue vers les visages (5b reprend exactement la caméra de fin de 5 : même fonction CAM5)
const CAM5 = t => { const a = Ts(8) - .1, b = Wd(8, 7) - .05, c = Wd(9, 4) - .1; const k1 = easeIn(prog(t, a, b)), k2 = easeOut(prog(t, b, c));
  return t < b ? ak('arriere.large', { d: lerp(5.2, 3.6, k1), yaw: lerp(-.2, -.12, k1) }) : mix([-2.1, 1.1, -3.65, 3.6, -.12, .05], ak('arriere.visages'), k2); };
P(Ts(8) - .1, { cam: (c, lt, t) => aimK(c, CAM5(t)) });
P(Wd(8, 7) - .05, { cam: (c, lt, t) => aimK(c, CAM5(t)) }, { tr: 'fade', trDur: .3 });
// 6. Plan de réaction du héros (fondu 0,35 s) : les yeux qui cherchent
P(Wd(9, 4) - .1, { hero: tt => ({ gaze: steps(tt - Wd(9, 4), [[0, [-.4, 0]], [.45, [-.6, .35]], [.9, [-.2, -.2]], [1.4, [-.5, 0]]], .12) }),
  cam: (c, lt, t) => aim(c, 'heros.reaction', { dd: -.2 * lt / 1.8 }) }, { tr: 'fade', trDur: .35 });
// 7. Ils tournent la tête ensemble : coupe sèche, la caméra avance avant le mouvement, coup de zoom sur le mouvement
P(Ts(10) - .1, { cam: (c, lt, t) => aim(c, 'arriere.tetes', { dd: -.3 * lt / 1.3 - .7 * easeOut(prog(t, EV.heads, EV.heads + 1.2)), j: shake3(t, [EV.heads + .1], .03) }) }, { tr: 'cut' });
// 8. L'un d'eux s'avance et s'arrête ; il parle (contrechamp) ; toi
P(Ts(11) - .1, { cam: (c, lt, t) => aim(c, 'avance.large', { dd: -.6 * lt / 6 }) });
P(Ts(16) - .15, { cam: (c, lt, t) => aim(c, 'meneur.gros', { dd: -.12 * lt / 2.5 }) }, { tr: 'cut' });
P(Ts(17) - .45, { hero: () => ({ expr: 'peur', gaze: [.4, 0] }), cam: (c, lt, t) => aim(c, 'heros.contrechamp', { dd: -.12 * lt / 2 }) }, { tr: 'cut' });
// 9. Écran de décision vivant : A (le figurant, éclairé), B (le sas, éclairé), puis la caméra suit la voix ; « Parce que… » : il avance d'un cran
// ancrages choix.A, choix.B, choix.heros, choix.large : cible basse (pieds au-dessus du texte et des boutons)
P(Ts(18) - .15, { cam: (c, lt, t) => aim(c, 'choix.A', { dd: -.3 * lt / 3.8 }) });
P(Ts(19) - .15, { sas: 1, cam: (c, lt, t) => aim(c, 'choix.B', { dd: -.3 * lt / 3.8 }) });
P(Ts(20) - .15, { sas: .6,
  hero: tt => ({ gaze: tt > Wd(20, 4) - .05 && tt < Ts(21) ? [.8, 0] : [-.5, 0] }),
  cam: (c, lt, t) => aimK(c, camKeys(t, [[0, 'choix.large'], [Wd(20, 2) - .05, 'choix.A'], [Wd(20, 4) - .05, 'choix.B'], [Ts(21) - .1, 'choix.heros'], [Ts(22) + .1, [-.55, .55, -2.0, 3.6, .05, .08]]], .32)) });
