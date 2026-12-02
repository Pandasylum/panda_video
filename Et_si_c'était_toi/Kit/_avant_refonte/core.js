// ===== core.js v3 — moteur commun « Et si c'était toi ? » =====
// Rétrocompatible avec les fichiers de scènes v2 (scenes.js, scenes2.js).
// Nouveautés v3 : easings supplémentaires, steps() (changements lissés), bruit doux,
// caméra « à l'épaule », clignements et respiration automatiques, ombre au sol, reflet des yeux.

// ===== utilitaires =====
const NS = 'http://www.w3.org/2000/svg';
function el(tag, at, parent) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
function A(e, at) { for (const k in at) e.setAttribute(k, at[k]); return e; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIn = t => t * t * t;
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutBack = (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const smooth = t => t * t * (3 - 2 * t);
const prog = (t, a, b) => clamp((t - a) / (b - a));
const RAD = d => d * Math.PI / 180;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; } }
const FXON = () => !(typeof CFG !== 'undefined' && CFG.fx === false);   // CFG est un const global (pas window.CFG)
const NOW = () => window.__T || 0;

// mélange nombres ou tableaux
const mix = (a, b, p) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], p)) : lerp(a, b, p);
// steps(t, [[t0,v0],[t1,v1],...], durée) : comme des changements brusques de valeur, mais lissés.
// Ex. regard : gaze: steps(lt, [[0,[-1,0]],[.8,[1,0]],[1.6,[0,.1]]], .15)
function steps(t, keys, dur = .18, fn = easeInOut) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [k, nv] = keys[i]; if (t < k) break; v = mix(v, nv, fn(clamp((t - k) / dur))); }
  return v;
}
// bruit doux 1D (-1..1), déterministe
function noise1(x, seed = 0) {
  const h = n => { const s = Math.sin((n + seed * 57.31) * 127.1) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), f = x - i; return lerp(h(i), h(i + 1), smooth(f)) * 2 - 1;
}
// caméra à l'épaule : petite dérive organique (unités du viewBox 540x960)
function handheld(t, amp = 1, seed = 0) {
  return {
    px: (noise1(t * .45, seed + 1) * 2.6 + noise1(t * 1.7, seed + 2) * .5) * amp,
    py: (noise1(t * .4, seed + 3) * 2.2 + noise1(t * 1.5, seed + 4) * .45) * amp,
    rot: noise1(t * .3, seed + 5) * .22 * amp
  };
}
// secousse amortie (impact) : décalage à ajouter à px/py
function shake(t, times, amp = 6, dur = .45) { let x = 0, y = 0; for (const k of times) { const d = t - k; if (d >= 0 && d < dur) { const e = Math.exp(-d * 9) * amp; x += Math.sin(d * 63) * e; y += Math.cos(d * 51) * e; } } return [x, y]; }
// clignement automatique (0..1), un toutes les 2,5 à 4,5 s, parfois double
function autoBlink(t, seed = 0) {
  const P = 3.4, tt = t + seed * 1.37, c = Math.floor(tt / P), lt = tt - c * P;
  const r = rng(c * 7919 + (seed * 1000 | 0)), at = .3 + r() * 2.4, dbl = r() > .8;
  const b = d => d >= 0 && d < .16 ? Math.sin(Math.PI * d / .16) : 0;
  return Math.max(b(lt - at), dbl ? b(lt - at - .26) : 0);
}

const C = { ink: '#0b0a16', yel: '#f4b81d', yel2: '#c98e0e', red: '#e8323a', amber: '#ffd25a', skin: '#e9b48f', skin2: '#c98f6b', hair: '#3a2a22', jean: '#2b3a5c', shoe: '#1d1c26' };

// ===== cinématique inverse à 2 segments =====
function ik(ox, oy, tx, ty, l1, l2, s) {
  let dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy); const maxd = l1 + l2 - 0.5;
  if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  if (d < 1e-3) d = 1e-3;
  const a = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const Ang = Math.acos(cosA) * s;
  return [ox + l1 * Math.cos(a + Ang), oy + l1 * Math.sin(a + Ang), ox + dx, oy + dy];
}

// ===== personnage (sweat jaune, tête couleur peau, cheveux bruns) — version validée le 19/11 =====
// Proportions et visage inchangés. Ajouts : sourcils fins et discrets, échelle d'expressions, goutte de sueur,
// vue de profil (pour marcher de côté), respiration, clignements automatiques, ombre au sol, reflet des yeux.
// Paramètres de set() (tous optionnels) :
//   x, y, s, flip, rot, hands, feet, gaze, blink (absent = clignements auto), mouth, back, op, bob, bendA, bendL, eyeS
//   expr : 'neutre' (défaut) | 'inquiet' | 'peur' | 'choc' — peur et choc réservées aux 2-3 temps forts
//   brow (-1 levés … 0 neutre … 1 inquiets), browOp, pupS (taille des pupilles), sweat (goutte 0..1)
//   tilt (inclinaison de la tête), breath (0 = figé), shadow (0 = pas d'ombre au sol), kneeK / elbowK
//   rim (0..1) : liseré de lumière froide sur la silhouette, pour qu'il reste lisible dans le noir ; rimCol
//   view : 'front' (défaut) | 'side' (profil, tourné vers la droite ; flip: -1 pour la gauche) ; voir walkSide()
const EXPR = {
  neutre: { brow: 0, browOp: .55, eyeS: 1, pupS: 1, mouth: 0, sweat: 0 },
  inquiet: { brow: .55, browOp: .7, eyeS: 1.04, pupS: .9, mouth: .08, sweat: 0 },
  peur: { brow: 1, browOp: .9, eyeS: 1.22, pupS: .62, mouth: .5, sweat: .9 },
  choc: { brow: -1, browOp: .9, eyeS: 1.3, pupS: .55, mouth: .8, sweat: 0 }
};
// filtre de liseré (créé une fois par réglage) : bords de la silhouette éclairés
function rimFilter(rim, col) {
  const key = `rim${Math.round(rim * 100)}_${col.replace(/[^0-9a-z]/gi, '')}`;
  if (!document.getElementById(key)) {
    const f = el('filter', { id: key, x: '-15%', y: '-10%', width: '130%', height: '120%' }, document.querySelector('#scene defs') || document.querySelector('defs'));
    f.innerHTML = `<feOffset in="SourceAlpha" dx="-1.6" dy="1" result="o1"/><feComposite in="SourceAlpha" in2="o1" operator="out" result="e1"/>
      <feOffset in="SourceAlpha" dx="1.6" dy="1" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="e2"/>
      <feOffset in="SourceAlpha" dx="0" dy="1.8" result="o3"/><feComposite in="SourceAlpha" in2="o3" operator="out" result="e3"/>
      <feMerge result="e"><feMergeNode in="e1"/><feMergeNode in="e2"/><feMergeNode in="e3"/></feMerge>
      <feFlood flood-color="${col}" flood-opacity="${rim}"/><feComposite in2="e" operator="in" result="rc"/><feGaussianBlur in="rc" stdDeviation=".6" result="rb"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rb"/></feMerge>`;
  }
  return key;
}
class Fig {
  constructor(parent, o = {}) {
    Fig.n = (Fig.n || 0) + 1; this.id = Fig.n; this.seed = o.seed ?? Fig.n * 1.7;
    const g = this.g = el('g', {}, parent);
    this.shadow = el('ellipse', { cx: 0, cy: 1, rx: 26, ry: 5.5, fill: '#000', opacity: 0 }, g);
    const F = this.front = el('g', {}, g);
    const limb = (c, w, p = F) => el('polyline', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
    this.legs = [limb(C.jean, 11), limb(C.jean, 11)];
    this.shoes = [el('ellipse', { rx: 10, ry: 5.5, fill: C.shoe }, F), el('ellipse', { rx: 10, ry: 5.5, fill: C.shoe }, F)];
    this.body = el('g', {}, F);
    const b = this.body;
    el('rect', { x: -27, y: -103, width: 54, height: 52, rx: 16, fill: C.yel }, b);
    el('rect', { x: -27, y: -66, width: 54, height: 15, rx: 8, fill: C.yel2, opacity: .55 }, b);
    this.pocket = el('rect', { x: -15, y: -80, width: 30, height: 15, rx: 5, fill: 'none', stroke: C.yel2, 'stroke-width': 2.4 }, b);
    const bid = 'figBody' + Fig.n, bc = el('clipPath', { id: bid }, b); el('rect', { x: -27, y: -103, width: 54, height: 52, rx: 16 }, bc);
    this.shadeB = el('g', { 'clip-path': `url(#${bid})` }, b);
    el('ellipse', { cx: 31, cy: -72, rx: 20, ry: 40, fill: '#7a4a00', opacity: .16 }, this.shadeB);
    this.arms = [limb(C.yel, 13), limb(C.yel, 13)];
    this.hands = [el('circle', { r: 6.6, fill: C.skin }, F), el('circle', { r: 6.6, fill: C.skin }, F)];
    this.head = el('g', {}, F);
    const h = this.head;
    el('ellipse', { cx: 0, cy: -101, rx: 24, ry: 8, fill: C.yel2 }, h);
    el('rect', { x: -6, y: -108, width: 12, height: 10, rx: 4, fill: C.skin2 }, h);
    el('circle', { cx: 0, cy: -126, r: 24.5, fill: C.skin }, h);
    el('path', { d: 'M-24.5,-131 A24.5,24.5 0 0 1 24.5,-131 Q16,-145 2,-142 Q-12,-148 -24.5,-131 Z', fill: C.hair }, h);   // frange remontée (place des sourcils)
    this.hairHi = el('path', { d: 'M-17,-142 Q-8,-150 4,-149', fill: 'none', stroke: '#6a4c3c', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0 }, h);
    this.face = el('g', {}, h);
    this.wL = el('ellipse', { cx: -9.5, cy: -128, rx: 6.2, ry: 6.8, fill: '#fbf8f4' }, this.face);
    this.wR = el('ellipse', { cx: 9.5, cy: -128, rx: 6.2, ry: 6.8, fill: '#fbf8f4' }, this.face);
    this.pL = el('circle', { cx: -9.5, cy: -128, r: 3, fill: '#2a1c16' }, this.face);
    this.pR = el('circle', { cx: 9.5, cy: -128, r: 3, fill: '#2a1c16' }, this.face);
    this.sL = el('circle', { r: 1.05, fill: '#fff', opacity: 0 }, this.face);
    this.sR = el('circle', { r: 1.05, fill: '#fff', opacity: 0 }, this.face);
    this.mouth = el('ellipse', { cx: 0, cy: -113, rx: 4.2, ry: 1.3, fill: '#8a4a3c' }, this.face);
    this.brows = [0, 1].map(() => el('path', { fill: 'none', stroke: '#4e372b', 'stroke-width': 2, 'stroke-linecap': 'round' }, this.face));
    this.drop = el('path', { d: 'M19,-142 q-3.2,5.5 0,7 q3.2,-1.5 0,-7Z', fill: '#d8ecff', opacity: 0 }, this.face);
    this.hoodBack = el('g', { display: 'none' }, h);
    el('circle', { cx: 0, cy: -126, r: 25.5, fill: C.yel }, this.hoodBack);
    el('path', { d: 'M0,-150 V-108', stroke: C.yel2, 'stroke-width': 2.4, fill: 'none' }, this.hoodBack);
    el('ellipse', { cx: 0, cy: -104, rx: 18, ry: 7, fill: C.yel2, opacity: .7 }, this.hoodBack);
    // --- vue de profil ---
    const S = this.side = el('g', { display: 'none' }, g);
    this.sArmF = limb('#b5820c', 12, S); this.sHandF = el('circle', { r: 6.2, fill: C.skin2 }, S);
    this.sLegF = limb('#202c48', 11, S); this.sShoeF = el('path', { fill: '#121118' }, S);
    this.sLegN = limb(C.jean, 11, S); this.sShoeN = el('path', { fill: C.shoe }, S);
    this.sBody = el('g', {}, S);
    el('rect', { x: -19, y: -103, width: 40, height: 52, rx: 15, fill: C.yel }, this.sBody);
    el('rect', { x: -19, y: -66, width: 40, height: 15, rx: 7, fill: C.yel2, opacity: .55 }, this.sBody);
    el('rect', { x: 6, y: -80, width: 13, height: 15, rx: 4, fill: 'none', stroke: C.yel2, 'stroke-width': 2.2 }, this.sBody);
    el('ellipse', { cx: -11, cy: -101, rx: 13, ry: 8, fill: C.yel2 }, this.sBody);
    this.sHead = el('g', {}, S); const H = this.sHead;
    el('rect', { x: -4, y: -108, width: 11, height: 10, rx: 4, fill: C.skin2 }, H);
    el('circle', { cx: 2, cy: -126, r: 24.5, fill: C.skin }, H);
    el('path', { d: 'M-16,-108 A25.5,25.5 0 1 1 24.5,-138 Q16,-143 10,-140 Q2,-141 -3,-134 Q-9,-123 -8,-110 Z', fill: C.hair }, H);
    el('ellipse', { cx: -4, cy: -124, rx: 4, ry: 5.6, fill: C.skin2 }, H);
    this.sEyeW = el('ellipse', { cx: 15, cy: -128, rx: 5.6, ry: 7.8, fill: '#fbf8f4' }, H);
    this.sEyeP = el('circle', { cx: 17.5, cy: -128, r: 3.2, fill: '#2a1c16' }, H);
    this.sBrow = el('path', { fill: 'none', stroke: '#4e372b', 'stroke-width': 2, 'stroke-linecap': 'round' }, H);
    this.sMouth = el('ellipse', { cx: 19, cy: -113, rx: 2.6, ry: 1.2, fill: '#8a4a3c' }, H);
    this.sArmO = limb('#c4900c', 13.2, S); this.sArmN = limb(C.yel, 11.5, S); this.sHandN = el('circle', { r: 6.6, fill: C.skin }, S);
  }
  set(p) {
    const fx = FXON(), T = NOW();
    const q = Object.assign({ x: 0, y: 0, s: 1, flip: 1, rot: 0, hands: [[-29, -38], [29, -38]], feet: [[-10, 0], [10, 0]], gaze: [0, 0], blink: 0, mouth: 0, back: false, op: 1, bob: 0, bendA: [1, -1], bendL: [-1, 1], eyeS: 1,
      tilt: 0, breath: 1, shadow: 1, kneeK: .4, elbowK: .55, rim: window.FIG_RIM || 0, rimCol: '#b8c8e8', view: 'front', lean: 0, sFeet: [[0, 0, 0], [0, 0, 0]], sHands: [[0, -41], [4, -41]] }, EXPR[p.expr || 'neutre'], p);
    if (!fx) { q.browOp = 0; q.sweat = 0; q.rim = 0; }
    const blink = (p.blink === undefined && fx) ? autoBlink(T, this.seed) : q.blink;
    const br = fx ? Math.sin(T * 2.1 + this.seed) * .8 * q.breath : 0;
    A(this.g, { transform: `translate(${q.x},${q.y}) rotate(${q.rot}) scale(${q.s * q.flip},${q.s})`, opacity: q.op });
    const side = q.view === 'side';
    A(this.front, { display: side ? 'none' : 'inline' }); A(this.side, { display: side ? 'inline' : 'none' });
    const tgt = side ? this.side : this.front;
    if (q.rim > 0) tgt.setAttribute('filter', `url(#${rimFilter(q.rim, q.rimCol)})`); else tgt.removeAttribute('filter');
    if (side) return this.setSide(q, blink, br, fx);
    const bob = q.bob, tb = bob + br;
    A(this.body, { transform: `translate(0,${tb})` });
    A(this.head, { transform: `translate(0,${bob + br * 1.15}) rotate(${q.tilt} 0 -104)` });
    const hips = [[-9, -58 + bob], [9, -58 + bob]], sh = [[-23, -97 + tb], [23, -97 + tb]];
    for (let i = 0; i < 2; i++) {
      const f = q.feet[i], r = ik(hips[i][0], hips[i][1], f[0], f[1], 29, 29, q.bendL[i]);
      if (fx) { const mx = (hips[i][0] + r[2]) / 2, my = (hips[i][1] + r[3]) / 2; r[0] = mx + (r[0] - mx) * q.kneeK; r[1] = my + (r[1] - my) * q.kneeK; }
      A(this.legs[i], { points: `${hips[i][0]},${hips[i][1]} ${r[0]},${r[1]} ${r[2]},${r[3]}` });
      A(this.shoes[i], { cx: r[2] + (i ? 3 : -3), cy: r[3] - 2 });
      const hd = q.hands[i], a = ik(sh[i][0], sh[i][1], hd[0], hd[1], 31, 31, q.bendA[i]);
      if (fx) { const mx = (sh[i][0] + a[2]) / 2, my = (sh[i][1] + a[3]) / 2; a[0] = mx + (a[0] - mx) * q.elbowK; a[1] = my + (a[1] - my) * q.elbowK; }
      A(this.arms[i], { points: `${sh[i][0]},${sh[i][1]} ${a[0]},${a[1]} ${a[2]},${a[3]}` });
      A(this.hands[i], { cx: a[2], cy: a[3] });
    }
    const f0 = q.feet[0], f1 = q.feet[1], lift = Math.min(1, -Math.min(f0[1], f1[1], 0) / 25);
    A(this.shadow, { cx: (f0[0] + f1[0]) / 2, rx: 24 + Math.abs(f0[0] - f1[0]) * .45, opacity: fx ? .24 * q.shadow * (1 - lift * .35) : 0 });
    A(this.shadeB, { opacity: fx ? 1 : 0 }); A(this.hairHi, { opacity: fx ? .8 : 0 });
    A(this.face, { display: q.back ? 'none' : 'inline' }); A(this.pocket, { display: q.back ? 'none' : 'inline' });
    A(this.hoodBack, { display: q.back ? 'inline' : 'none' });
    const ry = 7.8 * q.eyeS * (1 - blink);
    A(this.wL, { ry: Math.max(.6, ry), rx: 7.8 * q.eyeS }); A(this.wR, { ry: Math.max(.6, ry), rx: 7.8 * q.eyeS });
    const gx = q.gaze[0] * 3.4, gy = q.gaze[1] * 3.4, pr = 3.3 * q.pupS * (1 - blink * .8);
    A(this.pL, { cx: -9.5 + gx, cy: -128 + gy, r: pr }); A(this.pR, { cx: 9.5 + gx, cy: -128 + gy, r: pr });
    const so = fx && blink < .4 ? .9 : 0;
    A(this.sL, { cx: -10.6 + gx, cy: -129.3 + gy, opacity: so }); A(this.sR, { cx: 8.4 + gx, cy: -129.3 + gy, opacity: so });
    A(this.mouth, { ry: 1.2 + q.mouth * 5, rx: 4.2 - q.mouth * 1.2 });
    [-9.5, 9.5].forEach((ex, i) => {   // sourcils : intérieur relevé (inquiet) ou les deux levés (choc)
      const dir = i ? 1 : -1, bw = q.brow, k = q.eyeS, up = (k - 1) * 8;
      const iy = -139.5 - (bw > 0 ? bw * 2.6 : -bw * 3) - up, oy = -139.5 + (bw > 0 ? bw : bw * 3) - up;
      A(this.brows[i], { d: `M${ex + dir * 4.6 * k},${oy} Q${ex},${(iy + oy) / 2 - 1.2} ${ex - dir * 4 * k},${iy}`, opacity: q.browOp });
    });
    A(this.drop, { opacity: q.sweat });
  }
  setSide(q, blink, br, fx) {
    const tb = q.bob + br, hip = [0, -58 + q.bob], lean = q.lean, sh = [2 + lean * .7, -95 + tb];
    A(this.sBody, { transform: `translate(0,${tb}) rotate(${lean} 0 -58)` });
    A(this.sHead, { transform: `translate(${lean * .8},${q.bob + br * 1.1}) rotate(${q.tilt} 2 -106)` });
    const leg = (pl, ps, f) => { const r = ik(hip[0], hip[1], f[0], f[1], 29, 29, -1);   // genou vers l'avant
      A(pl, { points: `${hip[0]},${hip[1]} ${r[0]},${r[1]} ${r[2]},${r[3]}` });
      const x = r[2], y = r[3]; A(ps, { d: `M${x - 7},${y + 1} q-1,-8 7,-8 q6,0 9,4 q5,1 6,4 q0,2 -2,2 h-18 q-2,0 -2,-2Z`, transform: `rotate(${f[2] || 0} ${x} ${y})` }); };
    leg(this.sLegF, this.sShoeF, q.sFeet[0]); leg(this.sLegN, this.sShoeN, q.sFeet[1]);
    const arm = (pl, ph, hd) => { const a = ik(sh[0], sh[1], hd[0], hd[1], 31, 31, 1); A(pl, { points: `${sh[0]},${sh[1]} ${a[0]},${a[1]} ${a[2]},${a[3]}` }); A(ph, { cx: a[2], cy: a[3] }); };
    arm(this.sArmF, this.sHandF, q.sHands[0]); arm(this.sArmN, this.sHandN, q.sHands[1]); A(this.sArmO, { points: this.sArmN.getAttribute('points') });
    A(this.sEyeW, { ry: Math.max(.6, 7.8 * q.eyeS * (1 - blink)), rx: 5.6 * q.eyeS });
    A(this.sEyeP, { cx: 17.5 + q.gaze[0] * 1.6, cy: -128 + q.gaze[1] * 2.6, r: 3.2 * q.pupS * (1 - blink * .8) });
    const bw = q.brow; A(this.sBrow, { d: `M10,${-139.5 - (bw > 0 ? bw * 2.6 : -bw * 3)} Q15,${-141.5 - Math.abs(bw)} 21,${-139.5 + (bw > 0 ? bw : bw * 3)}`, opacity: q.browOp });
    A(this.sMouth, { ry: 1.2 + q.mouth * 4 });
    A(this.shadow, { cx: (q.sFeet[0][0] + q.sFeet[1][0]) / 2, rx: 22 + Math.abs(q.sFeet[0][0] - q.sFeet[1][0]) * .4, opacity: fx ? .24 * q.shadow : 0 });
  }
}
// ===== marches =====
// walkSide(phase) : marche de profil (pieds posés, genou vers l'avant, bras opposés). À combiner avec view:'side'
// (renvoyé par la fonction) et un déplacement de STRIDE * s unités par radian de phase pour que les pieds ne glissent pas.
// Ex. : fig.set(Object.assign({ x: x0 + STRIDE * .6 * lt * 6, y: 628, s: .6 }, walkSide(lt * 6)))
const STRIDE = 7.6;
function walkSide(ph, amp = 1) {
  const foot = i => { const p = ph + i * Math.PI, sn = Math.sin(p), c = Math.cos(p), sw = Math.sin(Math.PI * clamp((sn + 1) / 2));
    return [12 * amp * sn, c > 0 ? -sw * 7 * amp : 0, c > 0 ? -10 * sw * amp : 0]; };
  const hand = i => { const p = ph + i * Math.PI; return [2 - 13 * amp * Math.sin(p), -41 - Math.abs(Math.sin(p)) * 2]; };
  return { view: 'side', sFeet: [foot(0), foot(1)], sHands: [hand(0), hand(1)], bob: -2 * amp * Math.cos(2 * ph), lean: 3 * amp };
}
// walkFront(phase) : marche vers la caméra ou en s'éloignant (avec back:true) : pieds sur leur ligne, poids qui bascule.
function walkFront(ph, amp = 1) {
  const foot = i => { const p = ph + i * Math.PI; return [(i ? 10 : -10), -Math.max(0, Math.sin(p)) * 6 * amp]; };
  const hand = i => { const p = ph + i * Math.PI; return [(i ? 29 : -29) - (i ? 2 : -2) * Math.max(0, -Math.sin(p)), -38 - 5 * amp * Math.max(0, -Math.sin(p))]; };
  return { feet: [foot(0), foot(1)], hands: [hand(0), hand(1)], bob: -1.8 * amp * Math.cos(2 * ph), rot: 1.4 * amp * Math.sin(ph), tilt: -1.2 * amp * Math.sin(ph) };
}
// walkPose : ANCIENNE marche (effet « canard ») — ne plus l'utiliser.
function walkPose(ph, amp = 1) {
  const f = i => { const p = ph + i * Math.PI; return [(i ? 9 : -9) + Math.cos(p) * 11 * amp, -Math.max(0, Math.sin(p)) * 11 * amp]; };
  const h = i => { const p = ph + (i ? 0 : Math.PI); return [(i ? 33 : -33) + Math.sin(p) * 3, -44 + Math.cos(p) * 7 * amp]; };
  return { feet: [f(0), f(1)], hands: [h(0), h(1)], bob: -Math.abs(Math.sin(ph)) * 2.4 * amp };
}

// ===== éléments de décor réutilisables =====
function lighthouse(parent, o = {}) {
  const g = el('g', {}, parent);
  const hw = y => 45 - 17 * (-y / 300);
  el('polygon', { points: '-45,0 45,0 28,-300 -28,-300', fill: o.white || '#e6dfe0' }, g);
  [[-62, -122], [-182, -242]].forEach(([a, b]) => el('polygon', { points: `${-hw(a)},${a} ${hw(a)},${a} ${hw(b)},${b} ${-hw(b)},${b}`, fill: o.red || '#c42a3a' }, g));
  el('polygon', { points: '8,0 45,0 28,-300 8,-300', fill: 'rgba(10,8,30,.3)' }, g);
  el('rect', { x: -41, y: -313, width: 82, height: 13, fill: '#1c1630' }, g);
  [-36, -18, 0, 18, 36].forEach(x => el('line', { x1: x, y1: -313, x2: x, y2: -326, stroke: '#1c1630', 'stroke-width': 2.2 }, g));
  el('line', { x1: -41, y1: -326, x2: 41, y2: -326, stroke: '#1c1630', 'stroke-width': 2.2 }, g);
  const room = el('rect', { x: -21, y: -355, width: 42, height: 42, fill: o.glass || '#2b2548' }, g);
  el('line', { x1: -7, y1: -355, x2: -7, y2: -313, stroke: '#1c1630', 'stroke-width': 3 }, g);
  el('line', { x1: 7, y1: -355, x2: 7, y2: -313, stroke: '#1c1630', 'stroke-width': 3 }, g);
  el('polygon', { points: '-31,-355 31,-355 0,-392', fill: '#8e1f2c' }, g);
  el('circle', { cx: 0, cy: -395, r: 3.5, fill: '#1c1630' }, g);
  el('path', { d: 'M-11,0 V-28 A11,11 0 0 1 11,-28 V0Z', fill: '#3a2418' }, g);
  el('rect', { x: -3, y: -262, width: 6, height: 14, rx: 3, fill: '#1c1630' }, g);
  el('rect', { x: -3, y: -150, width: 6, height: 14, rx: 3, fill: '#1c1630' }, g);
  const dim = el('g', { opacity: 0 }, g);
  el('polygon', { points: '-45,0 45,0 28,-300 -28,-300', fill: '#0a0818' }, dim);
  el('rect', { x: -41, y: -313, width: 82, height: 13, fill: '#0a0818' }, dim);
  el('polygon', { points: '-31,-355 31,-355 0,-392 0,-355', fill: '#0a0818' }, dim);
  return { g, room, dim };
}
function stars(parent, n, h, seed) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) out.push({ e: el('circle', { cx: r() * 540, cy: r() * h, r: .6 + r() * 1.3, fill: '#fff', opacity: 0 }, parent), ph: r() * 6, b: .35 + r() * .65 });
  return out;
}
function updStars(st, t, a) { st.forEach(s => A(s.e, { opacity: a * s.b * (.65 + .35 * Math.sin(t * 2 + s.ph)) })); }
function waveSet(parent, n, color = 'rgba(190,170,255,.2)') {
  const out = []; for (let i = 0; i < n; i++) out.push(el('path', { fill: 'none', stroke: color, 'stroke-width': 1.4 + i * .35, 'stroke-linecap': 'round' }, parent)); return out;
}
// v3 : pas de 9 au lieu de 18 + courbes lissées (vagues plus douces)
function updWaves(ws, t, y0, y1, amp, speed, x0 = 0, x1 = 540) {
  ws.forEach((p, i) => {
    const k = i / (ws.length - 1), y = lerp(y0, y1, Math.pow(k, 1.5)); let d = '';
    const Y = x => (y + Math.sin(x * .028 + t * speed + i * 1.9) * amp * (.3 + k)).toFixed(1);
    d = 'M' + x0 + ',' + Y(x0);
    for (let x = x0 + 9; x <= x1; x += 9) d += ' L' + x + ',' + Y(x);
    p.setAttribute('d', d);
  });
}
function cloud(parent, x, y, w, c) { const g = el('g', {}, parent); el('ellipse', { cx: 0, cy: 0, rx: w, ry: w * .13, fill: c }, g); el('ellipse', { cx: w * .3, cy: -w * .07, rx: w * .55, ry: w * .1, fill: c }, g); return g; }
function dustField(parent, n, seed, w = 540, h = 960) { const r = rng(seed), o = []; for (let i = 0; i < n; i++) o.push({ e: el('circle', { r: .8 + r() * 1.6, fill: '#fff', opacity: 0 }, parent), x: r() * w, y: r() * h, s: .3 + r(), p: r() * 6 }); return o; }
function updDust(o, t, a, dx = 6, dy = -5) { o.forEach(d => A(d.e, { cx: ((d.x + t * dx * d.s) % 560 + 560) % 560 - 10, cy: ((d.y + t * dy * d.s) % 980 + 980) % 980 - 10, opacity: a * (.25 + .35 * Math.sin(t * 1.3 + d.p) ** 2) })); }
// v3.1 : cône de lumière (volumétrique) sous une lampe, un néon, une fenêtre…
// lightCone(g, x, y, largeurHaut, largeurBas, hauteur, 'r,g,b', opacité) → renvoie le polygone (opacité animable)
function lightCone(parent, x, y, w0, w1, h, rgb = '255,230,170', op = .22) {
  const id = 'cone' + (lightCone.n = (lightCone.n || 0) + 1), gr = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, parent);
  el('stop', { offset: 0, 'stop-color': `rgba(${rgb},1)` }, gr); el('stop', { offset: 1, 'stop-color': `rgba(${rgb},0)` }, gr);
  return el('polygon', { points: `${x - w0 / 2},${y} ${x + w0 / 2},${y} ${x + w1 / 2},${y + h} ${x - w1 / 2},${y + h}`, fill: `url(#${id})`, opacity: op, style: 'mix-blend-mode:screen' }, parent);
}
// flaque de lumière au sol (sous un lampadaire, devant une porte) : ellipse douce en mode « screen »
function lightPool(parent, cx, cy, rx, ry, rgb = '255,200,130', op = .35) {
  const id = 'pool' + (lightPool.n = (lightPool.n || 0) + 1), gr = el('radialGradient', { id }, parent);
  el('stop', { offset: 0, 'stop-color': `rgba(${rgb},1)` }, gr); el('stop', { offset: 1, 'stop-color': `rgba(${rgb},0)` }, gr);
  return el('ellipse', { cx, cy, rx, ry, fill: `url(#${id})`, opacity: op, style: 'mix-blend-mode:screen' }, parent);
}
// zone d'ombre : tout s'assombrit autour d'un point (cx, cy) ; r = rayon de la zone encore visible
function darkness(parent, cx, cy, r, op = .8, x = -200, y = -200, w = 940, h = 1360) {
  const id = 'dk' + (darkness.n = (darkness.n || 0) + 1), gr = el('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx, cy, r }, parent);
  el('stop', { offset: 0, 'stop-color': 'rgba(2,2,4,0)' }, gr); el('stop', { offset: .55, 'stop-color': `rgba(2,2,4,${op * .6})` }, gr); el('stop', { offset: 1, 'stop-color': `rgba(2,2,4,${op})` }, gr);
  return el('rect', { x, y, width: w, height: h, fill: `url(#${id})` }, parent);
}
// usure : taches et coulures sur un mur (x, y, w, h)
function grime(parent, x, y, w, h, n = 10, seed = 1, op = .14) {
  const g = el('g', {}, parent), r = rng(seed);
  for (let i = 0; i < n; i++) { const cx = x + r() * w, cy = y + r() * h, rw = 5 + r() * 22;
    el('ellipse', { cx, cy, rx: rw, ry: rw * (1.2 + r() * 2), fill: '#000', opacity: op * (.4 + r() * .8) }, g);
    if (r() > .6) el('rect', { x: cx - 1, y: cy, width: 2 + r() * 2, height: 20 + r() * 60, fill: '#000', opacity: op * .6 }, g); }
  return g;
}
// v3 : halo de lumière qui « respire » (néon, lampe) — renvoie l'opacité à appliquer
const flickerSoft = (t, base = .85, amp = .08, seed = 0) => base + amp * noise1(t * 6, seed);
