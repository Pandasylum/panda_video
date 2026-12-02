// scenes3d_ep2.js — QUI VIT CHEZ MOI ? · EP2 « Les habitudes » (ouverture = hook flash-forward, 28/11)
const shots = [];
const TM = window.TIMING;
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[Math.min(k, TM[i].words.length - 1)][1];
const DURV = Te(30) + .2;
window.HAND3 = .6;
const T0 = 2.15;                                   // fin du hook, « CE MATIN »
const SLAM = Ts(4) + .25, KNOCK = Ts(20) + .05;
const CFG = {
  handheld: 0, pillT: [2.2, 5.6], pillEp: 'ÉPISODE 2 · QUI VIT CHEZ MOI ?', pillEpCol: '#c08a5e',
  clock: t => { const h = (a, b) => a * 3600 + b * 60;
    if (t < T0) return fmt(h(14, 12) + 8 + Math.floor(t));
    if (t < Ts(11) - .1) return fmt(h(7, 5) + Math.floor(t - T0));
    if (t < Ts(12) - .1) return fmt(h(7, 46) + Math.floor(t - Ts(11)));
    if (t < Ts(15) - .1) return fmt(h(18, 52) + Math.floor(t - Ts(12)));
    if (t < Ts(19) - .1) return fmt(h(14, 12) + Math.floor(t - Ts(15)));
    return fmt(h(18, 58) + Math.floor(t - Ts(19))); },
  btnT: [Ts(27), Ts(28)], pA: [Ts(27), Te(27)], pB: [Ts(28), Te(28)], both: Ts(29), cta: Ts(29) - .1,
  labelA: 'SA CLÉ ?', labelB: 'M’ENFERMER', loop: Te(30) + .12,
  gradeTop: '#5a5048', gradeBottom: '#141a26', fogColor: '170,165,160'
};
const RED = ['caméra', 'clé', 'porte', 'vide', 'trois', 'dormais', 'boîte', 'linge', 'ma', 'silhouette', 'main', 'mur', 'photo', 'maman', 'déchirée', 'frappe', 'amie', 'mienne', 'danger', 'bloque'];
const inR = (t, a, b) => t >= a && t < b;
const isPOV = t => t < T0 || inR(t, Ts(15) - .1, Ts(16) + 1.45) || inR(t, Ts(17) - .05, Ts(19) - .1);
const turnT = t => t < T0 ? t : t - Ts(18) + .25;     // la main qui retourne la caméra (hook et reprise)

const L = lieu3d('quivitchezmoi_appartement', {
  anchors: EP2.anchors,
  ajouts(S, D) {
    EP2.ajouts(S, D);
    const E = D.ep2;
    E.tas.position.set(6.62, .565, 1.55); E.plie.position.set(6.62, .565, 1.55);          // le linge est sur le lit
    D.nora = new Hero3(S, { modele: 'f', rim: .75, nom: 'Nora' });
    const gant = new THREE.MeshStandardMaterial({ color: 0x4a4c56, roughness: .8 });
    const noir = new THREE.MeshBasicMaterial({ color: 0x050506 }), bord = new THREE.MeshBasicMaterial({ color: 0x1b1c22 });
    const hood = new THREE.Mesh(new THREE.SphereGeometry(.31, 28, 20), noir); hood.scale.set(1, 1.08, .96); hood.position.set(0, .03, -.035); E.ombre.head.add(hood);
    const rimH = new THREE.Mesh(new THREE.TorusGeometry(.2, .028, 10, 36), bord); rimH.position.set(0, 0, .245); rimH.scale.y = 1.18; E.ombre.head.add(rimH);
    // main gantée d'ombre devant l'objectif
    const m = D.main = new THREE.Group(); S.add(m);
    const add = (g, x, y, z, rz = 0) => { const o = new THREE.Mesh(g, gant); o.position.set(x, y, z); o.rotation.z = rz; m.add(o); };
    add(new THREE.SphereGeometry(.036, 20, 14), 0, 0, 0);
    [-.03, -.01, .011, .031].forEach((x, i) => add(new THREE.CapsuleGeometry(.0085, .05 + (i === 1 || i === 2 ? .012 : 0), 4, 10), x, .052, 0, -x * 3));
    add(new THREE.CapsuleGeometry(.01, .036, 4, 10), .045, .012, 0, -1.0);
    add(new THREE.CapsuleGeometry(.025, .2, 4, 12), -.01, -.13, 0, .08);
    // téléphone de Nora
    const ph = D.phone = new THREE.Group(); D.nora.arms[1].el.add(ph); ph.position.set(0, -.27, .05); ph.rotation.x = .5;
    box3(S, new THREE.MeshStandardMaterial({ color: 0xe9e4dc, roughness: .4, emissive: 0x2a2724 }), [.085, .16, .012], [0, 0, 0], { r: .01, p: ph });
    box3(S, glow(0x8fb4ff, 1.1), [.072, .14, .002], [0, 0, -.0068], { r: 0, p: ph, cast: false });
    // B : la chaise calée contre la porte
    const ch = D.chaise = new THREE.Group(); ch.position.set(8.93, 0, 3.85); ch.rotation.z = -.2; S.add(ch);
    const bois = matte('#7a5a3e', { m: { roughness: .6 } });
    box3(S, bois, [.4, .05, .42], [0, .5, 0], { p: ch });
    for (const [x, z] of [[-.17, -.18], [-.17, .18], [.17, -.18], [.17, .18]]) box3(S, bois, [.045, .5, .045], [x, .25, z], { p: ch });
    for (const z of [-.18, .18]) box3(S, bois, [.045, .62, .045], [.17, .82, z], { p: ch });
    for (const y of [.86, 1.08]) box3(S, bois, [.035, .08, .4], [.17, y, 0], { p: ch });
    // surbrillance des choix : A orange (la clé de Mme Perrin), B bleu (la porte barricadée)
    D.lumA = pool3(S, [9.45, 1.35, 3.6], 0xff8a2a, 3, 2.4, { bulb: false });
    D.lumB = pool3(S, [8.55, 1.5, 3.65], 0x3a77f5, 4, 2.6, { bulb: false });
    D.lumPov = pool3(S, [2.7, 2.25, 1.5], 0xd8e0ee, 4, 4, { bulb: false });
  },
  etat: (D, t) => {
    const base = { cles: false, tasse: false, mot: false, vapeur: 0 };
    let entree = 0, palier = .45, moment = 'matin', heure = '07:05', extra = {};
    if (inR(t, Ts(2) - .05, SLAM)) entree = .42 * easeOut(prog(t, Ts(2), Ts(2) + .7));
    if (inR(t, SLAM, Ts(5) - .1)) entree = .42 * (1 - easeIn(prog(t, SLAM, SLAM + .16)));
    if (inR(t, Ts(5) - .1, Ts(11) - .1)) entree = 1;
    if (inR(t, Ts(12) - .1, Ts(15) - .1)) { moment = 'nuit'; heure = '18:52'; extra = { plafonnier: .9, chevet: 1, reglette: 1 }; }
    if (t >= Ts(19) - .1) { moment = 'nuit'; heure = '18:58'; extra = { plafonnier: 1, reglette: 1 }; palier = .8;
      if (t >= Ts(21) - .1 && t < Ts(28) - .1) entree = .95 * easeOut(prog(t, Ts(21) - .1, Ts(21) + .6));
      if (inR(t, Ts(28) - .1, Ts(29))) entree = .95 * (1 - easeInOut(prog(t, Ts(28), Ts(28) + 1.3)));
      if (inR(t, Ts(29), Ts(30) - .1)) entree = t < Wd(29, 4) - .05 ? .8 : 0; }
    return Object.assign(base, { moment, heure, entree, palier }, extra);
  },
  anime(D, t) {
    const E = D.ep2;
    const o = { linge: inR(t, Ts(12) - .1, Ts(15) - .1) ? 'plie' : null, boite: { ouv: 0, camRot: 0, photo: false }, perrinPorte: 0 };
    D.nora.root.visible = false; D.main.visible = false; D.phone.visible = false; D.chaise.visible = false; setK(D.lumA, 0); setK(D.lumB, 0); setK(D.lumPov, isPOV(t) || inR(t, Ts(11) - .1, Ts(12) - .1) ? 1 : 0);
    const nora = p => { D.nora.root.visible = true; D.nora.set(Object.assign({ expr: 'inquiet', arms: null }, p)); };
    const per = p => Object.assign({ x: 10.72, z: 2.58, ry: .25, expr: 'neutre' }, p || {});
    const seuil = { x: 9.82, z: 3.85, ry: -1.571, arms: [[-.35, .12, -.9], null] };
    if (isPOV(t)) {
      const loop = t >= CFG.loop + .5, tt = loop ? 0 : t;
      let z = 1.42, x = 1.84;
      if (inR(tt, Ts(15) - .1, Ts(16))) z = lerp(2.15, 1.9, prog(tt, Ts(15) + .5, Ts(16)));
      if (inR(tt, Ts(16), Ts(17) - .05)) z = lerp(1.9, 1.28, easeInOut(prog(tt, Ts(16), Ts(16) + 1.3)));
      const hand = (tt < T0 || tt >= Ts(18) - .1) && !loop ? prog(turnT(tt), .45, 1.25) : 0;
      o.ombre = { x, z: z + (tt < T0 ? .25 * (1 - prog(tt, 0, .9)) : 0), ry: Math.PI, arms: hand > 0 ? [null, [-1.9 * hand, .1, -.35]] : null };
      if (turnT(tt) > 1.75 && (tt < T0 || tt >= Ts(18) - .1)) o.ombre = null;
      if (hand > 0 && turnT(tt) < 1.6) { D.main.visible = true; const k = easeOut(hand); D.main.position.set(lerp(1.7, 1.66, k), lerp(1.33, 1.57, k), lerp(.66, .6, k)); D.main.scale.setScalar(.85); D.main.rotation.y = Math.PI; }
    }
    if (inR(t, T0, Ts(2) - .05)) o.boite.ouv = 0;
    if (inR(t, Ts(2) - .05, Ts(3) - .1)) nora({ x: 7.7, z: 3.78, ry: 1.45, expr: t > Ts(2) + .4 ? 'peur' : 'inquiet' });
    if (inR(t, Ts(3) - .1, Ts(4) - .1)) nora({ x: 7.2, z: 3.85, ry: 1.571, expr: t > Wd(3, 1) ? 'choc' : 'peur' });
    if (inR(t, Ts(5) - .1, Ts(6) - .1)) o.cage = .55 + .35 * (Math.sin(t * 17) > .7 ? 0 : 1);
    if (inR(t, Ts(6) - .1, Ts(9) - .1)) { o.perrinPorte = .38 * easeOut(prog(t, Ts(6) + .4, Ts(6) + 1.8)); o.perrin = per({ expr: 'neutre' }); }
    if (inR(t, Ts(9) - .1, Ts(11) - .1)) { o.perrinPorte = .38; o.perrin = per(); nora({ x: 9.8, z: 3.55, ry: 2.15, expr: t > Ts(10) ? 'peur' : 'inquiet' }); }
    if (inR(t, Ts(11) - .1, Ts(12) - .1)) { o.boite = { ouv: prog(t, Ts(11) + .1, Ts(11) + .9) * (1 - prog(t, Te(11) - .7, Te(11))), camRot: 0, photo: false };
      if (t < Wd(11, 6)) nora({ x: 2.28, z: .98, ry: -2.6, expr: 'neutre', arms: [null, [-1.75, .1, -.5]] }); }
    if (inR(t, Ts(14) - .1, Ts(15) - .1)) { D.phone.visible = true; nora({ x: 6.25, z: 2.45, ry: 1.571, arms: [null, [-.75, -.15, -1.55]], look: [0, .3], gaze: [0, -.6] }); }
    if (inR(t, Ts(16) + 1.45, Ts(17) - .05)) { o.ombre = { x: 1.9, z: .78, ry: Math.PI, arms: [null, [-1.9, .1, -.35]] }; o.boite = { ouv: prog(t, Ts(16) + 1.5, Ts(16) + 2.1), photo: false }; }
    if (inR(t, Ts(19) - .1, Ts(20) - .1)) { o.boite = { ouv: 1, camRot: 1 - prog(t, Ts(19) + .5, Ts(19) + 1.8), photo: t > Ts(19) + 2.2 };
      if (inR(t, Ts(19) + 5.4, Ts(19) + 7.0)) nora({ x: 2.4, z: 1.15, ry: -.15, expr: 'peur', gaze: [0, -.5] }); }
    if (t >= Ts(20) - .1) {
      const A = Ts(27) - .1, B = Ts(28) - .1;
      if (t >= Ts(21) - .1 && t < Ts(28) + .35) o.perrin = per(seuil);
      if (inR(t, Ts(26) - .1, A)) nora({ x: 7.6, z: 3.85, ry: 1.45, expr: 'peur' });
      if (inR(t, A, B)) { const k = easeInOut(prog(t, Ts(27), Ts(27) + 3)); nora({ x: lerp(8.55, 9.05, k), z: 4.0, ry: 1.75 }); setK(D.lumA, easeOut(prog(t, A, A + .4))); }
      if (inR(t, B, Ts(29))) { D.chaise.visible = t > Ts(28) + 1.5; setK(D.lumB, easeOut(prog(t, B, B + .4)));
        if (t < Ts(28) + 1.5) nora({ x: 8.75, z: 3.9, ry: 1.571, arms: [[-1.45, .1, -.15], [-1.45, .1, -.15]] });
        o.boite = { ouv: 1, photo: true }; }
      if (inR(t, Ts(29), Ts(30) - .1)) { const onB = t >= Wd(29, 4) - .05; D.chaise.visible = onB; setK(D.lumA, onB ? 0 : 1); setK(D.lumB, onB ? 1 : 0); }
      if (t >= Ts(30) - .1) { D.chaise.visible = true; setK(D.lumB, .35); }
    }
    // défaut connu du lieu : fonds de fenêtres superposés
    D.fenetres && D.fenetres.forEach(f => { if (/chambre/.test(f.nom) && !f.ciel.material.polygonOffset) { Object.assign(f.ciel.material, { polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 }); f.ciel.material.needsUpdate = true; } });
    // poignée : elle tourne quand « la clé tourne encore » et sur « Parce que… »
    const PE = D.portes.entree.g;
    if (!D.knob) { const orig = PE.children.filter(m => m.isMesh && Math.abs(m.position.y - 1.0) < .002 && Math.abs(m.position.x + .03) < .006);
      const ros = orig.find(m => m.geometry.type === 'CylinderGeometry') || orig[0];
      D.knob = new THREE.Group(); D.knob.position.copy(ros.position); PE.add(D.knob); orig.forEach(m => { const c = m.clone(); c.position.sub(ros.position); D.knob.add(c); }); D.knobOrig = orig; }
    D.knobOrig.forEach(m => m.visible = false);
    const pulse = a => Math.min(easeOut(prog(t, a, a + .14)), 1 - easeInOut(prog(t, a + .4, a + .6)));
    D.knob.rotation.x = -.65 * Math.max(t < Ts(3) ? pulse(Wd(1, 2)) : 0, t >= Ts(30) ? easeOut(prog(t, Ts(30) + .15, Ts(30) + .6)) : 0);
    EP2.anime(D, t, o);
  }
});

// ===================== SURIMPRESSIONS =====================
const svg = (g, tag, at, txt) => { const e = el(tag, at, g); if (txt) e.textContent = txt; return e; };
const rec = g => { const r = el('g', {}, g);
  for (let y = 0; y < 960; y += 6) svg(r, 'rect', { x: 0, y, width: 540, height: 2, fill: '#000', opacity: .22 });
  for (const [x, y, dx, dy] of [[36, 245, 1, 1], [504, 245, -1, 1], [36, 700, 1, -1], [504, 700, -1, -1]]) svg(r, 'path', { d: `M${x},${y + 44 * dy}V${y}H${x + 44 * dx}`, stroke: '#fff', 'stroke-width': 3, fill: 'none', opacity: .8 });
  const dot = svg(r, 'circle', { cx: 68, cy: 278, r: 9, fill: '#e8323a' });
  svg(r, 'text', { x: 86, y: 287, fill: '#fff', 'font-family': 'Oswald, sans-serif', 'font-weight': 700, 'font-size': 26 }, 'REC');
  svg(r, 'text', { x: 478, y: 287, fill: '#fff', 'font-family': 'Oswald, sans-serif', 'font-weight': 600, 'font-size': 26, 'text-anchor': 'end' }, '14:12');
  return (lt, t) => { dot.setAttribute('opacity', (t % 1) < .6 ? 1 : .15); }; };
const matin = g => { const tx = svg(g, 'text', { x: 270, y: 300, fill: '#fff', stroke: '#000', 'stroke-width': 6, 'paint-order': 'stroke', 'font-family': 'Oswald, sans-serif', 'font-weight': 700, 'font-size': 44, 'text-anchor': 'middle', 'letter-spacing': 3 }, 'CE MATIN · 07:05');
  const rw = svg(g, 'text', { x: 270, y: 520, fill: '#f4efe2', 'font-family': 'Oswald, sans-serif', 'font-weight': 700, 'font-size': 90, 'text-anchor': 'middle' }, '◀◀');
  const bars = []; for (let i = 0; i < 10; i++) bars.push(svg(g, 'rect', { x: 0, y: 0, width: 540, height: 8, fill: '#e9e4d8' }));
  return (lt, t) => { tx.setAttribute('opacity', 1 - prog(lt, 1.7, 2.1)); const on = lt < .45; rw.setAttribute('opacity', on ? .9 : 0);
    const R = rng(Math.floor(t * 30) + 7); bars.forEach(b => { b.setAttribute('y', R() * 960); b.setAttribute('height', 3 + R() * 26); b.setAttribute('opacity', on ? .1 + R() * .35 : 0); }); }; };

// ===================== PLANS =====================
const P = (t0, loc, o, extra = {}) => (o.env && !o.over?.name?.startsWith('pov') && (o = Object.assign({}, o, { env: { amb: o.env.amb * 1.45 } })), shots).push(Object.assign({ t0, loc, cam: () => ({ z: 1 }), build: g => L.plan(g, o) }, extra));
const W = new THREE.Vector3();
const push = (a, n, d0, d1, T, lt) => aim(a, n, { dd: lerp(d0, d1, easeInOut(clamp(lt / T))) });
const face = (c, x, z, ry, d, y = 1.27, pitch = .03, off = 0) => aim(c, [x, y, z], d, ry + off, pitch);
// caméra cachée : regarde la pièce, puis se tourne vers le mur quand la main la retourne
const povCam = (c, lt, t) => { const tt = t >= CFG.loop + .5 ? 0 : t;
  const k = (tt < T0 || tt >= Ts(18) - .1) ? easeInOut(prog(turnT(tt), 1.2, 1.85)) : 0, th = .12 + 2.75 * k, eye = [1.62, 1.69, .31];
  look(c, eye, [eye[0] + Math.sin(th), eye[1] - .32 + .22 * k, eye[2] + Math.cos(th)]); };
const tvDefs = () => { if (document.getElementById('tvf')) return; const d = document.querySelector('#scene defs');
  const f = el('filter', { id: 'tvf', x: '-5%', y: '-5%', width: '110%', height: '110%', 'color-interpolation-filters': 'sRGB' }, d);
  el('feColorMatrix', { type: 'saturate', values: '0.08' }, f);
  el('feColorMatrix', { type: 'matrix', values: '1.22 0 0 0 .07  0 1.15 0 0 .055  0 0 .98 0 .035  0 0 0 1 0' }, f); };
const pov = g => { const base = rec(g), tv = el('g', {}, g); tvDefs();
  const bars = []; for (let i = 0; i < 7; i++) bars.push(svg(tv, 'rect', { x: 0, y: 0, width: 540, height: 4, fill: '#e9e4d8' }));
  svg(tv, 'rect', { x: 92, y: 322, width: 356, height: 52, fill: '#000', opacity: .78 });
  const tx = svg(tv, 'text', { x: 270, y: 358, fill: '#f4efe2', 'font-family': 'Oswald, sans-serif', 'font-weight': 700, 'font-size': 29, 'text-anchor': 'middle', 'letter-spacing': 2 }, '▶▶ CE QUI VA SE PASSER');
  return (lt, t) => { base(lt, t); const hook = t < T0 || t >= CFG.loop; tv.style.display = hook ? 'inline' : 'none';
    const img = g.firstElementChild; if (hook) img.setAttribute('filter', 'url(#tvf)'); else img.removeAttribute('filter');
    const R = rng(Math.floor(t * 15) + 3), fort = (t > T0 - .4 && t < T0) || t < .2;
    bars.forEach((b, i) => { b.setAttribute('y', R() * 960); b.setAttribute('height', fort ? 6 + R() * 34 : 1 + R() * 4); b.setAttribute('opacity', fort ? .15 + R() * .4 : i < 3 ? .12 + R() * .15 : 0); });
    tx.setAttribute('opacity', (t % .8) < .66 ? 1 : .55); }; };
const POV = { fov: 68, env: { amb: 3.2 }, life: true, cam: povCam, over: pov };

P(0, 'CAMÉRA CACHÉE', POV, { tr: 'cut' });
// la clé tourne : la porte et sa poignée
P(T0, 'ENTRÉE', { env: { amb: 1.5 }, over: matin, cam: (c, lt) => aimK(c, [9.28, 1.08, 3.95, 1.9 - .6 * smooth(clamp(lt / 2.1)), -1.8, .06]) }, { tr: 'dip', trDur: .16 });
P(Ts(2) - .05, 'ENTRÉE', { env: { amb: 1.5 }, cam: (c, lt, t) => aim(c, 'entree.ouverte', { d: 2.9 - .55 * easeOut(clamp(lt / .5)), j: shake3(t, [Ts(2)], .03) }) }, { tr: 'cut' });
P(Ts(3) - .1, 'ENTRÉE', { env: { amb: 1.7 }, cam: (c, lt) => face(c, 7.2, 3.85, 1.571, 1.65 - .35 * easeOut(clamp(lt / 1.6)), 1.18, .02, .2) }, { tr: 'cut' });
P(Ts(4) - .1, 'ENTRÉE', { env: { amb: 1.5 }, cam: (c, lt, t) => aim(c, 'entree.porte', { dd: -.2, j: shake3(t, [SLAM + .16], .05) }) }, { tr: 'cut' });
P(Ts(5) - .1, 'PALIER', { env: { amb: 1.4 }, cam: (c, lt) => aim(c, 'palier.depuis_porte', { dd: -.45 * easeInOut(clamp(lt / 1.7)) }) });
P(Ts(6) - .1, 'PALIER', { env: { amb: 1.3 }, cam: (c, lt) => push(c, 'palier.perrin', .15, -.4, 3.2, lt) });
P(Ts(7) - .1, 'PALIER', { env: { amb: 1.5 }, cam: (c, lt) => push(c, 'perrin.visage', .15, -.2, 4.1, lt) });
P(Ts(9) - .1, 'PALIER', { env: { amb: 1.6 }, cam: (c, lt) => face(c, 9.8, 3.55, 2.15, 1.25 - .3 * easeIn(clamp(lt / 2.6)), 1.22, .04, .12) }, { trDur: .3 });
// la mini-caméra dans la boîte
P(Ts(11) - .1, 'CUISINE', { env: { amb: 1.7 }, cam: (c, lt) => aim(c, [2.0, 1.45, .3], 1.85 - .25 * clamp(lt / 2.4), .38, .1) }, { tr: 'dip', trDur: .18 });
P(Wd(11, 6) - .1, 'CUISINE', { env: { amb: 1.8 }, cam: (c, lt) => aim(c, [1.83, 1.64, .14], .62 - .12 * clamp(lt / 2.2), .3, .78) });
// le soir : le linge plié sur le lit
P(Ts(12) - .1, 'CHAMBRE', { env: { amb: 1.8 }, cam: (c, lt) => aim(c, [6.62, .66, 1.55], 1.65 - .45 * easeInOut(clamp(lt / 4.6)), .42, .55) }, { tr: 'dip', trDur: .2 });
P(Ts(13) - .1, 'CHAMBRE', { env: { amb: 1.9 }, cam: (c, lt) => aim(c, [6.62, .68, 1.55], .8 - .14 * clamp(lt / 1.5), .05, .7) }, { tr: 'cut' });
P(Ts(14) - .1, 'CHAMBRE', { env: { amb: 1.8 }, cam: (c, lt) => face(c, 6.25, 2.45, 1.571, 1.75 - .25 * clamp(lt / 1.6), .95, .22, -.22) });
// la vidéo de 14 h 12
P(Ts(15) - .1, 'CAMÉRA CACHÉE', POV, { tr: 'dip', trDur: .14 });
P(Ts(16) + 1.45, 'CUISINE', { env: { amb: 1.7 }, cam: (c, lt) => aim(c, [1.95, 1.45, .45], 1.75 - .2 * lt, .75, .12) }, { tr: 'cut' });
P(Ts(17) - .05, 'CAMÉRA CACHÉE', POV, { tr: 'cut' });
// la photo
P(Ts(19) - .1, 'CUISINE', { env: { amb: 1.8 }, cam: (c, lt) => push(c, 'boite.dedans', .1, -.04, 2.4, lt) }, { tr: 'dip', trDur: .16 });
P(Ts(19) + 2.5, 'CUISINE', { env: { amb: 1.7 }, cam: (c, lt) => push(c, 'boite.photo', .13, .04, 2.9, lt) });
P(Ts(19) + 5.4, 'CUISINE', { env: { amb: 1.7 }, cam: (c, lt) => face(c, 2.4, 1.15, -.15, 1.2 - .3 * clamp(lt / 1.6)) });
P(Ts(19) + 7.0, 'CUISINE', { env: { amb: 1.7 }, cam: (c, lt) => push(c, 'boite.photo', .05, -.035, 1.9, lt) });
// on frappe
P(Ts(20) - .1, 'ENTRÉE', { env: { amb: 1.3 }, cam: (c, lt, t) => aim(c, 'entree.porte', { dd: -.35 * clamp(lt / 1.1), j: shake3(t, [KNOCK, KNOCK + .28, KNOCK + .56], .025) }) }, { tr: 'cut' });
P(Ts(21) - .1, 'ENTRÉE', { env: { amb: 1.5 }, cam: (c, lt) => aim(c, [9.7, 1.15, 3.85], 2.3 - .35 * clamp(lt / 1.2), -1.62, .06) });
P(Ts(22) - .1, 'PALIER', { env: { amb: 1.5 }, cam: (c, lt) => face(c, 9.82, 3.85, -1.571, 1.35 - .35 * easeInOut(clamp(lt / 3.6)), 1.3, .02, .12) });
P(Ts(24) - .1, 'PALIER', { env: { amb: 1.7 }, cam: (c, lt, t, D) => { D.ep2.perrin.tr.getWorldPosition(W); aim(c, [W.x, W.y - .03, W.z], .62 - .2 * clamp(lt / 2.2), -1.2, .12); } });
P(Ts(25) - .1, 'PALIER', { env: { amb: 1.8 }, cam: (c, lt, t, D) => { D.ep2.perrin.tr.getWorldPosition(W);
  D.ep2.cleNora.visible = true; D.ep2.cleNora.position.set(W.x - .03, W.y + .01, W.z + .09); aim(c, [W.x, W.y - .04, W.z + .045], .5 - .1 * clamp(lt / 2), -1.45, .08); } }, { tr: 'cut' });
P(Ts(26) - .1, 'ENTRÉE', { env: { amb: 1.7 }, cam: (c, lt) => face(c, 7.6, 3.85, 1.45, 1.4 - .2 * clamp(lt / 1.2), 1.22, .03, .15) });
// A : la questionner
P(Ts(27) - .1, 'ENTRÉE', { env: { amb: 1.2 }, cam: (c, lt) => aim(c, [9.5, 1.1, 3.88], 2.35 - .5 * easeInOut(clamp(lt / 5.6)), -1.78, .08) });
// B : se barricader, puis la photo pour seul indice
P(Ts(28) - .1, 'ENTRÉE', { env: { amb: 1.2 }, cam: (c, lt) => aim(c, [9.1, .95, 3.85], 2.4 - .4 * easeInOut(clamp(lt / 4.2)), -1.85, .14) });
P(Ts(28) + 4.4, 'CUISINE', { env: { amb: 1.6 }, cam: (c, lt) => push(c, 'boite.photo', .12, .02, 2.3, lt) });
// écran de décision : A puis B, puis la poignée bouge
P(Ts(29) - .1, 'ENTRÉE', { env: { amb: 1.3 }, cam: (c, lt, t) => aimK(c, camKeys(t, [[0, [9.5, 1.1, 3.88, 2.0, -1.75, .08]], [Wd(29, 4) - .05, [9.1, .98, 3.85, 2.2, -1.85, .12]]], .35)) });
P(Ts(30) - .1, 'ENTRÉE', { env: { amb: 1.2 }, cam: (c, lt) => aimK(c, [9.2, 1.02, 3.9, 1.75 - .55 * easeOut(clamp(lt / 1.2)), -1.85, .08]) }, { trDur: .3 });
// (boucle : fondu automatique vers le plan 0)
