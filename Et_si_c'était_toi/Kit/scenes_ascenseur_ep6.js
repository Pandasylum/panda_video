// scenes_ep6.js — Une nuit dans l'ascenseur · EP6 « Les traces » (2D). Même hall, même axe que l'EP5.
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const Wf = (i, w) => (TM[i].words.find(x => x[0].toLowerCase().startsWith(w)) || [0, TM[i].start])[1];
const DURV = Te(24) + .2;
const envAt = t => ENV[Math.max(0, Math.min(ENV.length - 1, Math.round(t * 30)))] || 0;
{ const st = document.createElement('style'); st.textContent = '#btns{left:6.5%!important;right:13%!important;bottom:23.8%!important}#cta{bottom:31.4%!important}#hud{margin-top:1.4cqw}@font-face{font-family:Cav;font-weight:700;src:url(node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff2)}'; document.head.appendChild(st); document.fonts.load('700 20px Cav'); }
const DING = 36.810;
const manTalks = t => [3, 5, 10, 11].some(i => t > (i === 3 ? Wf(3, 'quand') : Ts(i)) && t < Te(i));
const EV = {
  step0: .3, step1: 1.7, raise: Ts(1), openBk: Wf(1, 'ouvre'),
  give0: Wd(5, 4) - .1, give1: Te(5) + .35, chaos: Ts(7),
  show: Ts(9), empty: Wf(12, 'regard'), ding: DING,
  out: Ts(13) - .15, man: Ts(14) + .55, teal: Ts(15) - 1.4
};
const CFG = {
  clock: t => '03:00:00', counter: [[-1, 'NUIT 47']],
  pillEp: 'ÉPISODE 6 · L\'ASCENSEUR', pillEpCol: '#ff7a3a', prevVote: { a: 6, b: 2, la: 'T’APPROCHER', lb: 'L’ESCALIER', t: [.3, 2.55] },
  pillT: [.4, 2.55],
  btnT: [Ts(20), Ts(21)], pA: [Ts(20), Te(20)], pB: [Ts(21), Te(21)], both: Ts(22), cta: Ts(22) - .1,
  hl: [[Ts(20), Ts(21) - .1, 'a'], [Ts(21) - .1, Te(21) + .2, 'b'],
    [Wd(22, 0) - .05, Wf(22, 'b') - .1, 'a'], [Wf(22, 'b') - .1, Ts(23) - .1, 'b'], [Ts(23) - .1, Te(24) + .12, 'ab']],
  labelA: 'SEMER LE CHAOS', labelB: 'SUIVRE LA CLÉ', loop: Te(24) + .12, fogColor: '150,140,150'
};
const RED = ['carnet', 'yeux', 'sweat', 'jaune', 'neuvième', 'écriture', 'chaos', 'dormir', 'toi', 'vide', 'clé', 'quatre', 'cent', 'douze', 'vide,', 'ouvertes', 'quoi', 'l’ascenseur', 'lascenseur'];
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

function footShade(g) { const id = 'fs' + (UID++), gr = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, document.querySelector('#scene defs'));
  gr.innerHTML = '<stop offset="0" stop-color="#0c0806" stop-opacity="0"/><stop offset=".3" stop-color="#0c0806" stop-opacity=".97"/><stop offset="1" stop-color="#0c0806"/>';
  el('rect', { x: -200, y: 715, width: 940, height: 460, fill: `url(#${id})` }, g); }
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
  R.hero = new Fig(g); R.heroEl = g.lastElementChild;
  R.dark = darkness(g, 330, 470, 430, .62);
  R.light = el('g', {}, g);   // éclairages additionnels par-dessus l'ombre
  R.stairHi = lightPool(R.light, 60, 480, 110, 190, '150,175,220', 0);
  R.manHi = lightPool(R.light, 424, 560, 90, 130, '255,200,150', 0);
  return R;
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
  footShade(g);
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
  footShade(g);
  R.dk = darkness(g, 280, 430, 420, .55);
  return R;
}

// caméra centrée : le point (cx, cy) du décor arrive en (sx, sy) à l'écran, zoom z
const MPOS = [434, 656, 1.16];
function heroState(t) { const k = easeInOut(prog(t, EV.step0, EV.step1)); return { x: lerp(331, 352, k), ph: 21 * k / (STRIDE * 1.15), walking: t > EV.step0 && t < EV.step1 }; }
// trajet vers l'escalier : derrière le comptoir (y 614), puis montée dans la cage
function pathPos(t, t0, dur, x0, y0, s0) {
  const P = [[x0, y0], [x0 > 380 ? 380 : x0 - 10, 614], [72, 614]];
  const L = [Math.hypot(P[1][0] - x0, P[1][1] - y0), P[1][0] - 72], tot = L[0] + L[1];
  const walk = clamp((t - t0) / dur), d = walk * tot;
  let x, y, s;
  if (d < L[0]) { const k = d / L[0]; x = lerp(x0, P[1][0], k); y = lerp(y0, 614, k); s = lerp(s0, .98, k); }
  else { x = P[1][0] - (d - L[0]); y = 614; s = .98; }
  const up = clamp((t - t0 - dur) / 1.3);
  if (up > 0) { const D = 1 + .55 * up; x = 270 + (72 - 270) / D; y = 437 + (175 - 140 * (D - 1)) / D; s = .98 / D; }
  return { x, y, s, ph: (d + up * 60) / (STRIDE * s), op: 1 - clamp((up - .55) / .45), mv: t > t0 && up < 1, near: y > 636, started: t >= t0 };
}
const WALK = { young: [0, 3.0], old: [.35, 3.2], rust: [.75, 3.2] };
function addExtras(R) {
  const root = R.ind.parentNode;
  const ctr = [...root.children].find(e => e.getAttribute('fill') === '#3a2516');
  const wg = el('g', {}, null); root.insertBefore(wg, ctr); R.walk = {}; R.walkW = {};
  ['teal', 'man', 'young', 'old', 'rust'].reverse().forEach(k => { const w = el('g', { display: 'none' }, wg); R.walkW[k] = w; R.walk[k] = new Look(w, CL[k]); });
  R.key = el('g', { display: 'none' }, wg);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: '#d0a850', 'stroke-width': 2.5 }, R.key); el('rect', { x: -8, y: 8, width: 16, height: 21, rx: 4, fill: '#d8b45a', stroke: '#5a4214', 'stroke-width': 1.5 }, R.key);
  const kt = el('text', { x: 0, y: 19, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 8.5, fill: '#2c1d05', transform: 'matrix(-1,0,0,1,0,0)' }, R.key); kt.textContent = '412';
  // carnet et papier (au-dessus des personnages)
  const props = el('g', {}, root); root.insertBefore(props, R.dark);
  R.book = el('g', {}, props);
  el('polygon', { points: '-15,-8 0,-5 15,-8 15,10 0,13 -15,10', fill: '#3a2030' }, R.book);
  el('polygon', { points: '-13,-8 -1,-5.5 -1,10 -13,7.5', fill: '#e4d9ba' }, R.book); el('polygon', { points: '1,-5.5 13,-8 13,7.5 1,10', fill: '#d8cca8' }, R.book);
  for (let i = 0; i < 4; i++) { el('line', { x1: -11, y1: -4 + i * 3, x2: -3, y2: -2.5 + i * 3, stroke: '#4a3a50', 'stroke-width': .8 }, R.book); el('line', { x1: 3, y1: -2.5 + i * 3, x2: 11, y2: -4 + i * 3, stroke: '#4a3a50', 'stroke-width': .8 }, R.book); }
  R.paper = el('g', { display: 'none' }, props);
  el('rect', { x: -8, y: -6, width: 16, height: 12, fill: '#f0e6c8', stroke: '#8a7a58', 'stroke-width': .8 }, R.paper); el('path', { d: 'M-5,-1 q3,-3 5,0 t5,0 M-5,3 q3,-2 6,0', stroke: '#26324e', 'stroke-width': .9, fill: 'none' }, R.paper);
}
function hallUpd(R, t, o = {}) {
  if (!R.walk) addExtras(R);
  R.open(1);
  const dh = hitEnv(t, [EV.ding], .9), last = prog(t, Ts(24), Ts(24) + .5);
  R.ind.textContent = t >= EV.ding ? '0' : '13'; A(R.ind, { opacity: .75 + dh * .25 }); A(R.arr, { opacity: .35 + last * .6 * Math.abs(Math.sin(t * 8)) }); A(R.indGlow, { opacity: .3 + dh * .6 + last * .4 });
  A(R.l13, { fill: dh + last > .3 ? '#ff3a44' : '#b8242e' }); A(R.l13g, { opacity: .45 + .08 * Math.sin(t * 4) + dh * .4 + last * .5 + hitEnv(t, [EV.chaos + 1.6], 1.2) * .5 });
  A(R.cabNeon, { opacity: .7 + .3 * flickerSoft(t, .8, .2, 3) }); A(R.spill, { opacity: .8 + .2 * flickerSoft(t, .8, .2, 3) });
  A(R.rdLed, { opacity: .08 }); A(R.rdLedG, { opacity: 0 }); A(R.rdDisp, { fill: '#151a14' }); A(R.gap, { opacity: 0 }); A(R.band, { opacity: 0 }); A(R.bandG, { opacity: 0 });
  R.fall.forEach(f => A(f.e, { opacity: 0 }));
  A(R.lampPool, { opacity: .32 + .04 * noise1(t * 3, 2) });
  const silK = o.silK ?? .45;
  // ceux de la cabine
  ROWS.forEach((r, i) => {
    const k = r.k, w = R.clW[k];
    if (k === 'man') { A(w, { display: 'none' }); return; }
    const t0 = k === 'teal' ? EV.teal : EV.out + (WALK[k] || [0])[0];
    const gone = t >= t0;
    A(w, { display: gone ? 'none' : 'inline', filter: briFilter(q20(silK)) });
    R.cl[k].set({ x: r.x, y: r.y, s: r.s, flip: 1, gaze: [-.6 + .1 * Math.sin(t * .6 + i), 0], rim: .8, rimCol: '#c8d8e8', breath: .3 });
    const ww = R.walkW[k], p = pathPos(t, t0, k === 'teal' ? 3.8 : WALK[k][1], r.x, 612, r.s);
    A(ww, { display: gone && p.op > .01 ? 'inline' : 'none', opacity: p.op });
    if (gone) R.walk[k].set(Object.assign({ x: p.x, y: p.y, s: p.s, flip: -1, rim: .6 }, p.mv ? walkSide(p.ph, .85) : { view: 'side' }));
    if (k === 'teal') { A(R.key, { display: gone && p.op > .01 ? 'inline' : 'none', opacity: p.op, transform: `translate(${p.x - 15 * p.s},${p.y - 55 * p.s}) rotate(${14 * Math.sin(t * 7)}) scale(${p.s * 1.25})` }); }
  });
  // l'homme : près de toi avec son carnet, puis il suit les autres
  const mg = t >= EV.man, mp = pathPos(t, EV.man, 2.6, ...MPOS);
  const raise = easeOut(prog(t, EV.raise, EV.raise + .5)), closed = prog(t, Ts(14), Ts(14) + .3);
  const mh = raise > 0 ? [[lerp(-2, 18, raise), lerp(-40, -72, raise)], [lerp(5, 24, raise), lerp(-40, -70, raise)]] : [[-2, -40], [4, -40]];
  const giving = Math.sin(Math.PI * prog(t, EV.give0, EV.give1));
  if (giving > 0) mh[1] = [24 + 14 * giving, -70 - 6 * giving];
  const manPose = { flip: -1, view: 'side', sHands: mh, sFeet: [[-4, 0, 0], [5, 0, 0]], rim: .5, breath: .5, gaze: t > EV.empty ? [.1, .3] : [.7, t < EV.give0 && t > EV.openBk ? .5 : 0],
    mouth: manTalks(t) ? envAt(t) * .6 : 0 };
  if (t > EV.empty) manPose.blink = .5;
  const front = !mg || mp.near;
  A(R.manW, { display: front && (!mg || mp.op > 0) ? 'inline' : 'none', filter: 'none' });
  A(R.walkW.man, { display: !front && mp.op > .01 ? 'inline' : 'none', opacity: mp.op });
  const mpose = mg ? Object.assign({ x: mp.x, y: mp.y, s: mp.s, flip: -1, rim: .5, blink: .35 }, mp.mv ? walkSide(mp.ph, .85) : { view: 'side' }) : Object.assign({ x: MPOS[0], y: MPOS[1], s: MPOS[2] }, manPose);
  (front ? R.man : R.walk.man).set(mpose);
  A(R.book, { display: mg ? 'none' : 'inline', transform: `translate(${MPOS[0] - 24 * MPOS[2]},${MPOS[1] - lerp(46, 76, raise) * MPOS[2]}) scale(${closed ? lerp(1, .45, closed) : (t > EV.openBk ? 1.15 : .6)},1.15)` });
  // toi (toujours la dernière couche)
  const H = heroState(t), take = easeInOut(prog(t, lerp(EV.give0, EV.give1, .35), EV.give1)), has = t >= lerp(EV.give0, EV.give1, .5);
  const walk = H.walking ? walkSide(H.ph, .6) : { view: 'side', sFeet: [[-5, 0, 0], [6, 0, 0]] };
  const hp = Object.assign({ x: H.x, y: 655, s: 1.15, rim: .45, flip: 1, expr: 'inquiet', gaze: [.8, t > EV.openBk && t < Ts(4) ? .2 : 0] }, walk);
  if (!H.walking) hp.sHands = take > 0 ? [[-2, -40], [lerp(5, 24, take), lerp(-40, -74, take)]] : [[-2, -40], [4, -40]];
  if (t > EV.give0 && t < EV.give1) hp.sHands = [[-2, -40], [lerp(5, 30, easeOut(prog(t, EV.give0, EV.give0 + .6))), lerp(-40, -74, easeOut(prog(t, EV.give0, EV.give0 + .6)))]];
  if (t >= EV.ding) hp.expr = t < EV.ding + 1 ? 'peur' : 'inquiet';
  if (o.heroLook) { const g = o.heroLook(t); hp.gaze = [Math.abs(g[0]), g[1]]; hp.flip = g[0] < 0 ? -1 : 1; }
  R.hero.set(hp);
  A(R.paper, { display: has ? 'inline' : 'none', transform: `translate(${H.x + (hp.flip < 0 ? -1 : 1) * 27 * 1.15},${655 - 76 * 1.15})` });
  A(R.stairHi, { opacity: o.stair ?? 0 }); A(R.manHi, { opacity: o.manHi ?? 0 });
}
function indUpd(R, t) {
  const dh = hitEnv(t, [EV.ding], .9), after = t >= EV.ding;
  R.num.textContent = after ? '0' : '13'; A(R.num, { opacity: after ? 1 : .6 + .4 * (noise1(t * 14, 3) > -.2), fill: after ? '#ffb070' : '#ff7a3a' }); A(R.glow, { opacity: .35 + dh * .5 });
  A(R.arr, { opacity: .4 + .3 * Math.sin(t * 8) });
  A(R.l13, { fill: dh > .3 || noise1(t * 7, 5) > .3 ? '#ff4a4a' : '#c02830' }); A(R.l13g, { opacity: .55 + .2 * Math.sin(t * 7) + dh * .4 });
  R.bell.forEach(b => A(b, { opacity: after && t < EV.ding + .55 ? 1 - (t - EV.ding) / .55 : 0 }));
  updDust(R.dust, t, .35, 2, 16);
}
// main de profil : bout de l'index en (0,0), le bras part vers -x (rot 0 = pointe vers la droite)
function pointHand(parent, sleeve, x, y, rot, sc = 1, flip = 1) {
  const o = el('g', {}, parent), g = el('g', { transform: `translate(${x},${y}) scale(${sc * flip},${sc}) rotate(${rot})` }, o), k = { fill: '#e9b48f', stroke: '#a8704e', 'stroke-width': 2.4, 'stroke-linejoin': 'round' };
  const cap = (x0, y0, w, h) => el('rect', { x: x0, y: y0, width: w, height: h, rx: h / 2, ...k }, g);
  el('path', { d: 'M-152,-12 L-900,-46 L-900,112 L-152,56 Z', fill: sleeve }, g);
  el('path', { d: 'M-156,-10 Q-128,-24 -98,-14 L-72,-11 L-72,52 Q-86,66 -112,62 L-156,52 Z', ...k }, g);
  cap(-112, 40, 46, 18); cap(-108, 25, 52, 19); cap(-104, 11, 58, 19);
  cap(-98, -13, 98, 26);
  el('path', { d: 'M-140,-8 Q-118,-34 -80,-24 Q-66,-18 -74,-9 Q-96,-8 -108,8', ...k }, g);
  el('path', { d: 'M-34,-11 q5,11 0,22', stroke: '#a8704e', 'stroke-width': 1.8, fill: 'none' }, g);
  el('rect', { x: -176, y: -17, width: 28, height: 78, rx: 9, fill: shade(sleeve, .78) }, g);
  return o;
}
// main qui tient la feuille par le côté : pouce couché sur la page, doigts derrière
function holdHand(g, x, y, flip) {
  const h = el('g', { transform: `translate(${x},${y}) scale(${flip},1)` }, g), k = { fill: '#e9b48f', stroke: '#a8704e', 'stroke-width': 2.4, 'stroke-linejoin': 'round' };
  el('path', { d: 'M-66,64 L-150,520 L-40,520 L2,70 Z', fill: '#f4b81d' }, h);
  [[-44, -26], [-48, -4], [-48, 18]].forEach(([a, b]) => el('rect', { x: a, y: b, width: 52, height: 22, rx: 11, ...k }, h));
  el('path', { d: 'M-52,14 Q-30,-8 -4,8 L12,34 Q10,66 -20,74 L-62,68 Q-70,38 -52,14 Z', ...k }, h);
  el('path', { d: 'M-20,16 Q8,-10 52,-8 Q68,-4 62,9 Q52,18 34,18 Q12,26 -2,44', ...k }, h);
  el('rect', { x: -68, y: 62, width: 74, height: 24, rx: 10, fill: '#c28f12', transform: 'rotate(6,-30,74)' }, h);
}
// ===== gros plans écrits =====
function txt(parent, x, y, s, size, fill = '#26324e', fam = 'Cav') { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': fam, 'font-weight': 700, 'font-size': size, fill }, parent); e.textContent = s; return e; }
function scribble(parent, x, y, w, seed, col = '#3a3450') { const r = rng(seed); let d = `M${x},${y}`, cx = x; while (cx < x + w - 12) { const k = 7 + r() * 11; d += ` q${k / 2},${-3 - r() * 8} ${k},0`; cx += k; if (r() > .8) { cx += 9; d += ` M${cx},${y}`; } } return el('path', { d, stroke: col, 'stroke-width': 2, fill: 'none', opacity: .75 }, parent); }
function hands(g, x, y, col) { el('path', { d: `M${x},1100 L${x},${y}`, stroke: col, 'stroke-width': 76, 'stroke-linecap': 'round' }, g); el('ellipse', { cx: x, cy: y, rx: 34, ry: 42, fill: '#e2a982' }, g); }
function desk(g) { el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#241810' }, g); for (let i = 0; i < 14; i++) el('path', { d: `M-100,${i * 80} C140,${i * 80 - 12} 380,${i * 80 + 16} 640,${i * 80}`, stroke: 'rgba(0,0,0,.3)', 'stroke-width': 3, fill: 'none' }, g); lightPool(g, 150, 330, 400, 380, '255,180,110', .35); }
function carnet(g, lines, seed) {
  const R = {}; desk(g); const b = el('g', { transform: 'translate(270,440) rotate(-3)' }, g);
  el('rect', { x: -232, y: -240, width: 464, height: 480, rx: 14, fill: '#3a2030' }, b);
  for (let i = 5; i > 0; i--) el('rect', { x: -214 - i * 2, y: -226 + i * 4, width: 428 + i * 4, height: 452, fill: i % 2 ? '#cbbf9c' : '#e0d5b6' }, b);
  el('rect', { x: -214, y: -228, width: 428, height: 450, fill: '#e8ddbe' }, b);
  for (let i = 0; i < 11; i++) el('line', { x1: -196, y1: -180 + i * 38, x2: 196, y2: -180 + i * 38, stroke: 'rgba(60,70,110,.25)', 'stroke-width': 1.5 }, b);
  grime(b, -200, -210, 400, 420, 10, seed, .12);
  for (let i = 0; i < 11; i++) if (!lines.skip.includes(i)) scribble(b, -190, -186 + i * 38, 240 + (i * 53) % 130, seed + i);
  R.b = b; R.flip = el('rect', { x: 0, y: -228, width: 214, height: 450, fill: '#f0e6ca', opacity: 0 }, b);
  return R;
}
function paperCU(g) {
  const R = {}; desk(g); const p = el('g', { transform: 'translate(270,430)' }, g); R.p = p;
  el('rect', { x: -200, y: -190, width: 400, height: 360, fill: '#efe5c6' }, p);
  el('line', { x1: 0, y1: -190, x2: 0, y2: 170, stroke: 'rgba(90,70,40,.3)', 'stroke-width': 3 }, p); el('line', { x1: -200, y1: -10, x2: 200, y2: -10, stroke: 'rgba(90,70,40,.3)', 'stroke-width': 3 }, p);
  grime(p, -190, -180, 380, 340, 9, 12, .12);
  R.scr = el('g', {}, p); for (let i = 0; i < 3; i++) scribble(R.scr, -170, -150 + i * 30, 300 - i * 40, 60 + i);
  R.l = [txt(p, 0, -30, 'L’ascenseur', 74), txt(p, 0, 42, 'n’aime pas', 74), txt(p, 0, 114, 'le chaos.', 82)];
  R.cl = R.l.map((e, i) => { const id = 'wr' + (UID++), cp = el('clipPath', { id }, p), rc = el('rect', { x: -200, y: -95 + i * 74, width: 0, height: 92 }, cp); A(e, { 'clip-path': `url(#${id})` }); return rc; });
  holdHand(g, 76, 560, 1); holdHand(g, 464, 560, -1);
  R.mem = el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#2a4a80', opacity: 0, style: 'mix-blend-mode:color' }, g);
  R.dk = darkness(g, 270, 420, 430, .55);
  return R;
}
function keyCU(g) {
  const R = {}; el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#140f0c' }, g);
  for (let i = 0; i < 9; i++) { el('rect', { x: -100, y: 300 + i * 90, width: 740, height: 42, fill: '#3a2c20' }, g); el('rect', { x: -100, y: 342 + i * 90, width: 740, height: 48, fill: '#1e1610' }, g); }
  lightPool(g, 180, 380, 330, 360, '170,190,230', .22);
  R.k = el('g', {}, g);
  el('circle', { cx: 0, cy: 40, r: 30, fill: 'none', stroke: '#c8a85a', 'stroke-width': 9 }, R.k);
  el('path', { d: 'M22,60 L74,150 l20,-10 M56,119 l18,-10', stroke: '#c8a85a', 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round' }, R.k);
  el('rect', { x: -96, y: 108, width: 150, height: 204, rx: 34, fill: '#d8b45a', stroke: '#5a4214', 'stroke-width': 6 }, R.k);
  el('line', { x1: -12, y1: 66, x2: -22, y2: 120, stroke: '#c8a85a', 'stroke-width': 8 }, R.k); el('circle', { cx: -21, cy: 130, r: 11, fill: '#1e1610' }, R.k);
  txt(R.k, -21, 244, '412', 82, '#2c1d05', 'Osw');
  { const k = { fill: '#d9a07a', stroke: '#9a6446', 'stroke-width': 2.4 };
    el('path', { d: 'M-40,-600 L40,-600 L32,-96 L-32,-96 Z', fill: '#35606a' }, R.k); el('rect', { x: -35, y: -110, width: 70, height: 24, rx: 9, fill: '#27464e' }, R.k);
    el('path', { d: 'M-22,-90 L22,-90 L30,-52 Q36,-16 18,-4 L-22,-6 Q-36,-24 -30,-54 Z', ...k }, R.k);
    [[-30, -34], [-27, -17]].forEach(([x, y]) => el('rect', { x, y, width: 34, height: 15, rx: 7.5, ...k }, R.k));
    el('path', { d: 'M20,-52 Q34,-18 18,8 Q10,22 0,16 Q-8,8 2,-2 Q12,-14 4,-34 Z', ...k }, R.k); }
  R.dk = darkness(g, 270, 470, 450, .55); return R;
}
function panelBuild(parent) {
  const g = el('g', {}, parent);
  el('rect', { x: -34, y: -206, width: 68, height: 412, rx: 8, fill: '#1c1a22', stroke: '#4a4658', 'stroke-width': 3 }, g);
  const labels = ['', 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0], btns = [];
  labels.forEach((lb, i) => {
    const y = -186 + i * 28;
    const c = el('circle', { cx: 0, cy: y, r: 10, fill: '#2e2b38', stroke: '#6a6580', 'stroke-width': 2 }, g);
    const glow = el('circle', { cx: 0, cy: y, r: 30, fill: 'url(#rGlow)', opacity: 0 }, g);
    const tx = el('text', { x: 0, y: y + 4, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 11, fill: '#c8c4d8' }, g); tx.textContent = lb;
    btns.push({ c, glow, tx, y });
  });
  return { g, btns, idx: n => n === 13 ? 0 : 13 - n,
    lit(i, a, col = '#ffb54a') { const b = btns[i]; A(b.c, { fill: a > .4 ? col : '#2e2b38' }); A(b.glow, { opacity: a }); A(b.tx, { fill: a > .4 ? '#1a1008' : '#c8c4d8' }); } };
}

function panelCU(g) {   // même tableau vertical qu'à l'EP1 (une seule colonne)
  const R = {}; el('rect', { x: -100, y: -100, width: 740, height: 1160, fill: '#3e2d1c' }, g);
  grime(g, -50, 100, 640, 800, 18, 55, .18);
  el('rect', { x: 150, y: 90, width: 240, height: 800, rx: 14, fill: '#5c5a52', stroke: '#2a2822', 'stroke-width': 6 }, g);
  R.pn = panelBuild(g); A(R.pn.g, { transform: 'translate(270,480) scale(1.7)' });
  R.h = [pointHand(g, '#f4b81d', 0, 0, -8, 1.05, 1), pointHand(g, '#f4b81d', 0, 0, -8, 1.05, -1)];
  R.dk = darkness(g, 270, 380, 450, .5); return R;
}
// caméra centrée : le point (cx, cy) du décor arrive en (sx, sy) à l'écran, zoom z
const F = (cx, cy, z, sx = 270, sy = 480, dx = 0, dy = 0) => ({ z, ox: 270, oy: 480, px: (sx - 270) / z + 270 - cx + dx, py: (sy - 480) / z + 480 - cy + dy });
const FM = (cx, ...r) => F(540 - cx, ...r);
const P = (t0, cam, build, tr) => shots.push(Object.assign({ t0, loc: 'RÉCEPTION', cam: (lt, d) => { const c = cam(lt, lt + t0); if (t0 > 0) c.z = (c.z ?? 1) * (1 + .09 * Math.pow(1 - clamp(lt / .28), 3) + Math.min(.06, .018 * lt)); return c; }, build }, tr ? { tr } : {}));
const HALL = (o = {}) => g => { const R = hall(g); return (lt, t) => hallUpd(R, t, o); };
function manPlan(opt = {}) { return g => {
  const R = manCU(g), bk = el('g', { transform: 'matrix(-1,0,0,1,540,0)' }, g), b = el('g', {}, bk);
  el('polygon', { points: '-120,-60 0,-40 120,-60 120,80 0,100 -120,80', fill: '#3a2030' }, b); el('polygon', { points: '-108,-60 -4,-43 -4,84 -108,66', fill: '#e4d9ba' }, b); el('polygon', { points: '4,-43 108,-60 108,66 4,84', fill: '#d8cca8' }, b);
  for (let i = 0; i < 5; i++) { scribble(b, -98, -30 + i * 20, 84, 200 + i); scribble(b, 14, -30 + i * 20, 84, 220 + i); }
  return (lt, t) => {
    R.sil.forEach((f, i) => f.set({ x: [330, 480, 560][i], y: 720, s: .8, gaze: [-.5, 0], rim: .7, blink: 0 }));
    const tired = easeInOut(prog(t, Ts(8), Te(8))) * .3 + (t > Ts(11) ? .12 : 0), void_ = prog(t, EV.empty, EV.empty + .6);
    const reading = (t > Ts(3) && t < Te(3)) || (t > Ts(4) && t < Ts(5));
    R.man.set({ x: 250 + 5 * noise1(t * .8, 4), y: 935 + 12 * tired + 3 * Math.sin(t * 2.1), s: 4.2, gaze: void_ > 0 ? [lerp(-.6, 0, void_), 0] : reading ? [-.2, .8] : [-.75, -.05], tilt: -2 + 9 * tired,
      mouth: manTalks(t) ? envAt(t) * .55 : 0, rim: .4, breath: .6 * (1 - void_), blink: Math.min(.72, tired + void_ * .2) , eyeS: 1 + .12 * void_, hands: [[-23, -68], [23, -68]] });
    A(b, { transform: `translate(250,${650 + 12 * tired + 5 * noise1(t * 2, 8)}) rotate(${2.5 * noise1(t * 1.3, 6)}) scale(.9)` });
  }; }; }

// ===================== PLANS =====================
// 1. la conséquence du vote : tu avances vers lui
P(0, (lt) => FM(392 - 8 * lt, 566, 2.05 + .16 * easeOut(clamp(lt / 1.45)), 270, 520), HALL({ manHi: .3 }));
// 2. le lieu : les quatre autres dans la cabine, immobiles
P(1.45, (lt) => FM(350 - 10 * lt, 500, 1.3 + .09 * lt, 270, 500), HALL({ silK: .5 }), 'fade');
// 3. il ouvre un carnet (mouvement brusque)
P(Ts(1) - .05, (lt, t) => { const s = shake(t, [Ts(1)], 6); return FM(405, 548, 2.5 + .2 * easeOut(clamp(lt / .4)) + .08 * lt, 270, 450, s[0], s[1]); }, HALL({ manHi: .5 }), 'cut');
P(EV.openBk - .1, (lt) => ({ z: 1 + .1 * easeOut(clamp(lt / 2.2)), ox: 270, oy: 440, py: -6 * lt }), g => { const R = carnet(g, { skip: [] }, 71);
  return (lt) => { const k = (lt * 3.2) % 1, on = lt < 1.25; A(R.flip, { opacity: on ? .95 : 0, width: 214 * Math.abs(1 - 2 * k), x: k < .5 ? 0 : -214 * (2 * k - 1) }); }; }, 'cut');
// 4. quatre paires d'yeux
P(Ts(2) - .1, (lt) => { const k = easeInOut(clamp(lt / 2.1)); return FM(lerp(428, 480, k), 482, 3.5 + .3 * k, 270, 440); }, HALL({ silK: .6 }), 'cut');
P(Wf(2, 'chacun') - .35, (lt) => ({ z: 1.2 + .14 * lt, ox: 270, oy: 390, rot: -2.5 + 1.2 * lt }), g => { const R = heroCU(g); return (lt) => R.hero.set({ x: 290, y: 950, s: 4.2, expr: 'inquiet', gaze: steps(lt, [[0, [.9, 0]], [.45, [.9, -.3]], [.9, [.8, .15]]], .15), rim: .45, hands: [[-30, -40], [30, -40]] }); }, 'fade');
// 5. il lit : le sweat jaune
P(Ts(3) - .1, (lt) => ({ z: 1.26 + .07 * lt, ox: 250, oy: 400, px: -14 + 9 * lt, rot: -2 + .5 * lt }), manPlan(), 'cut');
P(Wf(3, 'quand') + 1.25, (lt) => FM(362 - 4 * lt, 560, 3.1 + .12 * lt, 270, 450), HALL());
P(Wf(3, 'dis') - .1, (lt) => ({ z: 1.55 + .1 * lt, ox: 250, oy: 390, rot: 3 - .8 * lt }), manPlan(), 'cut');
// 6. son doigt descend d'une ligne
P(Ts(4) - .1, (lt) => ({ z: 1.55 + .1 * lt, ox: 250, oy: 440, py: -14 * lt }), g => { const R = carnet(g, { skip: [] }, 83);
  const hi = el('rect', { x: -196, y: -64, width: 392, height: 34, fill: '#f4b81d', opacity: .22 }, R.b), f = el('g', {}, R.b);
  pointHand(f, '#6a3f78', 0, 0, 8, 1.05, -1);
  return (lt) => { const k = easeInOut(clamp((lt - .35) / .7)); A(f, { transform: `translate(${-80 + 30 * k},${-48 + 38 * k})` }); A(hi, { y: -64 + 38 * k }); }; }, 'cut');
// 7. « je dois te donner ça » : le papier passe de sa main à la tienne
P(Ts(5) - .1, (lt) => ({ z: 1.22 + .12 * lt, ox: 260, oy: 420, px: 24 - 18 * lt }), manPlan(), 'cut');
P(EV.give0 - .05, (lt) => FM(388 - 6 * lt, 566, 3.0 + .2 * lt, 270, 450), HALL({ manHi: .3 }));
// 8. le papier : ton écriture, puis la phrase en « souvenir »
P(Ts(6) - .1, (lt, t) => ({ z: 1 + .035 * lt + .07 * easeInOut(prog(t, EV.chaos, EV.chaos + 1.8)), ox: 270, oy: 430, steady: false }), g => { const R = paperCU(g);
  return (lt, t) => { const u = easeOut(clamp(lt / .8)), m = easeInOut(prog(t, EV.chaos - .45, EV.chaos + .2));
    A(R.p, { transform: `translate(270,430) rotate(${-3 + noise1(t * .9, 2)}) scale(${lerp(.55, 1, u)},${lerp(.3, 1, u)})` });
    A(R.scr, { opacity: 1 - .75 * m }); const W7 = [Wd(7, 0), Wd(7, 1), Wd(7, 3), Te(7)];
    R.cl.forEach((c, i) => A(c, { width: 400 * clamp((t - W7[i]) / (W7[i + 1] - W7[i])) }));
    R.l.forEach(e => A(e, { opacity: 1 })); A(R.mem, { opacity: .55 * m }); }; }, 'cut');
P(Te(7) + .35, (lt, t) => ({ z: 1.1 + .2 * easeIn(clamp(lt / 1)), ox: 270, oy: 380 }), g => { const R = indicator(g); return (lt, t) => indUpd(R, t); }, 'cut');
// 9. la voix de l'homme ralentit
P(Ts(8) - .1, (lt) => ({ z: 1.28 + .09 * lt, ox: 270, oy: 410, px: 34 - 30 * lt, rot: 2.5 - lt }), manPlan(), 'fade');
// 10. son carnet : « Surtout, ne pas dormir » — et la même phrase, de ton écriture, en dessous
P(Ts(9) - .1, (lt, t) => { const s = shake(t, [Wf(10, 'ne')], 4); return { z: 1 + .05 * lt + .16 * easeOut(prog(t, Wf(10, 'ne') - .1, Wf(10, 'ne') + .2)), ox: 270, oy: 440, px: s[0], py: s[1] }; }, g => {
  const R = carnet(g, { skip: [3, 4, 5, 6, 7] }, 97);
  const gh = el('g', {}, R.b); txt(gh, 0, -22, 'Surtout,', 78, '#2f6ac0'); txt(gh, 0, 62, 'ne pas dormir.', 70, '#2f6ac0');
  const m = el('g', {}, R.b); txt(m, 0, -22, 'Surtout,', 78, '#2a1826'); txt(m, 0, 62, 'ne pas dormir.', 70, '#2a1826');
  const fg = pointHand(R.b, '#6a3f78', 112, 128, 14, .95, -1);
  return (lt, t) => { const k = easeOut(prog(t, Wf(10, 'ne'), Wf(10, 'ne') + 1.1)); A(gh, { opacity: .8 * k, transform: `translate(${14 * k},${18 * k}) rotate(${-1.5 * k})` });
    A(fg, { transform: `translate(${steps(t, [[0, 90], [Ts(10) - .3, 0], [Wf(10, 'ne'), -22], [Wf(10, 'ne') + .18, 0]], .16)},${steps(t, [[0, 120], [Ts(10) - .3, 0], [Wf(10, 'ne'), -26], [Wf(10, 'ne') + .18, 0]], .16)})` }); }; }, 'cut');
// 11. « on compte sur toi » — son regard se vide
P(Ts(11) - .1, (lt) => ({ z: 1.45 + .11 * lt, ox: 250, oy: 390, rot: -3 + .7 * lt }), manPlan(), 'fade');
P(Ts(12) - .05, (lt) => ({ z: 1.5 + .5 * easeIn(clamp(lt / 2)), ox: 250, oy: 390, rot: 5 * easeIn(clamp(lt / 2)) }), manPlan(), 'cut');
// 12. ding
P(DING - .03, (lt, t) => { const s = shake(t, [DING], 5); return { z: 1.14 + .08 * lt, ox: 270, oy: 430, px: s[0], py: s[1] }; }, g => { const R = indicator(g); return (lt, t) => indUpd(R, t); }, 'cut');
// 13. les autres quittent la cabine
P(Ts(13) - .2, (lt) => { const k = easeInOut(clamp(lt / 1.9)); return FM(lerp(405, 245, k), 545, 1.5, 270, 490); }, HALL({ silK: .6, stair: .3 }), 'cut');
// 14. il referme son carnet et les suit
P(Ts(14) - .1, (lt, t) => { const k = easeInOut(prog(t, EV.man, EV.man + 2.4)); return FM(lerp(398, 210, k), lerp(566, 540, k), lerp(2.4, 1.7, k), 270, 470); }, HALL({ silK: .5, stair: .35, heroLook: tt => [-.9, 0] }), 'cut');
// 15. la femme au chignon ferme la marche, une clé à la main
P(Ts(15) - .15, (lt, t) => { const p = pathPos(t, EV.teal, 3.8, 431, 612, .92); return FM(clamp(p.x, 110, 410), 535, 2.2 + .12 * lt, 270, 460); }, HALL({ silK: .5, stair: .5, heroLook: () => [-.9, 0] }));
// 16. la quatre cent douze
P(Ts(16) - .12, (lt, t) => { const s = shake(t, [Ts(16)], 4); return { z: 1 + .12 * lt, ox: 250, oy: 560, px: s[0], py: s[1] }; }, g => { const R = keyCU(g); return (lt) => A(R.k, { transform: `translate(${290 + 8 * Math.sin(lt * 3)},330) rotate(${11 * Math.sin(lt * 5.2) * Math.exp(-lt * .5)}) scale(1.12)` }); }, 'cut');
// 17. l'ascenseur reste vide, portes ouvertes
P(Ts(17) - .15, (lt) => FM(450, 460, 1.8 + .65 * easeInOut(clamp(lt / 2.8)), 270, 450), g => { const R = hall(g); return (lt, t) => { hallUpd(R, t); A(R.heroEl, { display: 'none' }); A(R.paper, { display: 'none' }); }; }, 'cut');
// 18. tu fais quoi ?
P(Ts(19) - .2, (lt) => FM(350 - 14 * lt, 575, 2.3 - .28 * lt, 270, 470), HALL({ stair: .25, heroLook: tt => steps(tt, [[0, [.9, 0]], [Wf(19, 'tu'), [-.9, 0]], [Wf(19, 'tu') + .65, [.9, 0]]], .15) }));
// 19. A : les boutons
P(Ts(20) - .15, (lt) => FM(396 - 6 * lt, 540, 2.1 + .35 * lt, 270, 470), HALL({ heroLook: () => [.9, 0] }));
P(Wf(20, 'deux') - .25, (lt, t) => { const sh = shake(t, [Wf(20, 'boutons') + .1, Wf(20, 'quitte')], 4); return { z: 1 + .045 * lt, ox: 270, oy: 400, px: sh[0], py: sh[1] }; }, g => { const R = panelCU(g);
  return (lt, t) => { const tp = Wf(20, 'boutons') + .1, k = easeInOut(prog(t, tp - .7, tp)), on = t >= tp, pn = R.pn;
    [[3, -1], [6, 1]].forEach(([i, side], j) => { const by = 480 + pn.btns[i].y * 1.7, x = lerp(270 + side * 250, 270 + side * 8, k), y = lerp(by + 60, by, k);
      A(R.h[j], { transform: `translate(${x},${y})` }); pn.lit(i, on ? 1 : 0); });
    if (t > Wf(20, 'quitte')) pn.btns.forEach((b, i) => { if (i && i !== 3 && i !== 6) pn.lit(i, noise1(t * 9 + i * 3.1, i) > .25 ? .8 : 0); }); }; }, 'cut');
// 20. B : suivre cette clé
P(Ts(21) - .15, (lt) => FM(lerp(150, 85, easeInOut(clamp(lt / 3.4))), lerp(540, 470, easeInOut(clamp(lt / 3.4))), 1.55 + .22 * lt, 270, 640), g => { const R = hall(g);
  const kg = el('g', {}, R.light); el('circle', { r: 20, fill: 'url(#rGlowO)', opacity: .7 }, kg); el('line', { x1: 0, y1: -12, x2: 0, y2: -2, stroke: '#d0a850', 'stroke-width': 2.5 }, kg); el('rect', { x: -7, y: -3, width: 14, height: 18, rx: 4, fill: '#e0bc60' }, kg);
  return (lt, t) => { hallUpd(R, t, { stair: .55, heroLook: () => [-.9, 0] }); const k = clamp(lt / 3.6); A(kg, { transform: `translate(${lerp(78, 108, k)},${lerp(530, 450, k)}) rotate(${22 * Math.sin(lt * 6)}) scale(${lerp(1.3, .55, k)})`, opacity: 1 - clamp((k - .8) * 5) }); }; });
// 21. A ou B ? — grand recul : tout le hall, ascenseur à gauche, escalier à droite
P(Ts(22) - .15, (lt, t) => { const m = easeInOut(prog(t, Ts(22) - .15, Ts(22) + 1.1)), d = easeInOut(prog(t, Ts(22) + 1.1, Te(24) + 1.1));
    return FM(lerp(lerp(350, 255, m), 262, d), lerp(lerp(560, 490, m), 500, d), lerp(lerp(1.5, .9, m), .99, d), 270, 450); }, g => { const R = hall(g);
    // halos : ascenseur orange sur A, escalier bleu sur B, les deux ensuite
    const hA = lightPool(R.light, 450, 460, 150, 230, '255,150,50', 0), hB = lightPool(R.light, 62, 460, 130, 220, '80,145,255', 0);
    const lamp = (t) => { const a = t >= Wd(22, 0) - .05 && t < Wf(22, 'b') - .1, b = t >= Wf(22, 'b') - .1 && t < Ts(23) - .1, both = t >= Ts(23) - .1;
      A(hA, { opacity: a ? 1 : both ? .6 : 0 }); A(hB, { opacity: b ? 1 : both ? .6 : 0 }); };
    return (lt, t) => { const onA = t >= Wd(22, 0) - .05 && t < Wf(22, 'b') - .1, onB = t >= Wf(22, 'b') - .1 && t < Ts(23) - .1;
    lamp(t); hallUpd(R, t, { stair: onB ? .65 : onA ? 0 : .3 + .08 * Math.sin(t * 3), heroLook: tt => onA ? [.9, 0] : onB ? [-.9, 0] : [.92, -.05] }); }; });
