// scenes_ep5.js — Une nuit dans l'ascenseur · EP5 « Les clients » (2D)
// Un seul décor de hall (vue de face, même axe de caméra partout) piloté par le temps global : les raccords
// (positions, portes, voyants, clients) sont donc continus d'un plan à l'autre. Gros plans à part : répondeur,
// afficheur de l'ascenseur, contrechamps homme / héros (regards croisés : l'homme regarde à gauche, le héros à droite).
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const DURV = Te(22) + .2;
const FR = TM[23];   // fragment « Ne ch— » du répondeur, coupé par un grésillement (rangé en fin de liste)
const envAt = t => ENV[Math.max(0, Math.min(ENV.length - 1, Math.round(t * 30)))] || 0;

const EV = {
  play: .45,                       // ▶ pressé : conséquence du vote dès l'ouverture
  restart: Wd(1, 2) - .05,         // « bruit » : l'ascenseur se réveille
  climb: Wd(1, 8),                 // « l'ascenseur se remet en marche »
  glitch: Ts(4),                   // « Ils sont déjà là »
  frag: FR.start, crackle: FR.words[1][2],   // « Ne ch— » puis grésillement
  ding: FR.words[1][2] + .1,       // ding d'ascenseur (bruitage) qui tombe sur la coupure
  cut: FR.words[1][2],             // le message est coupé
  off: Wd(6, 2) + .1,              // « s'éteint »
  open: Wd(7, 7) - .25,            // « s'ouvrent »
  hturn: Wd(7, 7) + .35,           // le héros se retourne
  heads: Wd(10, 4),                // « tournent »
  out0: Wd(11, 2), out1: Te(11) + .3,       // l'homme sort de la cabine
  back0: Ts(12) + .05, back1: Te(12) + .15, // tu recules jusqu'au comptoir
  adv0: Ts(12) + .1, adv1: Te(12) + .2,     // il continue d'avancer
  stop0: Ts(15) + .05, stop1: Wd(15, 1) + .45, // il s'arrête à quelques pas
  ask: Ts(16)
};
const CFG = {
  clock: t => '03:00:00', counter: [[-1, 'NUIT 47'], [EV.ding, 'NUIT 48'], [EV.ding + 1, 'NUIT 47']],
  pillEp: 'ÉPISODE 5 · L\'ASCENSEUR', pillEpCol: '#ff7a3a', prevVote: { a: 83, b: 17, t: [.3, 2.8] },
  btnT: [Ts(18), Ts(19)], pA: [Ts(18), Te(18)], pB: [Ts(19), Te(19)], both: Ts(20), cta: Ts(20) - .1,
  labelA: 'T’APPROCHER', labelB: 'L’ESCALIER', loop: Te(22) + .12,
  fogColor: '150,140,150'
};
const RED = ['ch—', 'bruit', 'mécanique', 'sortir', 'partir', 'là', 'brutalement', 's\'éteint', 'dos', 'clients', 'immobiles', 'familiers', 'tournent', 'toi', 'comptoir', 'attendent', 'nous', 'homme', 'escalier', 'l\'escalier'];
function hitEnv(t, times, dur = .5) { let m = 0; for (const k of times) { const d = t - k; if (d >= 0 && d < dur) m = Math.max(m, Math.exp(-d * 7)); } return m; }
let UID = 0;
// filtre de luminosité (contre-jour des clients dans la cabine)
function briFilter(k) {
  const id = 'bri' + Math.round(k * 100);
  if (!document.getElementById(id)) { const f = el('filter', { id, 'color-interpolation-filters': 'sRGB' }, document.querySelector('#scene defs'));
    f.innerHTML = `<feComponentTransfer><feFuncR type="linear" slope="${k}"/><feFuncG type="linear" slope="${k * .97}"/><feFuncB type="linear" slope="${Math.min(1, k * 1.12)}"/></feComponentTransfer>`; }
  return `url(#${id})`;
}
const q20 = k => Math.round(k * 20) / 20;
const MIR = 'matrix(-1,0,0,1,540,0)';                       // décor du hall en miroir : ascenseur à gauche
const unflip = (e, x) => A(e, { transform: `matrix(-1,0,0,1,${2 * x},0)` });   // textes remis à l'endroit

// ===== palettes des clients (canon 22/11, jamais de jaune) =====
const CL = {
  man:   Object.assign({}, LOOKS.s2, { opts: { circles: .9, wear: .3 } }),
  teal:  Object.assign({}, LOOKS.s1, { opts: { circles: .5 } }),
  old:   Object.assign({}, LOOKS.s3, { opts: { circles: .6, wear: .3 } }),
  rust:  { style: 'bob', seed: 6, pal: { yel: '#93553a', yel2: '#6c3c24', skin: '#d9a07a', skin2: '#b98060', hair: '#4a2a1c', jean: '#33303a' }, opts: { circles: .5 } },
  young: { style: 'bun', seed: 7, pal: { yel: '#6a6a70', yel2: '#4c4c52', skin: '#c48a62', skin2: '#a06c48', hair: '#1e1612', jean: '#2a2d36' }, opts: { circles: .4 } }
};
const ROWS = [ // place dans la cabine (pieds sur le plancher de la cabine, derrière le plan du mur)
  { k: 'teal', x: 431, y: 597, s: .92 }, { k: 'young', x: 473, y: 597, s: .92 },
  { k: 'rust', x: 410, y: 607, s: 1 }, { k: 'old', x: 494, y: 607, s: 1 }, { k: 'man', x: 452, y: 608, s: 1 }
];

// ===== état du hall en fonction du temps global =====
function heroState(t) {
  const k = clamp((t - EV.hturn) / .6);
  let x = 350, ph = 0;
  if (t > EV.back0) { const b = easeInOut(prog(t, EV.back0, EV.back1)); x = lerp(350, 331, b); ph = -(350 - x) / (STRIDE * 1.15); }
  const reach = t < EV.restart + .25 ? 1 - prog(t, EV.restart, EV.restart + .25) : 0;
  return { x, k, ph, reach, walking: t > EV.back0 && t < EV.back1 };
}
function manState(t) {
  let x = 452, y = 608, s = 1, ph = 0, mv = false;
  const P = [[EV.out0, EV.out1, 452, 608, 1, 446, 634, 1.07], [EV.adv0, EV.adv1, 446, 634, 1.07, 440, 643, 1.1], [EV.stop0, EV.stop1, 440, 643, 1.1, 424, 655, 1.15], [Ts(22) + .05, Ts(22) + .6, 424, 655, 1.15, 410, 657, 1.16]];
  let dist = 0;
  for (const [a, b, x0, y0, s0, x1, y1, s1] of P) {
    const seg = Math.hypot(x1 - x0, (y1 - y0) * .8);
    if (t >= b) { x = x1; y = y1; s = s1; dist += seg; }
    else if (t > a) { const k = easeInOut(prog(t, a, b)); x = lerp(x0, x1, k); y = lerp(y0, y1, k); s = lerp(s0, s1, k); dist += seg * k; mv = true; break; }
    else break;
  }
  ph = dist / (STRIDE * s);
  return { x, y, s, ph, mv, out: t >= EV.out0 };
}
// tête des clients : de profil (regard vers la droite de la cabine) → de face vers toi, tous ensemble
function turnPose(t, seed) {
  const k = clamp((t - EV.heads - seed * .02) / .32);
  if (k < .4) return { view: 'side', flip: 1, gaze: [0, .1] };
  if (k < .7) return { flip: .78, gaze: [-.6, 0] };
  return { flip: 1, gaze: [-.55 + .1 * Math.sin(t * .7 + seed), 0], blink: t - EV.heads < 2.5 ? 0 : undefined };
}

// ===== le hall de la réception =====
function hall(g0) {
  const R = {}, g = el('g', { transform: MIR }, g0), cid = 'cab' + (UID++);
  // plafond, mur, moquette (le décor dépasse le cadre pour les recadrages)
  el('rect', { x: -300, y: -200, width: 1140, height: 1400, fill: '#120c08' }, g);
  el('rect', { x: -300, y: 168, width: 1140, height: 446, fill: '#5a4128' }, g);
  el('rect', { x: -300, y: 470, width: 1140, height: 144, fill: '#46321f' }, g);
  el('rect', { x: -300, y: 466, width: 1140, height: 6, fill: '#2e2014' }, g);
  for (let i = -6; i < 16; i++) el('line', { x1: i * 56, y1: 172, x2: i * 56, y2: 466, stroke: 'rgba(0,0,0,.12)', 'stroke-width': 2 }, g);
  grime(g, -250, 190, 1040, 400, 26, 8, .16);
  el('rect', { x: -300, y: 150, width: 1140, height: 22, fill: '#2a1d12' }, g);
  // moquette rouge en perspective
  el('polygon', { points: '-300,612 840,612 840,1200 -300,1200', fill: '#4e171b' }, g);
  for (let i = -10; i <= 20; i++) el('line', { x1: 270 + (i * 60 - 270) * .55, y1: 612, x2: 270 + (i * 60 - 270) * 2.4, y2: 1200, stroke: 'rgba(0,0,0,.18)', 'stroke-width': 2 }, g);
  for (let i = 0; i < 7; i++) el('line', { x1: -300, y1: 622 + i * i * 9, x2: 840, y2: 622 + i * i * 9, stroke: 'rgba(255,200,170,.04)', 'stroke-width': 2 }, g);
  el('rect', { x: -300, y: 608, width: 1140, height: 6, fill: '#24120c' }, g);
  // escalier à gauche du comptoir (cage sombre, marches qui montent vers la gauche)
  el('rect', { x: -300, y: 290, width: 416, height: 322, fill: '#0e0a08' }, g);
  { const sc = 'st' + (UID++), cpS = el('clipPath', { id: sc }, g); el('rect', { x: -300, y: 290, width: 412, height: 322 }, cpS);
    const sg = el('g', { 'clip-path': `url(#${sc})` }, g); R.stairLight = sg;
    const P = (X, H, d) => (270 + (X - 270) / d).toFixed(1) + ',' + (437 + (175 - H) / d).toFixed(1);
    const X0 = -20, X1 = 112, h = 21, dd = .15, n = 14;
    el('polygon', { points: [P(X0, 0, 1), P(X0, 0, 4), P(X0, 330, 4), P(X0, 330, 1)].join(' '), fill: '#2a1f17' }, sg);   // mur gauche de la cage
    el('polygon', { points: [P(X0, 320, 1), P(X1, 320, 1), P(X1, 320, 4), P(X0, 320, 4)].join(' '), fill: '#120d09' }, sg);  // plafond de la cage
    for (let i = n - 1; i >= 0; i--) { const d0 = 1 + i * dd, d1 = 1 + (i + 1) * dd, H0 = i * h, H1 = (i + 1) * h, L = 1 - i / n * .6;
      const c = (r, g2, b2) => `rgb(${Math.round(r * L)},${Math.round(g2 * L)},${Math.round(b2 * L)})`;
      if (H1 < 172) el('polygon', { points: [P(X0, H1, d0), P(X1, H1, d0), P(X1, H1, d1), P(X0, H1, d1)].join(' '), fill: c(92, 74, 58) }, sg);   // marche (dessus)
      el('polygon', { points: [P(X0, H0, d0), P(X1, H0, d0), P(X1, H1, d0), P(X0, H1, d0)].join(' '), fill: c(52, 40, 31) }, sg);                 // contremarche
      el('polyline', { points: [P(X0, H1, d0), P(X1, H1, d0)].join(' '), stroke: c(120, 98, 76), 'stroke-width': 1.6, fill: 'none' }, sg); }
    el('polyline', { points: [P(X0 + 2, 34, 1), P(X0 + 2, 34 + (n - 1) * h, 1 + (n - 1) * dd)].join(' '), stroke: '#6a5440', 'stroke-width': 3.5, fill: 'none' }, sg);   // rampe le long du mur
    for (let i = 0; i < 6; i++) el('polyline', { points: [P(X0 + 2, i * 2 * h + h, 1 + i * 2 * dd), P(X0 + 2, i * 2 * h + h + 34, 1 + i * 2 * dd)].join(' '), stroke: '#4a3a2c', 'stroke-width': 2, fill: 'none' }, sg);
  }
  el('rect', { x: 112, y: 286, width: 8, height: 326, fill: '#2a1d12' }, g);
  R.stairPool = lightPool(g, 70, 470, 120, 170, '150,170,210', 0);
  el('rect', { x: 30, y: 300, width: 72, height: 24, rx: 3, fill: '#1c2a20', stroke: '#3c5a44', 'stroke-width': 2 }, g);
  R.stairSign = el('text', { x: 66, y: 312, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 11, 'letter-spacing': 1.5, fill: '#7fc493' }, g); R.stairSign.textContent = 'ESCALIER'; unflip(R.stairSign, 66);
  // casier à clés et horloge figée (3 h)
  el('rect', { x: 150, y: 372, width: 150, height: 74, fill: '#2e2014', stroke: '#1c130b', 'stroke-width': 3 }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { el('rect', { x: 156 + c * 24, y: 378 + r * 22, width: 20, height: 18, fill: '#1a120a' }, g); if ((r * 6 + c) % 4) el('line', { x1: 166 + c * 24, y1: 382 + r * 22, x2: 166 + c * 24, y2: 392 + r * 22, stroke: '#a08048', 'stroke-width': 2 }, g); }
  el('circle', { cx: 225, cy: 306, r: 34, fill: '#2a1d12' }, g); el('circle', { cx: 225, cy: 306, r: 29, fill: '#cfc6ae' }, g);
  for (let i = 0; i < 12; i++) { const a = RAD(i * 30); el('line', { x1: 225 + Math.sin(a) * 23, y1: 306 - Math.cos(a) * 23, x2: 225 + Math.sin(a) * 27, y2: 306 - Math.cos(a) * 27, stroke: '#2a2018', 'stroke-width': i % 3 ? 1.5 : 3 }, g); }
  el('line', { x1: 225, y1: 306, x2: 211, y2: 306, stroke: '#2a2018', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  el('line', { x1: 225, y1: 306, x2: 225, y2: 284, stroke: '#2a2018', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  // ascenseur : encadrement, cabine, portes, afficheur, lampe « 13 »
  el('rect', { x: 370, y: 298, width: 160, height: 316, fill: '#262220' }, g);
  const cp = el('clipPath', { id: cid }, g); el('rect', { x: 384, y: 314, width: 132, height: 298 }, cp);
  const cab = el('g', { 'clip-path': `url(#${cid})` }, g);
  el('rect', { x: 384, y: 314, width: 132, height: 298, fill: '#2d2c26' }, cab);
  for (let i = 0; i < 4; i++) el('line', { x1: 400 + i * 34, y1: 330, x2: 400 + i * 34, y2: 596, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 2 }, cab);
  el('polygon', { points: '384,596 516,596 516,612 384,612', fill: '#17150f' }, cab);
  R.cabNeon = el('rect', { x: 410, y: 318, width: 80, height: 7, rx: 3, fill: '#e8f0cc' }, cab);
  R.cabGlow = el('ellipse', { cx: 450, cy: 330, rx: 120, ry: 90, fill: 'url(#rGlowW)', opacity: .5 }, cab);
  R.cl = {}; R.clW = {};
  ROWS.forEach(r => { const w = el('g', {}, cab); R.clW[r.k] = w; R.cl[r.k] = new Look(w, CL[r.k]); });
  R.cabVeil = el('rect', { x: 384, y: 314, width: 132, height: 298, fill: 'rgba(4,4,8,.25)' }, cab);
  R.dl = el('g', {}, cab); R.dr = el('g', {}, cab);
  [[R.dl, 384], [R.dr, 450]].forEach(([d, x]) => { el('rect', { x, y: 314, width: 66, height: 298, fill: '#5c5a52' }, d);
    for (let i = 0; i < 3; i++) el('line', { x1: x + 12 + i * 20, y1: 322, x2: x + 12 + i * 20, y2: 604, stroke: 'rgba(255,255,255,.08)', 'stroke-width': 2 }, d);
    el('rect', { x: d === R.dl ? x + 62 : x, y: 314, width: 4, height: 298, fill: '#3a3832' }, d); grime(d, x, 330, 66, 260, 4, x, .12); });
  R.open = (k, j = 0) => { A(R.dl, { transform: `translate(${-k * 66 + j},0)` }); A(R.dr, { transform: `translate(${k * 66 - j},0)` }); };
  R.gap = el('rect', { x: 448.5, y: 314, width: 3, height: 298, fill: '#ffe0b0', opacity: 0 }, g);
  R.band = el('rect', { x: 446, y: 600, width: 8, height: 40, fill: '#fff2d8', opacity: 0 }, g);
  R.bandG = el('ellipse', { cx: 450, cy: 600, rx: 26, ry: 50, fill: 'url(#rGlowO)', opacity: 0 }, g);
  R.fall = []; { const r = rng(77); for (let i = 0; i < 16; i++) R.fall.push({ e: el('circle', { r: .8 + r() * 1.6, fill: '#d8c8a8', opacity: 0 }, g), x: 380 + r() * 150, p: r(), v: 60 + r() * 80 }); }
  el('rect', { x: 408, y: 248, width: 84, height: 40, rx: 4, fill: '#08070a', stroke: '#3a332a', 'stroke-width': 3 }, g);
  R.indGlow = el('ellipse', { cx: 450, cy: 268, rx: 70, ry: 40, fill: 'url(#rGlowO)', opacity: 0 }, g);
  R.ind = el('text', { x: 438, y: 269, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 26, fill: '#ff7a3a' }, g);
  R.arr = el('text', { x: 475, y: 268, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 14, fill: '#ff7a3a' }, g); R.arr.textContent = '▲'; unflip(R.ind, 438); unflip(R.arr, 475);
  R.l13g = el('circle', { cx: 450, cy: 222, r: 60, fill: 'url(#rRed)', opacity: .5 }, g);
  R.l13 = el('circle', { cx: 450, cy: 222, r: 13, fill: '#c8262e', stroke: '#2a1d12', 'stroke-width': 3 }, g);
  const t13 = el('text', { x: 450, y: 222, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 12, fill: '#ffe2d8' }, g); t13.textContent = '13'; unflip(t13, 450);
  R.spill = el('polygon', { points: '388,612 512,612 600,760 300,760', fill: 'rgba(220,235,200,.10)', style: 'mix-blend-mode:screen', opacity: 0 }, g);
  // comptoir et objets (lampe, registre, téléphone, répondeur)
  el('rect', { x: 110, y: 548, width: 222, height: 96, fill: '#3a2516' }, g);
  el('rect', { x: 104, y: 540, width: 234, height: 12, fill: '#5e3f26' }, g);
  for (let i = 0; i < 4; i++) el('rect', { x: 122 + i * 52, y: 562, width: 42, height: 68, fill: 'none', stroke: '#2a190d', 'stroke-width': 3 }, g);
  grime(g, 110, 556, 222, 80, 6, 4, .18);
  R.lampCone = lightCone(g, 150, 486, 30, 150, 110, '255,190,120', .18);
  el('rect', { x: 146, y: 494, width: 8, height: 46, fill: '#2a2018' }, g); el('ellipse', { cx: 150, cy: 540, rx: 16, ry: 4, fill: '#2a2018' }, g);
  el('polygon', { points: '132,494 168,494 160,470 140,470', fill: '#b98a4a' }, g);
  R.lampPool = lightPool(g, 170, 560, 190, 120, '255,180,110', .35);
  el('polygon', { points: '176,540 214,540 220,532 182,532', fill: '#5a1a1c' }, g); el('rect', { x: 176, y: 538, width: 38, height: 3, fill: '#d8cdb0' }, g);
  el('rect', { x: 228, y: 528, width: 30, height: 12, rx: 3, fill: '#16130f' }, g); el('path', { d: 'M226,528 q17,-12 34,0', stroke: '#16130f', 'stroke-width': 6, fill: 'none' }, g);
  el('rect', { x: 284, y: 522, width: 44, height: 18, rx: 4, fill: '#c9bc98' }, g); el('rect', { x: 284, y: 522, width: 44, height: 4, rx: 2, fill: '#ddd2b2' }, g);
  R.rdDisp = el('rect', { x: 289, y: 528, width: 18, height: 8, fill: '#2c3a2a' }, g);
  R.rdLed = el('circle', { cx: 312, cy: 531, r: 2.4, fill: '#e8323a' }, g); R.rdLedG = el('circle', { cx: 312, cy: 531, r: 16, fill: 'url(#rRed)', opacity: .5 }, g);
  el('circle', { cx: 321, cy: 532, r: 4, fill: '#8a8270' }, g);
  // personnages : clients sortis, héros (toujours la dernière couche)
  R.manW = el('g', {}, g); R.man = new Look(R.manW, CL.man);
  R.hero = new Fig(g);
  R.dark = darkness(g, 330, 470, 430, .62);
  R.light = el('g', {}, g);   // éclairages additionnels par-dessus l'ombre
  R.stairHi = lightPool(R.light, 60, 480, 110, 190, '150,175,220', 0);
  R.manHi = lightPool(R.light, 424, 560, 90, 130, '255,200,150', 0);
  return R;
}
// met le hall dans l'état du temps t. o : réglages propres au plan (silK = luminosité des clients, hi = mise en avant A/B)
function hallUpd(R, t, o = {}) {
  // ascenseur
  const op = easeOut(prog(t, EV.open, EV.open + 1.2)), climbing = t >= EV.restart && t < EV.ding;
  const jit = climbing ? (noise1(t * 30, 4) * 1.2 + 2.2 * hitEnv(t, [EV.restart], .6) * Math.sin(t * 90)) : 0;
  R.open(op, jit);
  { const c = prog(t, EV.restart, EV.ding), sw = ((t - EV.restart) / 1.35) % 1, on = climbing ? 1 : 0;
    const warn = t > 1.95 && t < 2.3 ? [0, .5, .1, .7, 0, .35, 0][Math.floor((t - 1.95) * 20) % 7] : 0;
    A(R.gap, { opacity: on * (.12 + .35 * c) + hitEnv(t, [EV.ding], .6) * .5 + warn });
    A(R.band, { y: 600 - sw * 300, opacity: on * (.5 + .4 * c) }); A(R.bandG, { cy: 620 - sw * 300, opacity: on * (.35 + .4 * c) });
    R.fall.forEach(f => { const age = ((t - EV.restart) * f.v / 300 + f.p) % 1; A(f.e, { cx: f.x + Math.sin(age * 9 + f.p * 6) * 3, cy: 300 + age * 300, opacity: climbing && t > EV.restart + f.p * .4 ? .7 * (1 - age) : 0 }); }); }
  const dh = hitEnv(t, [EV.ding], .9);
  let ind = '', ia = 0;
  if (t >= EV.restart && t < EV.glitch) { ind = '13'; ia = 1; }
  else if (t >= EV.glitch && t < EV.ding) { const r = rng(Math.floor(t * 18))(); ind = r > .55 ? String(Math.floor(r * 12)) : r > .3 ? '13' : ''; ia = 1; }
  else if (t >= EV.ding) { ind = '0'; ia = .9; }
  else { ind = '0'; ia = .25; }
  R.ind.textContent = ind; A(R.ind, { opacity: ia }); A(R.arr, { opacity: t >= EV.restart && t < EV.ding ? .5 + .5 * Math.sin(t * 8) : 0 });
  A(R.indGlow, { opacity: ia * .45 + dh * .6 });
  const l13 = t < EV.restart ? (t > 1.95 && t < 2.3 && Math.sin(t * 90) > 0 ? 1 : .55) : .8 + .2 * Math.sin(t * 5);
  A(R.l13, { fill: l13 > .7 ? '#e0303a' : '#a0222a' }); A(R.l13g, { opacity: l13 * .55 + dh * .4 });
  A(R.cabNeon, { opacity: .7 + .3 * flickerSoft(t, .8, .2, 3) }); A(R.spill, { opacity: op * (.8 + .2 * flickerSoft(t, .8, .2, 3)) });
  // répondeur
  const on = t < EV.off; A(R.rdLed, { opacity: on ? (t < EV.play ? (Math.sin(t * 9) > 0 ? 1 : .2) : 1) : .08 }); A(R.rdLedG, { opacity: on ? .5 : 0 });
  A(R.rdDisp, { fill: on ? '#3e5a3a' : '#151a14' });
  // lampe du comptoir
  A(R.lampPool, { opacity: .32 + .04 * noise1(t * 3, 2) });
  // clients dans la cabine (contre-jour), tête qui se tourne vers toi
  const silK = o.silK ?? .4, M = manState(t);
  ROWS.forEach((r, i) => {
    const f = R.cl[r.k], w = R.clW[r.k];
    if (r.k === 'man' && M.out) { A(w, { display: 'none' }); return; }
    A(w, { display: 'inline', filter: briFilter(q20(silK)) });
    const tp = turnPose(t, i), mv = r.k === 'young' ? easeInOut(prog(t, Ts(22) + .2, Ts(22) + .7)) : 0;
    f.set(Object.assign({ x: r.x - 7 * mv, y: r.y + 2 * mv, s: r.s, tilt: -4 * mv, rim: .8, rimCol: '#c8d8e8', breath: .3, bob: 0 }, tp));
  });
  // l'homme qui sort : éclairé dès qu'il avance
  if (M.out) {
    const lit = q20(lerp(silK, 1, easeOut(prog(t, EV.out0 + .2, EV.out1))));
    A(R.manW, { display: 'inline', filter: lit < .99 ? briFilter(lit) : 'none' });
    const p = M.mv ? walkSide(M.ph, .9) : { view: 'side' };
    R.man.set(Object.assign({ x: M.x, y: M.y, s: M.s, flip: -1, rim: .5, breath: .5, mouth: t > Ts(16) && t < Te(16) ? envAt(t) * .6 : 0 }, p, M.mv ? {} : { sFeet: [[-4, 0, 0], [5, 0, 0]], sHands: [[-2, -40], [4, -40]] }));
  } else A(R.manW, { display: 'none' });
  // héros
  const H = heroState(t), k = H.k;
  let hp = { x: H.x, y: 655, s: 1.15, rim: o.heroRim ?? .45 };
  if (k <= 0) {   // face au comptoir (vers la gauche), main sur le répondeur au début
    const jump = hitEnv(t, [EV.restart + .05], .7), back = (t > EV.restart + .15 && t < EV.restart + 1.8) || (t > Wd(2, 11) && t < Wd(2, 11) + .9) || (t > Ts(4) && t < Ts(4) + 1.1);
    Object.assign(hp, { view: 'side', flip: -1, expr: t > EV.restart ? 'inquiet' : 'neutre', gaze: [back ? -.9 : .6, back ? -.1 : .2], bob: -7 * jump, tilt: back ? -7 : 0, eyeS: 1 + .25 * jump,
      sHands: [[lerp(-2, 30, H.reach), lerp(-40, -103, H.reach)], [lerp(5, 34, H.reach * .2), -40]], sFeet: [[-5, 0, 0], [6, 0, 0]], lean: t > EV.restart && t < EV.restart + .5 ? -3 : 1 });
  } else if (k < .38) Object.assign(hp, { view: 'side', flip: -lerp(1, .55, k / .38), expr: 'inquiet', sFeet: [[-5, 0, 0], [6, 0, 0]] });
  else if (k < .7) Object.assign(hp, { flip: .82, expr: 'peur', gaze: [.8, 0] });
  else {
    const fx = H.walking ? walkSide(H.ph, .7) : { view: 'side', sFeet: [[-5, 0, 0], [6, 0, 0]] };
    const pressed = t > EV.back1 - .1;
    Object.assign(hp, fx, { flip: 1, expr: t > EV.back0 ? 'peur' : 'inquiet', gaze: [.9, 0], lean: pressed ? -4 : (H.walking ? -2 : 0) }, pressed ? { sHands: [[-26, -60], [-22, -62]] } : {});
    if (o.heroLook) hp.gaze = o.heroLook(t);
  }
  if (t >= Ts(18) && o.choice) Object.assign(hp, o.choice(t));
  R.hero.set(hp);
  // ombres et mises en avant
  A(R.stairHi, { opacity: o.stair ?? 0 }); A(R.manHi, { opacity: o.manHi ?? 0 });
}

// ===== gros plan : le répondeur (même objet que sur le comptoir : beige, voyant rouge, bouton ▶ seul) =====
function repondeur(g0, o = {}) {
  const R = {}, g = el('g', { transform: MIR }, g0);
  el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#1a120b' }, g);
  el('rect', { x: -100, y: 140, width: 740, height: 440, fill: '#4a3420' }, g);
  grime(g, -50, 160, 640, 400, 14, 21, .16);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) el('rect', { x: 40 + c * 80, y: 180 + r * 62, width: 66, height: 52, fill: '#1e140b' }, g);
  el('rect', { x: -100, y: 576, width: 740, height: 40, fill: '#5e3f26' }, g);
  el('rect', { x: -100, y: 612, width: 740, height: 500, fill: '#2e1d11' }, g);
  el('polygon', { points: '-100,612 640,612 640,1100 -100,1100', fill: '#3a2414' }, g);
  for (let i = 0; i < 9; i++) el('path', { d: `M-100,${640 + i * i * 7} C120,${630 + i * i * 7} 380,${652 + i * i * 7} 640,${636 + i * i * 7}`, stroke: 'rgba(0,0,0,.22)', 'stroke-width': 2, fill: 'none' }, g);
  { const bk = el('g', { transform: 'translate(40,700) rotate(-6)' }, g);   // registre ouvert (EP3), signatures
    el('rect', { x: 0, y: 0, width: 300, height: 170, rx: 6, fill: '#5a1a1c' }, bk);
    el('rect', { x: 10, y: 8, width: 136, height: 156, fill: '#d8cdb0' }, bk); el('rect', { x: 152, y: 8, width: 138, height: 156, fill: '#cfc3a4' }, bk);
    for (let i = 0; i < 9; i++) { el('line', { x1: 20, y1: 26 + i * 16, x2: 136, y2: 26 + i * 16, stroke: 'rgba(60,40,30,.35)', 'stroke-width': 1.5 }, bk); el('path', { d: `M${30 + (i % 3) * 6},${22 + i * 16} q10,-8 18,0 t18,-2 t16,1`, stroke: 'rgba(30,20,40,.7)', 'stroke-width': 2, fill: 'none' }, bk); }
    for (let i = 0; i < 9; i++) el('line', { x1: 162, y1: 26 + i * 16, x2: 280, y2: 26 + i * 16, stroke: 'rgba(60,40,30,.35)', 'stroke-width': 1.5 }, bk); }
  el('path', { d: 'M470,560 C520,620 430,660 500,720 C560,770 470,820 560,880', stroke: '#16130f', 'stroke-width': 7, fill: 'none' }, g);
  lightPool(g, 120, 640, 380, 220, '255,180,110', .38);
  el('ellipse', { cx: 270, cy: 588, rx: 220, ry: 16, fill: 'rgba(0,0,0,.4)' }, g);
  el('rect', { x: 70, y: 380, width: 400, height: 206, rx: 26, fill: '#c9bc98' }, g);
  el('rect', { x: 70, y: 380, width: 400, height: 34, rx: 16, fill: '#ddd2b2' }, g);
  el('rect', { x: 70, y: 540, width: 400, height: 46, rx: 20, fill: '#b0a37e' }, g);
  grime(g, 80, 400, 380, 170, 6, 31, .1);
  el('rect', { x: 100, y: 424, width: 210, height: 84, rx: 8, fill: '#151a14', stroke: '#8a8064', 'stroke-width': 4 }, g);
  R.disp = el('rect', { x: 106, y: 430, width: 198, height: 72, rx: 5, fill: '#3e5a3a' }, g);
  R.l1 = el('text', { x: 205, y: 450, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 20, 'letter-spacing': 2, fill: '#c6f0b0' }, g);
  R.l2 = el('text', { x: 205, y: 482, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 22, 'letter-spacing': 1, fill: '#c6f0b0' }, g);
  unflip(R.l1, 205); unflip(R.l2, 205);
  R.wave = []; for (let i = 0; i < 22; i++) R.wave.push(el('rect', { x: 116 + i * 8.6, width: 5, fill: '#c6f0b0' }, g));
  for (let i = 0; i < 6; i++) el('rect', { x: 110 + i * 32, y: 524, width: 22, height: 6, rx: 3, fill: '#6a6048' }, g);
  R.ledG = el('circle', { cx: 350, cy: 432, r: 60, fill: 'url(#rRed)', opacity: .6 }, g);
  R.led = el('circle', { cx: 350, cy: 432, r: 8, fill: '#e8323a', stroke: '#5a1a1a', 'stroke-width': 2 }, g);
  el('circle', { cx: 404, cy: 482, r: 40, fill: '#6e6652', stroke: '#4a4434', 'stroke-width': 4 }, g);
  R.btn = el('circle', { cx: 404, cy: 482, r: 32, fill: '#8a8270' }, g);
  el('polygon', { points: '394,464 394,500 424,482', fill: '#2a271f', transform: 'matrix(-1,0,0,1,818,0)' }, g);
  // main du héros (manche jaune) qui appuie sur ▶
  R.arm = el('polyline', { fill: 'none', stroke: C.yel, 'stroke-width': 46, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  R.hand = el('circle', { r: 26, fill: C.skin }, g);
  R.dk = darkness(g, 270, 470, 520, .5);
  return R;
}
function repUpd(R, t) {
  const on = t < EV.off, playing = t >= EV.play && t < EV.cut;
  A(R.led, { opacity: on ? (t < EV.play ? (Math.sin(t * 9) > 0 ? 1 : .25) : 1) : .06, fill: on ? '#e8323a' : '#3a1a1a' }); A(R.ledG, { opacity: on ? .6 : 0 });
  A(R.disp, { fill: on ? (t >= EV.cut ? '#2e4430' : '#3e5a3a') : '#141813' });
  const mm = s => { s = Math.max(0, Math.floor(s)); return '0' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  if (!on) { R.l1.textContent = ''; R.l2.textContent = ''; }
  else if (t < EV.play) { R.l1.textContent = '1 MESSAGE'; R.l2.textContent = '11:00'; }
  else if (playing) { R.l1.textContent = '▶ ' + mm(t - EV.play); R.l2.textContent = ''; }
  else if (t < EV.cut + .45) { const r = rng(Math.floor(t * 30)); R.l1.textContent = Array.from({ length: 7 }, () => '#%&?▒░8'[Math.floor(r() * 7)]).join(''); R.l2.textContent = r() > .5 ? '▒▒:▒▒' : ''; }
  else { R.l1.textContent = '– – : – –'; R.l2.textContent = (Math.sin(t * 12) > 0 ? 'ERREUR' : ''); }
  const msg = t > 8.6 && t < EV.cut, gl = t >= EV.cut && t < EV.cut + .4;
  if (gl) A(R.led, { opacity: rng(Math.floor(t * 40))() > .5 ? 1 : .1 });
  R.wave.forEach((w, i) => { const a = playing ? (msg ? envAt(t - i * .02) * (.5 + .5 * Math.abs(Math.sin(i * 1.7 + t * 9))) : .05 + .04 * Math.abs(Math.sin(i * 2.3 + t * 7))) : 0;
    const h = gl ? 2 + rng(Math.floor(t * 30) * 31 + i)() * 30 : 2 + a * 22; A(w, { y: 482 - h / 2, height: h, opacity: playing || gl ? 1 : 0 }); });
  // main : approche, appui sur ▶ à EV.play, puis se retire
  const k = easeOut(prog(t, -.1, EV.play)), back = easeInOut(prog(t, 1.6, 2.6)), press = t > EV.play && t < EV.play + .18 ? 6 : 0;
  const hx = lerp(560, 410, k) + back * 160, hy = lerp(820, 486, k) + back * 260 + press;
  A(R.arm, { points: `640,1100 ${lerp(600, 520, k) + back * 120},${lerp(900, 640, k) + back * 220} ${hx},${hy}`, display: t < 2.7 ? 'inline' : 'none' }); A(R.hand, { cx: hx, cy: hy, display: t < 2.7 ? 'inline' : 'none' });
  A(R.btn, { fill: press ? '#a49a82' : '#8a8270' });
}

// ===== gros plan : l'afficheur de l'ascenseur et la lampe « 13 » =====
function indicator(g) {
  const R = {};
  el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#3e2d1c' }, g);
  grime(g, -50, 100, 640, 800, 20, 41, .18);
  el('rect', { x: 40, y: 600, width: 460, height: 500, fill: '#262220' }, g);
  el('rect', { x: 76, y: 640, width: 388, height: 460, fill: '#5c5a52' }, g); el('rect', { x: 268, y: 640, width: 4, height: 460, fill: '#2e2c27' }, g);
  el('rect', { x: 120, y: 420, width: 300, height: 140, rx: 10, fill: '#08070a', stroke: '#4a3e2e', 'stroke-width': 8 }, g);
  R.glow = el('ellipse', { cx: 270, cy: 490, rx: 260, ry: 150, fill: 'url(#rGlowO)', opacity: .3 }, g);
  R.num = el('text', { x: 300, y: 492, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 110, fill: '#ff7a3a' }, g);
  R.arr = el('text', { x: 172, y: 490, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 52, fill: '#ff7a3a' }, g); R.arr.textContent = '▲';
  R.l13g = el('circle', { cx: 270, cy: 300, r: 170, fill: 'url(#rRed)', opacity: .5 }, g);
  el('circle', { cx: 270, cy: 300, r: 50, fill: '#2a1d12' }, g);
  R.l13 = el('circle', { cx: 270, cy: 300, r: 42, fill: '#c8262e' }, g);
  const t13 = el('text', { x: 270, y: 300, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 40, fill: '#ffe2d8' }, g); t13.textContent = '13';
  R.bell = [el('path', { d: 'M440,420 q34,-14 44,-48', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g), el('path', { d: 'M100,420 q-34,-14 -44,-48', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g),
    el('path', { d: 'M460,470 q44,-4 64,-30', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g), el('path', { d: 'M80,470 q-44,-4 -64,-30', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g)];
  R.dust = dustField(g, 26, 9);
  R.dk = darkness(g, 270, 420, 460, .55);
  return R;
}
function indUpd(R, t) {
  let ind = '0', ia = .3;
  if (t >= EV.restart && t < EV.glitch) { ind = '13'; ia = 1; }
  else if (t >= EV.glitch && t < EV.ding) { const r = rng(Math.floor(t * 18))(); ind = r > .55 ? String(Math.floor(r * 12)) : r > .3 ? '13' : ''; ia = 1; }
  else if (t >= EV.ding) { ind = '0'; ia = 1; }
  const dh = hitEnv(t, [EV.ding], .9);
  R.num.textContent = ind; A(R.num, { opacity: ia, fill: t >= EV.ding ? '#ffb070' : '#ff7a3a' }); A(R.glow, { opacity: .25 + ia * .25 + dh * .5 });
  A(R.arr, { opacity: t >= EV.restart && t < EV.ding ? .45 + .55 * Math.sin(t * 8) : 0, transform: `translate(0,${-((t * 30) % 14)})` });
  A(R.l13, { fill: dh > .3 ? '#ff4a4a' : '#d02a32' }); A(R.l13g, { opacity: .5 + .1 * Math.sin(t * 5) + dh * .4 });
  R.bell.forEach(b => A(b, { opacity: t >= EV.ding && t < EV.ding + .55 ? 1 - (t - EV.ding) / .55 : 0 }));
  updDust(R.dust, t, t > EV.restart ? .9 : .3, 2, 16);   // poussière qui tombe : la cabine bouge
}

// ===== contrechamps : l'homme (regard vers la gauche) / le héros (regard vers la droite) =====
function manCU(g0) {
  const R = {}, g = el('g', { transform: MIR }, g0);
  el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#2a1e14' }, g);
  el('rect', { x: -100, y: 120, width: 740, height: 560, fill: '#46321f' }, g);
  el('rect', { x: 250, y: 160, width: 330, height: 560, fill: '#262220' }, g);   // l'ascenseur ouvert derrière lui, flou
  el('rect', { x: 276, y: 196, width: 300, height: 524, fill: '#3a3a32' }, g);
  lightPool(g, 420, 230, 220, 120, '220,235,200', .35);
  R.sil = []; [[330, .8], [480, .85], [560, .8]].forEach(([x, s]) => R.sil.push(new Look(el('g', { filter: briFilter(.3) }, g), CL[x === 330 ? 'teal' : x === 480 ? 'old' : 'young'])));
  el('circle', { cx: 420, cy: 120, r: 180, fill: 'url(#rRed)', opacity: .35 }, g);
  el('rect', { x: -100, y: 680, width: 740, height: 500, fill: '#4e171b' }, g);
  R.blur = el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: 'rgba(20,14,12,.45)' }, g);
  R.pool = lightPool(g, 150, 420, 300, 360, '255,180,110', .3);   // lampe du comptoir, à gauche (côté héros)
  R.man = new Look(g, CL.man);
  R.dk = darkness(g, 260, 420, 420, .55);
  return R;
}
function heroCU(g0) {
  const R = {}, g = el('g', { transform: MIR }, g0);
  el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#1e150d' }, g);
  el('rect', { x: -100, y: 140, width: 740, height: 520, fill: '#4a3420' }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) el('rect', { x: -40 + c * 90, y: 190 + r * 66, width: 72, height: 54, fill: '#22170d' }, g);
  el('rect', { x: -100, y: 640, width: 740, height: 30, fill: '#5e3f26' }, g); el('rect', { x: -100, y: 668, width: 740, height: 500, fill: '#3a2516' }, g);
  el('rect', { x: 40, y: 600, width: 110, height: 42, rx: 8, fill: '#8f8670' }, g); el('rect', { x: 52, y: 612, width: 44, height: 16, fill: '#151a14' }, g);   // répondeur éteint
  R.blur = el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: 'rgba(18,12,8,.4)' }, g);
  lightPool(g, 90, 520, 300, 320, '255,180,110', .38);
  R.red = lightPool(g, 520, 380, 260, 420, '255,60,60', .16);   // la lampe « 13 », côté ascenseur
  R.hero = new Fig(g);
  R.dk = darkness(g, 280, 430, 420, .55);
  return R;
}

// caméra centrée : le point (cx, cy) du décor arrive en (sx, sy) à l'écran, zoom z
const F = (cx, cy, z, sx = 270, sy = 480, dx = 0, dy = 0) => ({ z, ox: 270, oy: 480, px: (sx - 270) / z + 270 - cx + dx, py: (sy - 480) / z + 480 - cy + dy });
const FM = (cx, ...r) => F(540 - cx, ...r);
// ===================== PLANS =====================
// 1. Vous avez choisi : écouter le message — le doigt sur ▶ dès 0,45 s
shots.push({ t0: 0, loc: 'RÉCEPTION', cam: (lt, d) => { const s = shake(lt, [EV.play + .02], 5, .35); return { z: 1.02 + .14 * easeOut(clamp(lt / 1.4)) + .04 * hitEnv(lt, [EV.play], .4), ox: 270, oy: 480, px: s[0], py: 40 + s[1] }; }, build(g) {
  const R = repondeur(g); return (lt, t) => repUpd(R, t);
} });
// 1b. « écouter le message… » — le hall : toi au répondeur, l'ascenseur encore éteint dans ton dos ; au « bruit », la caméra recule d'un coup
shots.push({ t0: Wd(0, 3) - .08, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => { const t = lt + Wd(0, 3) - .08, s = shake(t, [EV.restart], 4), r = easeInOut(prog(t, EV.restart + .05, EV.restart + .6)), p = clamp((t - Wd(0, 3)) / (EV.restart - Wd(0, 3)));
  return FM(lerp(372, 290, r), lerp(470, 430, r), lerp(1.6 + .2 * p, 1.4, r) - .04 * clamp((t - EV.restart - 1) / 2), 270, 470, s[0], s[1]); }, build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t);
} });
// 3. l'ascenseur se remet en marche — l'afficheur : ▲ 13, poussière qui tombe
shots.push({ t0: Wd(1, 8) - .15, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => { const v = Math.sin(lt * 50) * 1.4 * (.5 + .5 * Math.sin(lt * 7)); return { z: 1.18 - .14 * easeOut(clamp(lt / .5)) + .06 * lt, ox: 270, oy: 420, px: v, py: v * .6 }; }, build(g) {
  const R = indicator(g); return (lt, t) => indUpd(R, t);
} });
// 3b. « se remet en marche » — les portes tremblent, la lumière de la cabine monte dans la fente
shots.push({ t0: Wd(1, 10) - .1, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => { const v = noise1(lt * 25, 3) * 1.6; return FM(450, 470, 2.3 + .35 * easeIn(clamp(lt / 1.6)), 270, 450, v, v * .5); }, build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t);
} });
// 4. « Si tu écoutes ce message… » — le héros écoute, l'ascenseur s'éclaire derrière lui
shots.push({ t0: Ts(2) - .1, loc: 'RÉCEPTION', cam: (lt, d) => FM(342 + 18 * easeInOut(clamp(lt / 3.4)), 508, 1.9 + .4 * easeInOut(clamp(lt / 3.4)), 270, 430), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t);
} });
// 5. « Ne cherche plus à partir. » — le haut-parleur du répondeur, l'onde de la voix
shots.push({ t0: Ts(3) - .1, loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1.45 + .35 * easeOut(clamp(lt / 1.6)), ox: 310, oy: 470, py: 30 }), build(g) {
  const R = repondeur(g); return (lt, t) => repUpd(R, t);
} });
// 6. « Ils sont déjà là. » — l'afficheur s'affole
shots.push({ t0: Ts(4) - .1, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1.12 + .08 * lt, ox: 270, oy: 430, px: Math.sin(lt * 50) * 1.2 }), build(g) {
  const R = indicator(g); return (lt, t) => indUpd(R, t);
} });
// 6b. « Ne ch— » : la voix du répondeur repart… et se noie dans un grésillement
shots.push({ t0: EV.frag - .05, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => { const s = shake(lt + EV.frag - .05, [EV.cut], 4); return { z: 1.75 + .1 * lt, ox: 310, oy: 470, px: s[0], py: 30 + s[1] }; }, build(g) {
  const R = repondeur(g); return (lt, t) => repUpd(R, t);
} });
// 6c. DING — l'afficheur s'arrête sur 0
shots.push({ t0: EV.ding - .03, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => { const s = shake(lt + EV.ding - .03, [EV.ding], 5); return { z: 1.18 + .04 * lt, ox: 270, oy: 430, px: s[0], py: s[1] }; }, build(g) {
  const R = indicator(g); return (lt, t) => indUpd(R, t);
} });
// 7. Le message se coupe brutalement. Le répondeur s'éteint.
shots.push({ t0: Ts(5) - .25, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1.18 + .1 * lt / 3, ox: 280, oy: 470, py: 40 }), build(g) {
  const R = repondeur(g); return (lt, t) => repUpd(R, t);
} });
// 8. Dans ton dos, les portes de l'ascenseur s'ouvrent — tu te retournes
shots.push({ t0: Ts(7) - .2, loc: 'RÉCEPTION', cam: (lt, d) => FM(420, 440, 1.35 + .07 * easeInOut(clamp(lt / 3.2)), 270, 480), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t);
} });
// 9. Plusieurs clients, immobiles — par-dessus l'épaule du héros, cabine à contre-jour
shots.push({ t0: Ts(8) - .1, loc: 'RÉCEPTION', cam: (lt, d) => FM(440 + 10 * easeIn(clamp(lt / 2.4)), 470, 2.3 + .75 * easeIn(clamp(lt / 2.5)), 270, 470), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .42 });
} });
// 10. Certains te sont familiers — panoramique lent sur les visages
shots.push({ t0: Wd(8, 7) - .05, tr: 'fade', trDur: .3, loc: 'RÉCEPTION', cam: (lt, d) => { const k = easeOut(clamp(lt / 2.2)); return FM(lerp(450, 476, k), lerp(470, 479, k), lerp(3.05, 3.9, k), 270, lerp(470, 425, k)); }, build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .55 });
} });
// 10b. « sans que tu saches d'où » — ta réaction : les yeux qui cherchent
shots.push({ t0: Wd(9, 4) - .1, tr: 'fade', trDur: .35, loc: 'RÉCEPTION', cam: (lt, d) => FM(352, 512, 3.4 + .35 * lt / 1.8, 270, 430), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .45, heroLook: tt => steps(tt - (Wd(9, 4) - .1), [[0, [.9, 0]], [.45, [.9, -.35]], [.9, [.7, .25]], [1.4, [.95, 0]]], .12) });
} });
// 11. D'un seul mouvement, ils tournent la tête vers toi — coupe sèche sur la cabine
shots.push({ t0: Ts(10) - .1, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => { const s = shake(lt + Ts(10) - .1, [EV.heads + .15], 3.5); return FM(452, 470, 2.55 + .25 * lt / 1.3 * (lt < 1.3) + (lt >= 1.3 ? .25 : 0) + .35 * easeOut(prog(lt + Ts(10) - .1, EV.heads, EV.heads + 1.2)), 270, 450, s[0], s[1]); }, build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .5 });
} });
// 12. L'un d'eux sort et s'avance / tu recules jusqu'au comptoir — plan moyen qui suit
shots.push({ t0: Ts(11) - .1, loc: 'RÉCEPTION', cam: (lt, d) => FM(392 - 8 * easeInOut(clamp(lt / 4.4)), 540, 1.75 - .12 * easeInOut(clamp(lt / 4.4)), 270, 450), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .42 });
} });
// 13. Les autres ne bougent pas. Ils attendent. — la cabine, la place vide
shots.push({ t0: Ts(13) - .1, loc: 'RÉCEPTION', cam: (lt, d) => FM(462, 480, 2.5 + .22 * lt / 2.9, 270, 470), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .48 });
} });
// 14. L'homme s'arrête à quelques pas — plan moyen, les deux dans le cadre
shots.push({ t0: Ts(15) - .1, loc: 'RÉCEPTION', cam: (lt, d) => FM(380, 560, 1.95 + .1 * lt / 1.8, 270, 470), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .42, manHi: .25 });
} });
// 15. « Tu ne te souviens vraiment pas de nous ? » — contrechamp sur l'homme (voix modulée), il regarde vers la gauche
shots.push({ t0: Ts(16) - .15, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1 + .07 * lt / 2.5, ox: 270, oy: 430 }), build(g) {
  const R = manCU(g); return (lt, t) => {
    R.sil.forEach((f, i) => f.set({ x: [330, 480, 560][i], y: 720, s: .8, gaze: [-.5, 0], rim: .7, blink: 0 }));
    R.man.set({ x: 250, y: 870, s: 3.4, gaze: [-.75, -.05], tilt: -2, mouth: t < Te(16) + .05 ? envAt(t) * .55 : 0, rim: .4, breath: .6, hands: [[-29, -38], [29, -38]] });
  };
} });
// 16. Il te reste deux choix — contrechamp sur toi, dos au comptoir, regard vers la droite
shots.push({ t0: Ts(17) - .45, tr: 'cut', loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1 + .07 * lt / 2.3, ox: 270, oy: 420 }), build(g) {
  const R = heroCU(g); return (lt, t) => R.hero.set({ x: 290, y: 880, s: 3.4, expr: 'peur', gaze: steps(lt, [[0, [.8, 0]], [1.3, [.9, -.1]]], .2), rim: .45, hands: [[-34, -30], [34, -30]] });
} });
// 17. A : t'approcher de cet homme — plan sur l'homme et toi, l'homme mis en lumière
shots.push({ t0: Ts(18) - .15, loc: 'RÉCEPTION', cam: (lt, d) => FM(385 + 3 * lt, 560, 1.68 + .08 * lt / 3.8, 270, 470), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .42, manHi: .55, heroLook: () => [.9, 0] });
} });
// 18. B : foncer vers l'escalier — l'escalier, à gauche du comptoir, s'éclaire ; les autres, au fond, immobiles
shots.push({ t0: Ts(19) - .15, loc: 'RÉCEPTION', cam: (lt, d) => FM(lerp(200, 175, easeInOut(clamp(lt / 3))), 560, 1.15 + .05 * lt / 3.8, 270, 520), build(g) {
  const R = hall(g); return (lt, t) => hallUpd(R, t, { silK: .42, stair: .5, choice: tt => ({ gaze: [-.2, 0] }) });
} });
// 19. Alors, dis-moi : A ou B ? — plan large : l'homme à droite, l'escalier à gauche, toi entre les deux
shots.push({ t0: Ts(20) - .15, loc: 'RÉCEPTION', cam: (lt, d) => { const t = lt + Ts(20) - .15, ft = z => 630 - z * 95;   // pieds toujours au-dessus du texte et des boutons
    const k = steps(t, [[0, [235, 1.15]], [Wd(20, 2) - .05, [400, 1.36]], [Wd(20, 4) - .05, [205, 1.36]], [Ts(21) - .1, [318, 1.42]], [Ts(22) + .1, [345, 1.5]]], .32);
    return FM(k[0], 560, k[1], 270, ft(k[1]) + 3); }, build(g) {
  const R = hall(g); return (lt, t) => { const onA = t >= Wd(20, 2) - .05 && t < Wd(20, 4) - .05, onB = t >= Wd(20, 4) - .05 && t < Ts(21) - .1;
    hallUpd(R, t, { silK: .42, stair: onB ? .6 : .28 + .08 * Math.sin(t * 3), manHi: onA ? .6 : .28 + .08 * Math.sin(t * 3 + 2),
      heroLook: tt => onA ? [.9, 0] : onB ? [-.9, 0] : tt > Ts(22) ? [.95, 0] : steps(tt, [[0, [.9, 0]], [Ts(21) + .3, [-.9, 0]], [Ts(21) + .8, [.9, 0]]], .15) }); };
} });
