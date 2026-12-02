// scenes_ep4.js — Le Phare · EP4 « Elle attend ». Deux décors verrouillés (palier, pièce derrière la porte de fer),
// vus de face, point de fuite commun au sol et aux murs ; tous les plans larges et serrés cadrent ces décors.
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end;
const Wd = (i, w) => { const x = TM[i].words.find(a => a[0].toLowerCase().includes(w)); return x ? x[1] : TM[i].start; };
const DURV = Te(28) + .2;
const envAt = t => ENV[Math.max(0, Math.min(ENV.length - 1, Math.round(t * 30)))] || 0;

const EV = {
  stopStep: .75, crack: Wd(1, 'craquement'), crack2: Wd(1, 'dernières'),
  slide: Ts(2) + .1, stops: Wd(4, 'cesse'), souffle: Wd(5, 'souffle'), voix: Ts(7),
  jaillis: Ts(8) + .02, slam: Wd(9, 'battant') + .1, bag: Wd(9, 'sac'),
  push1: Wd(10, 'pousse'), grince: Wd(11, 'grince'), glisse: Wd(12, 'glissent'),
  opens: Wd(13, 's\''), light: Wd(14, 'lueur'), lamp: Wd(15, 'rallumée'), drop: Wd(16, 'retombe'),
  turn: Ts(19) + .2, floor: Wd(19, 'découvres'),
  A: Ts(24), B: Ts(25), ask: Ts(26), rep: Ts(27), parce: Ts(28)
};
const CLOCK0 = 20 * 3600 + 43 * 60 + 25;
const CFG = {
  clock: t => { const s = Math.floor(CLOCK0 + t); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':'); },
  pillEp: 'ÉPISODE 4 · LE PHARE', pillEpCol: '#ffcf4d', prevVote: { a: 4, b: 5, la: "La lanterne", lb: "Le palier", t: [.3, 2.8] },
  btnT: [Ts(24), Ts(25)], pA: [Ts(24), Te(24)], pB: [Ts(25), Te(25)], both: Ts(26), cta: Ts(26) - .1,
  labelA: 'FILER', labelB: 'FOUILLER', loop: Te(28) + .1,
  fogColor: '150,140,185',
  tint: t => { const d = t - EV.glisse; return d >= 0 && d < 1.1 ? .75 * (1 - d / 1.1) : 0; }
};
const RED = ['craquement', 'niche', 'cesse', 'souffle', 'voix', 't\'entends', 'jaillis', 'fer', 'pousse', 'grince', 'céder', 'glissent', 's\'ouvre', 'lueur', 'rallumée', 'ombre', 'immobile', 'vêtements', 'poussière', 'temps', 'piéger'];

const hitEnv = (t, times, dur = .5) => { let m = 0; for (const k of times) { const d = t - k; if (d >= 0 && d < dur) m = Math.max(m, Math.exp(-d * 7)); } return m; };
// caméra : centre le point (cx,cy) du décor à l'écran (sx,sy) avec un zoom z
const F = (cx, cy, z, sx = 270, sy = 450) => ({ z, ox: cx, oy: cy, px: (sx - cx) / z, py: (sy - cy) / z });
const mixF = (a, b, k, sh) => { const m = i => lerp(a[i], b[i], k); const s = sh || [0, 0]; const c = F(m(0), m(1), m(2), m(3), m(4)); c.px += s[0]; c.py += s[1]; return c; };
const poly = (g, p, at) => el('polygon', Object.assign({ points: p }, at), g);
const rect = (g, x, y, w, h, fill, at) => el('rect', Object.assign({ x, y, width: w, height: h, fill }, at || {}), g);
const path = (g, d, at) => el('path', Object.assign({ d }, at), g);

// ---------- pierres : joints horizontaux fuyant vers le point de fuite ----------
function stones(g, x0, x1, y0, y1, step = 27, w = 54) {
  for (let y = y0 + step, i = 0; y < y1; y += step, i++) {
    el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: '#15121f', 'stroke-width': 2, opacity: .8 }, g);
    for (let x = x0 + (i % 2) * w / 2; x < x1; x += w) el('line', { x1: x, y1: y - step, x2: x, y2: y, stroke: '#15121f', 'stroke-width': 2, opacity: .7 }, g);
  }
}
function sideWall(g, vp, xb, yt, yb, xEdge, fill) {
  const ex = (x, y) => vp[1] + (y - vp[1]) * (x - vp[0]) / (xb - vp[0]);
  poly(g, `${xb},${yt} ${xEdge},${ex(xEdge, yt)} ${xEdge},${ex(xEdge, yb)} ${xb},${yb}`, { fill });
  for (let k = 1; k < 11; k++) { const y = lerp(yt, yb, k / 11); el('line', { x1: xb, y1: y, x2: xEdge, y2: ex(xEdge, y), stroke: '#15121f', 'stroke-width': 2, opacity: .75 }, g); }
  el('line', { x1: xb, y1: yt, x2: xb, y2: yb, stroke: '#100e18', 'stroke-width': 3 }, g);
}

// ---------- la chose (jamais vue en entier) : silhouette trop longue, doigts trop longs, tête penchée ----------
function hand(g, x, y, s, ang, col, n = 4) {
  const h = el('g', { transform: `translate(${x},${y}) rotate(${ang}) scale(${s})` }, g);
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 13; path(h, `M0,0 Q${a * .9},34 ${a * 1.5},${66 + (i % 2) * 14} q${a * .15},12 ${-4},20`, { fill: 'none', stroke: col, 'stroke-width': 5.5, 'stroke-linecap': 'round' }); }
  el('ellipse', { cx: 0, cy: 2, rx: 11, ry: 9, fill: col }, h);
  return h;
}
function thing(parent, col = '#0b0912', rim = 'rgba(160,150,210,.45)') {
  const g = el('g', {}, parent), b = el('g', {}, g);
  const st = { fill: 'none', stroke: col, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  [[-16, -1], [16, 1]].forEach(([x, d]) => path(b, `M${x * .6},-170 L${x + d * 8},-88 L${x},0`, Object.assign({ 'stroke-width': 13 }, st)));
  path(b, 'M-20,-168 C-30,-230 -42,-290 -26,-322 C-12,-340 20,-338 30,-318 C40,-280 20,-220 18,-168 Z', { fill: col, stroke: rim, 'stroke-width': 1.6 });
  const aL = path(b, 'M-26,-312 L-58,-214 L-52,-110', Object.assign({ 'stroke-width': 11 }, st));
  path(b, 'M26,-312 L56,-220 L60,-112', Object.assign({ 'stroke-width': 11 }, st));
  hand(b, -52, -110, 1, 6, col); hand(b, 60, -112, 1, -8, col);
  const head = el('g', {}, b);
  el('ellipse', { cx: 0, cy: -362, rx: 22, ry: 31, fill: col, stroke: rim, 'stroke-width': 1.6 }, head);
  path(head, 'M-6,-332 L-2,-318', Object.assign({ 'stroke-width': 9 }, st));
  return { g, head, set(x, y, s, tilt = 26, op = 1) { A(g, { transform: `translate(${x},${y}) scale(${s})`, opacity: op }); A(head, { transform: `rotate(${tilt} 0 -330)` }); } };
}

// ---------- on ne la voit jamais directement : son ombre (floue) et de légères volutes ----------
function blur(n) { const id = 'bl' + n; if (!document.getElementById(id)) { const f = el('filter', { id, x: '-40%', y: '-40%', width: '180%', height: '180%' }, document.querySelector('#scene defs')); el('feGaussianBlur', { stdDeviation: n }, f); } return `url(#${id})`; }
function shadowOf(parent, n = 5) {
  const w = el('g', { filter: blur(n) }, parent), sk = el('g', {}, w), t = thing(sk, '#030207', 'rgba(0,0,0,0)');
  return { g: w, set(x, y, s, tilt, op) { A(sk, { transform: `translate(${x},${y}) skewX(-9) translate(${-x},${-y})` }); t.set(x, y, s, tilt, op); } };
}
function wisp(parent, n = 4, col = '#05030a') {
  const g = el('g', { filter: blur(3.2), opacity: 0 }, parent);
  const ps = Array.from({ length: n }, (_, i) => el('path', { fill: 'none', stroke: col, 'stroke-width': 9 - i, 'stroke-linecap': 'round', opacity: .75 }, g));
  return { g, set(x, y, s, t, op, ang = 0) {
    A(g, { transform: `translate(${x},${y}) rotate(${ang}) scale(${s})`, opacity: op });
    ps.forEach((p, i) => { const a = t * 2.1 + i * 1.7, dx = (i - (n - 1) / 2) * 15;
      A(p, { d: `M${dx * .3},0 C${dx + Math.sin(a) * 18},-26 ${dx - Math.cos(a * .8) * 26},-52 ${dx + Math.sin(a * .6) * 20},-78 q${Math.cos(a) * 16},-20 ${Math.sin(a) * 12},-30` }); });
  } };
}

function muzzle(g, x, y, s) {          // x,y = bouche à l'écran, s = échelle du héros
  const m = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
  path(m, 'M24,46 Q22,18 8,5', { fill: 'none', stroke: '#d9a82e', 'stroke-width': 13, 'stroke-linecap': 'round' });
  el('ellipse', { cx: 0, cy: 1, rx: 12, ry: 8.5, fill: C.skin, stroke: '#7a4a36', 'stroke-width': .9 }, m);
  [-4.5, 0, 4.5].forEach(k => path(m, `M-11,${k} q8,-1.5 14,0`, { fill: 'none', stroke: '#9a6248', 'stroke-width': .8, 'stroke-linecap': 'round' }));
}

function ghost(parent, x, y, s, t0, dur, peak = .15, tilt = 28) {
  const w = el('g', { filter: blur(4), opacity: 0 }, parent), c = el('g', {}, w), th = thing(c, '#c9d2ff', 'rgba(0,0,0,0)');
  return t => {                                   // apparaît et s'efface en douceur, avec un léger tremblement
    const k = prog(t, t0, t0 + dur), v = k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0;
    th.set(0, 0, 1, tilt + 4 * Math.sin(t * 2.3), 1);
    A(c, { transform: `translate(${x + Math.sin(t * 31) * 1.5},${y}) scale(${s})` });
    A(w, { opacity: peak * v * (.85 + .15 * Math.sin(t * 23)) });
  };
}

// ---------- héros : appareil photo toujours porté ----------
function camProp(g) {
  const c = el('g', {}, g);
  rect(c, -13, -9, 26, 18, '#17151d', { rx: 3, stroke: '#3a3648', 'stroke-width': 1.2 });
  rect(c, -7, -13, 10, 5, '#17151d', { rx: 1 });
  el('circle', { cx: 1, cy: 0, r: 6.4, fill: '#2b2838', stroke: '#55506a', 'stroke-width': 1.5 }, c);
  el('circle', { cx: 1, cy: 0, r: 2.8, fill: '#0b0a10' }, c);
  el('circle', { cx: 8.5, cy: -5, r: 1.3, fill: '#c9414a' }, c);
  return c;
}
function hero(g) {
  const fig = new Fig(g), cam = camProp(g);
  return {
    fig, set(p) {
      const q = Object.assign({ s: 1, rim: .55 }, p);
      const side = q.view === 'side';
      if (!side && !q.hands && !q.back) q.hands = [[-29, -38], [20, -66]];
      fig.set(q);
      const f = q.flip || 1;
      A(cam, { display: q.back || q.noCam ? 'none' : 'inline', transform: `translate(${q.x + (side ? 17 * f : 15) * q.s},${q.y + (side ? -62 : -70) * q.s}) scale(${q.s})`, opacity: q.op ?? 1 });
    },
    hide() { fig.set({ x: -900, y: 0 }); A(cam, { display: 'none' }); }
  };
}
// gros plan visage (même personnage, même dessin) devant la pierre
function faceBG(g, warm = 0) {
  rect(g, -100, -100, 740, 1160, '#1b1829'); stones(g, -100, 640, 0, 960, 52, 104); grime(g, 0, 150, 540, 600, 12, 7, .18);
  lightPool(g, 270, 420, 300, 330, warm ? '255,190,100' : '150,140,220', warm ? .3 : .2);
}

// ==================== LE PALIER (disposition EP3) ====================
// niche voûtée au fond, 3 tonneaux + cordage devant ; porte de fer rivetée à droite ; escalier le long du mur de droite ;
// rai de lune ; trémie de l'escalier d'en bas au premier plan à gauche, avec sa rampe.
const VP = [320, 455];
function barrel(g, x, y, w, h) {
  el('ellipse', { cx: x + w / 2, cy: y + h, rx: w / 2 + 3, ry: 7, fill: '#000', opacity: .35 }, g);
  path(g, `M${x},${y} Q${x - 4},${y + h / 2} ${x},${y + h} h${w} Q${x + w + 4},${y + h / 2} ${x + w},${y} Z`, { fill: '#2e2320', stroke: '#150f10', 'stroke-width': 2 });
  [.24, .76].forEach(k => rect(g, x - 2, y + h * k, w + 4, 6, '#171318'));
  for (let i = 1; i < 4; i++) el('line', { x1: x + i * w / 4, y1: y + 4, x2: x + i * w / 4, y2: y + h - 2, stroke: '#1d1515', 'stroke-width': 1.4 }, g);
  el('ellipse', { cx: x + w / 2, cy: y, rx: w / 2, ry: 8, fill: '#3b2d29', stroke: '#150f10', 'stroke-width': 2 }, g);
}
function ironDoor(g, x, y, w, h) {
  rect(g, x - 3, y - 3, w + 6, h + 3, '#0f0d15');
  rect(g, x, y, w, h, '#2d2b39', { stroke: '#15131c', 'stroke-width': 2.5 });
  for (let j = 0; j < 5; j++) [x + 8, x + w - 8].forEach(cx => el('circle', { cx, cy: y + 14 + j * (h - 28) / 4, r: 3, fill: '#55506a' }, g));
}
function palier(root) {
  const g = el('g', {}, root);
  rect(g, -200, -200, 940, 1360, '#0e0c16');
  rect(g, 115, 270, 355, 295, '#2a2540'); stones(g, 115, 470, 270, 565);
  sideWall(g, VP, 115, 270, 565, -80, '#221e34');
  sideWall(g, VP, 470, 270, 565, 640, '#1f1b30');
  grime(g, 120, 280, 340, 250, 14, 12, .2);
  poly(g, '115,565 470,565 700,760 -90,665', { fill: '#1d1928' });
  [585, 612, 648, 695].forEach(y => el('line', { x1: -90, y1: y, x2: 640, y2: y, stroke: '#0d0b13', 'stroke-width': 2, opacity: .7 }, g));
  // niche voûtée
  path(g, 'M147,563 V401 A48,48 0 0 1 243,401 V563 Z', { fill: '#0a0810', stroke: '#3a3454', 'stroke-width': 6 });
  // porte de fer
  const doorHole = rect(g, 323, 380, 80, 181, '#05040a');
  const door = el('g', {}, g); ironDoor(door, 323, 380, 80, 181);
  // escalier du mur de droite : volée qui monte vers le fond, contremarches projetées
  for (let i = 0; i < 9; i++) {
    const k = i / 9, x = 540 - i * 15, y = 600 - i * 27, wid = 140 - i * 6;
    poly(g, `${x - 40 + i * 2},${y} ${x - 40 + i * 2 + wid},${y} ${x - 40 + wid},${y - 8} ${x - 40},${y - 8}`, { fill: '#3a3456' });
    rect(g, x - 40 + i * 2, y, wid, 19, '#231f36', { stroke: '#0f0d17', 'stroke-width': 1.5 });
  }
  // rai de lune
  poly(g, '600,330 640,370 420,665 330,645', { fill: '#9c96d8', opacity: .1 });
  // cordage
  [0, 1, 2].forEach(i => el('ellipse', { cx: 267, cy: 576 - i * 6, rx: 24 - i * 3, ry: 8 - i, fill: 'none', stroke: '#5a4c36', 'stroke-width': 5 }, g));
  // trémie de l'escalier d'en bas (premier plan à gauche)
  poly(g, '-100,615 168,600 214,700 -100,780', { fill: '#07060b' });
  const down = el('g', {}, g);
  for (let i = 0; i < 6; i++) rect(down, -40 + i * 6, 628 + i * 22, 190 - i * 12, 7, '#2c2842', { opacity: .9 - i * .13 });
  const frost = el('g', { opacity: 0 }, g);
  for (let i = 0; i < 26; i++) { const r = rng(i + 3); el('circle', { cx: 20 + r() * 140, cy: 622 + r() * 50, r: .8 + r() * 2.4, fill: '#cfd8ff' }, frost); }
  const thingBack = el('g', {}, g);
  const heroBack = el('g', {}, g);                 // héros caché derrière les tonneaux
  barrel(g, 131, 482, 53, 93); barrel(g, 184, 498, 51, 82); barrel(g, 155, 525, 46, 62);
  const rail = el('g', {}, g);
  el('line', { x1: -60, y1: 660, x2: 158, y2: 519, stroke: '#5b547e', 'stroke-width': 7, 'stroke-linecap': 'round' }, rail);
  [[27, 603, 130], [90, 563, 140], [153, 522, 90]].forEach(([x, y, h]) => el('line', { x1: x, y1: y, x2: x, y2: y + h, stroke: '#3d3859', 'stroke-width': 5 }, rail));
  const front = el('g', {}, g);                    // héros / chose devant le décor
  return { g, heroBack, thingBack, front, frost, down, door: k => A(door, { transform: `translate(${323 * k * .8},0) scale(${1 - k * .8},1)` }), doorHole };
}

// ==================== LA PIÈCE DERRIÈRE LA PORTE DE FER (nouvelle, verrouillée) ====================
// porte au fond à droite (gonds à droite), fente de lune à gauche, vêtements au sol à gauche et au milieu.
const DX = 288, DY = 352, DW = 128, DH = 228, VP2 = [270, 455];
function garment(g, x, y, s, col, rot, dust) {
  const c = el('g', { transform: `translate(${x},${y}) rotate(${rot}) scale(${s},${s * .55})` }, g);
  path(c, 'M-18,-30 L-46,-14 L-58,26 L-42,30 L-28,0 L-30,44 L26,48 L28,2 L48,26 L60,16 L40,-22 L16,-32 L6,-20 L-8,-22 Z', { fill: col, stroke: '#0f0d15', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  path(c, 'M-2,-20 L-4,44 M-18,10 Q-6,18 -14,34', { fill: 'none', stroke: '#000', 'stroke-width': 2.5, opacity: .3 });
  if (dust) { const r = rng(Math.round(x * 7 + y)); for (let i = 0; i < 34; i++) el('circle', { cx: -34 + r() * 66, cy: -24 + r() * 68, r: 1 + r() * 2.6, fill: '#b9b3c4', opacity: .3 + r() * .35 }, c); path(c, 'M-30,-12 Q0,-26 34,-8 L30,12 Q0,-4 -28,10 Z', { fill: '#a8a2b4', opacity: .22 }); }
  return c;
}
// jamais de jaune
const CLOTHES = [[92, 598, .8, '#4a3540', -20, 1], [175, 590, .7, '#2f4148', 35, 0], [238, 612, .75, '#4c4550', -55, 1], [45, 640, 1, '#33384e', 15, 0], [140, 636, .95, '#53382c', -8, 1],
  [215, 668, 1.05, '#2e3a36', 62, 0], [80, 690, 1.15, '#46303a', -40, 0], [320, 640, .8, '#38344a', 20, 1], [440, 612, .85, '#3f3a36', -30, 1], [480, 668, 1.05, '#34303e', 48, 0], [160, 722, 1.2, '#3b3f50', 8, 1]];
function shoes(g, x, y, rot) { [0, 18].forEach((d, i) => el('ellipse', { cx: x + d, cy: y + i * 4, rx: 10, ry: 5, fill: '#191621', transform: `rotate(${rot} ${x + d} ${y})` }, g)); }
// ombre immense, immobile, sur le mur du palier (vue par l'ouverture)
function wallShadow(g, s = 1) {
  const w = el('g', { filter: blur(2.6) }, g), c = el('g', {}, w), t = thing(c, '#0d0910', 'rgba(0,0,0,0)');
  t.set(0, 0, 1, 24, .88);
  hand(c, -54, -108, 1.35, 22, '#0d0910', 5); hand(c, 62, -110, 1.35, -24, '#0d0910', 5);
  return { g: c, set(x, y, k, op = 1) { A(c, { transform: `translate(${x},${y}) skewX(-9) scale(${k})`, opacity: op }); } };
}
function room(root, o = {}) {
  const g = el('g', {}, root), id = 'dw' + (room.n = (room.n || 0) + 1);
  rect(g, -200, -200, 940, 1360, '#0e0c16');
  rect(g, 72, 268, 398, 312, '#2a2540'); stones(g, 72, 470, 268, 580);
  sideWall(g, VP2, 72, 268, 580, -80, '#221e34'); sideWall(g, VP2, 470, 268, 580, 640, '#1f1b30');
  poly(g, '72,580 470,580 700,775 -160,775', { fill: '#1d1928' }); rect(g, -200, 774, 940, 400, '#151220');
  [600, 628, 668, 724].forEach(y => el('line', { x1: -90, y1: y, x2: 640, y2: y, stroke: '#0d0b13', 'stroke-width': 2, opacity: .7 }, g));
  grime(g, 80, 280, 380, 260, 16, 31, .2);
  rect(g, 150, 330, 13, 92, '#b9b4e6', { rx: 6, opacity: .85 }); poly(g, '150,420 163,420 235,640 105,640', { fill: '#8d86c8', opacity: .1 });
  // ouverture : le palier vu de l'intérieur (mur éclairé par la lanterne)
  const cp = el('clipPath', { id }, g); rect(cp, DX, DY, DW, DH, '#000');
  rect(g, DX - 8, DY - 8, DW + 16, DH + 8, '#3a3454');
  const hole = el('g', { 'clip-path': `url(#${id})` }, g);
  rect(hole, DX, DY, DW, DH, '#0b0911'); stones(hole, DX, DX + DW, DY, DY + DH, 22, 44);
  const amber = el('g', { opacity: 0 }, hole); rect(amber, DX, DY, DW, DH, '#8a6a3c'); stones(amber, DX, DX + DW, DY, DY + DH, 22, 44);
  lightPool(amber, DX + DW / 2, DY + 20, 110, 170, '255,205,110', .6);
  const sh = wallShadow(hole);
  const gapThing = el('g', {}, hole);
  const door = el('g', {}, g); ironDoor(door, DX, DY, DW, DH);
  rect(door, DX + 10, DY + DH * .52, 22, 34, '#15131c', { rx: 3 });
  const bag = el('g', {}, door);                   // le sac coincé dans le verrou
  rect(bag, DX - 10, DY + DH * .53 - 4, 48, 8, '#8a83a4', { rx: 3, stroke: '#15131c', 'stroke-width': 1.5 });   // barre du verrou
  rect(bag, DX + 26, DY + DH * .53 - 9, 7, 18, '#5a5470', { rx: 2 });
  path(bag, `M${DX + 14},${DY + DH * .66 + 4} C${DX + 2},${DY + DH * .52 - 14} ${DX + 26},${DY + DH * .52 - 14} ${DX + 30},${DY + DH * .66 + 4}`, { fill: 'none', stroke: '#8a7450', 'stroke-width': 6, 'stroke-linecap': 'round' });
  rect(bag, DX + 2, DY + DH * .66, 40, 46, '#5a4e36', { rx: 12, stroke: '#17130d', 'stroke-width': 2 });
  rect(bag, DX + 6, DY + DH * .66, 32, 18, '#6b5c42', { rx: 7 });
  const clothes = el('g', {}, g);
  CLOTHES.forEach(c => garment(clothes, ...c)); shoes(clothes, 118, 668, -18); shoes(clothes, 262, 596, 12); shoes(clothes, 402, 650, 30);
  const above = el('g', { opacity: 0 }, g); lightCone(above, 300, -60, 90, 520, 760, '255,200,110', .3); lightPool(above, 290, 650, 280, 130, '255,200,120', .22);
  const hiA = el('g', { opacity: 0 }, g), hiB = el('g', { opacity: 0 }, g);
  lightPool(hiA, DX + DW / 2, DY + DH / 2, DW * 1.15, DH * .8, '255,138,42', .75);
  rect(hiA, DX - 5, DY - 5, DW + 10, DH + 8, 'none', { stroke: '#ff8a2a', 'stroke-width': 12, opacity: .7, filter: blur(5) });
  rect(hiA, DX - 5, DY - 5, DW + 10, DH + 8, 'none', { stroke: '#ffb066', 'stroke-width': 3.5 });
  [[150, 645, 200, 85], [400, 645, 120, 65]].forEach(([x, y, rx, ry]) => lightPool(hiB, x, y, rx, ry, '58,119,245', .85));
  CLOTHES.forEach(c => el('ellipse', { cx: c[0], cy: c[1], rx: 40 * c[2], ry: 21 * c[2], fill: 'none', stroke: '#6fa2ff', 'stroke-width': 3, filter: blur(2) }, hiB));
  const front = el('g', {}, g);
  const veil = rect(g, -200, -200, 940, 1360, '#06040c', { opacity: 0, 'pointer-events': 'none' });
  return {
    g, front, sh, gapThing, clothes, bag, veil,
    // open : 0 fermée … 1 grande ouverte (battant rabattu vers les gonds, à droite)
    door(open, shake = 0) { const k = 1 - open * .86; A(door, { transform: `translate(${(DX + DW) * (1 - k) + shake},0) scale(${k},1)` }); },
    hi(a, b) { A(hiA, { opacity: a }); A(hiB, { opacity: b }); },
    lamp(v, flick = 0) { A(above, { opacity: v * (1 - flick) }); A(amber, { opacity: v * (1 - flick * .8) }); },
    shadow(op, k = 1) { sh.set(DX + DW / 2 - 4, DY + DH + 52 * k, .62 * k, op); }
  };
}

// ==================== PLANS ====================
const add = (t0, loc, cam, build, o = {}) => shots.push(Object.assign({ t0, loc, cam, build }, o));

// 0. « Vous avez choisi : s'arrêter » — dernier pas, il s'arrête sur le palier ; trémie sombre, inactive
add(0, 'LE PALIER', (lt, d) => mixF([270, 470, 1.04, 270, 478], [215, 500, 1.28, 270, 480], easeOut(prog(lt, 0, d))), g => {
  const P = palier(g), h = hero(P.front);
  return (lt, t) => {
    const k = prog(lt, 0, EV.stopStep);
    if (k < 1) h.set(Object.assign({ x: 300 - STRIDE * 11 * (1 - k) * .0 - 30 * k + 0, y: 622, s: .9, flip: -1 }, walkSide(k * 30 / (STRIDE * .9))));
    else h.set({ x: 262, y: 622, s: .9, expr: 'inquiet', gaze: steps(t, [[0, [-.4, .2]], [1.7, [-1, .8]]], .2) });
  };
});

// 1. Craquement sur les dernières marches
add(Ts(1), 'ESCALIER', lt => mixF([180, 575, 1.5, 270, 470], [155, 595, 1.72, 270, 475], easeOut(prog(lt, 0, 2.6)), shake(lt + Ts(1), [EV.crack, EV.crack2], 6)), g => {
  const P = palier(g), h = hero(P.front);
  const gh = ghost(P.front, 78, 790, .62, EV.crack2 + .25, 1.3, .16);
  const cr = path(P.front, 'M34,652 l18,-4 l9,7 l16,-6 l12,5 l22,-3', { fill: 'none', stroke: '#e4e0ff', 'stroke-width': 2.2, opacity: 0 });
  const fin = wisp(P.front, 4);
  return (lt, t) => { gh(t);
    A(cr, { opacity: t >= EV.crack ? .9 : 0 });
    A(P.frost, { opacity: prog(t, EV.crack, EV.crack + 1.2) * .8 });
    fin.set(75, 668, .9, t, prog(t, EV.crack2 + .3, EV.crack2 + 1.1) * .9);
    h.set({ x: 262, y: 622, s: .9, expr: 'peur', gaze: [-1, .8], bob: -hitEnv(t, [EV.crack]) * 7 });
  };
}, { tr: 'cut' });

// 2. Tu te glisses dans la niche : il court, puis s'agenouille pour se faire petit
add(Ts(2), 'LE PALIER', (lt, d) => mixF([245, 490, 1.35, 270, 470], [195, 495, 2, 270, 455], ease(prog(lt, .1, 1.5))), g => {
  const P = palier(g), h = hero(P.front), hb = hero(P.heroBack);
  return (lt, t) => {
    const k = prog(lt, 0, .62);
    if (k < 1) { const x = lerp(262, 205, k); h.set(Object.assign({ x, y: lerp(622, 570, k), s: .91, flip: -1, expr: 'peur' }, walkSide(lt * 19, 1.5), { lean: 12 })); hb.hide(); }
    else { h.hide(); const c = easeOut(prog(lt, .74, 1.1)); hb.set({ x: 205, y: 570, s: .92, bob: 36 * c, tilt: 7 * c, expr: 'inquiet', gaze: [-.8, .3], noCam: c > .3, hands: [[-18, -40 - 30 * c], [18, -40 - 30 * c]] }); }
  };
});

// 3. Tu retiens ta respiration (recroquevillé derrière le tonneau)
add(Ts(3), 'LA NICHE', (lt, d) => ({ z: 1 + .22 * ease(lt / d), ox: 270, oy: 450 }), g => {
  faceBG(g);
  const gh = ghost(g, 105, 960, 1.55, Ts(3) + .35, 1.1, .12, 34); const h = hero(g); barrel(g, 105, 575, 330, 420);
  return (lt, t) => { gh(t); h.set({ x: 270, y: 850, s: 2.9, expr: 'inquiet', breath: 0, mouth: 0, tilt: 6, gaze: steps(lt, [[0, [-1, 0]], [.55, [-.2, .3]], [1, [-1, .1]]], .14), hands: [[-14, -98], [8, -98]], noCam: true }); };
});

// 4. Le bruit cesse juste devant toi : rien à voir, le givre gagne et la poussière tombe
add(Ts(4), 'LA NICHE', (lt, d) => mixF([220, 470, 1.4, 270, 450], [200, 465, 1.75, 270, 450], ease(lt / d)), g => {
  const P = palier(g), hb = hero(P.heroBack);
  const gh = ghost(P.thingBack, 168, 640, 1.0, EV.stops + .15, 1.2, .17);
  const dust = Array.from({ length: 22 }, (_, i) => el('circle', { r: 1.2 + (i % 3) * .6, fill: '#cfcbe6', opacity: 0 }, P.front));
  const dark = rect(g, -200, -200, 940, 1360, '#04030a', { opacity: 0 });
  return (lt, t) => { gh(t);
    hb.set({ x: 205, y: 570, s: .92, bob: 36, tilt: 7, expr: 'peur', gaze: [steps(t, [[0, -1], [EV.stops - .3, .5]], .2), -.8], breath: 0, rim: .8, noCam: true });
    A(P.frost, { opacity: prog(t, Ts(4), EV.stops + .6) });
    const q = prog(t, EV.stops, EV.stops + 1.2);
    dust.forEach((c, i) => A(c, { cx: 150 + (i * 37) % 120, cy: 430 + (i * 23) % 40 + q * (70 + (i % 5) * 18), opacity: q > 0 && q < 1 ? .7 * (1 - q) : 0 }));
    A(dark, { opacity: .3 * prog(t, EV.stops, EV.stops + .5) });
  };
});

// 5. Un souffle tout près : seulement la buée froide à son oreille
add(Ts(5), 'LA NICHE', (lt, d) => ({ z: 1.02 + .2 * ease(lt / d), ox: 290, oy: 440 }), g => {
  faceBG(g); const h = hero(g), m = el('g', { filter: blur(5) }, g);
  const br = [0, 1, 2].map(() => el('ellipse', { fill: '#cfd4f4' }, m));
  barrel(g, 135, 580, 330, 420);
  return (lt, t) => {
    h.set({ x: 300, y: 850, s: 2.8, expr: 'peur', breath: 0, tilt: 6, gaze: [-1, -.2], noCam: true });
    br.forEach((b, i) => { const k = ((t - EV.souffle) * .9 + i * .3) % 1; A(b, { cx: 100 + k * 120, cy: 430 + i * 14 - k * 16, rx: 14 + k * 40, ry: 8 + k * 20, opacity: t > EV.souffle ? .45 * (1 - k) : 0 }); });
  };
});

// 6. Ta propre voix murmure (c'est elle) : aucune forme, aucune ombre ; buée au rythme de la voix
add(Ts(6), 'LA NICHE', (lt, d) => ({ z: 1 + .16 * ease(lt / d), ox: 220, oy: 420 }), g => {
  faceBG(g);
  const gh = ghost(g, 135, 990, 1.75, Ts(6) + .45, 1.2, .12, 40); const h = hero(g), m = el('g', { filter: blur(5) }, g);
  const br = [0, 1, 2, 3].map(() => el('ellipse', { fill: '#cfd4f4' }, m));
  muzzle(g, 355, 582, 2.4);
  barrel(g, 190, 590, 330, 420);
  const dark = rect(g, -200, -200, 940, 1360, '#04030a', { opacity: 0 });
  return (lt, t) => { gh(t);
    h.set({ x: 355 + Math.sin(lt * 47) * 1.2, y: 850, s: 2.4, expr: 'peur', mouth: 0, breath: 0, tilt: 6, gaze: [lt < .5 ? -.2 : -1, -.2], noCam: true });
    const v = envAt(t);
    br.forEach((b, i) => { const k = (lt * .8 + i * .25) % 1; A(b, { cx: 110 + k * 160, cy: 440 + (i % 2) * 18 - k * 12, rx: 12 + k * 36 + v * 14, ry: 7 + k * 18 + v * 8, opacity: (.2 + v * .4) * (1 - k) }); });
    A(dark, { opacity: .3 * ease(prog(lt, 0, 1.6)) });
  };
});

// 7. « Je t'entends. » : ce n'est PAS lui — bouche couverte, la voix arrive d'à côté (ondes et buée à chaque mot)
add(Ts(7), 'LA NICHE', (lt, d) => ({ z: 1.04 + .12 * easeOut(prog(lt, 0, d)), ox: 270, oy: 430, px: shake(lt + Ts(7), [EV.voix], 5)[0] }), g => {
  faceBG(g); const h = hero(g), m = el('g', { filter: blur(5) }, g);
  const br = [0, 1, 2].map(() => el('ellipse', { fill: '#d6dcff' }, m));
  const arcs = [0, 1, 2, 3].map(() => el('path', { fill: 'none', stroke: '#bfeaff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, g));
  muzzle(g, 360, 534, 3.3); barrel(g, 205, 640, 320, 420);
  return (lt, t) => {
    h.set({ x: 360, y: 905, s: 3.3, expr: 'choc', mouth: 0, breath: 0, blink: 0, gaze: [-1, lt < .2 ? 0 : -.2], noCam: true });
    arcs.forEach((a, i) => { const k = (lt * 1.5 + i * .25) % 1, r = 30 + k * 150, c = Math.cos(.8) * r, n = Math.sin(.8) * r;
      A(a, { d: `M${40 + c},${470 - n} A${r},${r} 0 0 1 ${40 + c},${470 + n}`, opacity: .85 * (1 - k) * prog(lt, 0, .1) }); });
    br.forEach((b, i) => { const k = (lt * 1.2 + i * .3) % 1; A(b, { cx: 50 + k * 90, cy: 470 + (i - 1) * 24, rx: 18 + k * 36, ry: 11 + k * 18, opacity: .55 * (1 - k) }); });
  };
}, { tr: 'cut' });

// 8a. Tu jaillis de ta cachette (explosif)
add(Ts(8), 'LE PALIER', (lt) => mixF([225, 500, 1.6, 270, 460], [345, 475, 1.75, 270, 455], easeOut(prog(lt, .05, .6)), shake(lt + Ts(8), [EV.jaillis], 12)), g => {
  const P = palier(g), h = hero(P.front);
  const lines = [0, 1, 2, 3].map(i => el('line', { stroke: '#cfc9f0', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }, P.front));
  return (lt, t) => {
    const k = prog(lt, .1, .62), x = lerp(205, 368, k), y = lerp(580, 568, k) - Math.sin(Math.PI * prog(lt, .02, .34)) * 34;
    P.door(easeOut(prog(lt, .02, .3)));
    h.set(Object.assign({ x, y, s: lerp(.92, .82, k), expr: 'peur', op: 1 - prog(lt, .6, .74) }, walkSide(lt * 24, 1.6), { lean: 17 }));
    lines.forEach((l, i) => A(l, { x1: x - 80 - i * 8, x2: x - 28, y1: y - 100 + i * 22, y2: y - 100 + i * 22, opacity: k > .05 && k < .95 ? .55 : 0 }));
  };
}, { tr: 'cut' });

// 8b. … et files dans la pièce voisine : il déboule par la porte, puis fait volte-face
add(Ts(8) + .78, 'DERRIÈRE LA PORTE', (lt) => mixF([320, 480, 1.4, 270, 460], [325, 475, 1.2, 270, 460], easeOut(prog(lt, 0, 1)), shake(lt, [.55], 6)), g => {
  const R = room(g), h = hero(R.front);
  const gh = ghost(R.gapThing, DX + DW / 2, DY + DH + 30, .62, Ts(8) + 2.1, .8, .18);
  A(R.bag, { display: 'none' });
  return (lt, t) => { gh(t);
    R.door(.85); R.shadow(0);
    const turn = 1.15;
    if (lt < .55) { const k = lt / .55; h.set(Object.assign({ x: lerp(352, 262, k), y: lerp(578, 628, k), s: lerp(.72, 1.1, k), expr: 'peur' }, walkFront(lt * 24, 1.7))); }
    else if (lt < turn) h.set({ x: 262, y: 628, s: 1.1, expr: 'peur', bob: 10 * (1 - prog(lt, .55, .9)), gaze: [lt > .8 ? 1 : 0, -.3] });
    else { const k = ease(prog(lt, turn, turn + .8)); h.set(Object.assign({ x: lerp(262, 335, k), y: lerp(628, 612, k), s: lerp(1.1, 1.05, k), back: true }, k < 1 ? walkFront(lt * 16, 1.2) : {})); }
  };
}, { tr: 'cut' });

// 9a. Tu rabats le lourd battant de fer
add(Ts(9), 'DERRIÈRE LA PORTE', (lt) => mixF([320, 470, 1.15, 270, 460], [345, 465, 1.35, 270, 460], easeOut(prog(lt, 0, 1.6)), shake(lt + Ts(9), [EV.slam], 10)), g => {
  const R = room(g), h = hero(R.front);
  A(R.bag, { display: 'none' });
  return (lt, t) => {
    R.door(.85 * (1 - easeIn(prog(t, Ts(9), EV.slam)))); R.shadow(0);
    h.set({ x: 335, y: 612, s: 1.05, back: true, hands: [[-24, -104], [24, -104]], bob: -hitEnv(t, [EV.slam]) * 5 });
  };
});

// 9b. … et coinces ton sac dans le verrou
add(EV.bag - .35, 'LE VERROU', (lt, d) => ({ z: 1 + .1 * ease(lt / d), ox: 270, oy: 450, px: shake(lt + EV.bag - .35, [EV.bag + .35], 6)[0] }), g => {
  rect(g, -100, -100, 740, 1160, '#2d2b39'); grime(g, 0, 180, 540, 600, 18, 41, .25);
  for (let j = 0; j < 6; j++) el('circle', { cx: 66, cy: 200 + j * 112, r: 13, fill: '#55506a' }, g);
  rect(g, 60, 388, 330, 42, '#12101a', { rx: 8 }); rect(g, 150, 356, 30, 106, '#5a5470', { rx: 6 }); rect(g, 312, 356, 30, 106, '#5a5470', { rx: 6 });
  const bag = el('g', {}, g);
  path(bag, 'M238,409 C170,420 190,520 250,548', { fill: 'none', stroke: '#6b5a3e', 'stroke-width': 26, 'stroke-linecap': 'round' });
  path(bag, 'M238,409 C300,420 330,480 318,548', { fill: 'none', stroke: '#6b5a3e', 'stroke-width': 26, 'stroke-linecap': 'round' });
  rect(bag, 190, 530, 190, 230, '#4d432f', { rx: 55, stroke: '#17130d', 'stroke-width': 4 }); rect(bag, 205, 535, 160, 80, '#5c5039', { rx: 30 }); rect(bag, 232, 650, 108, 70, '#433a29', { rx: 18 });
  const bolt = rect(g, 80, 397, 230, 24, '#7b7492', { rx: 6 });
  g.appendChild(bag);                                    // la sangle passe par-dessus le verrou
  const a = path(g, 'M0,0', { fill: 'none', stroke: C.yel, 'stroke-width': 62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const cuff = path(g, 'M0,0', { fill: 'none', stroke: '#c99413', 'stroke-width': 66 }), hd = el('g', {}, g);
  el('ellipse', { cx: 4, cy: 4, rx: 36, ry: 29, fill: C.skin }, hd);
  [-18, -1, 16].forEach(y => path(hd, `M4,${y} q-26,-4 -46,6`, { fill: 'none', stroke: C.skin, 'stroke-width': 16, 'stroke-linecap': 'round' }));
  [-9.5, 7.5].forEach(y => path(hd, `M2,${y} q-22,-3 -40,6`, { fill: 'none', stroke: '#9a6248', 'stroke-width': 2, 'stroke-linecap': 'round' }));
  path(hd, 'M14,24 q-18,14 -36,4', { fill: 'none', stroke: C.skin, 'stroke-width': 17, 'stroke-linecap': 'round' });
  return (lt, t) => {
    const k = easeOut(prog(t, EV.bag - .35, EV.bag + .35));
    A(bag, { transform: `translate(${lerp(120, 0, k)},${lerp(60, 0, k)})` }); A(bolt, { x: lerp(60, 86, k) });
    const hx = lerp(400, 268, k), hy = lerp(520, 412, k);
    A(a, { d: `M640,640 Q${hx + 150},${hy + 140} ${hx + 36},${hy + 28}` }); A(cuff, { d: `M${hx + 62},${hy + 50} L${hx + 36},${hy + 28}` }); A(hd, { transform: `translate(${hx + 10},${hy + 6}) rotate(22)` });
  };
}, { tr: 'cut' });

// 10. De l'autre côté, quelque chose pousse
const thuds = [EV.push1, EV.push1 + .75, EV.push1 + 1.35, EV.push1 + 1.85];
add(Ts(10), 'DERRIÈRE LA PORTE', (lt, d) => { const s = shake(lt + Ts(10), thuds, 8); return mixF([300, 470, 1.15, 270, 460], [330, 455, 1.45, 270, 455], ease(lt / d), s); }, g => {
  const R = room(g), h = hero(R.front);
  const dst = dustField(R.front, 26, 9, 150, 70);
  return (lt, t) => {
    const j = hitEnv(t, thuds, .35); R.door(j * .09, j * 3 * Math.sin(t * 70)); R.shadow(0);
    dst.forEach(m => A(m.e, { cx: DX - 10 + m.x, cy: DY - 6 + ((t * 55 * m.s + m.y) % 150), opacity: j * .8 }));
    h.set({ x: 210, y: 626, s: 1.1, expr: 'peur', gaze: [1, -.2], bob: -j * 6, hands: [[-30, -50], [26, -62]] });
  };
});

// 11. Le métal grince, la porte commence à céder : doigts dans l'entrebâillement
add(Ts(11), 'LA PORTE DE FER', (lt, d) => ({ ...F(DX + 20, 445, 2.3 + .5 * ease(lt / d), 270, 450), px: F(DX + 20, 445, 2.3 + .5 * ease(lt / d), 270, 450).px + Math.sin(lt * 63) * .7 }), g => {
  const R = room(g);
  const w = wisp(R.front, 4);
  return (lt, t) => {
    const k = easeOut(prog(t, EV.grince, Te(11))); R.door(.06 + .2 * k, Math.sin(t * 40) * 1.2); R.shadow(0);
    w.set(DX + 4, 490, .75, t, prog(t, EV.grince + .2, EV.grince + .8) * .95, -28);
  };
});

// 12. Tu t'arc-boutes contre elle, tes pieds glissent (agir et échouer)
add(Ts(12), 'DERRIÈRE LA PORTE', (lt, d) => mixF([335, 490, 1.55, 270, 455], [325, 515, 1.85, 270, 455], ease(lt / d), shake(lt + Ts(12), [EV.glisse], 12)), g => {
  const R = room(g), w = wisp(R.front, 3), sc = [0, 1].map(() => el('line', { stroke: '#9d96c8', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }, R.front)), h = hero(R.front);
  const palm = [0, 1].map(() => el('ellipse', { rx: 8, ry: 9.5, fill: C.skin, stroke: '#7a4a36', 'stroke-width': 1 }, R.front));
  return (lt, t) => {
    const s = easeIn(prog(t, EV.glisse, EV.glisse + 1.1)), open = .08 + .24 * s + Math.sin(t * 30) * .008;
    R.door(open, Math.sin(t * 52) * 1.2); R.shadow(0);
    const edge = DX + DW - DW * (1 - open * .86);
    const x = edge + 32, y = 592 + 20 * s;
    h.set({ x, y, s: 1.06, back: true, bob: 20 + 7 * s, hands: [[-42, -92 + 6 * s], [40, -100 + 6 * s]], feet: [[-30, 8 + 10 * s], [34, 18 + 18 * s]], rot: -6 + Math.sin(t * 19) * 1.2, breath: 0 });
    [[-44, -94], [42, -102]].forEach(([dx, dy], i) => A(palm[i], { cx: x + dx * 1.06 - 9, cy: y + (dy + 6 * s) * 1.06 }));
    [-22, 24].forEach((dx, i) => A(sc[i], { x1: x + dx, x2: x + dx * 1.05, y1: y - 14, y2: y + 4 + i * 14, opacity: s > .05 ? .75 : 0 }));
    w.set(edge - 6, 500, .6, t, prog(t, EV.glisse, EV.glisse + .8) * .8, -30);
  };
});

// 13. La porte s'ouvre…
add(Ts(13), 'LA PORTE DE FER', (lt, d) => mixF([335, 455, 1.6, 270, 455], [345, 450, 2, 270, 455], ease(lt / d)), g => {
  const R = room(g); const c = wisp(R.front, 5);
  const gh = ghost(R.gapThing, DX + 46, DY + DH + 40, .64, Ts(13) + .35, 1.3, .2);
  return (lt, t) => { gh(t); R.door(.15 + .5 * easeOut(prog(lt, 0, 1.4))); R.shadow(0); c.set(DX + 34, DY + DH - 6, 1.25, t, easeOut(prog(lt, .1, .8))); };
}, { tr: 'cut' });

// 14. … quand une lueur jaillit au-dessus
add(Ts(14), 'DERRIÈRE LA PORTE', (lt, d) => mixF([300, 440, 1.2, 270, 450], [300, 380, 1.1, 270, 440], easeOut(lt / d)), g => {
  const R = room(g), h = hero(R.front), c = wisp(R.front, 5);
  const gh = ghost(R.gapThing, DX + 60, DY + DH + 40, .64, EV.light - 1.0, 1.15, .2);
  return (lt, t) => { gh(t);
    const v = easeOut(prog(t, EV.light, EV.light + .25));
    R.door(.65); R.lamp(v); R.shadow(v); c.set(DX + 34, DY + DH - 6, 1.25, t, 1 - prog(t, EV.light, EV.light + .4));
    h.set({ x: 190, y: 626, s: 1.1, expr: v > 0 ? 'choc' : 'peur', gaze: v > 0 ? [.3, -1] : [1, 0], hands: [[-30, -50], [26, -62]] });
  };
}, { tr: 'cut' });

// 15. La lanterne du phare s'est rallumée (extérieur, la mer retirée)
add(Ts(15), 'LA LANTERNE', (lt, d) => ({ z: 1 + .3 * ease(lt / d), ox: 270, oy: 330 }), g => {
  rect(g, -100, -100, 740, 1160, '#14112a'); const st = stars(g, 60, 420, 4);
  poly(g, '-100,640 120,590 300,620 640,575 640,1000 -100,1000', { fill: '#0c0a16' });
  const beam = el('g', {}, g);
  const b1 = poly(beam, '270,318 -200,230 -200,370', { fill: '#ffcf4d', opacity: .3 }), b2 = poly(beam, '270,318 740,250 740,400', { fill: '#ffcf4d', opacity: .3 });
  const L = lighthouse(g, { white: '#6c6684', red: '#5a2a3c' }); A(L.g, { transform: 'translate(270,640) scale(.95)' });
  const glow = el('circle', { cx: 270, cy: 318, r: 90, fill: 'url(#rGlow)' }, g);
  return (lt, t) => {
    updStars(st, t, .6); const v = prog(t, Ts(15) + .15, Ts(15) + .4);
    A(L.room, { fill: v > .5 ? '#ffd877' : '#2b2548' }); A(glow, { opacity: v * .9 }); A(beam, { opacity: v, transform: `rotate(${Math.sin(t * 1.1) * 4} 270 318)` });
  };
});

// 16. La pression retombe d'un coup
add(Ts(16), 'DERRIÈRE LA PORTE', (lt, d) => mixF([250, 480, 1.35, 270, 460], [225, 500, 1.65, 270, 460], easeOut(lt / d)), g => {
  const R = room(g), h = hero(R.front);
  return (lt, t) => {
    const k = easeOut(prog(t, EV.drop - .1, EV.drop + .6));
    R.door(.65); R.lamp(1); R.shadow(1);
    h.set({ x: lerp(236, 214, k), y: 626, s: 1.1, expr: k > .5 ? 'inquiet' : 'peur', gaze: [1, -.1], bob: 5 * k, hands: [[lerp(-16, -29, k), lerp(-70, -38, k)], [20, -66]] });
  };
});

// 17-18. Par l'ouverture, son ombre immense ; parfaitement immobile
const sh0 = [350, 465, 1.75, 270, 450], sh1 = [354, 440, 2.5, 270, 440];
add(Ts(17), 'L’OUVERTURE', (lt, d) => mixF(sh0, [352, 450, 2.1, 270, 445], ease(lt / d)), g => { const R = room(g); R.door(1); R.lamp(1); R.shadow(1, 1.02); return () => {}; });
add(Ts(18), 'L’OUVERTURE', (lt, d) => mixF([352, 450, 2.1, 270, 445], sh1, easeIn(prog(lt, 0, d))), g => { const R = room(g); R.door(1); R.lamp(1); R.shadow(1, 1.02); return () => {}; }, { tr: 'cut' });

// 19a. Tu détournes les yeux
add(Ts(19), 'DERRIÈRE LA PORTE', (lt, d) => ({ z: 1 + .12 * ease(lt / d), ox: 270, oy: 430 }), g => {
  faceBG(g, 1); const h = hero(g);
  return (lt, t) => h.set({ x: 270, y: 800, s: 2.8, expr: 'inquiet', gaze: steps(t, [[0, [1, -.3]], [EV.turn + .2, [-.7, 1]]], .35), tilt: -6 * prog(t, EV.turn, EV.turn + .8), noCam: true });
});
// 19b. … le sol jonché de vêtements
add(EV.floor - .1, 'AU SOL', (lt, d) => mixF([130, 640, 2.1, 270, 450], [270, 630, 1.25, 270, 460], easeOut(prog(lt, 0, d))), g => {
  const R = room(g); R.door(1); R.lamp(1); R.shadow(1);
  return () => {};
});

// 20. Certains couverts d'une épaisse poussière
add(Ts(20), 'AU SOL', (lt, d) => ({ z: 1 + .2 * ease(lt / d), ox: 270, oy: 470, px: lerp(14, -14, lt / d) }), g => {
  rect(g, -100, -100, 740, 1160, '#1d1928'); [240, 380, 560, 760].forEach(y => el('line', { x1: -90, y1: y, x2: 640, y2: y, stroke: '#0d0b13', 'stroke-width': 4 }, g));
  lightPool(g, 330, 420, 320, 300, '255,200,120', .22);
  garment(g, 130, 330, 2.4, '#2f4148', 40, 0); garment(g, 420, 650, 2.8, '#46303a', -30, 0);
  garment(g, 285, 470, 3.9, '#4c4550', -14, 1); shoes(g, 455, 330, 25);
  const du = dustField(g, 40, 19, 400, 360);
  return (lt, t) => du.forEach(m => A(m.e, { cx: 70 + m.x + Math.sin(t + m.p) * 8, cy: 270 + ((m.y - t * 14 * m.s) % 360 + 360) % 360, opacity: .5 }));
});

// 21. Depuis combien de temps sont-ils là ?
add(Ts(21), 'DERRIÈRE LA PORTE', (lt, d) => mixF([200, 540, 1.4, 270, 460], [190, 530, 1.85, 270, 460], ease(lt / d)), g => {
  const R = room(g), h = hero(R.front);
  return (lt) => { R.door(1); R.lamp(1); R.shadow(1); h.set({ x: 214, y: 626, s: 1.1, expr: 'inquiet', gaze: steps(lt, [[0, [-1, 1]], [.8, [.4, 1]]], .25) }); };
});

// 22. Tu pourrais trouver des réponses
add(Ts(23), 'L’OUVERTURE', (lt, d) => mixF([352, 455, 2, 270, 450], [352, 445, 2.35, 270, 445], easeIn(lt / d)), g => {
  const R = room(g); R.door(1);
  return (lt, t) => { const f = (hitEnv(t, [Ts(23) + .55, Ts(23) + .8], .18) > .25) ? .75 : 0; R.lamp(1, f); R.shadow(1, 1.04); };
}, { tr: 'cut' });

// 24. A : filer en repassant sous son ombre
add(Ts(24), 'L’OUVERTURE', (lt, d) => mixF([330, 475, 1.5, 270, 450], [348, 455, 1.85, 270, 450], ease(lt / d)), g => {
  const R = room(g), h = hero(R.front);
  return (lt, t) => {
    R.door(1); R.lamp(1); R.shadow(1, 1.05); R.hi(easeOut(prog(lt, .05, .4)) * (.85 + .15 * Math.sin(t * 7)), 0);
    const x = Math.min(318, 238 + STRIDE * .96 * 2.4 * lt);
    h.set(x < 318 ? Object.assign({ x, y: 612, s: .96 }, walkSide(lt * 2.4)) : { x, y: 612, s: .96, expr: 'inquiet', gaze: [.7, -1] });
  };
});

// 25. B : fouiller au risque de te faire piéger
add(Ts(25), 'AU SOL', (lt, d) => mixF([250, 545, 1.3, 270, 455], [240, 560, 1.5, 270, 455], ease(lt / d)), g => {
  const R = room(g), h = hero(R.front);
  const top = el('g', {}, R.front); garment(top, 190, 636, .95, '#53382c', -8, 1);
  return (lt, t) => {
    R.door(1); R.lamp(1); R.shadow(1, 1.05); R.hi(0, easeOut(prog(lt, .05, .4)) * (.85 + .15 * Math.sin(t * 7)));
    const k = easeOut(prog(lt, .2, 1));
    h.set({ x: 200, y: 630, s: 1.05, expr: 'inquiet', bob: 20 * k, bendL: [-1, 1], gaze: [-.3, 1], hands: [[lerp(-29, -34, k), lerp(-38, -18, k)], [lerp(20, 6, k), lerp(-66, -24, k)]], feet: [[-15, 0], [15, 0]], noCam: k > .5 });
  };
});

// 26. Écran de décision : la caméra va sur A (l'ouverture), sur B (les vêtements), se resserre sur le héros
add(Ts(26), 'DERRIÈRE LA PORTE', (lt) => {
  const t = lt + Ts(26), L = Te(26) - Ts(26);
  const wide = [270, 470, 1.04, 270, 415], toA = [335, 465, 1.22, 270, 405], toB = [205, 500, 1.22, 270, 415], me = [240, 490, 1.4, 270, 395];
  const aT = Ts(26) + L * .45, bT = Ts(26) + L * .72;
  const v = steps(t, [[0, wide], [aT, toA], [bT, toB], [EV.rep - .05, me]], .3);
  return mixF(v, v, 0);
}, g => {
  const R = room(g), h = hero(R.front);
  return (lt, t) => {
    const L = Te(26) - Ts(26), aT = Ts(26) + L * .45, bT = Ts(26) + L * .72;
    R.door(1);
    const f = hitEnv(t, [EV.parce + .05, EV.parce + .3], .2) > .25 ? .7 : 0;
    R.lamp(1, f);
    const wA = TM[26].words.find(w => w[0] === 'A')[1], wB = TM[26].words.find(w => w[0] === 'B')[1], puls = .55 + .3 * Math.sin(t * 5);
    R.hi(t >= EV.rep ? puls : t >= wA - .05 && t < wB - .05 ? 1 : 0, t >= EV.rep ? 1.1 - puls : t >= wB - .05 ? 1 : 0);
    R.shadow(1, 1.05 + .13 * (t >= EV.parce + .3 ? 1 : 0));          // « Parce que… » : la menace avance d'un cran
    const gz = t >= EV.rep + .45 ? [1, -.4] : t >= EV.rep ? [0, 0] : t >= bT ? [-1, .8] : t >= aT ? [1, -.4] : [0, 0];
    h.set({ x: 238, y: 624, s: 1.08, expr: 'inquiet', gaze: gz });
  };
});
