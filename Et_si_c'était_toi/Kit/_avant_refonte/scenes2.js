// scenes2.js — MODÈLE de fichier de scènes : épisode « Une nuit dans l'ascenseur » (style validé : palette terne, usure,
// walkSide dans l'hôtel et la rue, expressions sur les temps forts, coupes sèches sur les ruptures, fin en boucle, plans de noir lisibles).
// À copier pour un nouvel épisode : CFG, EV, RED, liste shots. Plans calés sur les phrases via Ts(i), Te(i), Wd(i,k).
const shots = [];
const TM = window.TIMING;
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const DURV = 64.7;
const EV = {
  press: Te(4) - .3, close: Ts(5) + .45, stop: Wd(10, 3), open: Wd(12, 2) - .1, click: Te(15) - .12,
  b13: Wd(17, 6), off: Wd(24, 2) + .1
};
const CFG = { clockBase: 3 * 3600 - Wd(1, 5), lightOff: EV.off, flash: -1, btnT: [Ts(28) + .8, Ts(28) + 1.1], pA: [Ts(29), Te(29)], pB: [Ts(30), Te(30)], both: Ts(32) - .2,
  labelA: 'LE BOUTON 13', labelB: 'SORTIR AU 4', title: 'ASCENSEUR',
  loop: Te(TM.length - 1) + .1 };   // fondu de boucle après « Parce que… » (dernière phrase)
const RED = ['3', 'h', '7', 'silence', 'parfait', '4', 'orange', 'rouge', 'moquette', 'clic', '13', 'seul', 'douze', 'éteint', 'décider', 'bruit'];
function pulse(t, times, dur = .35) { let m = 0; for (const k of times) { const d = t - k; if (d >= 0 && d < dur) m = Math.max(m, Math.exp(-d * 9) * Math.cos(d * 40)); } return m; }
function hitEnv(t, times, dur = .5) { let m = 0; for (const k of times) { const d = t - k; if (d >= 0 && d < dur) m = Math.max(m, Math.exp(-d * 7)); } return m; }
function skyBG(g, h, a) { el('rect', { width: 540, height: h, fill: 'url(#gNight)' }, g); return el('rect', { width: 540, height: h, fill: 'url(#gDusk)', opacity: a }, g); }
let UID = 0;

// ===== panneau de boutons =====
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

// ===== couloir en perspective =====
function corridor(parent) {
  const g = el('g', {}, parent), f = 300, cx = 270, cy = 410, Yf = 1.0, Yc = -1.25, X = 1.0;
  const P = (x, y, z) => (cx + x / z * f).toFixed(1) + ',' + (cy + y / z * f).toFixed(1);
  el('rect', { width: 540, height: 960, fill: '#170d06' }, g);
  const ceil = el('polygon', { fill: '#4a3420' }, g), flo = el('polygon', { fill: '#4e171b' }, g);
  const wl = el('polygon', { fill: '#7a5a36' }, g), wr = el('polygon', { fill: '#6a4c2e' }, g);
  const far = el('rect', { fill: '#c09058' }, g);
  const dyn = el('g', {}, g);
  const veil = el('rect', { width: 540, height: 960, fill: 'rgba(3,2,8,0)' }, g);
  const n = 10, objs = [];
  for (let i = 0; i < n; i++) objs.push({ dl: el('polygon', { fill: '#24150c', stroke: '#1a0c06', 'stroke-width': 2 }, dyn), dr: el('polygon', { fill: '#24150c', stroke: '#1a0c06', 'stroke-width': 2 }, dyn), lp: el('polygon', { fill: '#e6cf96' }, dyn), st: el('polyline', { fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, dyn), pl: el('rect', { fill: '#c9a24a' }, dyn), pl2: el('rect', { fill: '#c9a24a' }, dyn) });
  const zn = .55, zf = 16;
  A(ceil, { points: [P(-X, Yc, zn), P(X, Yc, zn), P(X, Yc, zf), P(-X, Yc, zf)].join(' ') });
  A(flo, { points: [P(-X, Yf, zn), P(X, Yf, zn), P(X, Yf, zf), P(-X, Yf, zf)].join(' ') });
  A(wl, { points: [P(-X, Yc, zn), P(-X, Yf, zn), P(-X, Yf, zf), P(-X, Yc, zf)].join(' ') });
  A(wr, { points: [P(X, Yc, zn), P(X, Yf, zn), P(X, Yf, zf), P(X, Yc, zf)].join(' ') });
  const x0 = cx - X / zf * f, x1 = cx + X / zf * f, y0 = cy + Yc / zf * f, y1 = cy + Yf / zf * f;
  A(far, { x: x0, y: y0, width: x1 - x0, height: y1 - y0 });
  return { g, update(dolly, light) {
    objs.forEach((o, i) => {
      let z = 1.2 + i * 2.2 - (dolly % 2.2); if (z < zn + .05) z += n * 2.2;
      const z2 = z + .9;
      A(o.dl, { points: [P(-X, -.75, z), P(-X, Yf, z), P(-X, Yf, z2), P(-X, -.75, z2)].join(' ') });
      A(o.dr, { points: [P(X, -.75, z), P(X, Yf, z), P(X, Yf, z2), P(X, -.75, z2)].join(' ') });
      const zl = z + 1.1; A(o.lp, { points: [P(-.35, Yc + .02, zl), P(.35, Yc + .02, zl), P(.35, Yc + .02, zl + .5), P(-.35, Yc + .02, zl + .5)].join(' ') });
      const sa = P(-X, Yf, z + 1.6), sb = P(X, Yf, z + 1.6); A(o.st, { points: sa + ' ' + sb });
      A(o.pl, { x: 0, y: 0, width: 0, height: 0 }); A(o.pl2, { x: 0, y: 0, width: 0, height: 0 });
    });
    A(veil, { fill: `rgba(3,2,8,${(1 - light).toFixed(3)})` });
  } };
}

// ===== cabine d'ascenseur (vue de face) =====
function cabin(g, o = {}) {
  const R = {}, id = 'dclip' + (UID++);
  el('rect', { y: -120, width: 540, height: 1200, fill: '#3e3d36' }, g);
  for (let i = 0; i < 8; i++) el('line', { x1: i * 80, y1: 0, x2: i * 80, y2: 650, stroke: 'rgba(0,0,0,.18)', 'stroke-width': 3 }, g);
  grime(g, 0, 200, 540, 440, 12, 3);
  el('rect', { y: -120, width: 540, height: 250, fill: '#2a2924' }, g);
  R.neonGlow = el('ellipse', { cx: 270, cy: 100, rx: 280, ry: 130, fill: 'url(#rGlowW)', opacity: .6 }, g);
  R.neon = el('rect', { x: 120, y: 76, width: 300, height: 24, rx: 6, fill: '#eef6cf' }, g);
  el('polygon', { points: '0,650 540,650 540,960 0,960', fill: '#16150f' }, g);
  for (let i = 0; i < 6; i++) el('line', { x1: 0, y1: 650 + i * i * 9 + 14, x2: 540, y2: 650 + i * i * 9 + 14, stroke: 'rgba(255,255,255,.07)', 'stroke-width': 2 }, g);
  el('rect', { y: 640, width: 540, height: 12, fill: '#17150f' }, g);
  el('rect', { x: 82, y: 194, width: 376, height: 450, fill: '#1d1b16' }, g);
  const cp = el('clipPath', { id }, g); el('rect', { x: 90, y: 202, width: 360, height: 434 }, cp);
  const bh = el('g', { 'clip-path': `url(#${id})` }, g);
  R.lobby = el('g', {}, bh);
  el('rect', { x: 90, y: 202, width: 360, height: 434, fill: '#b8996a' }, R.lobby);
  el('rect', { x: 90, y: 520, width: 360, height: 120, fill: '#8a6a44' }, R.lobby);
  el('circle', { cx: 400, cy: 480, r: 34, fill: '#3b6a3a' }, R.lobby); el('circle', { cx: 372, cy: 500, r: 26, fill: '#2f5a30' }, R.lobby); el('rect', { x: 392, y: 500, width: 14, height: 50, fill: '#5a3a22' }, R.lobby);
  R.cor = corridor(bh); A(R.cor.g, { display: 'none' });
  R.dm = el('g', { 'clip-path': `url(#${id})` }, g);
  R.dl = el('g', {}, R.dm); R.dr = el('g', {}, R.dm);
  [[R.dl, 90], [R.dr, 270]].forEach(([gr, x]) => {
    el('rect', { x, y: 202, width: 180, height: 434, fill: '#6e6c62' }, gr);
    el('rect', { x: x + (gr === R.dl ? 168 : 0), y: 202, width: 12, height: 434, fill: '#4c4a42' }, gr);
    for (let i = 0; i < 5; i++) el('line', { x1: x + 20 + i * 34, y1: 210, x2: x + 20 + i * 34, y2: 630, stroke: 'rgba(255,255,255,.1)', 'stroke-width': 3 }, gr);
  });
  R.open = k => { A(R.dl, { transform: `translate(${-k * 182},0)` }); A(R.dr, { transform: `translate(${k * 182},0)` }); };
  R.behindMode = m => { A(R.lobby, { display: m === 'lobby' ? 'inline' : 'none' }); A(R.cor.g, { display: m === 'cor' ? 'inline' : 'none' }); };
  R.indBox = el('rect', { x: 200, y: 134, width: 140, height: 58, rx: 6, fill: '#0a0a0e', stroke: '#2b2a33', 'stroke-width': 3 }, g);
  R.ind = el('text', { x: 270, y: 182, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 44, fill: '#ff7a3a' }, g); R.ind.textContent = '0';
  R.panel = panelBuild(g); A(R.panel.g, { transform: 'translate(494,430) scale(.9)' });
  R.neonSet = v => { A(R.neon, { opacity: v, fill: v > .5 ? '#eef6cf' : '#8a9070' }); A(R.neonGlow, { opacity: v * .6 }); };
  R.dark = parent => el('rect', { x: -200, y: -200, width: 940, height: 1360, fill: 'rgba(3,2,8,0)' }, parent);
  return R;
}
function figEyes(parent) { const g = el('g', {}, parent); return { a: el('circle', { r: 5.4, fill: '#f4f1fa' }, g), b: el('circle', { r: 5.4, fill: '#f4f1fa' }, g), g }; }

// ===== 1. L'hôtel (extérieur) =====
shots.push({ t0: 0, t1: Ts(1), loc: 'HÔTEL', cam: (lt, d) => ({ z: 1 + .07 * lt / d, ox: 270, oy: 500 }), build(g0) {
  skyBG(g0, 960, .35); const st = stars(g0, 50, 200, 2); const g = el('g', { transform: 'translate(0,70)' }, g0);
  el('rect', { x: 50, y: 190, width: 440, height: 380, fill: '#1c1236' }, g);
  const win = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) win.push(el('rect', { x: 78 + c * 70, y: 222 + r * 62, width: 40, height: 44, fill: '#a82a32', opacity: .85 }, g));
  const sg = el('circle', { cx: 270, cy: 168, r: 130, fill: 'url(#rRed)', opacity: .5 }, g);
  const sign = el('text', { x: 270, y: 178, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 44, 'letter-spacing': 12, fill: '#ff5a5a' }, g); sign.textContent = 'HÔTEL';
  el('rect', { x: 0, y: 570, width: 540, height: 390, fill: '#0f0a1e' }, g);
  el('rect', { x: 226, y: 468, width: 88, height: 102, fill: '#ffcf80' }, g);
  el('rect', { x: 262, y: 468, width: 16, height: 102, fill: '#d9a550' }, g);
  el('polygon', { points: '210,468 330,468 345,446 195,446', fill: '#b3303c' }, g);
  el('rect', { x: 150, y: 570, width: 240, height: 14, fill: 'rgba(255,207,128,.35)' }, g);
  el('rect', { x: 468, y: 360, width: 6, height: 212, fill: '#0b0817' }, g); el('circle', { cx: 471, cy: 360, r: 70, fill: 'url(#rGlowO)' }, g); el('circle', { cx: 471, cy: 360, r: 9, fill: '#ffd9a0' }, g);
  const fig = new Fig(g);
  return (lt, t) => {
    updStars(st, t, .8);
    win.forEach((w, i) => A(w, { opacity: .55 + .35 * Math.sin(i * 3.1 + 1) * (i % 7 === 0 ? Math.sin(t * 5 + i) : 1) }));
    const x = Math.min(262, 150 + STRIDE * .6 * 9 * lt);           // avance au rythme des pas : pas de glissade
    fig.set(Object.assign({ x, y: 628, s: .6 }, walkSide(lt * 9)));
  };
} });

// ===== 2. L'horloge : 3 h =====
shots.push({ t0: Ts(1), t1: Ts(2), loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1 + .1 * lt / d, ox: 270, oy: 420, px: Math.sin(lt * 40) * .5 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#241d33' }, g);
  el('circle', { cx: 270, cy: 420, r: 260, fill: 'url(#rRed)', opacity: .35 }, g);
  el('circle', { cx: 270, cy: 420, r: 170, fill: '#2a2018' }, g);
  el('circle', { cx: 270, cy: 420, r: 154, fill: '#e9e4d2' }, g);
  for (let i = 0; i < 12; i++) { const a = RAD(i * 30); el('line', { x1: 270 + Math.sin(a) * 128, y1: 420 - Math.cos(a) * 128, x2: 270 + Math.sin(a) * 144, y2: 420 - Math.cos(a) * 144, stroke: '#2a2018', 'stroke-width': i % 3 ? 4 : 8, 'stroke-linecap': 'round' }, g); }
  el('line', { x1: 270, y1: 420, x2: 270 + 78, y2: 420, stroke: '#2a2018', 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
  el('line', { x1: 270, y1: 420, x2: 270, y2: 420 - 118, stroke: '#2a2018', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  const sec = el('line', { x1: 270, y1: 440, x2: 270, y2: 290, stroke: '#d6323c', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  el('circle', { cx: 270, cy: 420, r: 10, fill: '#2a2018' }, g);
  el('rect', { x: 190, y: 620, width: 160, height: 36, rx: 4, fill: '#c9a24a' }, g);
  const pl = el('text', { x: 270, y: 646, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 600, 'font-size': 22, 'letter-spacing': 4, fill: '#2a1c08' }, g); pl.textContent = 'RÉCEPTION';
  return (lt, t) => { A(sec, { transform: `rotate(${(Math.floor(lt) * 6 + 6 * easeOut(clamp((lt % 1) * 5))) } 270 420)` }); };
} });

// ===== 3. La rue : marcher toute la soirée =====
shots.push({ t0: Ts(2), t1: Ts(4), loc: 'RUE', cam: (lt, d) => ({ z: 1 + .03 * lt / d, ox: 270, oy: 500 }), build(g) {
  const dusk = skyBG(g, 600, .4); const st = stars(g, 50, 250, 6);
  const far = [], mid = [], r = rng(9);
  const layer = (arr, y0, hmin, hmax, col, wcol, n) => { for (let i = 0; i < n; i++) { const w = 70 + r() * 60, h = hmin + r() * (hmax - hmin); const b = el('g', {}, g); el('rect', { x: 0, y: y0 - h, width: w, height: h, fill: col }, b); for (let k = 0; k < 8; k++) if (r() > .5) el('rect', { x: 10 + (k % 3) * 20, y: y0 - h + 14 + Math.floor(k / 3) * 26, width: 11, height: 14, fill: wcol, opacity: .8 }, b); arr.push({ b, x: i * 105, w }); } };
  layer(far, 520, 150, 330, '#171034', '#7a2f57', 8); layer(mid, 560, 120, 240, '#0f0a22', '#ffb86a', 8);
  el('rect', { y: 560, width: 540, height: 400, fill: '#0e0919' }, g); el('rect', { y: 556, width: 540, height: 10, fill: '#2a2040' }, g);
  const lamps = []; for (let i = 0; i < 4; i++) { const b = el('g', {}, g); el('rect', { x: -3, y: 240, width: 6, height: 320, fill: '#07050f' }, b); el('rect', { x: -3, y: 240, width: 36, height: 6, fill: '#07050f' }, b); el('circle', { cx: 30, cy: 252, r: 80, fill: 'url(#rGlowO)' }, b); el('circle', { cx: 30, cy: 250, r: 7, fill: '#ffd9a0' }, b); lamps.push(b); }
  const fig = new Fig(g);
  return (lt, t) => {
    updStars(st, t, .7);
    far.forEach((o, i) => A(o.b, { transform: `translate(${((o.x - lt * 9) % 840 + 840) % 840 - 150},0)` }));
    mid.forEach((o, i) => A(o.b, { transform: `translate(${((o.x - lt * 25) % 840 + 840) % 840 - 150},0)` }));
    lamps.forEach((b, i) => A(b, { transform: `translate(${((i * 220 - lt * 50) % 880 + 880) % 880 - 150},0)` }));
    fig.set(Object.assign({ x: 270, y: 640, s: 1.25, gaze: [.6, .5] }, walkSide(lt * 50 / (STRIDE * 1.25))));   // pas calés sur le défilement des lampadaires
  };
} });

// ===== 4. Appuyer sur le 7 =====
shots.push({ t0: Ts(4), t1: Ts(5), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1 + .12 * lt / d, ox: 270, oy: 540 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#4b4636' }, g);
  el('rect', { x: 60, width: 420, height: 960, fill: '#3a3628' }, g);
  const pn = panelBuild(g); A(pn.g, { transform: 'translate(270,560) scale(1.7)' });
  const arm = el('polyline', { fill: 'none', stroke: C.yel, 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const hand = el('circle', { r: 20, fill: C.skin }, g);
  return (lt, t) => {
    const i7 = pn.idx(7), by = 560 + (-186 + i7 * 28) * 1.7;
    const k = easeOut(prog(lt, .1, .9)), press = pulse(lt, [EV.press - Ts(4)], .3);
    const tx = lerp(520, 270, k) , ty = lerp(by + 300, by + 14, k) + (press > 0 ? 8 : 0);
    A(arm, { points: `560,1000 ${lerp(560, 400, k)},${lerp(900, by + 160, k)} ${tx},${ty}` }); A(hand, { cx: tx, cy: ty });
    const on = lt >= EV.press - Ts(4) ? 1 : 0;
    pn.lit(i7, on);
  };
} });

// ===== 5. Les portes se ferment =====
shots.push({ t0: Ts(5), t1: Ts(6), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1 + .05 * lt / d, ox: 270, oy: 520 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('lobby'); R.panel.lit(R.panel.idx(7), 1); R.ind.textContent = '0';
  const fig = new Fig(g);
  return (lt, t) => {
    R.open(1 - easeOut(prog(t, EV.close, EV.close + .9)));
    R.neonSet(1);
    fig.set({ x: 270, y: 720, s: 1.35, gaze: [0, 0], bob: Math.sin(t * 1.5) * .6 });
  };
} });

// ===== 6. L'ascenseur monte =====
shots.push({ t0: Ts(6), t1: Ts(7), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1.02, ox: 270, oy: 520, px: Math.sin(lt * 38) * .8, py: Math.cos(lt * 31) * .8 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.open(0); R.panel.lit(R.panel.idx(7), 1);
  const fig = new Fig(g);
  return (lt, t) => {
    R.neonSet(1);
    const fl = Math.min(3, Math.floor(lt / .75) + 1); R.ind.textContent = fl;
    fig.set({ x: 270, y: 720, s: 1.35, gaze: [0, -.3], bob: Math.sin(t * 1.5) * .6 });
  };
} });

// ===== 7. Le néon grésille =====
shots.push({ t0: Ts(7), t1: Ts(8), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1 + .08 * lt / d, ox: 270, oy: 100 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#2a2720' }, g);
  for (let i = 0; i < 6; i++) el('line', { x1: 0, y1: 330 + i * 12 * i, x2: 540, y2: 330 + i * 12 * i, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 3 }, g);
  const glow = el('ellipse', { cx: 270, cy: 300, rx: 380, ry: 240, fill: 'url(#rGlowW)', opacity: .7 }, g);
  el('rect', { x: 60, y: 250, width: 420, height: 90, rx: 14, fill: '#14130f' }, g);
  const neon = el('rect', { x: 78, y: 268, width: 384, height: 54, rx: 10, fill: '#eef6cf' }, g);
  const sp = []; for (let i = 0; i < 10; i++) sp.push(el('path', { stroke: '#fff7b0', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g));
  const du = dustField(g, 30, 17);
  return (lt, t) => {
    const f = Math.sin(lt * 61) * Math.sin(lt * 23 + 1) > .1 ? 1 : .25, fl = lt < .2 ? 1 : f;
    A(neon, { opacity: fl, fill: fl > .5 ? '#eef6cf' : '#7a8062' }); A(glow, { opacity: .15 + .55 * fl });
    sp.forEach((s, i) => { const r = rng(Math.floor(lt * 14) + i * 5), x = 90 + r() * 360, on = r() > .55 && fl > .5; A(s, { d: `M${x},${268} l${(r() - .5) * 26},${-18 - r() * 26} l${(r() - .5) * 18},${-10}`, opacity: on ? 1 : 0 }); });
    updDust(du, t, .6, 3, 6);
  };
} });

// ===== 8. Le silence (gros plan) =====
shots.push({ t0: Ts(8), t1: Ts(10), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1 + .12 * lt / d, ox: 270, oy: 400 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#15150f' }, g);
  const rings = []; for (let i = 0; i < 5; i++) rings.push(el('circle', { cx: 270, cy: 420, fill: 'none', stroke: 'rgba(255,255,255,.1)', 'stroke-width': 3 }, g));
  const red = el('circle', { cx: 270, cy: 420, fill: 'none', stroke: C.red, 'stroke-width': 4, opacity: 0 }, g);
  const fig = new Fig(g);
  return (lt, t) => {
    rings.forEach((r, i) => { const k = ((lt * .12 + i / 5) % 1); A(r, { r: 80 + k * 420, opacity: (1 - k) * .5 }); });
    const rp = prog(t, Ts(9), Ts(9) + 1.4); A(red, { r: 60 + rp * 380, opacity: (1 - rp) * (rp > 0 ? 1 : 0) });
    fig.set({ x: 270, y: 820, s: 3.2, expr: t >= Ts(9) ? 'peur' : 'inquiet', gaze: steps(lt, [[0, [-1, 0]], [.8, [1, 0]], [1.6, [0, .1]]], .15), eyeS: 1 + prog(t, Ts(9), Ts(9) + 1) * .3 });
  };
} });

// ===== 9. Ça s'arrête au 4 =====
shots.push({ t0: Ts(10), t1: Ts(11), tr: 'cut', loc: 'ASCENSEUR', cam: (lt, d) => { const j = hitEnv(lt + Ts(10), [EV.stop], .5); return { z: 1 + .04 * lt / d, ox: 270, oy: 430, px: Math.sin(lt * 70) * 4 * j, py: Math.cos(lt * 60) * 4 * j }; }, build(g) {
  el('rect', { width: 540, height: 960, fill: '#1d1b16' }, g);
  const gl = el('circle', { cx: 270, cy: 430, r: 280, fill: 'url(#rRed)', opacity: 0 }, g);
  el('rect', { x: 100, y: 330, width: 340, height: 200, rx: 18, fill: '#07070b', stroke: '#33323c', 'stroke-width': 6 }, g);
  const num = el('text', { x: 270, y: 430, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 150, fill: '#ff7a3a' }, g);
  const bell = [el('path', { d: 'M440,300 q30,-10 40,-40', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g), el('path', { d: 'M100,300 q-30,-10 -40,-40', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g)];
  return (lt, t) => {
    const stopped = t >= EV.stop;
    num.textContent = stopped ? '4' : '3'; A(num, { fill: stopped ? '#ff3b3b' : '#ff7a3a' });
    A(gl, { opacity: stopped ? .8 : .1 });
    bell.forEach(b => A(b, { opacity: stopped && t < EV.stop + .5 ? 1 : 0 }));
  };
} });

// ===== 10. Pourtant il n'a pas appuyé sur le 4 =====
shots.push({ t0: Ts(11), t1: Ts(12), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1 + .35 * ease(lt / d), ox: 270, oy: 700 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#4b4636' }, g); el('rect', { x: 60, width: 420, height: 960, fill: '#3a3628' }, g);
  const pn = panelBuild(g); A(pn.g, { transform: 'translate(270,520) scale(1.7)' });
  const i4 = pn.idx(4), cy4 = 520 + (-186 + i4 * 28) * 1.7;
  const ring = el('circle', { cx: 270, cy: cy4, r: 34, fill: 'none', stroke: C.red, 'stroke-width': 5, opacity: 0 }, g);
  pn.lit(pn.idx(7), 1);
  return (lt, t) => {
    const k = prog(lt, .5, .9); A(ring, { opacity: k * (.6 + .4 * Math.sin(lt * 9)), r: 34 + 4 * Math.sin(lt * 9) });
  };
} });

// ===== 11a. Les portes s'ouvrent sur un couloir =====
shots.push({ t0: Ts(12), t1: Ts(13), loc: 'COULOIR 4', cam: (lt, d) => ({ z: 1 + .12 * lt / d, ox: 270, oy: 420 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.panel.lit(R.panel.idx(7), 1); R.ind.textContent = '4';
  const fig = new Fig(g);
  return (lt, t) => {
    R.open(easeOut(prog(t, EV.open, EV.open + 1.4))); R.neonSet(1); R.cor.update(0, 1);
    fig.set({ x: 270, y: 730, s: 1.2, back: true, bob: Math.sin(t * 1.4) * .5 });
  };
} });

// ===== 11b. Dans le couloir (travelling) =====
shots.push({ t0: Ts(13), t1: Ts(15), loc: 'COULOIR 4', cam: (lt, d) => ({ z: 1 + .85 * easeOut(lt / d), ox: 270, oy: 480 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.open(1); R.panel.lit(R.panel.idx(7), 1); R.ind.textContent = '4';
  A(R.ind, { display: 'none' }); A(R.indBox, { display: 'none' });   // le zoom le ferait passer sous le bandeau
  const fig = new Fig(g);
  return (lt, t) => {
    R.neonSet(1); R.cor.update(lt * .5, 1);
    fig.set({ x: 270, y: 730, s: 1.2, back: true, bob: Math.sin(t * 1.4) * .5 });
  };
} });

// ===== 12. Un petit clic =====
shots.push({ t0: Ts(15), t1: Ts(16), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1.05, ox: 270, oy: 450 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.open(1); R.ind.textContent = '4'; R.panel.lit(R.panel.idx(7), 1);
  const fig = new Fig(g);
  const ring = el('circle', { cx: 494, cy: 255, r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0 }, g);
  return (lt, t) => {
    R.neonSet(1); R.cor.update(0, 1);
    const fl = hitEnv(t, [EV.click], .5), d = t - EV.click;
    A(ring, { r: 10 + Math.max(0, d) * 120, opacity: d >= 0 && d < .45 ? 1 - d / .45 : 0 });
    fig.set({ x: 270, y: 730, s: 1.2, back: true, bob: -fl * 6, hands: [[-30 + fl * 8, -44 - fl * 14], [30 - fl * 8, -44 - fl * 14]] });
  };
} });

// ===== 13. Tu te retournes =====
shots.push({ t0: Ts(16), t1: Ts(17), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1.05, ox: 270, oy: 450 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.open(1); R.ind.textContent = '4'; R.panel.lit(R.panel.idx(7), 1);
  const fig = new Fig(g);
  return (lt, t) => {
    R.neonSet(1); R.cor.update(0, 1);
    const k = ease(prog(lt, .15, .75)), w = Math.max(.02, Math.abs(Math.cos(Math.PI * k)));
    fig.set({ x: 270, y: 730, s: 1.2, flip: w, back: k < .5, gaze: [1, 0], expr: k >= .5 ? 'peur' : 'inquiet', eyeS: 1 + k * .25 });
  };
} });

// ===== 14. Le bouton 13 s'allume =====
shots.push({ t0: Ts(17), t1: Ts(19), tr: 'cut', loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1 + .6 * ease(lt / d), ox: 270, oy: 260 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#4b4636' }, g); el('rect', { x: 60, width: 420, height: 960, fill: '#3a3628' }, g);
  const pn = panelBuild(g); A(pn.g, { transform: 'translate(270,600) scale(1.9)' });
  const b = pn.btns[0];
  return (lt, t) => {
    let a = 0; if (t >= EV.b13) a = 1; if (t >= Ts(18)) a = .75 + .25 * Math.sin((t - Ts(18)) * 12);
    pn.lit(0, a, '#ff4a3a'); if (a > .4) b.tx.textContent = '13';
    pn.lit(pn.idx(7), 1);
  };
} });

// ===== 15. La réception : douze étages =====
shots.push({ t0: Ts(19), t1: Ts(21), loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1 + .22 * lt / d, ox: 270, oy: 330 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#2a2438' }, g);
  for (let i = 0; i < 10; i++) el('line', { x1: i * 60, y1: 0, x2: i * 60, y2: 600, stroke: 'rgba(255,255,255,.05)', 'stroke-width': 3 }, g);
  el('rect', { x: 100, y: 200, width: 340, height: 220, rx: 10, fill: '#15121e', stroke: '#c9a24a', 'stroke-width': 7 }, g);
  const t1 = el('text', { x: 270, y: 262, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 600, 'font-size': 24, 'letter-spacing': 6, fill: '#c9a24a' }, g); t1.textContent = 'HÔTEL · ÉTAGES';
  const t2 = el('text', { x: 270, y: 345, 'dominant-baseline': 'central', 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 100, fill: '#f1eef8', opacity: 0 }, g); t2.textContent = '1 – 12';
  el('polygon', { points: '0,520 540,500 540,960 0,960', fill: '#3b2a1c' }, g); el('rect', { y: 508, width: 540, height: 16, fill: '#6a4a2c' }, g);
  el('circle', { cx: 120, cy: 500, r: 34, fill: '#c9a24a' }, g); el('rect', { x: 112, y: 456, width: 16, height: 10, fill: '#8a6a24' }, g);
  el('circle', { cx: 440, cy: 470, r: 90, fill: 'url(#rGlowO)' }, g); el('rect', { x: 432, y: 468, width: 16, height: 40, fill: '#1a1210' }, g); el('path', { d: 'M416,470 h48 l-10,-36 h-28Z', fill: '#2a6a4a' }, g);
  return (lt, t) => { const k = prog(t, Wd(20, 4) - .1, Wd(20, 4) + .15); A(t2, { opacity: k, transform: `translate(270,340) scale(${1 + (1 - k) * .5}) translate(-270,-340)` }); };
} });

// ===== 16. Douze. Pas un de plus. =====
shots.push({ t0: Ts(21), t1: Ts(23), loc: 'RÉCEPTION', cam: (lt, d) => ({ z: 1 + .05 * lt / d, ox: 270, oy: 430 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#07060d' }, g);
  const n12 = el('text', { x: 270, y: 440, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 260, fill: '#f1eef8' }, g); n12.textContent = '12';
  const n13 = el('text', { x: 270, y: 640, 'text-anchor': 'middle', 'font-family': 'Osw', 'font-weight': 700, 'font-size': 150, fill: C.red, opacity: 0 }, g); n13.textContent = '13';
  const strike = el('line', { x1: 150, y1: 590, x2: 390, y2: 590, stroke: '#f1eef8', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0 }, g);
  return (lt, t) => {
    const k = prog(t, Ts(22), Ts(22) + .25), s = prog(t, Ts(22) + .45, Ts(22) + .7);
    const gl = Math.sin(t * 80) > .6 && k > 0 && k < 1.01 ? 1 : 0;
    A(n13, { opacity: k, transform: `translate(${gl * 4},0)` }); A(strike, { opacity: s, x2: 150 + 240 * s });
  };
} });

// ===== 17. La lumière s'éteint =====
shots.push({ t0: Ts(23), t1: Ts(25), loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1.05, ox: 270, oy: 450 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.open(1); R.ind.textContent = '4'; R.panel.lit(R.panel.idx(7), 1);
  const fig = new Fig(g); const dk = R.dark(g);
  const eyes = figEyes(g);
  R.panel.g.remove(); g.appendChild(R.panel.g); R.panel.lit(0, 1, '#ff4a3a'); R.panel.btns[0].tx.textContent = '13';
  return (lt, t) => {
    let on = 1; const d = t - EV.off;
    if (d > -.5 && d < 0) { const k = Math.floor((d + .5) * 20); on = [1, .2, 1, 0, .6, .1, 1, 0, .4, 0][k % 10]; }
    if (d >= 0) on = 0;
    R.neonSet(on); R.cor.update(0, .32 + .68 * on);
    A(dk, { fill: `rgba(3,2,8,${(1 - on) * .68})` });
    fig.set({ x: 270, y: 730, s: 1.2, gaze: [.3, 0], expr: 'peur', eyeS: 1.15, blink: 0, rim: .35 + .45 * (1 - on) });
    const ex = 270, ey = 730 + (-128) * 1.2;
    A(eyes.a, { cx: ex - 9.5 * 1.2, cy: ey, r: 6 }); A(eyes.b, { cx: ex + 9.5 * 1.2, cy: ey, r: 6 }); A(eyes.g, { opacity: d >= 0 ? 1 : 0 });
  };
} });

// ===== 18. Les portes restent ouvertes =====
shots.push({ t0: Ts(25), t1: Ts(26), tr: 'cut', loc: 'NOIR', cam: (lt, d) => ({ z: 1.05 + .2 * lt / d, ox: 270, oy: 410 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.open(1); R.ind.textContent = '4';
  const fig = new Fig(g); const dk = R.dark(g); A(dk, { fill: 'rgba(3,2,8,.68)' });
  R.neonSet(0); R.panel.lit(R.panel.idx(7), 0);
  R.panel.g.remove(); g.appendChild(R.panel.g);
  return (lt, t) => {
    R.cor.update(0, .3 + .04 * Math.sin(t * 3)); A(dk, { fill: 'rgba(3,2,8,.66)' });
    R.panel.lit(0, .85 + .15 * Math.sin(t * 6), '#ff4a3a'); R.panel.btns[0].tx.textContent = '13';
    fig.set({ x: 270, y: 730, s: 1.2, back: true, op: .7, rim: .8 });
  };
} });

// ===== 19. Le 13 brille dans le noir =====
shots.push({ t0: Ts(26), t1: Ts(27), loc: 'NOIR', cam: (lt, d) => ({ z: 1 + .7 * ease(lt / d), ox: 270, oy: 430 }), build(g) {
  el('rect', { width: 540, height: 960, fill: '#06050a' }, g);
  const pn = panelBuild(g); A(pn.g, { transform: 'translate(270,820) scale(2.4)' });
  const bg = el('circle', { cx: 270, cy: 820 - 186 * 2.4, r: 240, fill: 'url(#rRed)', opacity: .7 }, g);
  return (lt, t) => { pn.lit(0, .8 + .2 * Math.sin(t * 6), '#ff4a3a'); pn.btns[0].tx.textContent = '13'; A(bg, { opacity: .5 + .2 * Math.sin(t * 6) }); };
} });

// ===== 20. Le choix =====
shots.push({ t0: Ts(27), t1: 80, loc: 'ASCENSEUR', cam: (lt, d) => ({ z: 1.3 - .28 * easeOut(prog(lt, 0, 1.4)), ox: 270, oy: 520 }), build(g) {
  g = el('g', { transform: 'translate(0,56)' }, g);
  const R = cabin(g); R.behindMode('cor'); R.open(1); R.ind.textContent = '4'; R.neonSet(0);
  const fig = new Fig(g); const dk = R.dark(g);
  const eyes = figEyes(g);
  R.panel.g.remove(); g.appendChild(R.panel.g);
  return (lt, t) => {
    const a = clamp(prog(t, CFG.pA[0], CFG.pA[0] + .2) * (1 - prog(t, CFG.pA[1] + .1, CFG.pA[1] + .4))), b = clamp(prog(t, CFG.pB[0], CFG.pB[0] + .2) * (1 - prog(t, CFG.pB[1] + .1, CFG.pB[1] + .4)));
    const both = prog(t, CFG.both, CFG.both + .3);
    const pa = Math.min(1, .55 + .45 * a + both * .3 * Math.sin(t * 6)), pb = Math.min(.8, .3 + .45 * b + both * (.12 + .12 * Math.sin(t * 6 + 1)));
    R.cor.update(0, pb); A(dk, { fill: 'rgba(3,2,8,.64)' });
    R.panel.lit(0, pa, '#ff4a3a'); R.panel.btns[0].tx.textContent = '13';
    let gz = [0, 0]; if (t > CFG.pA[0] - .2 && t < CFG.pB[0] - .2) gz = [1, -.3]; else if (t >= CFG.pB[0] - .2 && t < CFG.both) gz = [-1, 0]; else if (t >= CFG.both) gz = [Math.sin(t * 3) * .9, Math.sin(t * 2.1) * .5];
    const s = 1.2 + .0, ex = 270, ey = 730 - 128 * s;
    fig.set({ x: 270, y: 730, s, gaze: gz, op: .55, rim: .85, expr: 'inquiet', blink: 0, bob: Math.sin(t * 2) * .6 });
    A(eyes.a, { cx: ex - 9.5 * s + gz[0] * 3, cy: ey + gz[1] * 3, r: 6 }); A(eyes.b, { cx: ex + 9.5 * s + gz[0] * 3, cy: ey + gz[1] * 3, r: 6 });
  };
} });
