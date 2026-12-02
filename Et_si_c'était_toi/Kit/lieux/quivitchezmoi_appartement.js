// lieux/quivitchezmoi_appartement.js — QUI VIT CHEZ MOI ? · appartement de Nora (EP1 « Le café »).
// Construit à partir du plan validé lieux/plans/quivitchezmoi_appartement.plan.js (cotes, ouvertures, meubles, lumières, cadrages, places) :
// ne pas déplacer un élément ici, modifier le plan puis revalider (check_lieux).
// Zones : entrée + couloir, cuisine (séjour), chambre ; salle d'eau non modélisée (porte fermée).
// v2 (26/11) : chambre libre / rangement au sud du couloir (intérieur non détaillé), porte fermée dans le mur sud du couloir — ajouts seulement, rien d'existant déplacé.
// État (state) :
//   moment 'nuit' | 'matin' · heure (réveil, ex. '03:17') · lumières 0..1 : reglette, suspension, lampadaire, plafonnier, chevet, palier
//   portes 0..1 : entree, chambre (0,22 = entrouverte), sdb · objets : tasse, mot, cles (true/false) · vapeur 0..1 (café chaud)
(function () {
const T = THREE, ID = 'quivitchezmoi_appartement';
if (!(window.PLANS && PLANS[ID])) document.write('<script src="' + LIEUX_DIR + 'plans/' + ID + '.plan.js"><\/script>');
const PL = () => PLANS[ID];
const QV = { mur: '#77736c', murC: '#6c6e74', plafond: '#57544f', caisson: '#1e2531', plan: '#9b8b74', bois: '#5d4a3b', boisF: '#3b2f27',
  chambranle: '#a8987c', metal: '#8e9197', laiton: '#b4975a', porteE: '#5b534b', porteI: '#857d71', drap: '#262c3b', linge: '#a19d94', canape: '#3c4442' };

// ---------- textures ----------
const TX = {};
const canvasTex = (key, w, h, draw, rep = [1, 1]) => {
  if (TX[key]) return TX[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep);
  t.anisotropy = 4; t.userData.key = key; return TX[key] = t;
};
const grimeOver = (x, w, h, r, k = 1) => { for (let i = 0; i < 22; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(12,9,7,${(.04 + r() * .08) * k})`); g.addColorStop(1, 'rgba(12,9,7,0)');
  x.save(); x.translate(r() * w, r() * h); x.scale(30 + r() * 120, 20 + r() * 90); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); } };
// parquet : lames de 16 cm (512 px = 1,28 m), joints, fil du bois, usure
const parquet = rep => canvasTex('parquet' + rep, 512, 512, (x, w, h) => {
  const r = rng(41); x.fillStyle = '#2e251e'; x.fillRect(0, 0, w, h);
  for (let row = 0; row < 8; row++) { let px = -r() * 300;
    while (px < w) { const len = 200 + r() * 280, v = (r() - .5) * 16, y = row * 64;
      for (const ox of [0, -w]) { if (px + ox + len < 0 || px + ox > w) continue;
        x.fillStyle = `rgb(${80 + v | 0},${66 + v * .9 | 0},${54 + v * .8 | 0})`; x.fillRect(px + ox + 1, y + 1, len - 2, 62);
        x.strokeStyle = 'rgba(28,20,14,.16)'; x.lineWidth = 1;
        for (let g = 0; g < 5; g++) { const gy = y + 5 + ((g * 11 + row * 7) % 54); x.beginPath(); x.moveTo(px + ox, gy); x.bezierCurveTo(px + ox + len * .3, gy + 3, px + ox + len * .7, gy - 3, px + ox + len, gy + 1); x.stroke(); } }
      px += len; } }
  grimeOver(x, w, h, r, 1.2);
}, rep);
// faïence (crédence) : carreaux 20 × 10 cm en quinconce (512 px = 0,80 m)
const faience = rep => canvasTex('faience' + rep, 512, 512, (x, w, h) => {
  const r = rng(52); x.fillStyle = '#4c4943'; x.fillRect(0, 0, w, h);
  for (let row = 0; row < 8; row++) for (let i = -1; i < 5; i++) { const v = (r() - .5) * 10, ox = (row % 2) * 64;
    x.fillStyle = `rgb(${136 + v | 0},${132 + v | 0},${124 + v | 0})`; x.fillRect(i * 128 + ox + 2, row * 64 + 2, 124, 60); }
  grimeOver(x, w, h, r, .8);
}, rep);
// le mot (EP1, 28-31 s)
const motTex = () => canvasTex('mot', 320, 240, (x, w, h) => {
  x.fillStyle = '#e9e3d4'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3b55'; x.font = 'italic 30px "Segoe Script", "Comic Sans MS", cursive';
  x.save(); x.translate(26, 52); x.rotate(-.06); ['Je savais', 'que tu en', 'aurais', 'besoin.'].forEach((l, i) => x.fillText(l, i * 18, i * 46)); x.restore();
});
// vis-à-vis derrière les fenêtres : ciel, immeuble d'en face, quelques fenêtres allumées
const visavis = () => canvasTex('visavis', 512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fa3bf'); g.addColorStop(.55, '#6c7f9c'); g.addColorStop(1, '#3d4a60'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(63); x.fillStyle = '#1c222d'; x.fillRect(0, h * .42, w, h * .58); x.fillStyle = '#232a36'; x.fillRect(w * .62, h * .3, w * .38, h * .7);
  for (let i = 0; i < 26; i++) { const lit = r() > .8; x.fillStyle = lit ? '#d9b27a' : '#2b3340'; x.fillRect(20 + (i % 7) * 70, h * .48 + Math.floor(i / 7) * 60, 34, 38); }
});
const vapeurTex = () => canvasTex('vapeur', 64, 128, (x, w, h) => {
  const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.save(); x.scale(1, 2); x.fillStyle = g; x.fillRect(0, 0, w, h / 2); x.restore();
});

// ---------- formes ----------
const BX = (S, m, [x0, y0, z0], [x1, y1, z1], o = {}) => box3(S, m, [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], o);
const CY = (S, m, r0, r1, h, [x, y, z], o = {}) => cyl3(S, m, [r0, r1, h, o.seg ?? 20], [x, y, z], o);
const M2 = (c, o = {}) => matte(c, o);
// cadre au mur : n = normale (vers la pièce), centre p
function cadre(S, p, n, w, h, c) {
  const g = new T.Group(); g.position.set(...p); g.rotation.y = Math.atan2(n[0], n[2]); S.add(g);
  box3(S, M2(QV.boisF), [w, h, .025], [0, 0, .0125], { p: g, cast: false });
  box3(S, M2('#d8d2c4'), [w - .04, h - .04, .004], [0, 0, .027], { p: g, cast: false });
  box3(S, M2(c), [w - .1, h - .1, .004], [0, 0, .03], { p: g, cast: false });
}
function chaise(S, [x0, z0, x1, z1], dos, m) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  box3(S, m, [x1 - x0, .04, z1 - z0], [cx, .45, cz], { r: .012 });
  for (const [a, b] of [[x0 + .03, z0 + .03], [x1 - .03, z0 + .03], [x0 + .03, z1 - .03], [x1 - .03, z1 - .03]]) CY(S, m, .014, .014, .45, [a, .225, b], { seg: 8 });
  const bx = dos === 'E' ? x1 - .025 : dos === 'O' ? x0 + .025 : cx, bz = dos === 'S' ? z1 - .025 : dos === 'N' ? z0 + .025 : cz, alongX = dos === 'S' || dos === 'N';
  box3(S, m, alongX ? [x1 - x0, .2, .03] : [.03, .2, z1 - z0], [bx, .8, bz], { r: .01 });
  for (const s of [-1, 1]) CY(S, m, .014, .014, .38, alongX ? [cx + s * ((x1 - x0) / 2 - .03), .66, bz] : [bx, .66, cz + s * ((z1 - z0) / 2 - .03)], { seg: 8 });
}

// ---------- murs, ouvertures, portes ----------
function murs(S, P, D) {
  const H = P.hauteur, mat = M2('#fff', { map: grimeTex(QV.mur, 21, [2, 1], .7) }), matC = M2('#fff', { map: grimeTex(QV.murC, 22, [2, 1], .7) });
  const chamb = M2(QV.chambranle), cadreF = M2('#8b8a86');
  D.portes = {}; D.fenetres = [];
  P.murs.forEach(w => {
    const [x0, z0, x1, z1] = w.r, hor = (x1 - x0) > (z1 - z0), m = w.nom.includes('couloir') ? matC : mat;
    const seg = (a, b, y0, y1) => { if (b - a < 1e-4 || y1 - y0 < 1e-4) return; hor ? BX(S, m, [a, y0, z0], [b, y1, z1]) : BX(S, m, [x0, y0, a], [x1, y1, b]); };
    let cur = hor ? x0 : z0;
    (w.ouv || []).slice().sort((a, b) => a.de - b.de).forEach(o => {
      seg(cur, o.de, 0, H); seg(o.de, o.a, o.haut, H); if (o.type === 'fenetre') seg(o.de, o.a, 0, o.allege); cur = o.a;
      if (o.type === 'fenetre') fenetre(S, w, o, hor, cadreF, D);
      else chambranles(S, w, o, hor, chamb);
      if (o.type === 'porte') porte(S, w, o, hor, D);
    });
    seg(cur, hor ? x1 : z1, 0, H);
  });
}
// encadrement de porte / passage sur chaque face intérieure (une seule face pour un mur extérieur : côté logement)
function chambranles(S, w, o, hor, m) {
  const [x0, z0, x1, z1] = w.r, faces = w.ext ? [hor ? (z0 < 0 ? z1 : z0) : (x0 > 9 ? x0 : x1)] : (hor ? [z0, z1] : [x0, x1]);
  faces.forEach(f => { const out = f === (hor ? z0 : x0) ? -1 : 1, d = .018, wd = .065;
    const piece = (a0, a1, y0, y1) => hor ? BX(S, m, [a0, y0, f + (out < 0 ? -d : 0)], [a1, y1, f + (out > 0 ? d : 0)], { cast: false }) : BX(S, m, [f + (out < 0 ? -d : 0), y0, a0], [f + (out > 0 ? d : 0), y1, a1], { cast: false });
    piece(o.de - wd, o.de, 0, o.haut + wd); piece(o.a, o.a + wd, 0, o.haut + wd); piece(o.de - wd, o.a + wd, o.haut, o.haut + wd); });
}
function porte(S, w, o, hor, D) {
  const [x0, z0, x1, z1] = w.r, L = o.a - o.de, h = o.gond === 'de' ? o.de : o.a, e = o.gond === 'de' ? o.a : o.de, s = Math.sign(e - h), v = o.vers;
  const face = hor ? (v < 0 ? z0 : z1) : (v < 0 ? x0 : x1);
  const g = new T.Group(); g.position.set(hor ? h : face, 0, hor ? face : h); S.add(g);
  const P = (u, y, n) => hor ? [s * u, y, n] : [n, y, s * u];   // repère du battant : u le long du battant, n la normale
  const ent = o.etat === 'entree', H = o.haut - .01, ep = .042;
  const leafM = M2('#fff', { map: grimeTex(ent ? QV.porteE : QV.porteI, ent ? 31 : 32, [1, 2], ent ? 1 : .6) });
  const leaf = box3(S, leafM, hor ? [L - .008, H, ep] : [ep, H, L - .008], P(L / 2, H / 2 + .005, -v * ep / 2), { p: g, r: .006 });
  const brass = M2(QV.laiton, { m: { metalness: .6, roughness: .45 } }), dark = M2('#2a2a2c', { m: { metalness: .5, roughness: .5 } });
  const knob = (n, met) => { box3(S, met, hor ? [.13, .022, .022] : [.022, .022, .13], P(L - .14, 1.0, n), { p: g, cast: false }); CY(S, met, .028, .028, .012, P(L - .08, 1.0, n), { p: g, cast: false }).rotation[hor ? 'x' : 'z'] = Math.PI / 2; };
  if (ent) {   // face intérieure (côté v) : poignée, verrous, judas — comme à 0,4 s
    knob(v * .03, brass);
    for (const y of [1.25, 1.42]) CY(S, brass, .022, .022, .014, P(L - .1, y, v * .008), { p: g, cast: false }).rotation[hor ? 'x' : 'z'] = Math.PI / 2;
    CY(S, brass, .012, .012, .014, P(L - .12, 1.56, v * .008), { p: g, cast: false }).rotation[hor ? 'x' : 'z'] = Math.PI / 2;
  } else { knob(v * .03, dark); knob(-v * (ep + .03), dark); }
  // ouvert à 90° : rotation qui amène le battant du côté v
  D.portes[o.etat] = { g, full: hor ? -v * s * Math.PI / 2 : v * s * Math.PI / 2, leaf };
}
function fenetre(S, w, o, hor, m, D) {
  const [x0, z0, x1, z1] = w.r, zc = (z0 + z1) / 2, L = o.a - o.de, hh = o.haut - o.allege, pf = .055, dp = .07;
  const B = (a0, a1, y0, y1) => BX(S, m, [a0, y0, zc - dp / 2], [a1, y1, zc + dp / 2], { cast: true });
  B(o.de, o.de + pf, o.allege, o.haut); B(o.a - pf, o.a, o.allege, o.haut); B(o.de, o.a, o.haut - pf, o.haut); B(o.de, o.a, o.allege, o.allege + pf);
  const ty = o.allege + hh * .64; B(o.de, o.a, ty - .025, ty + .025); B((o.de + o.a) / 2 - .025, (o.de + o.a) / 2 + .025, o.allege, ty);
  BX(S, M2('#9a968e'), [o.de - .05, o.allege - .025, z1 - .02], [o.a + .05, o.allege + .006, z1 + .16], { cast: false });   // appui intérieur (dépasse le muret de 6 mm)
  const ciel = BX(S, new T.MeshBasicMaterial({ map: visavis(), fog: false }), [o.de - .9, o.allege - .9, z0 - .95], [o.a + .9, o.haut + .9, z0 - .93], { cast: false });
  const c = [(o.de + o.a) / 2, 0, zc];
  const l = cone3(S, [c[0] + .4, 2.75, z0 - 1.3], [c[0] - .5, 0, 1.8], 0xa9bcd8, 26, .52, { vis: .035, dist: 7, pen: .6, shadow: true, beamLen: .75 });
  l.shadow.bias = -.0015; l.shadow.mapSize.set(1024, 1024);
  D.fenetres.push({ nom: o.nom, l, ciel });
}

// ---------- module ----------
lieu({
  id: ID, serie: 'Qui vit chez moi ?', nom: 'Appartement de Nora', version: 2,
  get dims() { const e = PL().emprise; return { x: e.x, z: e.z, h: PL().hauteur }; },
  env: { bg: 0x07080b, fog: 0x0c0e14, fogD: .035, amb: 1.0, ambCol: 0x6c7894, gnd: 0x2a221c },
  repos: { moment: 'matin', heure: '07:04', reglette: 1, suspension: 0, lampadaire: 0, plafonnier: 1, chevet: 0, palier: .4,
    entree: 0, chambre: .22, sdb: 0, tasse: true, mot: true, cles: true, vapeur: 1 },
  // cadrages et places : ceux du plan validé (un même nom peut être un cadrage et une place, ex. chambre.lit)
  get anchors() {
    const P = PL(), A = {};
    for (const [n, a] of Object.entries(P.cadrages)) A[n] = { cible: a.cible, distance: a.distance, angle: a.angle, hauteur: a.hauteur, ref: !!a.ref };
    for (const [n, p] of Object.entries(P.places)) A[n] = Object.assign(A[n] || {}, { pos: p.pos, ry: p.ry }, /couch/.test(p.note || '') ? { couche: true } : {});
    return A;
  },
  get notes() { const o = {}; for (const [n, a] of Object.entries(PL().cadrages)) o[n] = 'EP1 ' + a.ep1; return o; },   // affichées par voir_lieu (hors empreinte)
  video: '../Qui vit chez moi/episode_quivitchezmoi_ep1.mp4',
  build(S) {
    const P = PL(), D = {}, H = P.hauteur, mb = n => P.meubles.find(m => m.nom.startsWith(n)), lum = n => P.lumieres.find(l => l.nom.startsWith(n)).p;
    // sol, plafond
    BX(S, M2('#fff', { map: parquet([9.3 / 1.28, 4.4 / 1.28]) }), [0, -.05, 0], [9.3, 0, 4.4], { cast: false });
    const pl = BX(S, M2(QV.plafond), [-.2, H, -.2], [9.5, H + .06, 4.6], { cast: false }); pl.userData.plafond = true;
    murs(S, P, D);

    // ===== cuisine =====
    const cais = M2(QV.caisson), caisD = M2('#141922'), plan = M2(QV.plan, { m: { roughness: .7 } }), metal = M2(QV.metal, { m: { metalness: .7, roughness: .35 } }), bois = M2(QV.bois);
    const col = mb('colonne').r; BX(S, cais, [col[0], 0, col[1]], [col[2], 2.2, col[3] - .02], { r: .008 });
    BX(S, caisD, [col[0] + .01, 1.395, col[3] - .021], [col[2] - .01, 1.405, col[3] - .015], { cast: false });
    BX(S, metal, [col[2] - .06, 1.0, col[3] - .015], [col[2] - .045, 1.3, col[3]], { cast: false });
    const run = mb('meubles bas').r;
    BX(S, caisD, [run[0], 0, run[1]], [run[2], .1, run[3] - .1], { cast: false });                                   // socle en retrait
    BX(S, cais, [run[0], .1, run[1]], [run[2], .86, run[3] - .04], { r: .006 });
    const nd = Math.round((run[2] - run[0]) / .55), dw = (run[2] - run[0]) / nd;
    for (let i = 0; i < nd; i++) { const a = run[0] + i * dw;
      BX(S, cais, [a + .003, .115, run[3] - .04], [a + dw - .003, .845, run[3] - .02], { r: .004, cast: false });
      BX(S, metal, [a + dw / 2 - .07, .8, run[3] - .02], [a + dw / 2 + .07, .812, run[3] - .006], { cast: false }); }
    BX(S, plan, [run[0], .86, run[1]], [run[2], .9, run[3] + .02], { r: .008 });
    BX(S, M2('#fff', { map: faience([(run[2] - run[0]) / .8, .65 / .8]) }), [run[0], .9, .001], [run[2], 1.55, .009], { cast: false });
    const ev = mb('évier').r; BX(S, M2('#3a3d42', { m: { metalness: .5, roughness: .4 } }), [ev[0], .9, ev[1]], [ev[2], .9015, ev[3]], { cast: false });
    CY(S, metal, .014, .016, .32, [(ev[0] + ev[2]) / 2, 1.06, ev[1] - .02], { seg: 12 });
    const bec = new T.Mesh(new T.TorusGeometry(.08, .012, 8, 16, Math.PI), metal); bec.position.set((ev[0] + ev[2]) / 2, 1.22, ev[1] + .06); bec.rotation.y = Math.PI / 2; bec.castShadow = true; S.add(bec);
    const pq = mb('plaque').r; BX(S, M2('#0d0e10', { m: { roughness: .25, metalness: .2 } }), [pq[0], .9, pq[1]], [pq[2], .906, pq[3]], { cast: false });
    for (const [a, b] of [[.15, .13], [.45, .13], [.15, .34], [.45, .34]]) { const ring = new T.Mesh(new T.TorusGeometry(.075, .004, 6, 28), M2('#3b3e44')); ring.rotation.x = Math.PI / 2; ring.position.set(pq[0] + a, .907, pq[1] + b); S.add(ring); }
    const ph = mb('placard haut'); BX(S, cais, [ph.r[0], ph.y[0], ph.r[1]], [ph.r[2], ph.y[1], ph.r[3]], { r: .008 });
    BX(S, caisD, [(ph.r[0] + ph.r[2]) / 2 - .004, ph.y[0] + .01, ph.r[3]], [(ph.r[0] + ph.r[2]) / 2 + .004, ph.y[1] - .01, ph.r[3] + .004], { cast: false });
    const et = mb('étagère'); BX(S, bois, [et.r[0], et.y[0], et.r[1]], [et.r[2], et.y[1], et.r[3]], { r: .005 });
    D.reglette = BX(S, glow(0xffd9a8, 1), [et.r[0] + .05, et.y[0] - .014, et.r[3] - .08], [et.r[2] - .05, et.y[0] - .002, et.r[3] - .05], { cast: false });
    const jars = [[2.25, .17, '#d6ccb4'], [2.42, .2, '#a9654a'], [2.6, .15, '#c6b596'], [2.78, .19, '#8d9884'], [2.97, .16, '#d6ccb4'], [3.18, .21, '#b07a52'], [3.38, .14, '#c9c2b2']];
    jars.forEach(([x, h2, c2], i) => { CY(S, M2(c2, { m: { roughness: .6 } }), .055, .055, h2, [x, et.y[1] + h2 / 2, .12], { seg: 18 }); CY(S, M2('#4a3c30'), .057, .057, .02, [x, et.y[1] + h2 + .01, .12], { seg: 18 }); });
    // tasse, mot, cadre photo, plante (EP1 : 6-9 s, 28-31 s)
    const ta = mb('tasse'), tm = M2('#e7e1d4', { m: { side: T.DoubleSide, roughness: .5 } });
    D.tasse = new T.Group(); D.tasse.position.set(ta.c[0], .9, ta.c[1]); S.add(D.tasse);
    cyl3(S, tm, [.045, .04, .095, 24], [0, .0475, 0], { open: true, p: D.tasse }); cyl3(S, tm, [.04, .04, .006, 24], [0, .003, 0], { p: D.tasse });
    cyl3(S, M2('#2a1a12', { m: { roughness: .3 } }), [.042, .042, .004, 24], [0, .078, 0], { p: D.tasse, cast: false });
    const anse = new T.Mesh(new T.TorusGeometry(.026, .007, 8, 16), tm); anse.position.set(.055, .05, 0); anse.castShadow = true; D.tasse.add(anse);
    const mo = mb('mot').r; D.mot = BX(S, M2('#fff', { map: motTex(), m: { roughness: .8 } }), [mo[0], .9, mo[1]], [mo[2], .9025, mo[3]], { cast: false }); D.mot.rotation.y = -.12;
    const cp = mb('cadre photo').r; const ph2 = new T.Group(); ph2.position.set((cp[0] + cp[2]) / 2, .9, (cp[1] + cp[3]) / 2); ph2.rotation.x = -.18; S.add(ph2);
    box3(S, M2(QV.boisF), [.16, .21, .02], [0, .105, 0], { p: ph2 }); box3(S, M2('#5f6670'), [.12, .16, .004], [0, .11, .011], { p: ph2, cast: false });
    const pt = mb('plante'); CY(S, M2('#8a5a40'), .07, .058, .14, [pt.c[0], .97, pt.c[1]], { seg: 16 });
    const fol = M2('#2f4a34', { flat: true }), fr = rng(77);
    for (let i = 0; i < 9; i++) { const lf = new T.Mesh(new T.SphereGeometry(.05 + fr() * .04, 7, 5), fol); lf.position.set(pt.c[0] + (fr() - .5) * .18, 1.1 + fr() * .2, pt.c[1] + (fr() - .5) * .16); lf.scale.set(1.4, .45, .8); lf.rotation.set(fr(), fr() * 3, fr()); lf.castShadow = true; S.add(lf); }
    CY(S, metal, .055, .055, .17, [pt.c[0] + .22, .985, pt.c[1]], { seg: 18 });
    // table ronde, chaises, suspension
    const tb = mb('table ronde'), bf = M2(QV.boisF);
    CY(S, bf, tb.d / 2, tb.d / 2, .035, [tb.c[0], .7325, tb.c[1]], { seg: 40 }); CY(S, bf, .045, .045, .7, [tb.c[0], .365, tb.c[1]]); CY(S, bf, .24, .26, .03, [tb.c[0], .015, tb.c[1]], { seg: 32 });
    const ch = P.meubles.filter(m => m.nom === 'chaise'), chm = M2('#2a2622');
    chaise(S, ch[0].r, 'S', chm); chaise(S, ch[1].r, 'E', chm);
    const su = lum('suspension');
    CY(S, M2('#1a1a1a'), .004, .004, H - su[1] - .1, [su[0], (H + su[1] + .1) / 2, su[2]], { seg: 6, cast: false });
    D.abat = CY(S, M2('#2b2d30', { m: { side: T.DoubleSide } }), .06, .2, .18, [su[0], su[1] + .06, su[2]], { open: true, seg: 28 });
    D.lum = {};
    D.lum.suspension = pool3(S, su, 0xffcf96, 5, 2.8, { bulbR: .035 });
    D.fill = [pool3(S, [2.6, 2.2, 1.9], 0xc9c2b8, 1.6, 4.2, { bulb: false }), pool3(S, [6.6, 2.2, 1.5], 0xb8bfd0, 1.0, 3.2, { bulb: false })];   // appoints doux : murs lisibles
    // réglette : lumière vers le bas sous l'étagère
    const rg = lum('réglette'); D.lum.reglette = cone3(S, rg, [rg[0], .9, rg[2] + .25], 0xffd2a0, 7, 1.25, { vis: 0, dist: 1.9, pen: .9, shadow: false });

    // ===== séjour =====
    const cn = mb('canapé').r, cm = M2('#fff', { map: grimeTex(QV.canape, 24, [2, 1], .6) });
    BX(S, cm, [cn[0], .08, cn[1] + .05], [cn[2], .42, cn[3]], { r: .05 });
    BX(S, cm, [cn[0], .42, cn[3] - .22], [cn[2], .82, cn[3]], { r: .07 });
    BX(S, cm, [cn[0], .08, cn[1] + .05], [cn[0] + .16, .62, cn[3]], { r: .06 }); BX(S, cm, [cn[2] - .16, .08, cn[1] + .05], [cn[2], .62, cn[3]], { r: .06 });
    const mid = (cn[0] + cn[2]) / 2; BX(S, cm, [cn[0] + .17, .42, cn[1] + .07], [mid - .005, .55, cn[3] - .22], { r: .05 }); BX(S, cm, [mid + .005, .42, cn[1] + .07], [cn[2] - .17, .55, cn[3] - .22], { r: .05 });
    const tp = mb('tapis').r; BX(S, M2('#fff', { map: grimeTex('#463b33', 25, [2, 1], 1.2) }), [tp[0], 0, tp[1]], [tp[2], .012, tp[3]], { cast: false });
    const tbb = mb('table basse'); BX(S, bf, [tbb.r[0], tbb.y[1] - .04, tbb.r[1]], [tbb.r[2], tbb.y[1], tbb.r[3]], { r: .012 });
    for (const [a, b] of [[tbb.r[0] + .05, tbb.r[1] + .05], [tbb.r[2] - .05, tbb.r[1] + .05], [tbb.r[0] + .05, tbb.r[3] - .05], [tbb.r[2] - .05, tbb.r[3] - .05]]) CY(S, bf, .018, .018, tbb.y[1] - .04, [a, (tbb.y[1] - .04) / 2, b], { seg: 8 });
    const lp = lum('lampadaire'), fab = M2('#b6aa95', { m: { side: T.DoubleSide } });
    CY(S, M2('#1d1d1f'), .14, .15, .025, [lp[0], .0125, lp[2]], { seg: 24 }); CY(S, M2('#1d1d1f'), .012, .012, 1.45, [lp[0], .74, lp[2]], { seg: 8 });
    D.abatL = CY(S, fab, .13, .2, .26, [lp[0], lp[1] + .02, lp[2]], { open: true, seg: 28 });
    D.lum.lampadaire = pool3(S, lp, 0xffcf96, 4, 2.6, { bulbR: .03 });

    // ===== couloir / entrée =====
    const cs = mb('console').r, cb = M2('#5a4636'), cx = (cs[0] + cs[2]) / 2, rr = (cs[2] - cs[0]) / 2;
    const dl = new T.Mesh(new T.CylinderGeometry(rr, rr, .03, 28, 1, false, Math.PI / 2, Math.PI), cb); dl.position.set(cx, .785, cs[3]); dl.castShadow = dl.receiveShadow = true; S.add(dl);
    for (const [a, b] of [[cx, cs[3] - rr * .8], [cx - rr * .75, cs[3] - .05], [cx + rr * .75, cs[3] - .05]]) CY(S, cb, .014, .012, .77, [a, .385, b], { seg: 8 });
    const bol = new T.Mesh(new T.SphereGeometry(.1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M2('#7a7268', { m: { side: T.DoubleSide } }));
    bol.scale.y = .45; bol.position.set(cx, .845, cs[3] - .14); bol.castShadow = bol.receiveShadow = true; S.add(bol);
    D.cles = new T.Group(); D.cles.position.set(cx, .808, cs[3] - .14); S.add(D.cles);
    const km = M2('#a6a9ae', { m: { metalness: .8, roughness: .3 } }); const anneau = new T.Mesh(new T.TorusGeometry(.016, .003, 6, 16), km); anneau.rotation.x = Math.PI / 2 - .2; D.cles.add(anneau);
    box3(S, km, [.05, .003, .016], [.03, .002, .01], { p: D.cles, cast: false }).rotation.y = .5; box3(S, km, [.045, .003, .014], [.025, .003, -.02], { p: D.cles, cast: false }).rotation.y = -.4;
    const pa = mb('paillasson').r; BX(S, M2('#fff', { map: grimeTex('#3a2e26', 26, [1, 1], 1.4) }), [pa[0], 0, pa[1]], [pa[2], .012, pa[3]], { cast: false });
    const pt2 = mb('patère'); BX(S, bf, [pt2.r[0], pt2.y[0], pt2.r[1]], [pt2.r[2], pt2.y[1], pt2.r[3]]);
    for (const a of [.05, .125, .2]) CY(S, metal, .008, .008, .06, [pt2.r[0] + a, (pt2.y[0] + pt2.y[1]) / 2, pt2.r[1] - .02], { seg: 6 }).rotation.x = Math.PI / 2;
    const pc = lum('plafonnier'); D.plafG = CY(S, glow(0xfff0d8, 1), .17, .17, .045, [pc[0], H - .0225, pc[2]], { seg: 32, cast: false });
    D.lum.plafonnier = cone3(S, [pc[0], H - .06, pc[2]], [pc[0], 0, pc[2]], 0xffe2bc, 16, 1.05, { vis: 0, dist: 5.5, pen: .8, shadow: true });
    D.fill.push(pool3(S, [8.5, 2.05, 3.85], 0xc8c4bc, .9, 2.4, { bulb: false }));   // appoint de l'entrée : la porte se détache
    D.lum.halo = pool3(S, [pc[0], H - .12, pc[2]], 0xffe2bc, 1.2, 1.7, { bulb: false });   // le plafond autour du plafonnier
    // palier (derrière la porte d'entrée) : sol, murs clairs, lumière, filet sous la porte
    const pm = D.palierM = M2('#fff', { map: grimeTex('#6d6a63', 27, [2, 1], .9), m: { emissive: new T.Color(0xd9c7a6) } });   // cage d'escalier éclairée : vue claire dans l'embrasure
    BX(S, pm, [9.5, -.05, 2.2], [11.8, 0, 5.5], { cast: false }); BX(S, pm, [11.6, 0, 2.2], [11.8, 2.6, 5.5], { cast: false });
    BX(S, pm, [9.5, 0, 2.2], [11.8, 2.6, 2.4], { cast: false }); BX(S, pm, [9.5, 0, 5.3], [11.8, 2.6, 5.5], { cast: false });
    BX(S, pm, [9.5, 2.5, 2.2], [11.8, 2.6, 5.5], { cast: false }).userData.plafond = true;
    const pal = lum('palier'); D.lum.palier = cone3(S, pal, [8.4, 0, 3.85], 0xfff1dc, 30, .62, { vis: .05, dist: 7, pen: .5, shadow: true, beamLen: .7 });
    const pe = P.murs.find(w => w.nom === 'est').ouv[0];
    D.fente = BX(S, glow(0xffe6c0, 1), [9.25, .0006, pe.de + .04], [9.3, .0018, pe.a - .04], { cast: false });   // lumière du palier qui passe sous la porte

    // ===== chambre =====
    const li = mb('lit').r, lb = M2('#2c2e36');
    BX(S, lb, [li[0], 0, li[1] - .05], [li[0] + .08, 1.05, li[3] + .05], { r: .02 });                      // tête de lit
    BX(S, M2(QV.boisF), [li[0] + .08, .06, li[1]], [li[2], .3, li[3]], { r: .015 });
    BX(S, M2(QV.linge), [li[0] + .1, .3, li[1] + .02], [li[2] - .02, .48, li[3] - .02], { r: .05 });
    BX(S, M2('#fff', { map: grimeTex(QV.drap, 28, [1, 1], .5) }), [li[0] + .62, .44, li[1] - .02], [li[2] + .015, .56, li[3] + .02], { r: .05 });
    BX(S, M2(QV.linge), [li[0] + .12, .47, li[1] + .08], [li[0] + .52, .6, (li[1] + li[3]) / 2 - .03], { r: .05 });
    BX(S, M2(QV.linge), [li[0] + .12, .47, (li[1] + li[3]) / 2 + .03], [li[0] + .52, .6, li[3] - .08], { r: .05 });
    const cv = mb('chevet').r; BX(S, bois, [cv[0], 0, cv[1]], [cv[2], .5, cv[3]], { r: .01 });
    BX(S, M2('#3e3128'), [cv[2], .3, cv[1] + .04], [cv[2] + .004, .31, cv[3] - .04], { cast: false });
    const lc = lum('lampe de chevet');
    CY(S, M2('#2a2a2c'), .055, .06, .03, [lc[0] - .03, .515, lc[2] - .04], { seg: 16 }); CY(S, M2('#2a2a2c'), .008, .008, .2, [lc[0] - .03, .63, lc[2] - .04], { seg: 6 });
    D.abatC = CY(S, M2('#b6aa95', { m: { side: T.DoubleSide } }), .07, .11, .14, [lc[0] - .03, lc[1] - .02, lc[2] - .04], { open: true, seg: 24 });
    D.lum.chevet = pool3(S, lc, 0xffc98c, 3, 2.2, { bulbR: .025 });
    box3(S, M2('#151517'), [.06, .055, .13], [cv[2] - .09, .528, cv[3] - .1], { r: .008 });
    D.reveil = screen3(S, [.11, .04], [cv[2] - .059, .53, cv[3] - .1], { ry: Math.PI / 2, c: 0xe8323a, bg: '#080505', frame: false, light: false });
    const ar = mb('armoire').r, am = M2('#fff', { map: grimeTex('#3a3530', 29, [1, 2], .7) });
    BX(S, am, [ar[0], 0, ar[1]], [ar[2], 2.0, ar[3]], { r: .012 });
    BX(S, M2('#1c1916'), [ar[0] - .004, .03, (ar[1] + ar[3]) / 2 - .004], [ar[0], 1.97, (ar[1] + ar[3]) / 2 + .004], { cast: false });
    for (const s of [-1, 1]) BX(S, metal, [ar[0] - .02, .95, (ar[1] + ar[3]) / 2 + s * .05 - .006], [ar[0] - .004, 1.15, (ar[1] + ar[3]) / 2 + s * .05 + .006], { cast: false });
    BX(S, M2('#fff', { map: grimeTex('#3d3a42', 30, [1, 1], 1) }), [6.2, 0, 2.05], [7.2, .01, 2.75], { cast: false });   // descente de lit

    // ===== cadres =====
    const tons = ['#5d6470', '#6f6457', '#4f5a52', '#66585e', '#58606a'];
    (P.cadres || []).forEach((c, i) => { const r = P.pieces.find(p => p.zone === c.zone);
      if (c.mur === 'S') cadre(S, [c.x, 1.5, r.z[1]], [0, 0, -1], c.w, c.h, tons[i % 5]);
      else if (c.mur === 'N') cadre(S, [c.x, 1.5, r.z[0]], [0, 0, 1], c.w, c.h, tons[i % 5]);
      else if (c.mur === 'O') cadre(S, [r.x[0], 1.45, c.z], [1, 0, 0], c.w, c.h, tons[i % 5]);   // au-dessus de la tête de lit
      else cadre(S, [r.x[1], 1.5, c.z], [-1, 0, 0], c.w, c.h, tons[i % 5]); });

    // ===== finitions (tâche 2) : occlusion des angles et plinthes par pièce, ombres de contact sous les meubles =====
    const near = (a, b) => Math.abs(a - b) < .02;
    P.pieces.filter(p => !p.fermee).forEach(p => {
      const C = { N: [], S: [], E: [], O: [] };
      P.murs.forEach(w => { const [x0, z0, x1, z1] = w.r, hor = (x1 - x0) > (z1 - z0);
        (w.ouv || []).filter(o => o.type !== 'fenetre').forEach(o => { const s = [o.de - .07, o.a + .07];   // ouverture + chambranle
          if (hor) { if (near(z1, p.z[0])) C.N.push(s); if (near(z0, p.z[1])) C.S.push(s); } else { if (near(x1, p.x[0])) C.O.push(s); if (near(x0, p.x[1])) C.E.push(s); } }); });
      piece3(S, { x: p.x, z: p.z, h: H }, { coupes: C, plinthe: M2('#6a655d') });
    });
    P.meubles.filter(m => m.y[0] === 0 && !m.detail && !/tapis|paillasson/.test(m.nom)).forEach(m => {
      const r = m.c ? [m.c[0] - m.d / 2, m.c[1] - m.d / 2, m.c[0] + m.d / 2, m.c[1] + m.d / 2] : m.r;
      contact3(S, r, /meubles bas|colonne|armoire|canapé|lit/.test(m.nom) ? .5 : .4); });
    { const lp2 = lum('lampadaire'); contact3(S, [lp2[0] - .15, lp2[2] - .15, lp2[0] + .15, lp2[2] + .15], .4); }

    // phares de voitures qui passent la nuit : reflet qui balaie le plafond du séjour (animé dans life)
    D.phares = new T.Mesh(new T.PlaneGeometry(1.1, .45), new T.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    D.phares.rotation.x = Math.PI / 2; D.phares.position.set(2.5, H - .004, 1.2); D.phares.userData.ao = true; S.add(D.phares);
    // vapeur du café (sprites animés dans life ; hors empreinte)
    // ===== v2 (26/11) : chambre libre (au sud du couloir) — sol et plafond ; ses murs viennent du plan (murs « chambre libre … ») =====
    const cl = P.pieces.find(p => p.zone === 'rangement');
    if (cl) {
      BX(S, M2('#fff', { map: parquet([9.3 / 1.28, 4.4 / 1.28]) }), [cl.x[0], -.05, cl.z[0]], [cl.x[1], 0, cl.z[1]], { cast: false });
      BX(S, M2(QV.plafond), [cl.x[0] - .2, H, cl.z[0]], [cl.x[1] + .2, H + .06, cl.z[1] + .2], { cast: false }).userData.plafond = true;
    }
    // porte fermée posée sur le mur sud du couloir, côté couloir (le mur n'est pas percé) : fond sombre (jeu de 4 mm), battant, chambranle, poignée
    D.portesFermees = {};
    (P.portesFermees || []).forEach(o => {
      const f = o.face, L = o.a - o.de, wd = .045, cd = .052, ep = .04, leafM = M2('#fff', { map: grimeTex(QV.porteI, 32, [1, 2], .6) }), dark = M2('#2a2a2c', { m: { metalness: .5, roughness: .5 } });
      const g = new T.Group(); g.position.set((o.de + o.a) / 2, 0, f); S.add(g);            // repère de la porte : x le long du mur, -z vers le couloir
      box3(S, M2('#1c1916'), [L, o.haut, .005], [0, o.haut / 2, -.0045], { r: 0, p: g, cast: false });                    // fond (jeu autour du battant), 2 mm du mur (pas de face confondue avec la plinthe) ; chambranle profond (5 cm) : le battant est pris dans son encadrement
      box3(S, leafM, [L - .008, o.haut - .006, ep], [0, (o.haut - .006) / 2 + .002, -.008 - ep / 2], { r: .006, p: g });   // battant, 8 mm devant le mur (couvre la plinthe)
      const ch = M2(QV.chambranle);
      box3(S, ch, [wd, o.haut + wd, cd], [-L / 2 - wd / 2, (o.haut + wd) / 2, -cd / 2 - .002], { p: g, cast: false });
      box3(S, ch, [wd, o.haut + wd, cd], [L / 2 + wd / 2, (o.haut + wd) / 2, -cd / 2 - .002], { p: g, cast: false });
      box3(S, ch, [L + 2 * wd, wd, cd], [0, o.haut + wd / 2, -cd / 2 - .002], { p: g, cast: false });
      const sx = o.gond === 'a' ? -1 : 1, zf = -.008 - ep - .03;                                                           // poignée côté opposé aux gonds
      box3(S, dark, [.13, .022, .022], [sx * (L / 2 - .14), 1.0, zf], { p: g, cast: false });
      CY(S, dark, .028, .028, .012, [sx * (L / 2 - .08), 1.0, -.008 - ep - .006], { p: g, cast: false }).rotation.x = Math.PI / 2;
      D.portesFermees[o.zone || o.nom] = { g };
    });
    D.vap = [0, 1, 2].map(i => { const sp = new T.Sprite(new T.SpriteMaterial({ map: vapeurTex(), transparent: true, depthWrite: false, opacity: 0 })); sp.scale.set(.05, .1, 1); D.tasse.add(sp); return sp; });
    return D;
  },
  state(D, t, o) {
    const jour = o.moment !== 'nuit';
    D.hemi.intensity *= jour ? 1 : .5;
    D.fenetres.forEach(f => { f.l.color.set(jour ? 0xa9bcd8 : 0x56679a); if (f.l.beam) f.l.beam.c.value.copy(f.l.color); setK(f.l, jour ? 1 : .3);
      f.ciel.material.color.setRGB(...(jour ? [.95, .95, .98] : [.16, .19, .3])); });
    const lamp = (k, l, mesh, on) => { setK(l, on); if (mesh) mesh.material.color.setScalar(.15 + .85 * on); };
    lamp('reglette', D.lum.reglette, D.reglette, o.reglette);
    lamp('suspension', D.lum.suspension, null, o.suspension);
    lamp('lampadaire', D.lum.lampadaire, null, o.lampadaire); D.abatL.material.emissive.setRGB(.5, .42, .3).multiplyScalar(o.lampadaire);
    lamp('chevet', D.lum.chevet, null, o.chevet); D.abatC.material.emissive.setRGB(.5, .42, .3).multiplyScalar(o.chevet);
    lamp('plafonnier', D.lum.plafonnier, D.plafG, o.plafonnier); setK(D.lum.halo, o.plafonnier); D.fill.forEach(l => setK(l, jour ? 1 : .35)); D.lum.plafonnier.castShadow = o.plafonnier > 0;
    D.lum.suspension.castShadow = false; D.lum.lampadaire.castShadow = false; D.lum.chevet.castShadow = false;
    // palier : filet de lumière sous la porte fermée, plein quand elle s'ouvre
    setK(D.lum.palier, o.palier * (.04 + .96 * clamp(o.entree * 2.5))); D.lum.palier.castShadow = o.palier > 0;
    D.palierM.emissiveIntensity = .5 * o.palier;
    D.fente.material.color.setRGB(1, .9, .75).multiplyScalar(.04 + .9 * o.palier * (1 - clamp(o.entree * 4)));
    for (const k of ['entree', 'chambre', 'sdb']) if (D.portes[k]) D.portes[k].g.rotation.y = D.portes[k].full * (o[k] || 0);
    D.tasse.visible = !!o.tasse; D.mot.visible = !!o.mot; D.cles.visible = !!o.cles;
    D._vap = o.tasse ? o.vapeur : 0; D._nuit = o.moment === 'nuit'; D._heure = o.heure; D._palier = o.palier; D._plaf = o.plafonnier;
  },
  // ambiance permanente : vapeur du café, poussière dans les faisceaux des fenêtres, phares qui balaient le plafond du séjour la nuit, jour qui varie derrière les fenêtres, filet du palier qui vacille, réveil qui clignote, plafonnier qui grésille
  life(D, t) {
    D.vap.forEach((sp, i) => { const p = ((t * .35 + i / 3) % 1); sp.position.set(noise1(t * .8 + i * 3, i) * .015 + p * .01, .1 + p * .16, noise1(t * .6 + i, i + 4) * .01);
      sp.scale.set(.04 + p * .05, .08 + p * .08, 1); sp.material.opacity = D._vap * .32 * Math.sin(Math.PI * p); });
    D.fenetres.forEach((f, i) => { f.l.intensity *= 1 + .07 * noise1(t * .12, 20 + i); });
    if (D._palier > 0) D.fente.material.color.multiplyScalar(.85 + .15 * Math.max(0, noise1(t * 6, 31)));
    if (D._plaf > 0) D.lum.plafonnier.intensity *= .97 + .03 * noise1(t * 11, 33);
    { const p = (t % 23) / 2.6; D.phares.material.opacity = D._nuit && p < 1 ? .1 * Math.sin(Math.PI * p) : 0; D.phares.position.x = .6 + 4 * Math.min(1, p); }   // séjour : phares au plafond
    if (D._heure) D.reveil.text([[(t % 1) < .5 ? D._heure : D._heure.replace(':', ' '), .78]], 1);
  }
});
})();
