// scenes3d.js — MODÈLE 3D (23/11) : réglages validés sur l'Ascenseur EP5, transposés en 3D (décor de démonstration : Signal 9).
// Structure identique au 2D (CFG, EV, RED, shots ; plans calés sur Ts / Te / Wd). Calage de démonstration : timing de l'Ascenseur EP5
// (0 « Vous avez choisi », 1 « mais… », 2-4 voix enregistrée, 5-6 coupure, 7 la porte s'ouvre, 8-10 les figurants,
// 11-16 l'un d'eux s'avance et parle, 17 « Il te reste deux choix », 18 A, 19 B, 20 « Alors, dis-moi », 21 « Réponds », 22 « Parce que… »).
// À reprendre pour un épisode 3D :
//   • UN décor par lieu (decor) + UN état piloté par le temps global (decorUpd) : chaque plan reconstruit le même décor, les raccords sont automatiques ;
//   • caméra : aim() (viser un point, distance, angle), camKeys() (trajet lissé d'une clé à l'autre, calé sur les mots) ; un plan qui suit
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

// ---------- caméra ----------
// aim : caméra qui vise le point p, à la distance d, angle horizontal yaw (rad, 0 = de face), hauteur pitch (rad) ; j = secousse [x, y]
function aim(cam, p, d, yaw = 0, pitch = .12, j = [0, 0]) {
  const cx = p[0] + Math.sin(yaw) * Math.cos(pitch) * d, cy = p[1] + Math.sin(pitch) * d, cz = p[2] + Math.cos(yaw) * Math.cos(pitch) * d;
  cam.position.set(cx + j[0], cy + j[1], cz); cam.lookAt(p[0] + j[0] * .5, p[1] + j[1] * .5, p[2]);
}
const aimK = (cam, k, j) => aim(cam, k.slice(0, 3), k[3], k[4], k[5], j);
// clé de caméra = [px, py, pz, d, yaw, pitch] ; camKeys(t, [[t0, clé], [t1, clé], …], durée de transition) → clé lissée
const camKeys = (t, keys, dur = .3) => steps(t, keys, dur);
const shake3 = (t, times, a = .03) => { const s = shake(t, times, 1, .45); return [s[0] * a, s[1] * a]; };
const pushIn = (lt, d, z0, z1) => lerp(z0, z1, easeIn(clamp(lt / d)));   // poussée qui accélère vers la fin du plan

// ---------- décor unique : salle de contrôle (porte à gauche, console à droite, sas au fond à droite) ----------
const FIG = [ // figurants derrière la porte (jamais de jaune), dans la pièce sombre
  { x: -2.55, z: -3.8, sweat: 0x3f8f8a, hair: 0x2a1a14 }, { x: -2.2, z: -3.55, sweat: 0x7a68a8, hair: 0x17151c, lead: true }, { x: -1.85, z: -3.8, sweat: 0x6f8a58, hair: 0xc9c6c0 }
];
function decor(S) {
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
  box3(S, matte(S9.dark), [.1, 3, 1.5], [-3.4, 1.5, -3.75], { cast: false }); box3(S, matte(S9.dark), [.1, 3, 1.5], [-1.0, 1.5, -3.75], { cast: false });
  D.inLamp = cone3(S, [-2.2, 2.7, -4.2], [-2.2, 0, -3.6], S9.cold, 10, .7, { vis: .05, shadow: false });
  D.figs = FIG.map((f, i) => Object.assign(new Hero3(S, { sweat: f.sweat, hair: f.hair, rim: .9, rimCol: 0xcfe0ff, glow: .05, seed: i + 3 }), { f }));
  // porte à deux battants, lampe rouge au-dessus, fente lumineuse
  const dm = matte('#fff', { map: grimeTex('#5a6672', 7, [1, 2]) });
  D.dl = box3(S, dm, [.47, 2.3, .08], [-2.435, 1.15, -2.98]); D.dr = box3(S, dm, [.47, 2.3, .08], [-1.965, 1.15, -2.98]);
  D.gap = box3(S, glow(0xdfe8ff, 1), [.025, 2.2, .02], [-2.2, 1.12, -2.93], { cast: false });
  D.red = pool3(S, [-2.2, 2.42, -2.85], S9.red, 2.5, 3.5, { bulbR: .06 });
  pool3(S, [-1.2, 2.6, -2.2], 0x8fa8c8, 2.2, 5, { bulb: false });
  pool3(S, [-2.2, 1.4, -2.0], 0x7f98b8, 1.6, 2.6, { bulb: false });   // la porte se détache du mur   // veilleuse froide : le coin de la porte reste lisible
  // console (objet de l'ouverture) et sas (option B)
  D.scr = consoleS9(S, [1.25, 0, -2.3], -.25, { c: S9.cyan, k: 2 });
  box3(S, matte(S9.dark), [.95, 2.3, .1], [3.2, 1.15, -3.5], { cast: false });
  D.sasG = box3(S, glow(0x9fc4e8, 1), [.85, 2.2, .02], [3.2, 1.12, -3.44], { cast: false });   // fond du sas, éclairé quand l'option B est mise en avant
  D.sasL = cone3(S, [3.2, 2.7, -3.3], [3.2, 0, -3.0], S9.cold, 18, .5, { vis: .08, shadow: false });
  D.warm = pool3(S, [1.1, 2.2, -1.5], S9.warm, 3, 4, { bulb: false });
  D.top = cone3(S, [.5, 2.9, -.6], [.5, 0, -1.4], S9.cold, 14, .5, { vis: .06 });
  D.hero = new Hero3(S, { rim: .85 });
  return D;
}
// état du décor au temps global t (tous les plans l'appellent : raccords automatiques). o = réglages propres au plan
function decorUpd(D, t, o = {}) {
  const op = easeOut(prog(t, EV.open, EV.open + 1.1)), wake = t >= EV.wake;
  D.dl.position.x = -2.435 - .45 * op; D.dr.position.x = -1.965 + .45 * op;
  const warn = t > 1.95 && t < 2.3 && Math.sin(t * 90) > 0;                 // présage discret avant le « mais »
  D.gap.material.color.setScalar((wake && op < .9 ? .35 + .3 * noise1(t * 20, 2) : 0) + (warn ? .8 : 0) + .02);
  setK(D.red, wake ? .8 + .2 * Math.sin(t * 5) : (warn ? 1 : .35));
  D.scr.text(t < EV.play ? [['CANAL 09', .22], ['1 MESSAGE', .16]] : t < Ts(5) ? [['CANAL 09', .22], ['● LECTURE', .16, '#e8323a']] : [['CANAL 09', .22], ['– – : – –', .16]], t < Te(6) ? 1 : .15);
  setK(D.inLamp, op); setK(D.sasL, o.sas ?? .15); D.sasG.material.color.setRGB(.62, .77, .91).multiplyScalar(.08 + .5 * (o.sas ?? .15)); setK(D.warm, .9 + .1 * noise1(t * 3, 1));
  // héros : face à la console, sursaut au « mais », se retourne vers la porte quand elle s'ouvre
  const k = clamp((t - EV.hturn) / .6), back = t > EV.wake + .1 && t < EV.wake + 1.6;
  D.hero.set(Object.assign({ x: 0, z: -2.0, ry: lerp(1.8, Math.PI * 2 - 2.0, smooth(k)), expr: t > EV.heads ? 'peur' : t > EV.wake ? 'inquiet' : 'neutre',
    look: [back && k === 0 ? .7 : 0, 0], arms: t < EV.wake ? [[-1.1, .1, -.5], null] : null, gaze: [0, 0] }, o.hero ? o.hero(t) : {}));
  // figurants : de profil (regard ailleurs) → ensemble vers toi ; le meneur s'avance, puis d'un cran sur « Parce que… »
  const hp = D.hero.root.position;
  D.figs.forEach((h, i) => {
    const kk = clamp((t - EV.heads - i * .03) / .3), f = h.f;
    let x = f.x, z = f.z, ph = null;
    if (f.lead) {
      const seg = [[EV.adv0, EV.adv1, -2.2, -3.55, -2.0, -2.4], [EV.stop0, EV.stop1, -2.0, -2.4, -1.45, -2.05], [EV.last, EV.last + .55, -1.45, -2.05, -1.2, -2.0]];
      for (const [a, b, x0, z0, x1, z1] of seg) { if (t >= b) { x = x1; z = z1; } else if (t > a) { const e = easeInOut(prog(t, a, b)); x = lerp(x0, x1, e); z = lerp(z0, z1, e); ph = e * 6; break; } else break; }
    }
    const face = Math.atan2(hp.x - x, hp.z - z);
    h.set({ x, z, ry: lerp(Math.PI / 2, face, smooth(kk)), walk: ph, amp: .7, rim: f.lead && t > EV.adv0 ? .5 : .9,
      mouth: f.lead && t > Ts(16) && t < Te(16) ? envAt(t) * .6 : 0, blink: t > EV.heads && t < EV.heads + 2.5 ? 0 : undefined });
  });
}
const scene = (o = {}) => function (g) { return shot3d(g, (S, cam) => { const D = decor(S); return (lt, t) => { decorUpd(D, t, o); o.cam(cam, lt, t, D); }; }, { fogD: .05, amb: 1.1 }); };
const P = (t0, o, extra = {}) => shots.push(Object.assign({ t0, loc: 'PASSERELLE', cam: () => ({ z: 1 }), build: scene(o) }, extra));

// ===================== PLANS =====================
// 1. Conséquence du vote dès 0,3 s : la main sur la console, la caméra avance
P(0, { cam: (c, lt, t) => aim(c, [1.0, 1.35, -2.3], lerp(1.9, 1.4, easeOut(clamp(lt / 1.4))), .55, .12, shake3(t, [EV.play], .02)) });
// 2. Dès ≈ 1,4 s : le lieu, la menace visible mais inactive (porte sombre à gauche) ; présage vers 2 s ; au « mais », recul brusque + secousse
const CAM2 = t => { const r = easeInOut(prog(t, EV.wake + .05, EV.wake + .6)); return [lerp(.2, -.9, r), lerp(1.05, .95, r), lerp(-2.1, -2.4, r), lerp(3.4, 7, r), lerp(.35, .1, r), .1]; };
P(Wd(0, 3) - .08, { cam: (c, lt, t) => aimK(c, CAM2(t), shake3(t, [EV.wake], .08)) }, { tr: 'cut' });
// 3. La porte : la fente s'allume, la lampe rouge
P(Wd(1, 8) - .1, { cam: (c, lt, t) => aim(c, [-2.2, 1.35, -3], pushIn(lt, 2.6, 3.8, 2.8), .05, .1, [noise1(t * 25, 3) * .015, 0]) }, { tr: 'cut' });
// 4. La porte s'ouvre dans ton dos, tu te retournes
P(Ts(7) - .2, { cam: (c, lt, t) => aim(c, [-1.0, .95, -2.4], 6.8 - .5 * easeInOut(clamp(lt / 3)), .12, .1) });
// 5 → 5b. Séquence immobile : poussée continue vers les visages (5b reprend exactement la caméra de fin de 5 : même fonction CAM5)
const CAM5 = t => { const a = Ts(8) - .1, b = Wd(8, 7) - .05, c = Wd(9, 4) - .1; const k1 = easeIn(prog(t, a, b)), k2 = easeOut(prog(t, b, c));
  return t < b ? [-2.1, 1.1, -3.6, lerp(5.2, 3.6, k1), lerp(-.2, -.12, k1), .07] : [lerp(-2.1, -2.35, k2), lerp(1.1, 1.2, k2), -3.65, lerp(3.6, 2.5, k2), -.12, .05]; };
P(Ts(8) - .1, { cam: (c, lt, t) => aimK(c, CAM5(t)) });
P(Wd(8, 7) - .05, { cam: (c, lt, t) => aimK(c, CAM5(t)) }, { tr: 'fade', trDur: .3 });
// 6. Plan de réaction du héros (fondu 0,35 s) : les yeux qui cherchent
P(Wd(9, 4) - .1, { hero: tt => ({ gaze: steps(tt - Wd(9, 4), [[0, [-.4, 0]], [.45, [-.6, .35]], [.9, [-.2, -.2]], [1.4, [-.5, 0]]], .12) }),
  cam: (c, lt, t) => aim(c, [0, 1.22, -2.0], 2.0 - .2 * lt / 1.8, -2.0 + .25, .05) }, { tr: 'fade', trDur: .35 });
// 7. Ils tournent la tête ensemble : coupe sèche, la caméra avance avant le mouvement, coup de zoom sur le mouvement
P(Ts(10) - .1, { cam: (c, lt, t) => aim(c, [-2.2, 1.15, -3.65], 3.8 - .3 * lt / 1.3 - .7 * easeOut(prog(t, EV.heads, EV.heads + 1.2)), -.08, .06, shake3(t, [EV.heads + .1], .03)) }, { tr: 'cut' });
// 8. L'un d'eux s'avance et s'arrête ; il parle (contrechamp) ; toi
P(Ts(11) - .1, { cam: (c, lt, t) => aim(c, [-1.0, .95, -2.2], 6.2 - .6 * lt / 6, .3, .08) });
P(Ts(16) - .15, { cam: (c, lt, t) => aim(c, [-1.45, 1.22, -2.05], 1.7 - .12 * lt / 2.5, .95, .05) }, { tr: 'cut' });
P(Ts(17) - .45, { hero: () => ({ expr: 'peur', gaze: [.4, 0] }), cam: (c, lt, t) => aim(c, [0, 1.22, -2.0], 1.8 - .12 * lt / 2, -1.1, .05) }, { tr: 'cut' });
// 9. Écran de décision vivant : A (le figurant, éclairé), B (le sas, éclairé), puis la caméra suit la voix ; « Parce que… » : il avance d'un cran
const KA = [-.75, .5, -2.0, 4.4, .25, .1], KB = [2.6, .5, -2.9, 4.8, -.35, .1], KH = [-.3, .5, -2.0, 4.0, 0, .1], KW = [-.4, .5, -2.3, 7.2, .05, .1];   // cible basse : pieds au-dessus du texte et des boutons
P(Ts(18) - .15, { cam: (c, lt, t) => { const k = KA.slice(); k[3] -= .3 * lt / 3.8; aimK(c, k); } });
P(Ts(19) - .15, { sas: 1, cam: (c, lt, t) => { const k = KB.slice(); k[3] -= .3 * lt / 3.8; aimK(c, k); } });
P(Ts(20) - .15, { sas: .6,
  hero: tt => ({ gaze: tt > Wd(20, 4) - .05 && tt < Ts(21) ? [.8, 0] : [-.5, 0] }),
  cam: (c, lt, t) => aimK(c, camKeys(t, [[0, KW], [Wd(20, 2) - .05, KA], [Wd(20, 4) - .05, KB], [Ts(21) - .1, KH], [Ts(22) + .1, [-.55, .55, -2.0, 3.6, .05, .08]]], .32)) });
