// looks.js — variantes du personnage (validées le 22/11/2026). À charger après core.js :
//   <script src="core.js"></script><script src="looks.js"></script><script src="scenes2.js"></script>
// Même dessin, mêmes proportions, mêmes expressions, mêmes marches que Fig : seules la palette et la coiffure changent.
//   const fig = new Look(parent, LOOKS.heroine);   // puis fig.set({ x, y, s, expr, ... }) comme pour Fig
// Règles : une histoire = une version de héros (choisie à l'EP1, jamais changée en cours). Le jaune est réservé au héros / à l'héroïne
// ; les secondaires (ex. les clients de l'ascenseur, autres personnes) n'ont jamais de sweat jaune.
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); }

class Look extends Fig {
  // look = { pal?: {yel, yel2, skin, skin2, hair, jean, shoe}, style?: 'hero'|'bob'|'bun'|'quiff'|'elder', seed?, opts?: {...} }
  // opts (usure, 0..1, facultatif) : longHair (bool), stubble (barbe), grey (gris), circles (cernes), wear (sweat usé)
  constructor(parent, look) {
    const saved = Object.assign({}, C);
    Object.assign(C, look.pal || {});
    super(parent, { seed: look.seed || 1 });
    Object.assign(C, saved);
    const P = look.pal || {}, hc = P.hair || C.hair, o = look.opts || {};
    if (P.yel) { A(this.sArmF, { stroke: shade(P.yel, .72) }); A(this.sArmO, { stroke: shade(P.yel, .86) }); }
    if (P.jean) A(this.sLegF, { stroke: shade(P.jean, .78) });
    const h = this.head, hk = [...h.children];      // [col, cou, tête, frange, reflet, visage, capuche]
    const H = this.sHead, sk = [...H.children];     // [cou, tête, cheveux, oreille, œil, pupille, sourcil, bouche]
    const mk = (tag, at) => el(tag, at);
    const ins = (par, node, ref) => par.insertBefore(node, ref);
    const fr = (d, fill, op) => mk('path', { d, fill, opacity: op });
    const st = look.style;
    const back = 'M-27,-132 C-32,-116 -31,-102 -25,-95 C-18,-92 -12,-96 -10,-100 L10,-100 C12,-96 18,-92 25,-95 C31,-102 32,-116 27,-132 C25,-153 -25,-153 -27,-132 Z';
    const sback = 'M-12,-146 Q-31,-134 -29,-110 Q-27,-94 -17,-93 Q-10,-96 -9,-104 Q-6,-116 -8,-126 Z';
    if (st === 'bob') {                              // héroïne : cheveux mi-longs, mèches devant les joues
      ins(h, fr(back, hc), hk[1]);
      ins(h, fr('M-24.5,-131 Q-28,-116 -23.5,-103 Q-19.5,-110 -20,-127 Z', hc), this.face);
      ins(h, fr('M24.5,-131 Q28,-116 23.5,-103 Q19.5,-110 20,-127 Z', hc), this.face);
      ins(H, fr(sback, hc), sk[3]);
    }
    if (st === 'bun') {                              // chignon haut
      ins(h, mk('circle', { cx: 9, cy: -153, r: 9.5, fill: hc }), this.face);
      ins(H, mk('circle', { cx: -14, cy: -147, r: 10, fill: hc }), sk[3]);
    }
    if (st === 'quiff') {                            // mèche relevée + barbe courte
      ins(h, fr('M-20,-140 Q-8,-163 14,-153 Q22,-149 24,-138 Q8,-150 -20,-140 Z', hc), this.face);
      this.face.insertBefore(fr('M-18,-116 Q-17,-101.5 0,-101.5 Q17,-101.5 18,-116 Q9,-110 0,-110 Q-9,-110 -18,-116 Z', hc, .55), this.face.firstChild);
      ins(H, fr('M0,-148 Q10,-162 26,-148 Q18,-150 8,-146 Z', hc), sk[3]);
      ins(H, fr('M-4,-112 Q4,-100 20,-104 Q24,-108 25,-114 Q20,-108 12,-108 Q4,-108 -4,-112 Z', hc, .55), sk[3]);
    }
    if (st === 'elder') {                            // lunettes rondes, sourcils clairs (cheveux gris : via pal.hair)
      [-9.5, 9.5].forEach(x => el('circle', { cx: x, cy: -128, r: 10.2, fill: 'none', stroke: '#25232c', 'stroke-width': 1.8 }, this.face));
      el('path', { d: 'M-0.8,-129 Q0,-131.5 0.8,-129', fill: 'none', stroke: '#25232c', 'stroke-width': 1.6 }, this.face);
      el('path', { d: 'M-19.6,-129 L-24.5,-131 M19.6,-129 L24.5,-131', fill: 'none', stroke: '#25232c', 'stroke-width': 1.6 }, this.face);
      this.brows.forEach(b => A(b, { stroke: '#8d8982' })); A(this.sBrow, { stroke: '#8d8982' });
      el('circle', { cx: 15, cy: -128, r: 8.6, fill: 'none', stroke: '#25232c', 'stroke-width': 1.8 }, H);
      el('path', { d: 'M6.5,-128 L-4,-126', fill: 'none', stroke: '#25232c', 'stroke-width': 1.6 }, H);
    }
    // ----- doubles vieillis du héros (options) -----
    if (o.longHair) { ins(h, fr(back, hc), hk[1]); ins(H, fr(sback, hc), sk[3]); }
    if (o.stubble) {
      this.face.insertBefore(fr('M-18,-116 Q-17,-101.5 0,-101.5 Q17,-101.5 18,-116 Q9,-110 0,-110 Q-9,-110 -18,-116 Z', hc, .12 + .43 * o.stubble), this.face.firstChild);
      ins(H, fr('M-4,-112 Q4,-100 20,-104 Q24,-108 25,-114 Q20,-108 12,-108 Q4,-108 -4,-112 Z', hc, .12 + .43 * o.stubble), sk[3]);
    }
    if (o.grey) {                                    // mèche et tempes grises
      const g = '#c4bfb6', op = .3 + .65 * o.grey;
      ins(h, fr('M-10,-146 Q0,-150.5 10,-146 Q2,-141 -8,-143 Z', g, op), this.face);
      ins(h, mk('ellipse', { cx: -22, cy: -136, rx: 2.8, ry: 6.5, fill: g, opacity: op }), this.face);
      ins(h, mk('ellipse', { cx: 22, cy: -136, rx: 2.8, ry: 6.5, fill: g, opacity: op }), this.face);
      ins(H, fr('M-6,-141 Q4,-147 14,-142 Q6,-139 -2,-136 Z', g, op), sk[3]);
    }
    if (o.circles) {                                 // cernes sous les yeux (dessinés sous les yeux)
      [-9.5, 9.5].forEach(x => this.face.insertBefore(mk('ellipse', { cx: x, cy: -119.8, rx: 6.6, ry: 2.2, fill: '#5a3d52', opacity: .55 * o.circles }), this.face.firstChild));
      el('ellipse', { cx: 15, cy: -120, rx: 5, ry: 2.2, fill: '#5a3d52', opacity: .55 * o.circles }, H);
    }
    if (o.wear) {                                    // sweat usé : pièces, trous, bas effiloché
      const w = o.wear, dk = shade(P.yel || C.yel, .62), b = this.body;
      el('ellipse', { cx: -16, cy: -72, rx: 6.5, ry: 4.2, fill: dk, opacity: .55 * w }, b);
      el('ellipse', { cx: 15, cy: -62, rx: 5, ry: 3.4, fill: dk, opacity: .5 * w }, b);
      el('ellipse', { cx: 9, cy: -90, rx: 3, ry: 2, fill: '#3a2a14', opacity: .7 * w }, b);
      el('ellipse', { cx: -9, cy: -58, rx: 2.4, ry: 1.7, fill: '#3a2a14', opacity: .65 * w }, b);
      el('path', { d: 'M-24,-52 l2,5 M-18,-52 l2,3 M-6,-52 l2,6 M8,-52 l2,4 M18,-52 l2,5', fill: 'none', stroke: dk, 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: .7 * w }, b);
      el('ellipse', { cx: -2, cy: -70, rx: 5, ry: 3.5, fill: dk, opacity: .5 * w }, this.sBody);
      el('ellipse', { cx: 8, cy: -90, rx: 2.6, ry: 1.8, fill: '#3a2a14', opacity: .7 * w }, this.sBody);
    }
  }
}

const LOOKS = {
  hero:    { style: 'hero', seed: 1 },                                  // héros (référence : Fig d'origine)
  heroine: { style: 'bob', seed: 2 },                                   // héroïne : même avatar, cheveux mi-longs, sweat jaune
  // seconds rôles (jamais de jaune) : à prendre tels quels ou à réadapter (couleur de sweat, peau, cheveux) pour une histoire donnée
  s1: { style: 'bun', seed: 3,   pal: { yel: '#3f8f8a', yel2: '#2c6a66', skin: '#b07a54', skin2: '#8f5f3f', hair: '#2a1a14', jean: '#2f3340' } },   // ex. médecin (chignon, sweat teal)
  s2: { style: 'quiff', seed: 4, pal: { yel: '#7a68a8', yel2: '#574a7e', skin: '#f0c9a6', skin2: '#d4a583', hair: '#17151c', jean: '#3b3a4a' } },   // ex. voisin, collègue (barbe courte, sweat violet)
  s3: { style: 'elder', seed: 5, pal: { yel: '#6f8a58', yel2: '#4e6540', skin: '#e2b894', skin2: '#c0916f', hair: '#c9c6c0', jean: '#4a4036' } }    // ex. gardien, ancien (lunettes, cheveux gris, sweat vert)
};
