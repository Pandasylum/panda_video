// modeles_ep2.js — QUI VIT CHEZ MOI ? · EP2 « Les habitudes » : modèles ajoutés au lieu verrouillé quivitchezmoi_appartement.
// Ajouts seulement (rien d'existant n'est déplacé). Deux murs du palier sont MASQUÉS à l'image (règle du kit : masquer, jamais déplacer)
// et reconstruits avec leurs ouvertures : mur est (→ cage d'escalier) et mur nord (→ porte de Mme Perrin).
// Usage dans un fichier de scènes :
//   ajouts(S, D) { EP2.ajouts(S, D); }            → D.ep2 = { perrin, ombre, boite, photo, linge, cleNora, … }
//   anime(D, t)  { EP2.anime(D, t, { perrinPorte, boite: { ouv, camRot, photo }, linge: 'tas'|'plie'|null, cage }); … }
//   anchors: EP2.anchors                            → cadrages propres à l'épisode
window.EP2 = (function () {
const T = THREE;
const BX = (S, m, [x0, y0, z0], [x1, y1, z1], o = {}) => box3(S, m, [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], o);
const M2 = (c, o = {}) => matte(c, o);
const TX = {};
const tex = (key, w, h, draw, rep) => { if (TX[key]) return TX[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData.key = key;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return TX[key] = t; };
const metal = (c, e = 0x202020) => M2(c, { m: { metalness: .55, roughness: .4, emissive: new T.Color(e) } });

// ---------------- textures ----------------
// tôle lithographiée de la boîte d'ado : bleu-vert passé, fleurettes crème et rouges, rouille, rayures
const litho = (key, cartouche) => tex(key, 512, 384, (x, w, h) => {
  const r = rng(key.length * 17 + 3);
  x.fillStyle = '#3f6f6c'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const px = r() * w, py = r() * h, s = 6 + r() * 7, red = r() > .7;
    x.fillStyle = red ? '#a8463c' : '#d8cdb0'; for (let p = 0; p < 5; p++) { const a = p * 1.2566; x.beginPath(); x.arc(px + Math.cos(a) * s * .6, py + Math.sin(a) * s * .6, s * .45, 0, 7); x.fill(); }
    x.fillStyle = '#d9a83a'; x.beginPath(); x.arc(px, py, s * .3, 0, 7); x.fill(); }
  x.strokeStyle = '#c9b98e'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
  if (cartouche) {   // couvercle : cartouche ovale crème, oiseau stylisé, étoile autocollante
    x.fillStyle = '#d8ccae'; x.beginPath(); x.ellipse(w / 2, h / 2, 150, 105, 0, 0, 7); x.fill(); x.strokeStyle = '#a8463c'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#3f6f6c'; x.beginPath(); x.ellipse(w / 2 - 10, h / 2 + 10, 55, 32, -.2, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2 + 42, h / 2 - 18, 22, 0, 7); x.fill();
    x.beginPath(); x.moveTo(w / 2 + 62, h / 2 - 20); x.lineTo(w / 2 + 84, h / 2 - 12); x.lineTo(w / 2 + 62, h / 2 - 8); x.fillStyle = '#d9a83a'; x.fill();
    x.save(); x.translate(w * .8, h * .26); x.rotate(.3); x.fillStyle = '#c23a3a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 14 : 32; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); x.restore();
  }
  for (let i = 0; i < 40; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(110,60,30,.55)'); g.addColorStop(1, 'rgba(110,60,30,0)');   // rouille
    x.save(); x.translate(r() * w, r() < .5 ? r() * 30 : h - r() * 30); x.scale(8 + r() * 30, 5 + r() * 18); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
  x.strokeStyle = 'rgba(230,225,210,.35)'; x.lineWidth = 1; for (let i = 0; i < 40; i++) { const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 90, py + (r() - .5) * 20); x.stroke(); }
  x.fillStyle = 'rgba(20,16,12,.18)'; x.fillRect(0, 0, w, h);
});
// photo : Nora à 16 ans dans la cuisine, la moitié droite arrachée ; reste une main sur son épaule et un bout de manche
const photoTex = () => tex('photo_ep2', 360, 480, (x, w, h) => {
  const cut = y => w * .56 + Math.sin(y * .05) * 10 + Math.sin(y * .17) * 5 + (rng(Math.floor(y / 6) + 9)() - .5) * 9;
  x.save(); x.beginPath(); x.moveTo(0, 0); for (let y = 0; y <= h; y += 6) x.lineTo(cut(y), y); x.lineTo(0, h); x.closePath(); x.clip();
  x.fillStyle = '#efe8da'; x.fillRect(0, 0, w, h);                                                         // bord blanc
  const IX = 18, IY = 18, IW = w - 36, IH = h - 92;
  const g = x.createLinearGradient(0, IY, 0, IY + IH); g.addColorStop(0, '#c9b48e'); g.addColorStop(1, '#8f7b60'); x.fillStyle = g; x.fillRect(IX, IY, IW, IH);
  x.fillStyle = 'rgba(240,230,200,.35)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) x.fillRect(IX + 6 + i * 56, IY + IH * .52 + j * 30, 50, 26);   // faïence
  x.fillStyle = '#e8ddc0'; x.fillRect(IX + IW * .05, IY + 14, IW * .3, IH * .34);                         // fenêtre
  // Nora à 16 ans (à gauche) : cheveux bruns longs, haut rayé bleu-vert, sourire
  const cx = IX + IW * .3, cy = IY + IH * .42;
  x.fillStyle = '#3a2a22'; x.beginPath(); x.ellipse(cx, cy - 4, 52, 50, 0, 0, 7); x.fill(); x.fillRect(cx - 54, cy - 4, 26, 100); x.fillRect(cx + 28, cy - 4, 26, 100);
  x.fillStyle = '#d6a07c'; x.fillRect(cx - 13, cy + 30, 26, 44);
  x.fillStyle = '#3f6f6c'; x.beginPath(); x.ellipse(cx, cy + 150, 74, 82, 0, 0, 7); x.fill();
  x.fillStyle = '#d8ccae'; for (let i = 0; i < 6; i++) x.fillRect(cx - 74, cy + 95 + i * 22, 148, 7);
  x.fillStyle = '#e2ab86'; x.beginPath(); x.arc(cx, cy, 42, 0, 7); x.fill();
  x.fillStyle = '#3a2a22'; x.beginPath(); x.ellipse(cx, cy - 26, 44, 22, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#2a1c16'; x.beginPath(); x.ellipse(cx - 14, cy + 2, 4, 5, 0, 0, 7); x.ellipse(cx + 14, cy + 2, 4, 5, 0, 0, 7); x.fill();
  x.strokeStyle = '#7a3b30'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy + 14, 13, .25, Math.PI - .25); x.stroke();
  // la main de l'autre personne sur son épaule droite, la manche bordeaux qui part vers la déchirure
  x.fillStyle = '#6e2f35'; x.beginPath(); x.moveTo(cx + 40, cy + 70); x.lineTo(w, cy + 48); x.lineTo(w, cy + 92); x.lineTo(cx + 46, cy + 98); x.fill();
  x.fillStyle = '#e6b28e'; x.beginPath(); x.ellipse(cx + 40, cy + 82, 22, 14, -.3, 0, 7); x.fill();
  for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(cx + 22 - i * 6, cy + 90 + i * 2, 5, 11, .5, 0, 7); x.fill(); }
  // tirage passé : voile chaud, vignette, poussières
  x.fillStyle = 'rgba(255,200,140,.14)'; x.fillRect(IX, IY, IW, IH);
  const v = x.createRadialGradient(w / 2, IY + IH / 2, IH * .25, w / 2, IY + IH / 2, IH * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,25,10,.35)'); x.fillStyle = v; x.fillRect(IX, IY, IW, IH);
  x.fillStyle = 'rgba(120,100,80,.25)'; x.font = 'italic 22px "Segoe Script", cursive'; x.fillText('été 2006', IX + 8, h - 34);
  const r = rng(12); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 60; i++) x.fillRect(r() * w, r() * h, 1.5, 1.5);
  x.restore();
  // bord arraché : fibres blanches
  x.strokeStyle = '#f4efe4'; x.lineWidth = 4; x.beginPath(); for (let y = 0; y <= h; y += 6) (y ? x.lineTo : x.moveTo).call(x, cut(y) - 1, y); x.stroke();
});
const plaqueTex = () => tex('plaque_perrin', 256, 64, (x, w, h) => {
  x.fillStyle = '#b4975a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6e5a30'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
  x.fillStyle = '#2a2014'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M. & Mme PERRIN', w / 2, h / 2 + 2);
});
const papierPeint = () => tex('pp_perrin', 256, 256, (x, w, h) => {
  x.fillStyle = '#5b4741'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,160,130,.22)';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const px = i * 64 + (j % 2) * 32 + 16, py = j * 64 + 20; x.beginPath(); x.ellipse(px, py, 7, 13, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, py + 20, 3, 8, 0, 0, 7); x.fill(); }
}, [3, 2]);

// ---------------- palier : cage d'escalier (est) + porte de Mme Perrin (nord) ----------------
const NS = 8, RISE = .17, RUN = .28, X0 = 12.1;            // 8 marches par volée, départ à x 12,1
const DOWN = [2.4, 3.6], UP = [4.1, 5.3];                   // descente au nord, montée au sud, jour (vide) entre les deux
function palier(S, D, E) {
  const pm = D.palierM, H = 2.5;
  // repérer les deux murs à masquer (matière du palier)
  const b = new T.Box3(); E.masques = [];
  S.traverse(o => { if (!o.isMesh || o.material !== pm) return; b.setFromObject(o);
    const est = b.min.x > 11.5 && b.max.y > 2.5 && b.max.x - b.min.x < .3, nord = b.max.z < 2.45 && b.max.y > 2.5 && b.max.x - b.min.x > 2;
    if (est || nord) E.masques.push(o); });
  // mur nord reconstruit : ouverture x 10,0-10,9 (porte Perrin)
  BX(S, pm, [9.5, 0, 2.2], [10.0, 2.6, 2.4], { cast: false }); BX(S, pm, [10.9, 0, 2.2], [11.8, 2.6, 2.4], { cast: false }); BX(S, pm, [10.0, 2.1, 2.2], [10.9, 2.6, 2.4], { cast: false });
  // dalle de liaison palier → départ des volées
  BX(S, pm, [11.8, -.25, 2.2], [X0, 0, 5.5], { cast: false });
  // ---- escalier à deux volées par étage (cage cohérente) : de ce palier, une volée descend vers l'est (nord) jusqu'au demi-palier bas,
  //      une volée monte vers l'est (sud) jusqu'au demi-palier haut ; les volées de retour (vers l'ouest) passent dessous / dessus.
  const st = M2('#fff', { map: grimeTex('#a49b8c', 61, [1, 1], .6) }), nez = M2('#4e4842'), sousF = M2('#3c3833'), cmarche = M2('#5e5850');
  const cw = M2('#fff', { map: grimeTex('#9a8e78', 81, [3, 2], .8) }), dado = M2('#fff', { map: grimeTex('#463f3a', 82, [3, 1], .7) }), plinthe = M2('#2c2825');
  const XE = X0 + RUN * NS, HL = RISE * NS;
  const fer = M2('#2b2a2c', { m: { metalness: .5, roughness: .55 } }), bois = M2('#4a3a2e', { m: { roughness: .6 } });
  // volée : départ (xa, ya), sens dx (+1 est / -1 ouest), dy (+1 monte / -1 descend), largeur zr ; rampe côté jour (zRampe)
  const volee = (zr, xa, ya, dx, dy, zRampe) => {
    for (let j = 1; j <= NS; j++) { const u0 = xa + dx * RUN * (j - 1), u1 = xa + dx * RUN * j, x0 = Math.min(u0, u1), x1 = Math.max(u0, u1);
      const top = ya + dy * RISE * j, bot = dy > 0 ? top - RISE - .2 : top - .24;
      BX(S, st, [x0, bot, zr[0]], [x1, top, zr[1]], { r: .004 });
      BX(S, nez, [u0 - .014, top - .02, zr[0]], [u0 + .014, top + .004, zr[1]], { cast: false });   // nez de marche
      if (dy > 0) BX(S, cmarche, [u0 - .006 * dx - .003, top - RISE + .004, zr[0]], [u0 - .006 * dx + .003, top - .02, zr[1]], { cast: false }); }   // contremarche sombre
    // contre le mur : soubassement sombre (1 m au-dessus des nez) et plinthe rampante, parallèles à la volée
    { const zw = zr[0] < 3 ? 2.4 + .006 : 5.3 - .006, uE = dy > 0 ? NS - 1 : NS, n0 = [xa, ya + (dy > 0 ? dy * RISE : 0)], n1 = [xa + dx * RUN * uE, ya + dy * RISE * (uE + (dy > 0 ? 1 : 0))];
      const ln = Math.hypot(n1[0] - n0[0], n1[1] - n0[1]) + .3, an = Math.atan2(n1[1] - n0[1], n1[0] - n0[0]), mx = (n0[0] + n1[0]) / 2, my = (n0[1] + n1[1]) / 2;
      box3(S, dado, [ln, 1.0, .006], [mx, my + .4, zw], { r: 0, cast: false }).rotation.z = an;
      box3(S, plinthe, [ln, .13, .014], [mx, my - .01, zw + (zr[0] < 3 ? .004 : -.004)], { r: 0, cast: false }).rotation.z = an; }
    // limon côté jour (planche inclinée qui porte les marches)
    const lenS = Math.hypot(RUN * NS, HL), ang = Math.atan2(dy * HL, dx * RUN * NS);
    const lim = box3(S, sousF, [lenS, .26, .04], [xa + dx * RUN * NS / 2, ya + dy * HL / 2 - .07 + (dy > 0 ? 0 : -.04), zRampe], { r: .01, cast: false }); lim.rotation.z = ang;
    // main courante : suit la ligne des nez de marche, à 0,90 m ; barreaux plantés dans les marches, fixés sous la main courante
    const yNez = u => ya + dy * RISE * Math.min(NS, u + (dy > 0 ? 1 : 0)), uMax = dy > 0 ? NS - 1 : NS;
    const yRail = u => yNez(Math.min(u, uMax)) + .9;
    const ra = [xa, yRail(0)], rb = [xa + dx * RUN * uMax, yRail(uMax)];
    const hr = box3(S, bois, [Math.hypot(rb[0] - ra[0], rb[1] - ra[1]) + .06, .045, .055], [(ra[0] + rb[0]) / 2, (ra[1] + rb[1]) / 2 + .02, zRampe], { r: .015 });
    hr.rotation.z = Math.atan2(rb[1] - ra[1], rb[0] - ra[0]);
    for (let k = 0; k < NS * 2; k++) { const u = (k + .5) / 2, x = xa + dx * RUN * u, yb = ya + dy * RISE * Math.min(NS, Math.floor(u) + 1), yt = yRail(u);
      cyl3(S, fer, [.008, .008, yt - yb, 6], [x, (yb + yt) / 2, zRampe], { cast: false }); }
    // poteau de départ
    box3(S, bois, [.07, yRail(0) + .06 - ya - (dy > 0 ? RISE : 0), .07], [xa + dx * .035, (ya + (dy > 0 ? RISE : 0) + yRail(0) + .06) / 2, zRampe], { r: .01 });
    return { yRail, uMax };
  };
  const garde = (x, y, z0, z1) => {   // garde-corps droit en travers du jour (palier ou demi-palier)
    for (let k = 0; k <= 4; k++) cyl3(S, fer, [.008, .008, .9, 6], [x, y + .45, z0 + (z1 - z0) * k / 4], { cast: false });
    box3(S, bois, [.055, .045, z1 - z0 + .06], [x, y + .92, (z0 + z1) / 2], { r: .015 }); };
  volee(DOWN, X0, 0, 1, -1, DOWN[1] - .03);                 // descend (ce palier → demi-palier bas)
  volee(UP, X0, 0, 1, 1, UP[0] + .03);                      // monte (ce palier → demi-palier haut)
  volee(UP, XE, -HL, -1, -1, UP[0] + .03);                  // retour bas : sous la volée montante, vers l'étage du dessous
  volee(DOWN, XE, HL, -1, 1, DOWN[1] - .03);                // retour haut : au-dessus de la volée descendante, vers l'étage du dessus
  // demi-paliers (toute la largeur de la cage) et leurs garde-corps au bout du jour
  BX(S, st, [XE, -HL - .2, 2.4], [15.4, -HL, 5.3]); BX(S, st, [XE, HL - .2, 2.4], [15.4, HL, 5.3]);
  garde(XE + .03, -HL, DOWN[1] - .03, UP[0] + .03); garde(XE + .03, HL, DOWN[1] - .03, UP[0] + .03);
  // garde-corps du palier de Nora au départ du jour ; palier de l'étage du dessus (au-dessus du plafond du palier) et du dessous
  garde(X0 - .02, 0, DOWN[1] - .03, UP[0] + .03);
  BX(S, st, [9.5, 2.6, 2.2], [X0, 2 * HL, 5.5], { cast: false }).userData.plafond = true;
  BX(S, st, [10.4, -2 * HL - .2, 2.4], [X0, -2 * HL, 5.3], { cast: false });
  // murs de la cage sur trois niveaux (même enduit que le palier), fenêtre au demi-palier haut
  BX(S, cw, [11.8, -3.2, 2.2], [15.6, 5.6, 2.4], { cast: false }); BX(S, cw, [11.8, -3.2, 5.3], [15.6, 5.6, 5.5], { cast: false });
  BX(S, cw, [15.4, -3.2, 2.4], [15.6, 2.0, 5.3], { cast: false }); BX(S, cw, [15.4, 3.4, 2.4], [15.6, 5.6, 5.3], { cast: false });
  BX(S, cw, [15.4, 2.0, 2.4], [15.6, 3.4, 3.9], { cast: false }); BX(S, cw, [15.4, 2.0, 5.0], [15.6, 3.4, 5.3], { cast: false });
  BX(S, cw, [10.2, -3.2, 2.4], [10.4, -.3, 5.3], { cast: false });                                       // fond de l'étage du dessous
  BX(S, cw, [11.8, 5.5, 2.2], [15.6, 5.6, 5.5], { cast: false }).userData.plafond = true;
  // soubassement et plinthe sur les demi-paliers (murs nord, sud, est)
  for (const y of [-HL, HL]) { BX(S, dado, [XE, y, 2.405], [15.4, y + .9, 2.411], { cast: false }); BX(S, dado, [XE, y, 5.289], [15.4, y + .9, 5.295], { cast: false });
    BX(S, dado, [15.39, y, 2.4], [15.395, y + .9, 5.3], { cast: false });
    BX(S, plinthe, [XE, y, 2.405], [15.4, y + .12, 2.42], { cast: false }); BX(S, plinthe, [XE, y, 5.28], [15.4, y + .12, 5.295], { cast: false }); BX(S, plinthe, [15.38, y, 2.4], [15.395, y + .12, 5.3], { cast: false }); }
  E.vitre = BX(S, new T.MeshBasicMaterial({ color: 0x9fb0c8, fog: false }), [15.45, 2.0, 3.9], [15.47, 3.4, 5.0], { cast: false });
  const cad = M2('#8b8a86'); BX(S, cad, [15.38, 1.96, 3.86], [15.44, 2.02, 5.04], { cast: false }); BX(S, cad, [15.38, 3.38, 3.86], [15.44, 3.44, 5.04], { cast: false });
  BX(S, cad, [15.38, 2.0, 3.86], [15.44, 3.4, 3.92], { cast: false }); BX(S, cad, [15.38, 2.0, 4.98], [15.44, 3.4, 5.04], { cast: false }); BX(S, cad, [15.38, 2.0, 4.42], [15.44, 3.4, 4.48], { cast: false });
  // minuterie : applique au mur nord de la cage, un bouton lumineux près de la porte de Nora
  E.applique = BX(S, glow(0xffe2b8, 1), [12.9, 2.25, 2.41], [13.25, 2.33, 2.44], { cast: false });
  E.lumCage = pool3(S, [13.1, 2.3, 3.85], 0xffdcae, 6, 7.5, { bulb: false });
  E.lumBas = pool3(S, [14.7, -.3, 3.85], 0xd9c8b0, 1.6, 4, { bulb: false });
  E.lumFen = pool3(S, [15.0, 2.7, 4.45], 0xa9bcd8, 1.2, 4.5, { bulb: false });
  E.lumHaut = pool3(S, [13.2, 4.6, 3.85], 0xffdcae, 1.5, 4, { bulb: false });
  E.bouton = BX(S, glow(0xff9a3a, 1), [9.51, 1.18, 4.5], [9.515, 1.22, 4.54], { cast: false });
  box3(S, M2('#d8d2c4'), [.006, .08, .08], [9.505, 1.2, 4.52], { cast: false });
  // porte d'entrée de Nora, côté palier : poignée extérieure + numéro (accrochés au battant, ils tournent avec lui)
  const pe = D.portes.entree.g, lai = metal('#b4975a', 0x3a2c10);
  box3(S, lai, [.022, .022, .13], [.072, 1.0, .76], { p: pe, cast: false });
  box3(S, lai, [.006, .07, .05], [.045, 1.62, .45], { p: pe, cast: false });
  // ---- porte de Mme Perrin (mur nord, x 10,0-10,9) : vert sourd, judas, poignée, plaque ; s'ouvre vers son appartement (-z), gonds à l'ouest ----
  const ch = M2('#6b5a48');
  BX(S, ch, [9.935, 0, 2.4], [10.0, 2.165, 2.42], { cast: false }); BX(S, ch, [10.9, 0, 2.4], [10.965, 2.165, 2.42], { cast: false }); BX(S, ch, [9.935, 2.1, 2.4], [10.965, 2.165, 2.42], { cast: false });
  const g = E.portePerrin = new T.Group(); g.position.set(10.0, 0, 2.27); S.add(g);
  const leafM = M2('#fff', { map: grimeTex('#3f4a44', 71, [1, 2], 1) });
  box3(S, leafM, [.895, 2.09, .042], [.4475, 1.05, 0], { p: g, r: .006 });
  for (const [y0, y1] of [[.25, .95], [1.15, 1.9]]) box3(S, M2('#36403b'), [.62, y1 - y0, .01], [.45, (y0 + y1) / 2, .024], { p: g, cast: false });   // panneaux moulurés
  box3(S, lai, [.13, .022, .022], [.76, 1.0, .045], { p: g, cast: false }); cyl3(S, lai, [.028, .028, .012, 16], [.82, 1.0, .028], { p: g, cast: false }).rotation.x = Math.PI / 2;
  cyl3(S, lai, [.012, .012, .014, 12], [.45, 1.52, .027], { p: g, cast: false }).rotation.x = Math.PI / 2;
  box3(S, M2('#fff', { map: plaqueTex(), m: { metalness: .4, roughness: .45 } }), [.2, .05, .004], [.45, 1.38, .023], { p: g, cast: false });
  BX(S, M2('#fff', { map: grimeTex('#3b2c24', 72, [1, 1], 1.4) }), [10.05, 0, 2.42], [10.85, .012, 2.9], { cast: false });   // paillasson
  // son entrée, derrière la porte : papier peint, petite console, lampe chaude, portemanteau, tableau
  const pp = M2('#fff', { map: papierPeint() }), sol = M2('#fff', { map: grimeTex('#4a3a30', 73, [2, 1], 1) });
  BX(S, sol, [9.6, -.05, .9], [11.6, 0, 2.2], { cast: false }); BX(S, M2('#4e4842'), [9.6, H, .9], [11.6, H + .05, 2.2], { cast: false }).userData.plafond = true;
  BX(S, pp, [9.6, 0, .8], [11.6, H, .9], { cast: false }); BX(S, pp, [9.5, 0, .9], [9.6, H, 2.2], { cast: false }); BX(S, pp, [11.6, 0, .9], [11.7, H, 2.2], { cast: false });
  BX(S, M2('#3a2a20'), [10.95, 0, .9], [11.55, .8, 1.25], { r: .01 });
  cyl3(S, M2('#7a6650'), [.05, .07, .22, 14], [11.35, .91, 1.07]); E.abatPerrin = cyl3(S, M2('#d8c7a4', { m: { side: T.DoubleSide } }), [.07, .12, .16, 18], [11.35, 1.1, 1.07], { open: true });
  E.lumPerrin = pool3(S, [11.3, 1.12, 1.15], 0xffc489, 1.6, 3.2, { bulb: false });
  BX(S, M2('#2e2620'), [9.62, 1.6, 1.3], [9.66, 1.7, 1.9]); for (const z of [1.4, 1.6, 1.8]) cyl3(S, M2('#2e2620'), [.012, .012, .08, 6], [9.7, 1.66, z]).rotation.z = Math.PI / 2;
  BX(S, M2('#5c4a4e'), [9.66, .95, 1.45], [9.78, 1.65, 1.75], { r: .04 });                          // manteau
  BX(S, M2('#3a2f28'), [10.4, 1.25, .9], [10.85, 1.6, .925]); BX(S, M2('#6f6457'), [10.44, 1.29, .925], [10.81, 1.56, .93], { cast: false });
}

// ---------------- personnages ----------------
function perrin(S) {
  const h = new Hero3(S, { modele: 'f', coiffure: 'courte', hair: 0xb2afa8, sweat: 0x6a5a6e, jean: 0x3e3934, rim: .75, nom: 'Mme Perrin', seed: 5, rimCol: 0xb8c8e8 });
  const gris = new T.MeshStandardMaterial({ color: 0xb2afa8, roughness: .6, emissive: new T.Color(0xb2afa8).multiplyScalar(.12) });
  const rr = rng(21), HRp = .245;
  for (let i = 0; i < 46; i++) { const az = rr() * Math.PI * 2 - Math.PI, el = .2 + rr() * 1.35; if (Math.abs(az) < 1.0 && el < .95) continue;
    const c = new T.Mesh(new T.SphereGeometry(.052 + rr() * .02, 12, 9), gris), rad = HRp + .012;
    c.position.set(rad * Math.cos(el) * Math.sin(az), rad * Math.sin(el), rad * Math.cos(el) * Math.cos(az)); c.castShadow = true; h.head.add(c); }
  const bun = new T.Mesh(new T.SphereGeometry(.105, 20, 14), gris); bun.position.set(0, .13, -.2); bun.scale.set(1, .85, .9); bun.castShadow = true; h.head.add(bun);
  // rides : front, pattes d'oie, poches sous les yeux, plis du sourire (fines lignes plus sombres posées sur le visage)
  const ridM = new T.MeshBasicMaterial({ color: 0x7e4f3a, transparent: true, opacity: .8 }), RF = .2468;
  const surf = (x, y) => new T.Vector3(x, y, Math.sqrt(Math.max(0, RF * RF - x * x - y * y)));
  const pli = (pts, r = .0034) => { const cv = new T.CatmullRomCurve3(pts.map(([x, y]) => surf(x, y))); h.face.add(new T.Mesh(new T.TubeGeometry(cv, 16, r, 5, false), ridM)); };
  pli([[-.075, .135], [0, .145], [.075, .135]]); pli([[-.06, .162], [0, .17], [.06, .162]], .003);
  for (const sd of [-1, 1]) { pli([[.165 * sd, .045], [.195 * sd, .06]], .0026); pli([[.168 * sd, .028], [.2 * sd, .028]], .0026); pli([[.165 * sd, .012], [.193 * sd, -.004]], .0026);
    pli([[.06 * sd, -.035], [.088 * sd, -.045], [.118 * sd, -.035]], .0018); pli([[.05 * sd, -.06], [.075 * sd, -.1], [.07 * sd, -.135]], .0036); }
  // lunettes : monture écaille foncée, verres légèrement teintés, pont, branches qui rejoignent les oreilles
  const lun = new T.MeshStandardMaterial({ color: 0x4a3426, roughness: .35, metalness: .2 });
  const verre = new T.MeshStandardMaterial({ color: 0xcfe0f0, transparent: true, opacity: .22, roughness: .05, metalness: .3, depthWrite: false });
  for (const sd of [-1, 1]) { const cx = .088 * sd, p = surf(cx, .02);
    const r = new T.Mesh(new T.TorusGeometry(.05, .0085, 8, 32), lun); r.position.set(cx, .02, p.z + .03); r.scale.y = .8; h.face.add(r);
    const v = new T.Mesh(new T.CircleGeometry(.05, 28), verre); v.position.set(cx, .02, p.z + .03); v.scale.y = .8; h.face.add(v);
    const a0 = new T.Vector3(.137 * sd, .025, p.z + .03), a1 = new T.Vector3(.252 * sd, .03, -.01), d = a1.clone().sub(a0);
    const br = new T.Mesh(new T.BoxGeometry(.009, .01, d.length()), lun); br.position.copy(a0.clone().add(a1).multiplyScalar(.5)); br.lookAt(a1.clone().add(h.face.position)); br.rotation.set(0, Math.atan2(d.x, d.z), 0); h.face.add(br); }
  const pont = new T.Mesh(new T.TorusGeometry(.02, .006, 6, 12, Math.PI), lun); pont.position.set(0, .03, surf(0, .03).z + .035); h.face.add(pont);
  // broche dorée au revers du gilet
  const or = new T.MeshStandardMaterial({ color: 0xc9a25a, metalness: .7, roughness: .3, emissive: new T.Color(0x3a2a10) });
  const broche = new T.Group(); broche.position.set(.11, .4, .17); h.torso.add(broche);
  const ov = new T.Mesh(new T.TorusGeometry(.024, .006, 8, 24), or); ov.scale.y = 1.3; broche.add(ov);
  const pierre = new T.Mesh(new T.SphereGeometry(.016, 14, 10), new T.MeshStandardMaterial({ color: 0x6b1e2a, roughness: .2, metalness: .3 })); pierre.scale.set(1, 1.3, .55); broche.add(pierre);
  // gilet : boutons sur le devant
  const bt = new T.MeshStandardMaterial({ color: 0x2e262e, roughness: .5 });
  for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.SphereGeometry(.011, 8, 6), bt); b.position.set(0, .15 + i * .1, .175); h.torso.add(b); }
  // trousseau dans la main droite : deux clés modernes + la vieille clé de laiton, comme celle de Nora
  const tr = new T.Group(); tr.position.set(0, -.29, .01); h.arms[0].el.add(tr);
  const ring = new T.Mesh(new T.TorusGeometry(.02, .0028, 6, 20), metal('#c9c7c1', 0x262626)); ring.rotation.y = Math.PI / 2; tr.add(ring);
  // six clés de tailles différentes + porte-clés en cuir, et la vieille clé de laiton (même modèle que celle de Nora)
  const kk = [['#c9c7c1', 1, -.9], ['#b9b5aa', .85, -.45], ['#d2b26a', .8, .45], ['#c9c7c1', .7, .85], ['#9a9c9f', 1.05, -1.25]];
  kk.forEach(([c, sc, a], i) => { const k = cle3(metal(c, 0x262626), sc), g2 = new T.Group(); g2.rotation.x = a * .45; g2.rotation.y = (i - 2) * .12; tr.add(g2);
    k.position.set(0, -.042 * sc, 0); k.rotation.set(0, Math.PI / 2, -Math.PI / 2); g2.add(k); });
  const cuir = box3(S, M2('#7a2a24'), [.006, .055, .025], [0, -.04, .012], { p: tr, r: .003 }); cuir.rotation.x = .9;
  const kv = vieilleCle(1.3); kv.rotation.x = .1; tr.add(kv);
  return { h, tr, set(o) { h.set(Object.assign({ lid: .14 }, o)); h.torso.rotation.x += .1; h.head.rotation.x -= .07;
    const t = window.__T || 0; tr.rotation.x = .25 * Math.sin(t * 2.1) * (o.balance ?? .3); tr.rotation.z = .1 * Math.sin(t * 1.7); return h; } };
}
// la vieille clé (même modèle chez Nora et chez Mme Perrin) : laiton terni, grosse tête, pendue lame en bas
function vieilleCle(sc = 1.3) {
  const g = new T.Group(), k = cle3(metal('#c4a35e', 0x3a2c10), sc); k.position.set(0, -.045 * sc / 1.3, 0); k.rotation.set(0, Math.PI / 2, -Math.PI / 2); g.add(k); return g;
}
// silhouette (l'intruse) : matière noire unie, aucun trait du visage, jamais identifiable
function ombre(S) {
  const h = new Hero3(S, { modele: 'f', coiffure: 'courte', rim: 0, nom: 'silhouette', seed: 9, contact: .55 });
  const noir = new T.MeshBasicMaterial({ color: 0x050506 });
  h.root.traverse(o => { if (o.isMesh && o !== h.contact) o.material = noir; });
  return h;
}

// ---------------- boîte en fer d'ado (étagère à bocaux) ----------------
const BW = .26, BH = .14, BD = .17;
function boite(S, E) {
  const g = new T.Group(); g.position.set(1.86, 1.58, .125); g.rotation.y = .06; S.add(g);
  const side = M2('#fff', { map: litho('litho_cote'), m: { metalness: .45, roughness: .5 } }), inner = M2('#8d8a82', { m: { metalness: .6, roughness: .45 } });
  const ep = .004;
  box3(S, inner, [BW, ep, BD], [0, ep / 2, 0], { p: g, r: .002 });
  box3(S, side, [BW, BH, ep], [0, BH / 2, BD / 2 - ep / 2], { p: g, r: .002 });                      // devant (trou)
  box3(S, side, [BW, BH, ep], [0, BH / 2, -BD / 2 + ep / 2], { p: g, r: .002 });
  for (const s of [-1, 1]) box3(S, side, [ep, BH, BD], [s * (BW / 2 - ep / 2), BH / 2, 0], { p: g, r: .002 });
  // trou minuscule dans la façade (côté gauche, dans une fleur) + reflet de l'objectif derrière
  E.trou = cyl3(S, new T.MeshBasicMaterial({ color: 0x050505 }), [.0042, .0042, .0015, 16], [-.07, .085, BD / 2 + .0002], { p: g, cast: false }); E.trou.rotation.x = Math.PI / 2;
  const lisere = new T.Mesh(new T.TorusGeometry(.0046, .0009, 6, 18), metal('#9a958a')); lisere.position.set(-.07, .085, BD / 2 + .0008); g.add(lisere);
  E.reflet = new T.Mesh(new T.CircleGeometry(.0016, 10), new T.MeshBasicMaterial({ color: 0x8fb0ff, transparent: true, opacity: .8 })); E.reflet.position.set(-.0715, .0858, BD / 2 + .0009); g.add(E.reflet);
  // couvercle : charnière au dos, cartouche lithographiée, jupe
  const lid = E.couvercle = new T.Group(); lid.position.set(0, BH, -BD / 2); g.add(lid);
  const top = M2('#fff', { map: litho('litho_couvercle', true), m: { metalness: .45, roughness: .45 } });
  box3(S, [side, side, top, inner, side, side], [BW + .008, .006, BD + .008], [0, .003, BD / 2], { p: lid, r: 0 });
  for (const s of [-1, 1]) box3(S, side, [BW + .008, .018, .003], [0, -.006, BD / 2 + s * (BD / 2 + .004)], { p: lid, r: 0, cast: false });
  for (const s of [-1, 1]) box3(S, side, [.003, .018, BD + .008], [s * (BW / 2 + .004), -.006, BD / 2], { p: lid, r: 0, cast: false });
  // mini-caméra derrière le trou : boîtier noir, objectif, voyant rouge, sur un chiffon plié
  box3(S, M2('#5d4c5a'), [.08, .05, .07], [-.07, .03, .035], { p: g, r: .01 });
  const cam = E.camera = new T.Group(); cam.position.set(-.07, .085, .045); g.add(cam);
  box3(S, M2('#141416', { m: { roughness: .35 } }), [.038, .034, .04], [0, 0, 0], { p: cam, r: .005 });
  cyl3(S, M2('#0b0b0c', { m: { roughness: .2, metalness: .4 } }), [.009, .01, .018, 16], [0, 0, .027], { p: cam }).rotation.x = Math.PI / 2;
  const lens = new T.Mesh(new T.CircleGeometry(.0065, 16), new T.MeshStandardMaterial({ color: 0x223355, roughness: .05, metalness: .9, emissive: new T.Color(0x0d1830) })); lens.position.z = .0365; cam.add(lens);
  E.led = new T.Mesh(new T.SphereGeometry(.0022, 8, 6), new T.MeshBasicMaterial({ color: 0xff2a2a })); E.led.position.set(.013, .012, .0205); cam.add(E.led);
  // souvenirs d'ado (lettres, ticket, bracelet) et la photo déchirée posée dessus
  box3(S, M2('#d9d2c2'), [.1, .012, .07], [.06, .012, -.02], { p: g, r: .002 }).rotation.y = .2;
  box3(S, M2('#c9b8d8'), [.09, .01, .06], [.07, .022, .03], { p: g, r: .002 }).rotation.y = -.15;
  box3(S, M2('#e3c35a'), [.06, .002, .025], [.0, .009, -.055], { p: g, cast: false }).rotation.y = .5;
  const brac = new T.Mesh(new T.TorusGeometry(.022, .004, 6, 20), M2('#b03a48')); brac.rotation.x = Math.PI / 2; brac.position.set(.095, .03, -.045); g.add(brac);
  const pg = new T.PlaneGeometry(.075, .1, 6, 1), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, .004 * Math.cos(pp.getX(i) / .075 * Math.PI)); pg.computeVertexNormals();
  E.photo = new T.Mesh(pg, new T.MeshStandardMaterial({ map: photoTex(), alphaTest: .5, side: T.DoubleSide, roughness: .55 }));
  E.photo.rotation.set(-Math.PI / 2, 0, .35); E.photo.position.set(.045, .032, .0); E.photo.castShadow = true; g.add(E.photo);
  E.boiteG = g;
}

// ---------------- linge (séjour, sur le canapé) : en tas le matin, plié « à ma façon » le soir ----------------
function linge(S, E) {
  const cols = ['#7d8a96', '#c9c1b2', '#4f5d6e', '#a0646a', '#d8d3c8'], r = rng(88);
  E.tas = new T.Group(); E.tas.position.set(3.45, .55, 3.82); S.add(E.tas);
  cols.forEach((c, i) => { const m = new T.Mesh(new T.SphereGeometry(.13, 10, 7), M2(c, { flat: true }));
    const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (1 + (r() - .5) * .5), p.getY(k) * (.35 + r() * .25), p.getZ(k) * (1 + (r() - .5) * .5)); m.geometry.computeVertexNormals();
    m.position.set((r() - .5) * .35, .02 + i * .025, (r() - .5) * .22); m.rotation.y = r() * 3; m.castShadow = m.receiveShadow = true; E.tas.add(m); });
  E.plie = new T.Group(); E.plie.position.set(3.45, .55, 3.82); S.add(E.plie);
  cols.forEach((c, i) => { const m = box3(S, M2(c), [.3, .038, .22], [0, .02 + i * .04, 0], { p: E.plie, r: .012 }); m.rotation.y = (i % 2 ? .006 : -.004); });
  // pliage « à sa façon » : chaque pile roulée en trois, avec un bord retourné visible sur le dessus
  box3(S, M2(cols[4]), [.3, .012, .06], [0, .22, -.07], { p: E.plie, r: .005, cast: false });
}

// ---------------- cadrages propres à l'épisode ----------------
const anchors = {
  'palier.depuis_porte':  { cible: [11.6, 1.05, 3.55], distance: 2.25, angle: -1.42, hauteur: .06 },   // depuis le seuil de Nora : escalier vide + porte Perrin à gauche
  'palier.escalier':      { cible: [13.0, .1, 3.85], distance: 2.3, angle: -1.75, hauteur: .42 },
  'palier.perrin':        { cible: [10.55, 1.25, 2.45], distance: 2.3, angle: .52, hauteur: .02 },
  'perrin.visage':        { cible: [10.75, 1.42, 2.62], distance: 1.25, angle: .42, hauteur: .02 },
  'perrin.cles':          { cible: [9.96, .78, 3.88], distance: .34, angle: -1.3, hauteur: .1 },     // trousseau de Mme Perrin, depuis l'intérieur
  'nora.cle':             { cible: [8.93, .9, 3.86], distance: .34, angle: -1.3, hauteur: .1 },
  'boite.trou':           { cible: [1.79, 1.665, .22], distance: .2, angle: .06, hauteur: .04 },
  'boite.etagere':        { cible: [2.3, 1.66, .12], distance: 1.05, angle: .18, hauteur: .1 },
  'boite.dedans':         { cible: [1.88, 1.62, .13], distance: .42, angle: .25, hauteur: .95 },
  'boite.photo':          { cible: [1.905, 1.615, .125], distance: .19, angle: .1, hauteur: 1.25 },
  'chambrelibre.porte':   { cible: [7.5, 1.05, 4.4], distance: 1.0, angle: Math.PI - .15, hauteur: .05 },
  'sejour.linge':         { cible: [3.45, .62, 3.82], distance: 1.3, angle: 2.75, hauteur: .45 },
  'palier.porte_nora':    { cible: [9.3, 1.2, 3.85], distance: 2.4, angle: 1.571, hauteur: .05 }      // la porte de Nora vue du palier
};

// ---------------- interface ----------------
return {
  anchors,
  ajouts(S, D) { const E = D.ep2 = {};
    palier(S, D, E); boite(S, E); linge(S, E);
    E.perrin = perrin(S); E.ombre = ombre(S);
    E.cleNora = vieilleCle(1.3); E.cleNora.visible = false; S.add(E.cleNora);
    return E; },
  // o.perrinPorte 0..1 (angle d'ouverture, 1 = 70°) · o.boite { ouv 0..1, camRot 0..1 (1 = tournée vers le mur), photo, led } · o.linge 'tas'|'plie'|null
  // o.cage 0..1 (minuterie de la cage) · o.perrinLampe 0..1 · o.fen 0..1 (jour dans la fenêtre de la cage)
  anime(D, t, o = {}) { const E = D.ep2; window.__T = t;
    E.masques.forEach(m => m.visible = false);
    E.portePerrin.rotation.y = 1.22 * (o.perrinPorte || 0);
    const cg = o.cage ?? .8; setK(E.lumCage, cg); E.applique.material.color.setRGB(1, .89, .72).multiplyScalar(.2 + .8 * cg); setK(E.lumBas, .5 + .5 * cg);
    const fe = o.fen ?? 1; setK(E.lumFen, fe); E.vitre.material.color.setRGB(.62, .69, .78).multiplyScalar(.25 + .75 * fe);
    setK(E.lumPerrin, o.perrinLampe ?? 1); E.abatPerrin.material.emissive.setRGB(.5, .4, .28).multiplyScalar(o.perrinLampe ?? 1);
    E.bouton.material.color.setRGB(1, .6, .23).multiplyScalar(.5 + .5 * Math.max(0, Math.sin(t * 3)));
    const b = o.boite || {}; E.couvercle.rotation.x = -1.95 * easeInOut(clamp(b.ouv || 0)); E.camera.rotation.y = Math.PI * easeInOut(clamp(b.camRot || 0));
    E.photo.visible = !!b.photo; E.camera.visible = b.cam !== false; E.led.visible = b.led !== false && (t % 1.2) < .9;
    E.tas.visible = o.linge === 'tas'; E.plie.visible = o.linge === 'plie';
    if (!o.perrin) E.perrin.h.root.visible = false; else { E.perrin.h.root.visible = true; E.perrin.set(o.perrin); }
    if (!o.ombre) E.ombre.root.visible = false; else { E.ombre.root.visible = true; E.ombre.set(Object.assign({ blink: 0 }, o.ombre)); }
    E.cleNora.visible = !!o.cleNora; if (o.cleNora) { const c = o.cleNora; E.cleNora.position.set(c.x, c.y, c.z); E.cleNora.rotation.set(.25 * Math.sin(t * 2), c.ry ?? 0, .1 * Math.sin(t * 1.6)); }
  }
};
})();
// Contrôle des modèles EP2 (sans voix) : un plan par seconde. index3d.html?scenes=scenes3d_ep2_modeles.js
const shots = [];
const DURV = 14;
window.HAND3 = 0;
const CFG = { handheld: 0, pill: false, clock: t => fmt(7 * 3600 + 5 * 60 + t), labelA: 'A', labelB: 'B', btnT: [99, 99], pA: [99, 99], pB: [99, 99], both: 99,
  gradeTop: '#5a5048', gradeBottom: '#141a26', fogColor: '170,165,160' };
const RED = [];
const W = new THREE.Vector3();
const L = lieu3d('quivitchezmoi_appartement', {
  anchors: EP2.anchors,
  ajouts(S, D) { EP2.ajouts(S, D); D.nora = new Hero3(S, { modele: 'f', rim: .7, nom: 'Nora' }); },
  etat: (D, t) => ({ moment: 'matin', heure: '19:02', entree: t < 4 || t >= 12 || (t >= 7 && t < 8) || t >= 10 ? 1 : 0, palier: .45, cles: false, tasse: false, mot: false, vapeur: 0 }),
  anime(D, t) {
    const i = Math.floor(t);
    EP2.anime(D, t, {
      perrinPorte: i === 1 || i === 2 || i === 12 ? .35 : 0,
      perrin: i === 1 || i === 2 || i === 12 ? { x: 10.72, z: 2.58, ry: .25, expr: 'neutre' } : i === 7 ? { x: 9.85, z: 3.85, ry: -1.571, arms: [[-.35, .12, -.9], null] } : null,
      boite: { ouv: i === 5 || i === 6 ? 1 : 0, camRot: i === 5 ? 1 : 0, photo: i >= 5 },
      linge: i === 11 ? 'plie' : 'tas',
      ombre: i === 8 ? { x: 2.6, z: 1.3, ry: Math.PI, arms: [null, [-1.25, .1, -.5]] } : null,
      cleNora: null
    });
    D.nora.root.visible = i === 10;
    if (i === 10) D.nora.set({ x: 9.05, z: 3.95, ry: 1.571, expr: 'inquiet' });
  }
});
const P = (t0, loc, o) => shots.push({ t0, loc, tr: 'cut', cam: () => ({ z: 1 }), build: g => L.plan(g, o) });
P(0, 'PALIER', { cam: c => aim(c, 'palier.depuis_porte') });
P(1, 'PALIER', { cam: c => aim(c, 'palier.perrin') });
P(2, 'PALIER', { cam: c => aim(c, 'perrin.visage') });
P(3, 'PALIER', { cam: c => aim(c, 'palier.escalier') });
P(4, 'CUISINE', { cam: c => aim(c, 'boite.trou') });
P(5, 'CUISINE', { cam: c => aim(c, 'boite.dedans') });
P(6, 'CUISINE', { cam: c => aim(c, 'boite.photo') });
P(7, 'ENTRÉE', { cam: (c, lt, t, D) => { D.ep2.perrin.tr.getWorldPosition(W); aim(c, [W.x, W.y - .03, W.z], .42, -1.15, .12); } });
P(8, 'CUISINE', { cam: c => aim(c, [2.4, 1.2, 1.0], 2.2, .35, .08) });
P(9, 'CHAMBRE LIBRE', { cam: c => aim(c, 'chambrelibre.porte'), fov: 60 });
P(10, 'PALIER', { cam: c => aim(c, 'palier.porte_nora') });
P(11, 'SÉJOUR', { cam: c => aim(c, 'sejour.linge') });
P(12, 'PALIER', { cam: c => look(c, [13.6, 1.75, 3.85], [9.6, 1.0, 3.6]) });
P(13, 'ESCALIER', { cam: c => look(c, [15.0, 3.0, 3.85], [12.3, -.7, 3.85]) });
