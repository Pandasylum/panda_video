// One-shot « La cour » — décor unique construit une fois, partagé par tous les plans (les plans ne déplacent que la caméra).
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end;
const DURV = Te(45) + .2;
const CFG = {
  clockBase: 18 * 3600 + 40 * 60, pill: false, btnT: [1e9, 1e9], pA: [1e9, 1e9], pB: [1e9, 1e9], both: 1e9, labelA: '', labelB: '',
  loop: Te(45) + .7, handheld: 0, gradeTop: '#4c4a6a', gradeBottom: '#141a2a', fogColor: '170,170,205', fog: .22,
  tint: t => t > Ts(38) && t < Te(38) ? .35 * (t - Ts(38)) / 4 : 0,
  flashAt: [Te(38) + .02]
};
window.HAND3 = .7;
const RED = ['tricher', 'jamais', 'seule', 'sec', 'viens', 'jouer', 'restes', 'peintes', 'rien', 'sifflet', 'surveillant', 'cloche', 'franc', 'jacques', 'désobéis-moi', 'désobéir', 'personne', 'sifflet', 'quatre', 'gagnant'];
const T3 = THREE;
const EV = { gate: Ts(3) + 1.55, whistle: Ts(16) + .75, stop: Ts(19) + 1.0, ring: Ts(38), gone: Te(38), open: Ts(40) + .15, run: Ts(41) + .9 };

// ---------- textures ----------
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };
const CHALK = '"Segoe Print","Comic Sans MS","Comic Neue",cursive';
const writeFit = (x, s, cx, cy, maxW, px, col) => { x.font = `700 ${px}px ${CHALK}`; const w = x.measureText(s).width; if (w > maxW) x.font = `700 ${Math.floor(px * maxW / w)}px ${CHALK}`; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
const textPlane = (S, lines, [w, h], pos, o = {}) => {
  const W = 1024, H = Math.round(1024 * h / w);
  const tex = ctex(W, H, x => { if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, W, H); } lines.forEach((l, i) => writeFit(x, l, W / 2, H * (i + .5) / lines.length, W * .92, H / lines.length * .72, o.col || '#eef0f4')); });
  const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: !!o.bg, color: o.dim ?? 0xdddddd }));
  m.position.set(...pos); if (o.flat) m.rotation.x = -Math.PI / 2; if (o.ry) m.rotation.y = o.ry; S.add(m); return m;
};
const kidTex = k => ctex(256, 512, x => {
  x.filter = 'blur(2px)'; x.fillStyle = x.strokeStyle = 'rgba(6,5,10,.93)'; x.lineCap = 'round';
  x.beginPath(); x.arc(128, 120, 50, 0, 7); x.fill();
  x.beginPath(); x.moveTo(98, 172); x.lineTo(158, 172); x.lineTo(k % 2 ? 182 : 164, 340); x.lineTo(k % 2 ? 74 : 92, 340); x.fill();
  x.lineWidth = 26; x.beginPath(); x.moveTo(108, 330); x.lineTo(98, 488); x.moveTo(150, 330); x.lineTo(162, 488); x.stroke();
  const s = k % 3 ? 1 : -1; x.lineWidth = 22; x.beginPath(); x.moveTo(128 + 28 * s, 190); x.lineTo(128 + 80 * s, 120); x.lineTo(128 + 76 * s, 45); x.moveTo(128 - 28 * s, 190); x.lineTo(128 - 66 * s, 300); x.stroke();
});

// ---------- décor ----------
const S = new T3.Scene(); S.background = new T3.Color(0x2a2440); S.fog = new T3.FogExp2(0x1b1a2e, .028);
const amb = new T3.HemisphereLight(0x8e8cc0, 0x2a2018, 1.25); S.add(amb);
const sun = new T3.DirectionalLight(0xffb27a, 1.1); sun.position.set(-6, 7, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11 }); sun.shadow.bias = -.002; S.add(sun);
const ground = matte('#ffffff', { map: grimeTex('#55525c', 3, [3, 4], 1.4) });
box3(S, ground, [16, .2, 24], [0, -.1, 0], { r: 0 });
const brick = matte('#ffffff', { map: grimeTex('#7a5a52', 7, [3, 1], 1.5) }), plaster = matte('#ffffff', { map: grimeTex('#8a8478', 11, [2, 2], 1.2) });
const dark = matte('#17151c'), iron = matte('#22232b', { m: { metalness: .45, roughness: .55 } });
box3(S, plaster, [12, 4.4, .3], [0, 2.2, -8.15], { r: 0 }); box3(S, dark, [12.2, .16, .4], [0, 4.47, -8.15]);
const winLights = [];
[-1, 1].forEach(sd => {
  box3(S, brick, [.3, 6, 13], [sd * 5.65, 3, -1.5], { r: 0 }); box3(S, dark, [.5, .2, 13.2], [sd * 5.6, 6.1, -1.5]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const z = -6 + i * 3, y = 1.8 + j * 2.4;
    box3(S, dark, [.08, 1.35, 1.15], [sd * 5.48, y, z]); const lit = sd < 0 && i === 1 && j === 1;
    const g = new T3.Mesh(new T3.PlaneGeometry(.95, 1.15), new T3.MeshBasicMaterial({ color: lit ? 0xd9a45a : 0x1a2440 })); g.position.set(sd * 5.43, y, z); g.rotation.y = -sd * Math.PI / 2; S.add(g); if (lit) winLights.push(g);
    box3(S, plaster, [.1, .06, 1.1], [sd * 5.4, y, z], { cast: false }); box3(S, plaster, [.1, 1.15, .05], [sd * 5.4, y, z], { cast: false });
  }
});
// muret et piliers de la grille (z = 5)
[-1, 1].forEach(sd => { box3(S, brick, [3.9, 2.6, .35], [sd * 3.6, 1.3, 5], { r: 0 }); box3(S, plaster, [.45, 3.1, .5], [sd * 1.5, 1.55, 5]); box3(S, dark, [.55, .14, .6], [sd * 1.5, 3.16, 5]); });
// grille à deux battants (gonds sur les piliers, serrure au centre)
const leaves = [-1, 1].map(sd => {
  const g = new T3.Group(); g.position.set(sd * 1.27, 0, 5); S.add(g);
  for (let i = 0; i < 8; i++) { const x = -sd * (.04 + i * .17); cyl3(S, iron, [.022, .022, 2.45, 8], [x, 1.28, 0], { p: g }); cyl3(S, iron, [0, .045, .16, 8], [x, 2.58, 0], { p: g }); }
  [.18, 1.05, 2.25].forEach(y => box3(S, iron, [1.27, .07, .06], [-sd * .635, y, 0], { p: g }));
  return { g, sd };
});
const lock = box3(S, iron, [.22, .3, .12], [0, 1.05, 4.94]);
const latch = box3(S, matte('#9a7a3a', { m: { metalness: .5 } }), [.05, .09, .02], [0, 1.03, 4.87]);
const lockNote = textPlane(S, ['PAS AVANT LA FIN', 'DE LA PARTIE'], [.62, .34], [0, 1.4, 4.86], { bg: '#d8cfb8', col: '#1c1a18', ry: Math.PI });
// quatrième ligne : écriteau à la craie sur la grille
const line4 = textPlane(S, ['4. LE GAGNANT', 'SURVEILLE LA COUR'], [1.15, .6], [-.45, 1.65, 5.08], { bg: '#14151b', dim: 0xffffff });
// cloche de l'école sur le mur du fond
const bronze = matte('#a9803f', { m: { metalness: .55, roughness: .45, emissive: new T3.Color(0x2a1c08) } });
const bellGeo = new T3.LatheGeometry([[0, .34], [.09, .33], [.14, .26], [.15, .1], [.19, 0], [.26, -.09], [.245, -.1]].map(p => new T3.Vector2(p[0], p[1])), 28);
bronze.side = T3.DoubleSide;
const mkBell = (p, sc) => { const g = new T3.Group(); const m = new T3.Mesh(bellGeo, bronze); m.castShadow = true; m.position.y = -.34; g.add(m); const c = new T3.Mesh(new T3.SphereGeometry(.05, 10, 8), dark); c.position.y = -.44; g.add(c); g.scale.setScalar(sc); p.add(g); return g; };
box3(S, iron, [1.1, .1, .5], [0, 4.0, -7.8]); [-.45, .45].forEach(x => box3(S, iron, [.07, .5, .07], [x, 4.25, -7.7]));
const schoolBell = mkBell(S, 1.5); schoolBell.position.set(0, 3.95, -7.6);
// marelle et trois règles à la craie
const marelle = ctex(512, 1024, x => { x.strokeStyle = 'rgba(235,238,245,.85)'; x.lineWidth = 9; const sq = (a, b, n) => { x.strokeRect(a, b, 140, 140); writeFit(x, String(n), a + 70, b + 70, 100, 70, 'rgba(235,238,245,.85)'); };
  sq(186, 860, 1); sq(186, 720, 2); sq(186, 580, 3); sq(116, 440, 4); sq(256, 440, 5); sq(186, 300, 6); sq(116, 160, 7); sq(256, 160, 8); x.beginPath(); x.arc(256, 158, 140, Math.PI, 0); x.stroke(); });
const mp = new T3.Mesh(new T3.PlaneGeometry(1.7, 3.4), new T3.MeshBasicMaterial({ map: marelle, transparent: true, depthWrite: false, color: 0xbbbbbb })); mp.rotation.x = -Math.PI / 2; mp.position.set(0, .006, -.9); S.add(mp);
const rules = [['1. TU CHOISIS', 'LE JEU'], ['2. LE SURVEILLANT', 'JOUE FRANC JEU'], ['3. S’IL PERD, IL PART', 'SI TU PERDS, TU RESTES']].map((l, i) => textPlane(S, l, [1.9, .62], [0, .01 + i * .001, 1.15 + i * .72], { flat: true, dim: 0xcccccc }));
// ombres d'enfants sur le mur du fond
const kids = [...Array(7)].map((_, i) => { const m = new T3.Mesh(new T3.PlaneGeometry(.75, 1.5), new T3.MeshBasicMaterial({ map: kidTex(i), transparent: true, depthWrite: false }));
  const x = -3.3 + i * 1.1, h = .85 + .15 * ((i * 7) % 3) / 2; m.scale.setScalar(h); m.position.set(x, .75 * h, -7.97 + i * .001); m.userData = { x, y: .75 * h, h }; S.add(m); return m; });
// lampadaires et arbre mort
const lamps = [[-4.6, -5.5], [4.6, 1.5]].map(([x, z]) => { cyl3(S, iron, [.05, .08, 3.3], [x, 1.65, z]); return pool3(S, [x * .92, 3.3, z], 0xffc884, 16, 8, { bulbR: .12 }); });
pool3(S, [0, 2.6, -6.2], 0xaab8ff, 7, 5, { bulb: false });
const gateLight = pool3(S, [0, 2.9, 3.6], 0xb8c4ff, 5, 4.5, { bulb: false });
cyl3(S, dark, [.1, .22, 3, 7], [4.2, 1.5, -5.6]); [[.6, 3.1, -.8], [-.5, 3.4, .7], [.2, 3.8, -.2]].forEach(([x, y, r]) => { const b = cyl3(S, dark, [.02, .07, 1.5, 6], [4.2 + x * .6, y, -5.6]); b.rotation.z = r; });
// ciel : quelques toits
for (let i = 0; i < 9; i++) box3(S, matte('#15121f'), [2.2, 3 + (i * 37 % 5), .4], [-9 + i * 2.3, 2, -14], { cast: false });

// ---------- personnages ----------
const hero = new Hero3(S, { rim: .45, nom: 'héros', contact: .55 });
const note = textPlane(S, ['Récré ce soir.', 'Viens jouer.'], [.46, .3], [0, -5, 0], { bg: '#d8cfb8', col: '#1c1a18', dim: 0xffffff });
// le Surveillant : long, maigre, une cloche en guise de tête
const surv = new T3.Group(); S.add(surv);
const coat = matte('#2c2933', { m: { emissive: new T3.Color(0x0c0a12) } }), glove = matte('#b9b2a4');
const cap = (m, r, l, p, pos) => { const e = new T3.Mesh(new T3.CapsuleGeometry(r, l, 6, 14), m); e.position.set(...pos); e.castShadow = true; p.add(e); return e; };
const sLegs = [-1, 1].map(sd => { const g = new T3.Group(); g.position.set(.11 * sd, 1.25, 0); surv.add(g); cap(coat, .06, 1.12, g, [0, -.62, 0]); box3(S, dark, [.13, .08, .3], [0, -1.22, .07], { p: g }); return g; });
cyl3(S, coat, [.16, .27, 1.05, 16], [0, 1.65, 0], { p: surv });
[0, 1, 2, 3].forEach(i => { const b = new T3.Mesh(new T3.SphereGeometry(.022, 8, 6), bronze); b.position.set(0, 1.45 + i * .17, .24 - i * .028); surv.add(b); });
const sArms = [-1, 1].map(sd => { const g = new T3.Group(); g.position.set(.2 * sd, 2.08, 0); surv.add(g); cap(coat, .045, 1.05, g, [0, -.55, 0]); const h = new T3.Mesh(new T3.SphereGeometry(.07, 12, 8), glove); h.position.y = -1.18; g.add(h); g.rotation.z = .1 * sd; return g; });
cyl3(S, coat, [.05, .06, .18, 10], [0, 2.26, 0], { p: surv });
const sHead = new T3.Group(); sHead.position.y = 2.82; surv.add(sHead); mkBell(sHead, 1.45);

// sifflet trouvé dans la poche
const whistle = new T3.Group(); S.add(whistle); const steel = matte('#c9c7c1', { m: { metalness: .5, roughness: .35, emissive: new T3.Color(0x22242a) } });
const wb = cyl3(S, steel, [.05, .05, .06, 18], [0, 0, 0], { p: whistle }); wb.rotation.x = Math.PI / 2; box3(S, steel, [.11, .045, .055], [.07, .025, 0], { p: whistle });
const wr = new T3.Mesh(new T3.TorusGeometry(.028, .006, 8, 18), steel); wr.position.set(-.062, .02, 0); whistle.add(wr); whistle.scale.setScalar(1.5);

// ---------- état au temps global ----------
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function state(t) {
  // grille : ouverte à l'entrée, claque, puis s'ouvre à la fin
  const op = t > Ts(44) - .3 ? 0 : t < EV.gate ? 1 : t < EV.open ? 1 - easeIn(prog(t, EV.gate, EV.gate + .22)) : easeInOut(prog(t, EV.open, EV.open + .8));
  const rattle = t > Ts(14) + .8 && t < Ts(15) ? Math.sin(t * 38) * .012 : 0;
  leaves.forEach(l => l.g.rotation.y = -l.sd * op * 1.35 + rattle * l.sd);   // les battants s'ouvrent vers la rue
  lock.visible = latch.visible = op < .02;
  lockNote.visible = t > Ts(14) + 1 && t < EV.open; line4.visible = t > Ts(44) - .3;
  // cloche de l'école
  const ringing = t < Ts(3) + 1 || (t > EV.ring && t < EV.gone);
  schoolBell.rotation.z = ringing ? Math.sin(t * (t > EV.ring ? 19 : 8)) * (t > EV.ring ? .75 : .45) : Math.sin(t * 1.3) * .03;
  // héros
  let H = { x: 0, z: 3.2, ry: Math.PI, expr: 'neutre', look: [0, 0], gaze: [0, 0], arms: null, walk: null };
  const walkTo = (a, b, p0, p1) => { const k = prog(t, a, b), d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); H.x = lerp(p0[0], p1[0], k); H.z = lerp(p0[1], p1[1], k); if (k > 0 && k < 1) { H.walk = d * k / (STRIDE3 * .9); H.amp = .9; } };
  if (t < Ts(3)) { H.z = 6.6; }
  else if (t < Ts(4)) { walkTo(Ts(3), EV.gate - .05, [0, 6.6], [0, 4.0]); H.expr = t > EV.gate ? 'surprise' : 'neutre'; if (t > EV.gate + .15) H.ry = lerp(Math.PI, Math.PI * 1.7, easeOut(prog(t, EV.gate + .15, EV.gate + .5))); }
  else if (t < Ts(6)) { H.z = 4.0; H.ry = Math.PI; H.arms = [null, [-1.0, .05, -1.0]]; H.look = [0, .35]; H.expr = 'inquiet'; }
  else if (t < Ts(11)) { walkTo(Ts(6), Ts(8), [0, 4.0], [.05, 3.45]); if (t >= Ts(8)) { H.z = 3.45; H.x = .05; } H.look = [0, .45]; H.expr = 'inquiet'; }
  else if (t < Ts(14)) { H.z = 1.0; H.x = .2; H.expr = t > Ts(13) ? 'effroi' : 'inquiet'; H.look = [0, -.12]; }
  else if (t < Ts(16)) { walkTo(Ts(14), Ts(14) + .8, [0, 2.6], [0, 4.5]); H.ry = 0; if (t > Ts(14) + .8) { H.x = 0; H.z = 4.5; const s = Math.sin(t * 17); H.arms = t < Ts(15) ? [[-1.35 + .18 * s, .1, -.35], [-1.35 + .18 * s, .1, -.35]] : null; } H.expr = 'peur'; }
  else if (t < Ts(24)) { H.z = 2.0; H.ry = lerp(0, Math.PI, easeOut(prog(t, EV.whistle - .05, EV.whistle + .3))); H.expr = t < Ts(20) ? 'peur' : t < Ts(21) ? 'inquiet' : 'neutre'; if (t > Ts(21)) { H.look = [0, t < Ts(22) ? .4 : -.15]; } }
  else if (t < Ts(40)) { walkTo(Ts(24), Ts(24) + .8, [0, 2.0], [0, 1.45]); if (t >= Ts(24) + .8) H.z = 1.45; H.look = [0, -.22]; H.expr = t > EV.ring && t < EV.gone ? 'peur' : t > Ts(33) && t < Ts(34) ? 'inquiet' : 'neutre';
    if (t > Ts(26) && t < Te(26)) H.arms = [null, [-.9, .1, -1.5]];
    if (t > EV.ring + 1.6 && t < EV.gone) { H.arms = [[-2.2, .35, -1.4], [-2.2, .35, -1.4]]; H.blink = 1; } if (t > EV.gone) H.look = [0, 0]; }
  else if (t < Ts(42)) { H.z = 1.45; H.ry = t < Ts(41) ? 0 : lerp(0, Math.PI * .75, easeInOut(prog(t, Ts(41), Ts(41) + .7))); H.expr = 'surprise'; }
  else if (t < Ts(43)) { walkTo(Ts(42), Te(42) + .3, [0, 3.0], [0, 4.4]); H.ry = 0; }
  else if (t < Ts(44)) { H.z = 5.9; H.ry = Math.PI; H.arms = [null, [-1.15, .05, -1.1]]; H.look = [0, .35]; H.expr = 'inquiet'; }
  else { H.z = 5.85; H.x = .55; H.ry = -.35; H.look = [-.3, 0]; H.expr = t > Ts(45) + 1 ? 'peur' : 'inquiet'; }
  H.mouth = ((t > Ts(25) && t < Te(26)) || [29, 31, 34].some(i => t > Ts(i) && t < Te(i))) ? (ENV[Math.round(t * 30)] || 0) * .6 : undefined;
  if (H.amp == null) H.amp = 1; hero.set(H);
  // plans de lecture : vue subjective, le héros ne masque pas le texte
  const lit5 = t >= Ts(5) - .08 && t < Ts(6) - .08;
  hero.root.visible = !(lit5 || (t >= Ts(8) - .08 && t < Ts(11) - .06) || (t >= Ts(15) - .06 && t < Ts(16) - .08));
  // objet en main : le mot, puis le sifflet
  note.visible = t > Ts(4) && t < Te(5) + .2; note.position.set(H.x - .12, 1.0, H.z - .42); note.rotation.set(lit5 ? -.25 : .25, 0, 0);
  whistle.visible = t > Ts(43) - .1 && t < Ts(44); whistle.position.set(H.x - .12, 1.0, H.z - .42); whistle.rotation.set(0, Math.PI, .2);
  // ombres des enfants : immobiles, puis courent vers la rue
  kids.forEach((m, i) => { const u = m.userData, a = EV.run + i * .28, k = easeIn(prog(t, a, a + 2.4));
    m.position.set(lerp(u.x, 0, k), u.y + (k > 0 && k < 1 ? Math.abs(Math.sin((t - a) * 11)) * .14 : 0), lerp(-7.97 + i * .001, 6.8, k));
    m.rotation.z = k > 0 && k < 1 ? -.1 + Math.sin((t - a) * 11) * .08 : 0; m.visible = k < 1 && t < Ts(42); });
  // le Surveillant
  const SV = t > EV.whistle - .05 && t < EV.gone; surv.visible = SV;
  const k = prog(t, Ts(17), EV.stop), sz = lerp(-6.4, -.55, k); surv.position.set(0, k > 0 && k < 1 ? Math.abs(Math.sin(k * 20)) * .05 : 0, sz);
  const w = k > 0 && k < 1 ? Math.sin(k * 20) : 0; sLegs.forEach((l, i) => l.rotation.x = w * .32 * (i ? -1 : 1)); sArms.forEach((a, i) => a.rotation.x = -w * .22 * (i ? -1 : 1));
  const tilt = steps(t, [[0, [0, 0]], [Ts(27) + .2, [.42, 0]], [Ts(29), [0, 0]], [Ts(36), [.3, 0]], [Ts(36) + .8, [-.3, 0]], [Ts(37), [0, 0]]], .3)[0];
  const hit = [EV.stop, Ts(18) + .6, Ts(28) + .6].reduce((s, a) => s + (t > a && t < a + 1.2 ? Math.sin((t - a) * 14) * .35 * (1 - (t - a) / 1.2) : 0), 0);
  const frz = t > Ts(32) && t < Ts(34);
  sHead.rotation.z = frz ? 0 : tilt + hit + (t > EV.ring ? Math.sin(t * 23) * .65 : 0) + (k > 0 && k < 1 ? Math.sin(k * 20) * .2 : 0);
  if (t > Ts(30) - .2 && t < Ts(34)) surv.scale.y = lerp(.95, 1.04, easeOutBack(prog(t, Ts(30) - .1, Ts(30) + .35))); else surv.scale.y = .98;
  // lumières
  lamps.forEach((l, i) => setK(l, t > Ts(2) + 2 && t < Ts(2) + 2.4 && Math.sin(t * 80) > 0 ? .25 : (t > EV.ring && t < EV.gone ? dying(t, i, .55) : 1)));
  const dawn = easeInOut(prog(t, EV.gone, EV.gone + 2)); sun.intensity = 1.1 + dawn * .8; amb.intensity = 1.25 + dawn * .25;
}

// ---------- plans ----------
// K(cible, distance, angle, hauteur) ; chaque plan va d'une clé a vers une clé b
const K = (x, y, z, d, yaw = 0, pitch = .08) => [x, y, z, d, yaw, pitch];
const P = (t0, a, b, o = {}) => shots.push({ t0, loc: 'COUR DE L’ÉCOLE', tr: o.tr || 'cut', trDur: o.trDur, cam: () => ({ z: 1 }), build: g => {
  const cam = new T3.PerspectiveCamera(o.fov || 52, 540 / 960, .05, 80), put = R3.surface(g); R3.nScenes++;
  const i = shots.length - 1;
  return (lt, t) => { const d = (shots[i + 1] ? shots[i + 1].t0 : DURV + 1) - t0; let k = clamp(lt / d); k = o.punch ? easeOut(clamp(lt / (d * .45))) * .8 + k * .2 : lerp(k, easeInOut(k), .5);
    state(t); const c = mix3(a, b, k); aim(cam, c.slice(0, 3), c[3], c[4], c[5], shake3(t, o.shake || [], o.amp || .06)); put(S, cam); };
} });
const PI = Math.PI;
// accroche
P(0, K(0, 1.3, -3.5, 9.5, 0, .2), K(0, 1.4, -6, 4.8, 0, .06), { punch: true });
P(Ts(1) - .1, K(-1.6, .9, -8, 3.6, -.25, .03), K(1.2, .95, -8, 3.2, .18, .02));
P(Ts(2) - .1, K(0, 3.6, -7.6, 3.4, .35, -.22), K(0, 3.65, -7.6, 1.9, -.15, -.12));
P(Ts(2) + 2.1, K(0, 1.4, 3, 8.5, .25, .3), K(0, 1.2, 5.5, 6.2, .1, .18));
// la grille claque
P(Ts(3) - .05, K(.0, 1.0, 5.6, 4.6, PI - .35, .12), K(0, .95, 4.4, 3.3, PI - .1, .08));
P(EV.gate - .12, K(0, 1.35, 4.9, 3.4, PI + .3, .05), K(0, 1.3, 4.9, 2.6, PI + .12, .03), { shake: [EV.gate + .2], amp: .11, punch: true });
// le mot
P(Ts(4) - .08, K(-.05, .9, 3.7, 2.4, PI + .55, .22), K(-.1, .95, 3.65, 1.6, PI + .15, .35));
P(Ts(5) - .08, K(-.12, .84, 3.58, 1.22, 0, .25), K(-.12, .85, 3.58, 1.08, 0, .25));
// la cour, la marelle
P(Ts(6) - .08, K(0, 1.2, -1, 8.2, -.25, .42), K(0, .4, .2, 6.5, .1, .62));
P(Ts(6) + 2.2, K(0, .1, -1.6, 4.2, .3, .75), K(0, .05, 1.6, 3.4, 0, .9));
P(Ts(7) - .06, K(0, .9, 3.4, 3.4, -1.5, .15), K(0, .6, 3.0, 2.6, -1.25, .35));
P(Ts(8) - .08, K(0, 0, 1.55, 4.1, 0, 1.2), K(0, 0, 1.5, 3.75, 0, 1.22), { punch: true });
P(Ts(9) - .08, K(0, 0, 2.27, 4.1, 0, 1.2), K(0, 0, 2.22, 3.75, 0, 1.22), { punch: true });
P(Ts(10) - .08, K(0, 0, 2.99, 4.1, 0, 1.2), K(0, 0, 2.94, 3.75, 0, 1.22));
// les ombres
P(Ts(11) - .06, K(.2, 1.0, 1, 3.8, .05, .06), K(0, 1.7, -7, 7.5, -.06, -.02));
P(Ts(12) - .06, K(-2.3, .85, -8, 3.9, .1, .03), K(2.2, .85, -8, 3.7, -.1, .02));
P(Ts(13) - .06, K(-1.1, 1.0, -8, 2.5), K(-1.1, 1.12, -8, 1.35, .05, .02), { punch: true });
// retour à la grille
P(Ts(14) - .08, K(0, 1.0, 3.6, 4.6, PI - .55, .14), K(0, 1.05, 4.6, 3.1, PI - .85, .08));
P(Ts(14) + 1.9, K(0, 1.15, 4.7, 2.8, PI + .95, .06), K(0, 1.2, 4.75, 2.2, PI + .75, .05), { shake: [Ts(14) + 2.0, Ts(14) + 2.45, Ts(14) + 2.9], amp: .05 });
P(Ts(15) - .06, K(0, 1.18, 4.86, 1.55, PI, 0), K(0, 1.2, 4.86, 1.35, PI, 0), { punch: true });
// le Surveillant
P(Ts(16) - .08, K(0, 1.1, 2.4, 2.8, PI - .3, .08), K(0, 1.15, 2.0, 2.3, PI + .15, .06), { shake: [EV.whistle], amp: .09 });
P(Ts(17) - .06, K(0, 1.6, -5.6, 6.2, .06, -.04), K(0, 1.7, -4, 5.4, -.08, -.08));
P(Ts(17) + 2.0, K(0, .5, -3.4, 3.3, .8, .06), K(0, .5, -2.6, 3.0, .6, .05));
P(Ts(17) + 3.0, K(0, 2.55, -2.4, 3.2, -.3, -.12), K(0, 2.65, -2.0, 2.2, .1, -.18));
P(Ts(18) - .06, K(0, .35, -1.9, 3.0, -.55, .1), K(0, .35, -1.2, 2.6, -.4, .08), { shake: [Ts(18) + .6], amp: .04 });
P(Ts(19) - .06, K(.1, 1.55, .6, 6.0, .85, .08), K(.05, 1.6, .6, 4.6, .55, .05), { shake: [EV.stop] });
// réflexion
P(Ts(20) - .08, K(0, 1.17, 2.0, 2.5, PI - .3, .02), K(0, 1.22, 2.0, 1.7, PI + .25, 0));
P(Ts(20) + 1.8, K(.25, 1.75, -.2, 4.4, .2, -.03), K(.2, 1.9, -.4, 3.5, -.1, -.1));
P(Ts(21) - .06, K(0, 0, 2.27, 4.3, -.06, 1.18), K(0, 0, 2.24, 3.9, 0, 1.2));
P(Ts(22) - .06, K(0, 0, 2.2, 3.9, 0, 1.2), K(0, 0, 2.17, 3.6, 0, 1.22), { punch: true });
P(Ts(23) - .06, K(0, 2.6, -.55, 2.8, .25, -.2), K(0, 2.6, -.55, 2.1, -.12, -.14));
P(Ts(24) - .06, K(0, 1.3, .8, 5.2, 1.35, .05), K(0, 1.35, .6, 4.2, 1.1, .04));
P(Ts(25) - .06, K(0, 1.2, 1.45, 2.4, PI + .3, 0), K(0, 1.22, 1.45, 1.75, PI + .1, -.02));
P(Ts(26) - .06, K(0, 1.15, 1.45, 1.7, PI - .25, -.08), K(0, 1.2, 1.45, 1.25, PI - .1, -.1), { punch: true });
P(Ts(27) - .06, K(0, 2.6, -.55, 2.9, 0, -.18), K(0, 2.62, -.55, 2.2, .15, -.16));
P(Ts(28) - .06, K(0, 2.55, -.55, 2.0, .55, -.1), K(0, 2.55, -.55, 1.55, .4, -.08), { shake: [Ts(28) + .6], amp: .03 });
// Jacques a dit
P(Ts(29) - .06, K(0, 1.5, -.2, 5.4, -1.1, .04), K(0, 1.6, -.3, 4.6, -.9, .02));
P(Ts(30) - .06, K(0, 1.9, -.55, 4.0, .1, -.22), K(0, 2.2, -.55, 3.6, .05, -.28), { punch: true });
P(Ts(31) - .06, K(0, 1.2, 1.45, 1.9, PI + .35, 0), K(0, 1.22, 1.45, 1.55, PI + .2, 0));
P(Ts(32) - .06, K(0, 1.7, -.55, 4.6, .45, .02), K(0, 1.75, -.55, 3.9, .45, .02), { punch: true });
P(Ts(33) - .06, K(0, 1.18, 1.45, 1.5, PI, 0), K(0, 1.2, 1.45, 1.05, PI, 0));
P(Ts(34) - .06, K(.0, 1.18, 1.45, 2.0, PI - .5, -.05), K(0, 1.22, 1.45, 1.2, PI - .15, -.08), { punch: true, shake: [Ts(34) + 1.1], amp: .04 });
// le paradoxe
P(Ts(35) - .06, K(0, 2.5, -.55, 3.2, -.45, -.14), K(0, 2.55, -.55, 2.5, -.2, -.15));
P(Ts(36) - .06, K(0, 2.55, -.55, 2.5, .45, -.12), K(0, 2.6, -.55, 1.9, .2, -.15));
P(Ts(37) - .06, K(0, 2.6, -.55, 1.7, 0, -.12), K(0, 2.62, -.55, 1.4, 0, -.12), { punch: true });
P(Ts(38) - .06, K(0, 1.7, .3, 6.0, .95, .08), K(0, 2.3, -.5, 3.4, .2, -.18), { shake: [Ts(38) + .3, Ts(38) + 1.2, Ts(38) + 2.0, Ts(38) + 2.6, Ts(38) + 3.1, Ts(38) + 3.5], amp: .1 });
P(Ts(38) + 2.1, K(0, 1.25, 1.45, 2.3, PI + .2, .02), K(0, 1.25, 1.45, 1.35, PI, 0), { shake: [Ts(38) + 2.4, Ts(38) + 2.9, Ts(38) + 3.4], amp: .08 });
// libéré
P(Ts(39) - .06, K(0, 1.2, -.5, 5.6, 0, .1), K(0, 1.1, -.5, 7.2, .1, .16));
P(Ts(40) - .06, K(0, 1.2, 4.9, 5.2, .0, .06), K(0, 1.25, 5.2, 3.6, 0, .03));
P(Ts(41) - .06, K(0, .95, -7.8, 5.6, .1, .05), K(0, .9, -6.5, 6.0, -.1, .08));
P(Ts(41) + 2.2, K(0, .9, .6, 4.0, .45, .16), K(0, .9, 2.4, 2.2, .2, .14));
P(Ts(42) - .06, K(0, .95, 3.8, 3.9, PI + .15, .14), K(0, 1.0, 5.0, 3.3, PI, .1));
P(Ts(43) - .06, K(0, 1.0, 5.6, 2.3, -.5 + PI, .25), K(-.1, .95, 5.55, 1.25, PI - .1, .4));
P(Ts(44) - .06, K(0, 1.3, 5.3, 4.6, .3, .08), K(-.4, 1.55, 5.1, 3.0, 0, .02));
P(Ts(45) - .06, K(-.45, 1.32, 5.1, 2.55, 0, 0), K(-.45, 1.32, 5.1, 2.35, 0, 0));

