// core3d.js — moteur 3D du kit (Three.js, fichier three.iife.js). Charger après core.js, avant le fichier de scènes.
// Principe : chaque plan 3D est rendu dans une image placée dans le plan SVG. Toute la charte 2D s'applique donc
// sans rien changer : étalonnage terne, lift, grain, texture, brume, poussières, vignette, caméra à l'épaule, fondus,
// coupes, bandeau, sous-titres, boutons. On peut dessiner par-dessus en SVG (lightCone, darkness, grime, textes).
// Unités : 1 = 1 m. Le héros mesure 1,5 m (1 px du personnage 2D = 1 cm).
(function () {
if (typeof THREE === 'undefined') return;
const T = THREE;

// ---------- rendu partagé ----------
const R3 = window.R3 = {
  W: 1080, H: 1920, q: .9,
  init() {
    if (this.r) return;
    const c = document.createElement('canvas'); c.width = this.W; c.height = this.H;
    const r = this.r = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(this.ss || 1); r.setSize(this.W, this.H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = { aces: T.ACESFilmicToneMapping, agx: T.AgXToneMapping }[this.tm] ?? T.NoToneMapping; r.toneMappingExposure = this.expo || 1;
  },
  snap(S, cam) { this.init(); this.r.render(S, cam); return this.r.domElement.toDataURL('image/jpeg', this.q); }
};
// Réglages par l'adresse de la page : ?ss=1.5 (suréchantillonnage, version finale seulement), ?jpeg (ancien mode : image JPEG 0,9 dans le SVG)
// rendu tonal : AgX, exposition 1,1 (choisi le 24/11 parmi aucun / ACES / AgX) ; ?tm=aucun|aces|agx&expo=… pour un essai
{ const Q = new URLSearchParams(location.search); R3.ss = +(Q.get('ss') || 1); R3.mode = Q.has('jpeg') ? 'jpeg' : 'canvas'; R3.tm = Q.get('tm') || 'agx'; R3.expo = +(Q.get('expo') || (R3.tm === 'agx' ? 1.1 : 1)); }
// Surface d'affichage d'un plan 3D dans le SVG. Mode 'canvas' (défaut) : l'image WebGL est copiée telle quelle dans un canvas
// (foreignObject), sans compression ; l'étalonnage SVG, la caméra à l'épaule et les fondus s'appliquent comme avant.
// Avec R3.ss > 1, la 3D est rendue plus grand puis réduite (bords lisses).
R3.surface = function (g) {
  if (this.mode === 'jpeg') { const img = el('image', { x: 0, y: 0, width: 540, height: 960, preserveAspectRatio: 'none' }, g); return (S, cam) => img.setAttribute('href', R3.snap(S, cam)); }
  const fo = el('foreignObject', { x: 0, y: 0, width: 540, height: 960 }, g);
  const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; c.style.cssText = 'display:block;width:540px;height:960px';
  fo.appendChild(c); const x = c.getContext('2d', { alpha: false }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  return (S, cam, o = {}) => { this.init(); R3.prep(S); const back = R3.ombres(S, cam, o.ombres); this.r.render(S, cam); back(); x.drawImage(this.r.domElement, 0, 0, c.width, c.height); };
};
// au plus 2 lumières avec ombres par plan (vitesse) : on garde celles qui comptent le plus pour ce que voit la caméra,
// ou celles nommées par le plan (o.ombres = ['fenetre cuisine', …], noms = light.name). Les autres sont rendues sans ombre pour cette image.
R3.maxOmbres = 2;
R3.ombres = (S, cam, noms) => {
  const ls = []; S.traverse(l => { if (l.isLight && l.castShadow && l.visible && l.intensity > 0) ls.push(l); });
  R3.ombresDemandees = ls.length; R3.ombresRendues = Math.min(ls.length, R3.maxOmbres);
  if (ls.length <= R3.maxOmbres) return () => {};
  const f = new T.Vector3(0, 0, -3).applyMatrix4(cam.matrixWorld), lp = new T.Vector3(), d = new T.Vector3(), tg = new T.Vector3();
  const score = l => { if (noms && noms.includes(l.name)) return 1e9; l.getWorldPosition(lp); let s = l.intensity / (1 + lp.distanceToSquared(f));
    if (l.isSpotLight) { l.target.getWorldPosition(tg); const cosA = d.subVectors(f, lp).normalize().dot(tg.sub(lp).normalize()); s *= cosA > Math.cos(l.angle * 1.3) ? 1 : .25; } return s; };
  // 25/11 : choix figé pour tout le plan (une caméra par plan) — recalculé à chaque image, il basculait avec le vacillement des lumières
  //         et les ombres clignotaient sur les meubles (« saccades » près de la fenêtre de la cuisine, EP1 0:13 et 0:39)
  let keep = cam.userData.ombresKeep;
  if (!keep) keep = cam.userData.ombresKeep = new Set(ls.slice().sort((a, b) => score(b) - score(a)).slice(0, R3.maxOmbres).map(l => l.uuid));
  const off = ls.filter(l => !keep.has(l.uuid)); off.forEach(l => l.castShadow = false);
  return () => off.forEach(l => l.castShadow = true);
};
// tramage (dithering) de toutes les matières : supprime les bandes dans les dégradés sombres (vérifié le 24/11 : elles venaient du 8 bits, pas du JPEG)
R3.prep = S => { if (S.userData.prep === S.children.length) return; S.userData.prep = S.children.length;
  S.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (!m.dithering && !m.isShaderMaterial) { m.dithering = true; m.needsUpdate = true; } }); }); };

R3.nScenes = 0; window.SCENES3D = () => R3.nScenes;
// rendu d'une vue fixe en PNG (vues de référence des lieux) : taille au choix, renvoie un canvas 2D
R3.vue = function (S, cam, w, h) {
  this.init(); const r = this.r; r.setSize(w, h, false); r.render(S, cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(r.domElement, 0, 0, w, h);
  r.setSize(this.W, this.H, false); return c;
};

// Plan 3D. build(S, cam, g) construit la scène et renvoie update(lt, t) ; ce qui est ajouté à g en SVG passe au-dessus.
// o : bg, fog (couleur), fogD (densité, 0,06 à 0,14), fov, amb (lumière d'ambiance, 0,25 par défaut), ambCol.
// Pour un décor persistant (le même pour tous les plans d'un lieu), utiliser lieu3d() plus bas.
window.shot3d = function (g, build, o = {}) {
  const S = new T.Scene(); R3.nScenes++;
  S.background = new T.Color(o.bg ?? 0x05080d);
  S.fog = new T.FogExp2(o.fog ?? 0x0a1220, o.fogD ?? .09);
  S.add(new T.HemisphereLight(o.ambCol ?? 0x5a6c90, 0x0a0c12, o.amb ?? .5));
  const cam = new T.PerspectiveCamera(o.fov ?? 50, 540 / 960, .05, 80);
  const put = R3.surface(g);
  const upd = build(S, cam, g);
  return (lt, t) => { if (upd) upd(lt, t); put(S, cam); };
};
window.V3 = (x, y, z) => new T.Vector3(x, y, z);
window.look = (cam, p, at) => { cam.position.set(...p); cam.lookAt(...at); };

// ---------- caméra : aim / camKeys / pushIn (API inchangée) + ancrages des lieux ----------
// aim(cam, point, distance, angle, hauteur, secousse) : vise le point [x,y,z] à la distance d, angle horizontal (rad, 0 = de face,
// caméra du côté +z), hauteur (rad). aim(cam, 'zone.cadrage', o) : même chose depuis un ancrage du lieu courant ;
// o = distance (nombre) ou { d, dd (ajout à la distance), yaw, dyaw, pitch, dpitch, dc: [dx,dy,dz] (décalage de la cible), j: secousse }.
const anchorOf = n => {
  if (n && typeof n === 'object' && !Array.isArray(n)) return n;
  const L = R3.lieu, a = L && L.anchors[n];
  if (!a) throw new Error('Ancrage inconnu : « ' + n + ' »' + (L ? ' dans ' + L.id : ' (aucun lieu courant)'));
  return a;
};
window.ancrage = anchorOf;
window.aim = function (cam, p, d, yaw = 0, pitch = .12, j = [0, 0]) {
  if (!Array.isArray(p)) {
    const a = anchorOf(p), o = typeof d === 'number' ? { d } : (d || {}), c = a.cible, dc = o.dc || [0, 0, 0];
    return aim(cam, [c[0] + dc[0], c[1] + dc[1], c[2] + dc[2]], (o.d ?? a.distance) + (o.dd || 0), (o.yaw ?? a.angle) + (o.dyaw || 0), (o.pitch ?? a.hauteur) + (o.dpitch || 0), o.j || [0, 0]);
  }
  // caméra à l'épaule en 3D (25/11, window.HAND3 = amplitude, ex. .6) : appliquée en 2D sur l'image 3D, elle était arrondie au pixel
  // par le navigateur (sauts d'1 px toutes les 4 images, saccades sur les fenêtres et les meubles) ; ici le mouvement reste continu
  if (window.HAND3 && typeof handheld === 'function') { const h = handheld(window.__T || 0, window.HAND3, 7), k = .0021 * d; j = [j[0] + h.px * k, j[1] + h.py * k]; }
  const cx = p[0] + Math.sin(yaw) * Math.cos(pitch) * d, cy = p[1] + Math.sin(pitch) * d, cz = p[2] + Math.cos(yaw) * Math.cos(pitch) * d;
  cam.position.set(cx + j[0], cy + j[1], cz); cam.lookAt(p[0] + j[0] * .5, p[1] + j[1] * .5, p[2]);
};
// clé de caméra = [px, py, pz, d, yaw, pitch] ; ak('zone.cadrage', o) → la clé d'un ancrage (mêmes réglages o que aim)
window.ak = (n, o = {}) => { const a = anchorOf(n), c = a.cible, dc = o.dc || [0, 0, 0];
  return [c[0] + dc[0], c[1] + dc[1], c[2] + dc[2], (o.d ?? a.distance) + (o.dd || 0), (o.yaw ?? a.angle) + (o.dyaw || 0), (o.pitch ?? a.hauteur) + (o.dpitch || 0)]; };
window.aimK = (cam, k, j) => aim(cam, k.slice(0, 3), k[3], k[4], k[5], j);
// camKeys(t, [[t0, clé ou 'ancrage'], [t1, …], …], durée de transition) → clé lissée
window.camKeys = (t, keys, dur = .3) => steps(t, keys.map(([k, v]) => [k, typeof v === 'string' ? ak(v) : v]), dur);
window.shake3 = (t, times, a = .03) => { const s = shake(t, times, 1, .45); return [s[0] * a, s[1] * a]; };
window.pushIn = (lt, d, z0, z1) => lerp(z0, z1, easeIn(clamp(lt / d)));   // poussée qui accélère vers la fin du plan
// place d'un personnage : place('zone.nom') → { x, z, ry } (à passer à hero.set)
window.place = n => { const a = anchorOf(n); return { x: a.pos[0], z: a.pos[2], ry: a.ry ?? 0 }; };

// ---------- lieux persistants ----------
// Un lieu = un module lieux/<serie>_<lieu>.js qui appelle lieu({ id, serie, nom, dims, env, anchors, repos, build, state, life }).
//   build(S) construit le décor UNE fois et renvoie D ; state(D, t, o) applique l'état (lumières, portes, écrans) ;
//   life(D, t) anime l'ambiance (toujours appelée) ; anchors : cadrages { cible, distance, angle, hauteur } et places { pos, ry }.
// Dans un fichier de scènes : const L = lieu3d('id', { ajouts(S, D), etat(D, t, o), anime(D, t, o), anchors });
//   puis chaque plan : build: g => L.plan(g, { cam: (cam, lt, t, D) => aim(cam, 'zone.cadrage'), ...réglages du plan })
// Le décor est construit une seule fois par épisode et partagé par tous ses plans : les plans ne déplacent que la caméra.
const LX = window.LIEUX = window.LIEUX || {};
window.LIEUX_DIR = window.LIEUX_DIR ?? 'lieux/';
window.LIEUX_ERREURS = window.LIEUX_ERREURS || [];
window.LIEUX_AVERT = window.LIEUX_AVERT || [];   // avertissements (collisions…) : affichés par shot / render
const lieuErr = m => { LIEUX_ERREURS.push(m); console.error(m); };
window.lieu = def => (LX[def.id] = def);

// empreinte : signature de chaque objet du décor (forme, matière, position monde au mm), des ancrages et de l'ambiance
const cyrb = (s, seed = 0) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'); };
const nr = (v, k = 1000) => String(Math.round(v * k) / k || 0);
const hexOf = c => c && c.isColor ? c.getHexString() : '';
function sigMat(m) {
  if (!m) return '';
  if (Array.isArray(m)) return m.map(sigMat).join('|');
  if (m.isShaderMaterial) return 'Shader:' + hexOf(m.uniforms.c && m.uniforms.c.value) + ':' + nr(m.uniforms.op ? m.uniforms.op.value : 0);
  return [m.type, hexOf(m.color), hexOf(m.emissive), nr(m.opacity ?? 1), nr(m.roughness ?? 0), nr(m.metalness ?? 0), m.flatShading ? 'f' : '',
    m.map ? (m.map.userData.key || 'tex') : '', m.transparent ? 't' : ''].join(':');
}
function sigObj(o) {
  o.updateWorldMatrix(true, false);
  const e = o.matrixWorld.elements, M = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14].map(i => nr(e[i])).join(',');
  const pos = '(' + [12, 13, 14].map(i => nr(e[i], 100)).join(' ') + ')';
  if (o.isLight) {
    const tg = o.target ? (o.target.updateWorldMatrix(true, false), o.target.matrixWorld.elements.slice(12, 15).map(v => nr(v)).join(',')) : '';
    return { s: ['L', o.type, hexOf(o.color), nr(o.base ?? o.intensity), nr(o.distance ?? 0), nr(o.angle ?? 0), nr(o.penumbra ?? 0), o.castShadow ? 's' : '', M, tg].join(';'), d: o.type + ' ' + pos };
  }
  const g = o.geometry, pa = g.attributes.position; if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox, sz = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].map(v => nr(v));
  return { s: ['M', g.type, pa.count, sz.join('x'), sigMat(o.material), o.visible ? '' : 'h', M].join(';'), d: g.type + ' ' + sz.join('×') + ' ' + pos };
}
function empreinte(S, def) {
  const objs = [];
  const walk = o => { if (o.userData.perso || o.userData.env) return; if (o.isMesh || o.isLight) objs.push(o); o.children.forEach(walk); };
  S.children.forEach(walk);
  const list = objs.map(o => { const r = sigObj(o); return { o, h: cyrb(r.s), d: r.d }; });
  const extra = Object.keys(def.anchors || {}).sort().map(n => { const s = 'A;' + n + ';' + JSON.stringify(def.anchors[n], (k, v) => typeof v === 'number' ? +nr(v) : v); return { h: cyrb(s), d: 'ancrage ' + n }; });
  extra.push({ h: cyrb('E;' + JSON.stringify(def.env || {})), d: 'ambiance (env)' });
  const all = list.concat(extra), hash = cyrb(all.map(x => x.h).sort().join(''));
  return { hash, list, all };
}
window.empreinteLieu = empreinte;

// charge le module d'un lieu (et le registre des lieux validés) pendant la lecture de la page
const loadScript = src => { if (document.readyState === 'loading') document.write('<script src="' + src + '"><\/script>'); };
let regAsked = false;
window.lieu3d = function (id, ext = {}) {
  if (!LX[id]) loadScript(LIEUX_DIR + id + '.js');
  if (!regAsked && !window.REGISTRE) { regAsked = true; loadScript(LIEUX_DIR + 'registre.js'); }
  let X = null;
  const get = () => X || (X = construireLieu(id, ext));
  const handle = { id,
    get S() { return get().S; }, get D() { return get().D; }, get anchors() { return get().anchors; }, get hash() { return get().hash; },
    // un plan : o.cam(cam, lt, t, D) (obligatoire), o.fov, o.env { fogD, amb } (ce plan seulement), o.over(g) → update SVG par-dessus,
    // o.life (false = ambiance figée), et tout réglage lu par ext.etat / ext.anime (ex. sas: 1, hero: tt => ({...}))
    plan(g, o = {}) {
      const put = R3.surface(g);
      const cam = new T.PerspectiveCamera(o.fov ?? 50, 540 / 960, .05, 80);
      const over = o.over ? o.over(g) : null;
      return (lt, t) => { const L = get(); L.frame(t, o); o.cam(cam, lt, t, L.D); cam.updateMatrixWorld(); L.collisions(t); if (over) over(lt, t); put(L.S, cam, o); };
    }
  };
  return handle;
};
function construireLieu(id, ext) {
  const def = LX[id];
  if (!def) throw new Error('Lieu inconnu : ' + id + ' (fichier ' + LIEUX_DIR + id + '.js absent ?)');
  const env = Object.assign({ bg: 0x05080d, fog: 0x0a1220, fogD: .09, amb: .5, ambCol: 0x5a6c90, gnd: 0x0a0c12 }, def.env);
  const S = new T.Scene(); R3.nScenes++;
  S.background = new T.Color(env.bg); S.fog = new T.FogExp2(env.fog, env.fogD);
  const hemi = new T.HemisphereLight(env.ambCol, env.gnd, env.amb); hemi.userData.env = true; S.add(hemi);
  const D = def.build(S) || {};
  D.hemi = hemi;   // state() peut moduler l'ambiance (nuit / jour) : remise à env.amb à chaque image avant state()
  const E = empreinte(S, def);
  // validation : le décor doit porter l'empreinte enregistrée dans lieux/registre.json (check_lieux --valider)
  const reg = window.REGISTRE && REGISTRE[id];
  if (!reg) lieuErr('LIEU NON VALIDÉ : ' + id + ' (empreinte ' + E.hash + ') — lancer check_lieux --valider ' + id);
  else if (reg.hash !== E.hash) lieuErr('LIEU MODIFIÉ SANS VALIDATION : ' + id + ' (registre ' + reg.hash + ', décor ' + E.hash + ') — lancer check_lieux ' + id);
  // ajouts propres à l'épisode (objets, personnages) : permis, mais l'existant ne doit pas bouger
  if (ext.ajouts) ext.ajouts(S, D);
  const moved = E.list.filter(x => { let p = x.o; while (p && p !== S) p = p.parent; return !p || cyrb(sigObj(x.o).s) !== x.h; });
  if (moved.length) lieuErr('ÉPISODE : ' + moved.length + ' objet(s) du lieu ' + id + ' déplacé(s) ou modifié(s) par ajouts() — interdit : ' + moved.slice(0, 3).map(x => x.d).join(' ; '));
  const anchors = Object.assign({}, def.anchors, ext.anchors);
  // boîtes du décor pour la vérification des collisions (sols, tapis, plafonds, décalques et lumières exclus)
  const solides = E.list.filter(x => x.o.isMesh && !x.o.userData.plafond && !x.o.userData.ao && !x.o.material.transparent && !(x.o.material.isMeshBasicMaterial)).map(x => ({ d: x.d, b: new T.Box3().setFromObject(x.o, true) })).filter(s => s.b.max.y > .03 && s.b.min.y < 2.2 && (s.b.max.x - s.b.min.x) * (s.b.max.z - s.b.min.z) < 30);
  const vus = new Set(), bp = new T.Box3();
  const L = { id, def, S, D, hemi, env, anchors, hash: E.hash, empreinte: E,
    // un personnage (Box3 réduite de 3 cm) ne doit traverser ni mur ni meuble : avertissement (LIEUX_AVERT), une fois par paire
    collisions(t) { S.children.forEach((r, i) => { if (!r.userData.perso || !r.visible) return; const h = r.userData.hero; if (h && h.couche) return; r.updateMatrixWorld(true); bp.setFromObject(h ? h.body : r).expandByScalar(-.03);
      for (const s of solides) if (bp.intersectsBox(s.b)) { const k = i + '|' + s.d; if (!vus.has(k)) { vus.add(k); LIEUX_AVERT.push('t = ' + t.toFixed(2) + ' s : ' + (r.userData.nom || 'personnage ' + i) + ' traverse ' + s.d + ' (' + id + ')'); } } }); },
    frame(t, o = {}) {   // état du lieu au temps global t, puis ambiance, puis personnages
      R3.lieu = L;
      const en = Object.assign({}, env, o.env); S.fog.density = en.fogD; hemi.intensity = en.amb;
      if (def.state) def.state(D, t, Object.assign({}, def.repos, ext.etat ? ext.etat(D, t, o) : null, o.etat));
      if (def.life && o.life !== false) def.life(D, t);
      if (ext.anime) ext.anime(D, t, o);
    } };
  R3.lieu = L;
  return L;
}
window.construireLieu = construireLieu;

// ---------- matériaux ----------
// liseré froid (comme figRim en 2D) : bords éclairés selon l'angle de vue, piloté par u.rim
function addRim(m, u) {
  m.onBeforeCompile = sh => {
    sh.uniforms.rimK = u.rim; sh.uniforms.rimCol = u.rimCol;
    sh.fragmentShader = 'uniform float rimK; uniform vec3 rimCol;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight += rimCol * rimK * pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\n#include <opaque_fragment>');
  };
  return m;
}
const col = c => new T.Color(c);
// matière de décor : terne, mate ; flat = facettes (low-poly)
window.matte = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: .92, metalness: .05, flatShading: !!o.flat }, o.m || {}, o.map ? { map: o.map } : {}));
window.glow = (c, k = 1) => new T.MeshBasicMaterial({ color: col(c).multiplyScalar(k), fog: false });

// texture d'usure (taches, coulures, rayures), générée une fois par graine : équivalent de grime()
const grimeCache = {};
window.grimeTex = function (base = '#3a4656', seed = 1, rep = [1, 1], k = 1) {
  const key = base + seed + rep + k; if (grimeCache[key]) return grimeCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), a = (.05 + r() * .12) * k; g.addColorStop(0, `rgba(10,8,6,${a})`); g.addColorStop(1, 'rgba(10,8,6,0)');
    x.save(); x.translate(r() * 512, r() * 512); x.scale(30 + r() * 110, 20 + r() * 80); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
  for (let i = 0; i < 18; i++) { const sx = r() * 512, sy = r() * 300, l = 60 + r() * 200, w = 2 + r() * 6; const g = x.createLinearGradient(0, sy, 0, sy + l);
    g.addColorStop(0, `rgba(20,14,10,${.22 * k})`); g.addColorStop(1, 'rgba(20,14,10,0)'); x.fillStyle = g; x.fillRect(sx, sy, w, l); }
  x.strokeStyle = `rgba(255,255,255,${.06 * k})`; x.lineWidth = 1;
  for (let i = 0; i < 30; i++) { const sx = r() * 512, sy = r() * 512; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (r() - .5) * 60, sy + (r() - .5) * 20); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep);
  t.userData.key = 'grime:' + key;   // pour l'empreinte des lieux
  return grimeCache[key] = t;
};

// ---------- formes ----------
// biseau automatique des gros volumes (aucune arête parfaitement vive) : rayon ≤ 1,2 cm ; o.r = 0 pour garder une arête vive
const autoR = (w, h, d) => { const mx = Math.max(w, h, d), mn = Math.min(w, h, d); return mx >= .25 && mn >= .03 ? Math.min(.012, mn * .2) : 0; };
window.box3 = (S, m, [w, h, d], [x, y, z], o = {}) => {
  const r = o.r ?? autoR(w, h, d), e = new T.Mesh(r ? new T.RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m);
  e.position.set(x, y, z); e.castShadow = o.cast ?? true; e.receiveShadow = true; (o.p || S).add(e); return e;
};
// vraie clé (25/11) : cle3(matière, échelle) → Group ; tête ronde percée, épaulement, lame crantée avec rainures ; lame vers +x (≈ 6 cm), à plat dans le plan XY.
// Métal lisible sans carte d'environnement : metalness ≈ 0,5 et un peu d'émission (ex. laiton 0xd2b26a + emissive 0x3a2c10, nickel 0xc9c7c1 + 0x262626).
window.cle3 = (m, sc = 1) => {
  const EX = { depth: .0024, bevelEnabled: true, bevelThickness: .0005, bevelSize: .0005, bevelSegments: 2, curveSegments: 28 };
  const g = new T.Group(), head = new T.Shape(); head.absarc(-.021, 0, .0145, 0, Math.PI * 2, false);
  const hole = new T.Path(); hole.absarc(-.027, 0, .0038, 0, Math.PI * 2, true); head.holes.push(hole);
  const bl = new T.Shape(), pts = [[-.01, -.0062], [0, -.0062], [0, -.0034], [.029, -.0034], [.034, -.0004], [.033, .0012], [.0305, .0034], [.0275, .0056], [.0245, .0036], [.021, .006], [.0175, .0038], [.0145, .0058], [.011, .0036], [.0075, .0054], [.0045, .0036], [.0015, .0044], [0, .0044], [0, .0062], [-.01, .0062]];
  bl.moveTo(...pts[0]); pts.slice(1).forEach(q => bl.lineTo(...q)); bl.lineTo(...pts[0]);
  for (const sh of [head, bl]) { const e = new T.Mesh(new T.ExtrudeGeometry(sh, EX), m); e.position.z = -.0012; e.castShadow = true; e.receiveShadow = true; g.add(e); }
  const gm = new T.MeshStandardMaterial({ color: col(m.color.getHex()).multiplyScalar(.5), metalness: .4, roughness: .5 });
  for (const sd of [-1, 1]) { const r = new T.Mesh(new T.BoxGeometry(.026, .0011, .0006), gm); r.position.set(.016, -.0008, sd * .0018); g.add(r); }
  g.scale.setScalar(sc); return g;
};
window.cyl3 = (S, m, [r0, r1, h, seg = 12], [x, y, z], o = {}) => {
  const e = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg, 1, !!o.open), m); e.position.set(x, y, z);
  e.castShadow = o.cast ?? true; e.receiveShadow = true; (o.p || S).add(e); return e;
};

// ---------- ombres de contact, occlusion des angles, plinthes (décalques sombres, aucun calcul d'éclairage en plus) ----------
const tex3 = {};
const softTex = (key, draw) => tex3[key] || (tex3[key] = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.userData.key = key; return t; })());
const discTex = () => softTex('disque', x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.45, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const rectTex = () => softTex('rect', x => { x.filter = 'blur(9px)'; x.fillStyle = '#000'; x.fillRect(28, 28, 72, 72); });
const bandTex = () => softTex('bande', x => { const g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.3, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const decal = (map, k) => new T.MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity: k, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
window.decal3 = decal; window.discTex3 = discTex;
// ombre de contact sous un meuble : emprise au sol [x0, z0, x1, z1], k = opacité, y = hauteur du sol, m = débord
window.contact3 = (S, [x0, z0, x1, z1], k = .45, y = 0, m = .12) => {
  const e = new T.Mesh(new T.PlaneGeometry(1, 1), decal(rectTex(), k)); e.scale.set((x1 - x0 + m) / .5625, (z1 - z0 + m) / .5625, 1);
  e.rotation.x = -Math.PI / 2; e.position.set((x0 + x1) / 2, y + .002, (z0 + z1) / 2); e.userData.ao = true; e.renderOrder = 1; S.add(e); return e; };
// bande d'occlusion le long du segment p0 → p1 (jonction mur / sol, angle…) : s'étend sur la largeur w dans la direction dir, côté visible n
window.aoBande = (S, p0, p1, dir, n, w = .3, k = .32) => {
  const a = new T.Vector3(...p0), b = new T.Vector3(...p1), X = b.clone().sub(a), len = X.length(); X.normalize();
  const Y = new T.Vector3(...dir).normalize(), N = new T.Vector3(...n).normalize(); if (X.clone().cross(Y).dot(N) < 0) X.negate();
  const e = new T.Mesh(new T.PlaneGeometry(len, w), decal(bandTex(), k)); e.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, N));
  e.position.copy(a).add(b).multiplyScalar(.5).addScaledVector(Y, w / 2).addScaledVector(N, .003); e.userData.ao = true; e.renderOrder = 1; S.add(e); return e; };
// pièce rectangulaire { x:[x0,x1], z:[z0,z1], h } : occlusion aux jonctions murs / sol / plafond et dans les angles verticaux, plinthes.
// o.coupes = { N:[[a,b],…], S, E, O } : ouvertures au sol (portes, passages) le long de chaque côté (x pour N / S, z pour E / O)
// o.k (0,32), o.w (0,3 m), o.plafond (true), o.plinthe (matière, ou false)
window.piece3 = (S, room, o = {}) => {
  const [x0, x1] = room.x, [z0, z1] = room.z, H = room.h, k = o.k ?? .42, w = o.w ?? .32, cuts = o.coupes || {}, pm = o.plinthe === false ? null : (o.plinthe || matte('#3b3834'));
  const sides = [['N', x0, x1, z0, [0, 0, 1]], ['S', x0, x1, z1, [0, 0, -1]], ['O', z0, z1, x0, [1, 0, 0]], ['E', z0, z1, x1, [-1, 0, 0]]];
  sides.forEach(([nm, a, b, f, inw]) => {
    const alongX = nm === 'N' || nm === 'S', P = (u, y) => alongX ? [u, y, f] : [f, y, u];
    let segs = [[a, b]]; (cuts[nm] || []).forEach(([c0, c1]) => { segs = segs.flatMap(([s0, s1]) => c1 <= s0 || c0 >= s1 ? [[s0, s1]] : [[s0, c0], [c1, s1]].filter(s => s[1] - s[0] > .02)); });
    segs.forEach(([u0, u1]) => {
      aoBande(S, P(u0, 0), P(u1, 0), [0, 1, 0], inw, w * .8, k); aoBande(S, P(u0, 0), P(u1, 0), inw, [0, 1, 0], w, k);
      if (pm) { const ph = .075, pe = .013, mid = (u0 + u1) / 2, off = f + (alongX ? inw[2] : inw[0]) * (pe / 2 + .001);   // 1 mm du mur : pas de faces confondues
        box3(S, pm, alongX ? [u1 - u0, ph, pe] : [pe, ph, u1 - u0], alongX ? [mid, ph / 2, off] : [off, ph / 2, mid], { r: .004, cast: false }); }
    });
    if (o.plafond !== false) { aoBande(S, P(a, H), P(b, H), [0, -1, 0], inw, w * .8, k * .8); aoBande(S, P(a, H), P(b, H), inw, [0, -1, 0], w, k * .8); }
  });
  [[x0, z0, [1, 0, 0], [0, 0, 1]], [x1, z0, [-1, 0, 0], [0, 0, 1]], [x1, z1, [-1, 0, 0], [0, 0, -1]], [x0, z1, [1, 0, 0], [0, 0, -1]]].forEach(([x, z, dx, dz]) => {
    aoBande(S, [x, 0, z], [x, H, z], dx, dz, w * .7, k * .75); aoBande(S, [x, 0, z], [x, H, z], dz, dx, w * .7, k * .75); });
};
// textures de cheveux : mèches fines (dessus) et repousse en points (dégradé)
const strandTex = () => softTex('meches', x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); const r = rng(5); for (let i = 0; i < 260; i++) { const px = r() * 128, py = r() * 128, l = 6 + r() * 14; x.strokeStyle = `rgba(0,0,0,${.12 + r() * .2})`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 3, py + l); x.stroke(); } });
const stubbleTex = () => softTex('repousse', x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); const r = rng(9); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${.15 + r() * .3})`; x.fillRect(r() * 128, r() * 128, 1, 1 + r()); } });
// ---------- lumières (chacune n'éclaire que son voisinage) ----------
// lumière ponctuelle courte portée = flaque de lumière (lightPool)
window.pool3 = (S, [x, y, z], c = 0xffd8a0, k = 6, dist = 4, o = {}) => {
  const l = new T.PointLight(c, k, dist, 2); l.position.set(x, y, z); l.castShadow = !!o.shadow;
  if (o.shadow) { l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; } (o.p || S).add(l);
  if (o.bulb !== false) { const b = new T.Mesh(new T.SphereGeometry(o.bulbR ?? .05, 10, 8), glow(c, 1.2)); b.position.copy(l.position); (o.p || S).add(b); l.bulb = b; }
  l.base = k; return l;
};
// cône de lumière avec faisceau visible (lightCone) ; vis = opacité du faisceau (0,05 à 0,15)
window.cone3 = (S, [x, y, z], [tx, ty, tz], c = 0xdfe8ff, k = 30, ang = .5, o = {}) => {
  const l = new T.SpotLight(c, k, o.dist ?? 10, ang, o.pen ?? .5, 2); l.position.set(x, y, z); l.target.position.set(tx, ty, tz);
  l.castShadow = o.shadow ?? true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; S.add(l, l.target); l.base = k;
  const vis = o.vis ?? .08;
  if (vis > 0) {
    const len = new T.Vector3(tx - x, ty - y, tz - z).length() * (o.beamLen ?? .9), rad = Math.tan(ang) * len;
    const geo = new T.CylinderGeometry(.02, rad, len, 32, 1, true); geo.translate(0, -len / 2, 0);
    const u = { op: { value: vis }, c: { value: col(c) } };
    const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'varying float vy; varying vec3 vn; varying vec3 vv; void main(){ vy = uv.y; vn = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vv = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform float op; uniform vec3 c; varying float vy; varying vec3 vn; varying vec3 vv; void main(){ float f = pow(abs(dot(vn, vv)), 1.5); gl_FragColor = vec4(c, op * pow(vy, 1.3) * f); }' });
    const beam = new T.Mesh(geo, m); beam.position.set(x, y, z); beam.lookAt(tx, ty, tz); beam.rotateX(-Math.PI / 2); S.add(beam); l.beam = u;
    // poussière 3D dans le faisceau : points qui dérivent lentement (calcul dans le shader, rien par image côté JS) ; o.poussiere = false pour l'ôter
    if (o.poussiere !== false) {
      const n = Math.round(90 * len * (o.poussiere ?? 1)), pg = new T.BufferGeometry(), r0 = rng(Math.round(x * 97 + z * 31 + 7)), rnd = new Float32Array(n * 3);
      for (let i = 0; i < n * 3; i++) rnd[i] = r0(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); pg.setAttribute('rnd', new T.BufferAttribute(rnd, 3));
      const pu = { op: u.op, c: u.c, t: { value: 0 }, len: { value: len }, rad: { value: rad }, ps: { value: 17 * (R3.ss || 1) } };
      const pm = new T.ShaderMaterial({ uniforms: pu, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: 'attribute vec3 rnd; uniform float t, len, rad, ps; varying float a; void main(){ float f = fract(rnd.x + t * .01 * (.4 + rnd.z)); float y = -len * (.12 + .86 * f);'
          + ' float g = rnd.y * 6.2832 + t * .04 * (rnd.z - .5); float r = rad * (-y / len) * sqrt(rnd.z) * .9;'
          + ' vec3 p = vec3(cos(g) * r + sin(t * .3 + rnd.x * 20.) * .03, y, sin(g) * r + cos(t * .27 + rnd.y * 20.) * .03);'
          + ' vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(ps / -mv.z, 1., 14.);'
          + ' a = smoothstep(0., .12, f) * smoothstep(1., .85, f) * (.45 + .55 * sin(t * 1.1 + rnd.x * 40.)); }',
        fragmentShader: 'uniform float op; uniform vec3 c; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(c, op * 3.5 * a * smoothstep(.5, .1, d)); }' });
      const pts = new T.Points(pg, pm); pts.frustumCulled = false; pts.onBeforeRender = () => { pu.t.value = NOW(); }; beam.add(pts); l.poussiere = pts;
    }
  }
  return l;
};
// lampe grillée / clignotante : renvoie un facteur 0..1 (pannes brèves et irrégulières)
window.dying = (t, seed = 0, rate = .9) => { const n = noise1(t * 9, seed); return n > rate ? .15 : (noise1(t * 2.3, seed + 5) > rate + .05 ? .4 : 1); };
window.setK = (l, f) => { l.intensity = l.base * f; if (l.beam) l.beam.op.value = (l.beamBase ??= l.beam.op.value) * f; if (l.bulb) l.bulb.material.color.setScalar(.2 + .8 * f); };

// ---------- texte sur écran / panneau (cadre, centré, police des sous-titres) ----------
// screen3(S, [w,h], [x,y,z], o) : o.c (couleur du texte), o.bg, o.frame ; .text(lines) à appeler dans update (redessine si changé)
window.screen3 = function (S, [w, h], [x, y, z], o = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x2 = c.getContext('2d');
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const m = new T.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false });
  const e = new T.Mesh(new T.PlaneGeometry(w, h), m); e.position.set(x, y, z); if (o.ry) e.rotation.y = o.ry; (o.p || S).add(e);
  const glowL = o.light === false ? null : pool3(S, [x, y, z + .25], o.c ?? 0x4fd6ff, o.k ?? 1.5, o.dist ?? 2.2, { bulb: false, p: o.p });
  let last = '';
  e.text = (lines, k = 1) => {
    const key = JSON.stringify(lines) + k; if (key === last && document.fonts.status === 'loaded') return; last = key;
    const W = c.width, H = c.height, fg = '#' + col(o.c ?? 0x4fd6ff).getHexString();
    x2.fillStyle = o.bg ?? '#03121a'; x2.fillRect(0, 0, W, H);
    x2.globalAlpha = .12; x2.fillStyle = fg; for (let yy = 0; yy < H; yy += 4) x2.fillRect(0, yy, W, 1); x2.globalAlpha = 1;   // lignes d'écran
    if (o.frame !== false) { x2.strokeStyle = fg; x2.lineWidth = 4; x2.globalAlpha = .7; x2.strokeRect(14, 14, W - 28, H - 28); x2.globalAlpha = 1; }
    const n = lines.length; lines.forEach((ln, i) => {
      const [txt, size = .2, cc] = Array.isArray(ln) ? ln : [ln];
      x2.font = `600 ${Math.round(H * size)}px Osw, Oswald, sans-serif`; x2.fillStyle = cc || fg; x2.textAlign = 'center'; x2.textBaseline = 'middle';
      x2.fillText(txt, W / 2, H * (i + .5) / n);
    });
    tex.needsUpdate = true; m.color.setScalar(k); if (glowL) setK(glowL, k);
  };
  return e;
};

// ---------- héros (reprend le personnage 2D : proportions, couleurs, expressions) ----------
const HC = { skin: 0xe9b48f, skin2: 0xc98f6b, hair: 0x3a2a22, yel: 0xf4b81d, yel2: 0xc98e0e, jean: 0x2b3a5c, shoe: 0x1d1c26, eye: 0xfbf8f4, pup: 0x2a1c16 };
const LEG = [.26, .25], AMPW = .46;   // foulée allongée le 24/11 (était 0,4)
window.STRIDE3 = 2 * (LEG[0] + LEG[1]) * Math.sin(AMPW) / Math.PI;   // avance (m) par radian de phase à amp = 1 : pieds qui ne glissent pas

// expressions propres à la 3D (en plus de neutre, inquiet, peur, choc)
const EXPR3 = {
  peur: { brow: 1, browOp: .95, eyeS: 1.24, pupS: .6, mouth: .45, sweat: .9, trem: .7 },
  mefiance: { brow: -.15, browOp: .8, eyeS: 1, pupS: .85, mouth: 0, sweat: 0, lid: .34 },
  surprise: { brow: -.8, browOp: .85, eyeS: 1.2, pupS: .8, mouth: .45, sweat: 0 },
  effroi: { brow: 1, browOp: 1, eyeS: 1.32, pupS: .48, mouth: .75, sweat: 1, trem: 1 }
};
window.Hero3 = class {
  constructor(S, o = {}) {
    this.seed = o.seed ?? 1; this.idle = o.idle;   // idle: false = pas de couche « repos »
    const u = this.u = { rim: { value: o.rim ?? .8 }, rimCol: { value: col(o.rimCol ?? 0x8fb4ff) } };
    const M = (c, ex = 0, o2 = {}) => addRim(new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: .85, metalness: 0, emissive: col(c).multiplyScalar(ex) }, o2)), u);
    const mesh = (geo, m, p, pos = [0, 0, 0]) => { const e = new T.Mesh(geo, m); e.position.set(...pos); e.castShadow = true; e.receiveShadow = true; p.add(e); return e; };
    const root = this.root = new T.Group(); root.userData.perso = true; root.userData.hero = this; root.userData.nom = o.nom; S.add(root);   // perso : hors empreinte des lieux
    // ombre de contact : disque doux sous les pieds (o.contact = opacité, 0 = aucune), reste au sol quand le personnage saute
    this.cK = o.contact ?? .5; this.contact = new T.Mesh(new T.PlaneGeometry(.62, .5), decal(discTex(), this.cK)); this.contact.rotation.x = -Math.PI / 2; this.contact.position.y = .004; this.contact.renderOrder = 1; root.add(this.contact);
    const body = this.body = new T.Group(); root.add(body);
    const sweat = M(o.sweat ?? HC.yel, o.glow ?? .22), jean = M(o.jean ?? HC.jean), shoe = M(HC.shoe);
    const sw2 = o.sweat ? col(o.sweat).multiplyScalar(.72) : HC.yel2;   // seconds rôles : bande et col dans leur couleur, jamais de jaune (23/11)
    // jambes : hanche → genou → pied
    this.legs = [-1, 1].map(sd => {
      const hip = new T.Group(); hip.position.set(.1 * sd, .51, 0); body.add(hip);
      mesh(new T.CapsuleGeometry(.058, LEG[0] - .06, 8, 20), jean, hip, [0, -LEG[0] / 2, 0]);
      const knee = new T.Group(); knee.position.y = -LEG[0]; hip.add(knee);
      mesh(new T.SphereGeometry(.059, 20, 14), jean, hip, [0, 0, 0]); mesh(new T.SphereGeometry(.057, 20, 14), jean, knee, [0, 0, 0]);   // 25/11 : articulations arrondies (hanche, genou), plus de coupure quand le membre plie
      mesh(new T.CapsuleGeometry(.055, LEG[1] - .07, 8, 20), jean, knee, [0, -LEG[1] / 2, 0]);
      const f = mesh(new T.SphereGeometry(.07, 28, 18), shoe, knee, [0, -LEG[1] + .02, .04]); f.scale.set(1, .6, 1.5);
      return { hip, knee };
    });
    // torse (sweat arrondi), bande basse plus foncée, poche, col
    const torso = this.torso = new T.Group(); torso.position.y = .51; body.add(torso);
    mesh(new T.RoundedBoxGeometry(.54, .54, .36, 4, .15), sweat, torso, [0, .26, 0]);
    this.band = mesh(new T.RoundedBoxGeometry(.545, .12, .365, 3, .05), M(sw2, .15), torso, [0, .06, 0]);
    const pk = this.pocket = mesh(new T.RoundedBoxGeometry(.3, .145, .03, 2, .012), M(o.sweat ? col(o.sweat).multiplyScalar(.62) : 0x8f7a1c, .1), torso, [0, .19, .182]);   // poche ventrale plus sombre (Marée)
    pk.castShadow = false;
    this.collar = mesh(new T.TorusGeometry(.13, .04, 8, 20), M(sw2, .18), torso, [0, .53, 0]); this.collar.rotation.x = Math.PI / 2;
    // bras : épaule → coude → main
    this.arms = [-1, 1].map(sd => {
      const sh = new T.Group(); sh.position.set(.29 * sd, .47, 0); torso.add(sh);
      mesh(new T.CapsuleGeometry(.058, .17, 8, 20), sweat, sh, [0, -.11, 0]);
      const el2 = new T.Group(); el2.position.y = -.23; sh.add(el2);
      mesh(new T.SphereGeometry(.059, 20, 14), sweat, sh, [0, 0, 0]); mesh(new T.SphereGeometry(.056, 20, 14), sweat, el2, [0, 0, 0]);   // 25/11 : épaule et coude arrondis
      mesh(new T.CapsuleGeometry(.054, .14, 8, 20), sweat, el2, [0, -.09, 0]);
      mesh(new T.SphereGeometry(.066, 24, 18), M(HC.skin, .35), el2, [0, -.22, 0]);
      sh.rotation.z = .12 * sd; return { sh, el: el2, sd };
    });
    // tête : ronde, pas d'ombre marquée sur le visage (émission de peau)
    const head = this.head = new T.Group(); head.position.set(0, .75, 0); torso.add(head);
    const skinM = M(HC.skin, .42);
    this.neck = mesh(new T.CylinderGeometry(.06, .07, .1, 12), M(HC.skin2, .3), head, [0, -.2, 0]);
    mesh(new T.SphereGeometry(.245, 64, 48), skinM, head);
    // ----- coiffures : o.coiffure = 'houppe' (défaut, choisie le 24/11) | 'frange' | 'epis' | 'courte' (ancienne) ; o.hair = couleur -----
    // calotte qui épouse le crâne jusqu'à une vraie ligne de cheveux (front, tempes, pattes, nuque) + mèches effilées, courbées, aplaties sur le crâne
    const modele = o.modele ?? 'h', nora = (o.silhouette ?? 'nora') === 'nora';   // modèle 'f' (héroïnes, référence Nora) | 'h' (héros, inspiré de Nora)
    const coif = o.coiffure ?? (modele === 'f' ? 'longs' : 'houppe'), HR = .245;   // 'degrade' : essai non retenu (24/11)
    const hcol = col(o.hair ?? 0x4a3326), capH = M(hcol.clone().multiplyScalar(.85), .08, { roughness: .6 }), lockM = M(hcol, .1, { roughness: .48 });
    // point de la tête : az = 0 devant (+z), + vers +x ; el = hauteur (0 = équateur, π/2 = sommet) ; r = rayon
    const sph = (az, el, r = HR) => new T.Vector3(r * Math.cos(el) * Math.sin(az), r * Math.sin(el), r * Math.cos(el) * Math.cos(az));
    const interp = (k, x) => { x = Math.abs(x); for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const u = (x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]), s = u * u * (3 - 2 * u); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * s; } return k[k.length - 1][1]; };
    const calotte = line => {   // line : [[|az|, hauteur de la ligne de cheveux (el)], …]
      const g = new T.SphereGeometry(1, 72, 36), p = g.attributes.position, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const az = Math.atan2(v.x, v.z), th = Math.acos(Math.max(-1, Math.min(1, v.y))) / Math.PI, lo = interp(line, az);
        const el = Math.PI / 2 - th * (Math.PI / 2 - lo), w = sph(az, el, HR + .006 + .014 * (1 - th) * (1 - th)); p.setXYZ(i, w.x, w.y, w.z); }
      g.computeVertexNormals(); mesh(g, capH, head).castShadow = true;
    };
    const calotteM = (line, mat, ep) => {   // calotte sur une ligne de cheveux, matière et épaisseur (fonction de th 0 sommet → 1 bord)
      const g = new T.SphereGeometry(1, 72, 36), p = g.attributes.position, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const az = Math.atan2(v.x, v.z), th = Math.acos(Math.max(-1, Math.min(1, v.y))) / Math.PI, lo = interp(line, az);
        const w = sph(az, Math.PI / 2 - th * (Math.PI / 2 - lo), HR + ep(th)); p.setXYZ(i, w.x, w.y, w.z); }
      g.computeVertexNormals(); return mesh(g, mat, head); };
    const vt = new T.Vector3();
    const meche = (pts, r0, r1, flat = .55, m = lockM, bout = true) => {   // tube effilé le long d'une courbe, aplati vers le crâne
      const cv = new T.CatmullRomCurve3(pts), n = 30, rs = 10, g = new T.TubeGeometry(cv, n, 1, rs, false), p = g.attributes.position;
      for (let i = 0; i <= n; i++) { const t = i / n, c = cv.getPointAt(t), rad = c.clone().normalize(), r = r0 + (r1 - r0) * Math.pow(t, .85);
        for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; vt.fromBufferAttribute(p, k).sub(c); vt.addScaledVector(rad, -vt.dot(rad) * (1 - flat)).multiplyScalar(r).add(c); p.setXYZ(k, vt.x, vt.y, vt.z); } }
      g.computeVertexNormals(); mesh(g, m, head);
      if (bout) { const cap0 = mesh(new T.SphereGeometry(r0, 12, 8), m, head, pts[0].toArray()); cap0.scale.set(1, flat + .1, 1); }
    };
    if (coif === 'frange') {
      // frange balayée : mèches du sommet vers le front, qui balaient vers la droite (+x) et retombent sur le front
      calotte([[0, .62], [.5, .5], [1.0, .26], [1.4, .0], [1.9, -.12], [2.5, -.24], [Math.PI, -.3]]);
      for (let i = 0; i < 7; i++) { const u = i / 6, a = -.55 + 1.05 * u;
        meche([sph(a - .9, 1.32, HR + .03), sph(a - .35, 1.02, HR + .045), sph(a - .05, .84, HR + .042), sph(a + .14, .68, HR + .03), sph(a + .28, .58, HR + .02)], .05, .004, .5); }
      for (let i = 0; i < 6; i++) { const a = Math.PI - .9 + i * .36;   // dessus et arrière : mèches vers la nuque
        meche([sph(a * .2, 1.42, HR + .03), sph(a, 1.05, HR + .035), sph(a + .08, .45, HR + .028), sph(a + .1, -.12, HR + .016)], .048, .004, .45); }
      for (const sd of [-1, 1]) { meche([sph(sd * 1.2, .5, HR + .004), sph(sd * 1.32, .25, HR + .008), sph(sd * 1.4, -.02, HR + .006)], .028, .003, .3, lockM, false);   // pattes, plaquées
        meche([sph(sd * 1.75, .55, HR + .004), sph(sd * 1.88, .2, HR + .01), sph(sd * 1.98, -.12, HR + .006)], .032, .003, .3, lockM, false); }
    } else if (coif === 'longs') {
      // cheveux longs de Nora (kit validé, EP1) : calotte avec raie, deux mèches de front, coque lisse autour du crâne, longueurs dans le dos, mèche devant chaque épaule
      const hc0 = o.hair ?? 0x4a3326, hM = M(hc0, .3, { roughness: .6 }), hD = M(col(hc0).multiplyScalar(.83), .25, { roughness: .6 }), hS = M(hc0, .3, { roughness: .6, side: T.DoubleSide });
      const add = (geo, mat, pos, rot = [0, 0, 0], sc = [1, 1, 1]) => { const e = mesh(geo, mat, head, pos); e.rotation.set(...rot); e.scale.set(...sc); return e; };
      add(new T.SphereGeometry(.258, 36, 22, 0, Math.PI * 2, 0, Math.PI * .4), hM, [0, .005, -.02], [-.38, 0, .12]);
      add(new T.SphereGeometry(.15, 20, 14), hM, [-.085, .175, .165], [.15, 0, .5], [1.35, .42, .62]);
      add(new T.SphereGeometry(.15, 20, 14), hM, [.115, .185, .13], [.1, 0, -.45], [1.15, .4, .6]);
      add(new T.SphereGeometry(.262, 44, 28, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, 0, Math.PI * .62), hS, [0, 0, -.015], [-.1, 0, 0], [1, 1.02, 1]);
      add(new T.SphereGeometry(.25, 28, 20), hD, [0, -.25, -.15], [0, 0, 0], [.8, 1.55, .58]);   // longueurs dans le dos, un peu plus en arrière et plus étroites : le cou se voit mieux
      for (const sd of [-1, 1]) add(new T.CapsuleGeometry(.034, .3, 8, 16), hM, [.222 * sd, -.17, -.005], [0, 0, .05 * sd]);
    } else if (coif === 'degrade') {
      // coupe courte à dégradé haut (skin fade) : dessus court et dense, légèrement relevé et texturé ; côtés et nuque qui passent
      // progressivement du cheveu à la peau (transparence par sommet + fines ombres de repousse), ligne nette aux tempes
      const hc0 = col(o.hair ?? 0x2e221c), sideM = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .75, map: stubbleTex() });   // opaque : les côtés restent des cheveux
      const topM = M(o.hair ?? 0x2e221c, .08, { roughness: .62, map: strandTex() });
      // côtés / nuque : calotte jusqu'au bas des oreilles, alpha 1 en haut → 0 en bas
      { const g = new T.SphereGeometry(1, 72, 40), p = g.attributes.position, v = new T.Vector3(), cs = [];
        const line = [[0, .45], [.7, .3], [1.15, .08], [1.5, -.06], [2.0, -.14], [2.6, -.26], [Math.PI, -.3]], skc2 = col(HC.skin2);
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const az = Math.atan2(v.x, v.z), th = Math.acos(Math.max(-1, Math.min(1, v.y))) / Math.PI, lo = interp(line, az);
          const el = Math.PI / 2 - th * (Math.PI / 2 - lo), w = sph(az, el, HR + .004 + .006 * (1 - th)); p.setXYZ(i, w.x, w.y, w.z);
          const a = Math.max(0, Math.min(1, 1 - (th - .55) / .42)); const hs = hc0.clone().multiplyScalar(1.15).lerp(skc2, .42 * (1 - Math.pow(a, 1.4))); cs.push(hs.r, hs.g, hs.b, 1); }
        g.setAttribute('color', new T.Float32BufferAttribute(cs, 4)); g.computeVertexNormals(); mesh(g, sideM, head); }
      // dessus : masse courte qui épouse le crâne (4 cm devant, 2 cm derrière), bord avant légèrement relevé, quelques pointes
      calotteM([[0, .62], [.6, .57], [1.05, .5], [1.5, .5], [2.2, .55], [Math.PI, .6]], topM, th => .007 + .022 * (1 - th) * (1 - th));
      const r = rng(41);
      for (let i = 0; i < 9; i++) { const a = -.7 + 1.4 * (i + .5) / 9 + (r() - .5) * .12;   // pointes du front, courtes, vers le haut et l'avant
        meche([sph(a, .95, HR + .012), sph(a + (r() - .5) * .1, .8, HR + .024), sph(a + (r() - .5) * .14, .72, HR + .03 + r() * .008)], .026 + r() * .006, .003, .45, topM, false); }
    } else if (coif === 'houppe') {
      // houppe : côtés courts (calotte), dessus en volume relevé depuis le front puis rabattu vers l'arrière
      calotte([[0, .64], [.5, .52], [1.0, .28], [1.4, .02], [1.9, -.1], [2.5, -.22], [Math.PI, -.28]]);
      for (let i = 0; i < 7; i++) { const a = -.5 + i * .19, k = 1 - Math.abs(a - .05) * .9, sw = .3;   // balayée vers +x, raie côté -x
        meche([sph(a, .6, HR - .004), sph(a + sw * .3, .8, HR + .075 * k + .02), sph(a + sw * .6, 1.08, HR + .09 * k + .02), sph(a * .6 + sw, 1.4, HR + .06 * k + .02), sph(Math.PI + a * .4 - sw, 1.05, HR + .03), sph(Math.PI + a * .5 - sw, .7, HR + .012)], .058 * (.75 + .25 * k), .005, .62, lockM, false); }
      meche([sph(-.62, .62, HR + .004), sph(-.75, .95, HR + .012), sph(-1.0, 1.25, HR + .012)], .022, .003, .3, capH, false);   // raie
      for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) meche([sph(sd * (1.0 + i * .5), .6, HR + .004), sph(sd * (1.3 + i * .5), .3, HR + .01), sph(sd * (1.45 + i * .5), .02, HR + .006)], .03, .003, .3, lockM, false);
    } else if (coif === 'epis') {
      // épis : coiffé-décoiffé, mèches courtes et pointues qui partent dans tous les sens depuis le dessus
      calotte([[0, .48], [.6, .34], [1.1, .14], [1.45, -.04], [1.9, -.14], [2.5, -.25], [Math.PI, -.3]]);
      const r = rng(7);
      [[1.45, 0, 4], [1.1, 0, 7], [.75, 0, 9], [.4, 0, 10]].forEach(([el, a0, n]) => { for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * Math.PI * 2 + (r() - .5) * .3, front = Math.cos(a) > .3, e2 = front ? el - .3 : el - .38 - r() * .1;
        const pts = [sph(a, el, HR + .02), sph(a + (r() - .5) * .25, (el + e2) / 2, HR + .07 + r() * .02), sph(a + (r() - .5) * .35, e2, HR + .085 + r() * .03)];
        meche(pts, .045 + r() * .012, .003, .6); } });
    } else {
      const hair = mesh(new T.SphereGeometry(.256, 40, 20, 0, Math.PI * 2, 0, Math.PI * .4), M(o.hair ?? HC.hair, .12), head, [0, .005, -.012]);
      hair.rotation.x = -.22;
      const back = mesh(new T.SphereGeometry(.252, 32, 16, Math.PI * .15, Math.PI * .7, Math.PI * .3, Math.PI * .3), M(o.hair ?? HC.hair, .05), head); back.rotation.y = Math.PI;
    }
    const maree = coif !== 'courte' && !nora;   // yeux un peu plus grands et sourcils marqués (réglage Marée), sauf l'ancienne version
    // visage : yeux, pupilles, sourcils fins, bouche, goutte de sueur
    const face = this.face = new T.Group(); head.add(face);
    const Z = new T.Vector3(0, 0, 1), orient = (e, p) => e.quaternion.setFromUnitVectors(Z, p.clone().normalize());
    const onFace = (x, y, dz = 0) => { const v = new T.Vector3(x, y, 0); v.z = Math.sqrt(Math.max(0, .245 * .245 - x * x - y * y)) + dz; return v; };
    const flat = c => new T.MeshBasicMaterial({ color: col(c) });
    this.eyes = [-1, 1].map(sd => {
      const g = new T.Group(); const p = onFace(.095 * sd, .02, .003); g.position.copy(p); orient(g, p); face.add(g);
      const er = maree ? .07 : .064;   // Marée : yeux un peu plus grands, pupilles larges, sourcils courts et plus marqués
      const w = new T.Mesh(new T.CircleGeometry(er, 28), flat(HC.eye)); w.scale.y = 1.1; g.add(w);
      const pu = new T.Mesh(new T.CircleGeometry(maree ? .035 : .031, 20), flat(HC.pup)); pu.position.z = .002; g.add(pu);
      const lid = new T.Mesh(new T.CircleGeometry(er + .004, 28), skinM); lid.position.z = .004; lid.scale.y = 0; g.add(lid);
      const bp = onFace(.095 * sd, maree ? .112 : .1, .004), brow = new T.Mesh(maree ? new T.PlaneGeometry(.072, .017) : new T.PlaneGeometry(.085, .011), new T.MeshBasicMaterial({ color: col(maree ? 0x2a1d17 : HC.hair), transparent: true }));
      brow.position.copy(bp); orient(brow, bp); face.add(brow);
      return { g, w, pu, lid, brow, sd, bp };
    });
    const mp = onFace(0, -.1, .004); this.mouth = new T.Mesh(new T.CircleGeometry(.03, 20), flat(0x5a2a22)); this.mouth.position.copy(mp); orient(this.mouth, mp); face.add(this.mouth);
    const dp = onFace(.2, .05, .01); this.drop = new T.Mesh(new T.SphereGeometry(.022, 10, 8), new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0 })); this.drop.position.copy(dp); this.drop.scale.y = 1.5; face.add(this.drop);
    // silhouette de référence Nora (kit validé) : tête 0,8, cou dégagé, buste fin, membres ×1,12, sweat uni à petite encolure,
    // yeux ovales, petit nez, joues rosées, sourire au repos. Héros : même base, buste un peu plus large, joues plus discrètes.
    // silhouette: 'ancienne' = l'ancien héros rond (poche, bande, gros col).
    this.lift = 0;
    if (nora) {
      const f = modele === 'f';
      head.scale.setScalar(.8);
      {   // 25/11 : cou conique plein enraciné dans le buste et dans la tête, pour Nora comme pour le héros (l'ancien cylindre fin de Nora flottait sans toucher le col)
        head.position.y = f ? .795 : .785; this.neck.visible = false; const kf = f ? 1.08 : 1, ky = f ? 1.2 : 1;
        const ng = new T.CylinderGeometry(.066 * kf, .084 * kf, .15 * ky, 32, 4, true), np = ng.attributes.position;
        for (let i = 0; i < np.count; i++) { const y = np.getY(i), k = 1 + .12 * Math.max(0, -y / .075) ** 2; np.setX(i, np.getX(i) * k); np.setZ(i, np.getZ(i) * k * .92); }
        ng.computeVertexNormals(); mesh(ng, M(HC.skin2, .3, { side: T.DoubleSide }), torso, [0, f ? .61 : .6, -.008]); }
      torso.scale.x = f ? .86 : .93; this.band.visible = this.pocket.visible = this.collar.visible = false;
      mesh(new T.TorusGeometry(.085, .02, 8, 24), M(o.sweat ? col(o.sweat).multiplyScalar(.72) : 0xc98e0e, .2), torso, [0, .535, 0]).rotation.x = Math.PI / 2;
      this.legs.forEach(L => L.hip.scale.y = 1.12); this.arms.forEach(A => A.sh.scale.y = 1.12); this.lift = .06;
      this.eyes.forEach(e => { e.w.scale.set(.66, .78, 1); e.pu.geometry = new T.CircleGeometry(.024, 20); e.g.position.x *= .92; e.bp.x *= .92; e.bp.y -= .006; });
      const nez = mesh(new T.SphereGeometry(.024, 14, 10), M(0xd9a07c, .3), face, [0, -.045, .249]); nez.scale.set(1, .8, .7);
      for (const sd of [-1, 1]) { const ck = new T.Mesh(new T.CircleGeometry(.04, 20), new T.MeshBasicMaterial({ color: 0xd9806f, transparent: true, opacity: f ? .15 : .07 })); const p = new T.Vector3(.135 * sd, -.075, 0);
        p.z = Math.sqrt(.245 * .245 - p.x * p.x - p.y * p.y) + .003; ck.position.copy(p); orient(ck, p); face.add(ck); }
      const sm = new T.Mesh(new T.TorusGeometry(.036, .005, 6, 16, Math.PI * .75), new T.MeshBasicMaterial({ color: 0x7a3b30 })); const q = new T.Vector3(0, -.112, 0); q.z = Math.sqrt(.245 * .245 - q.y * q.y) + .004;
      sm.position.copy(q); sm.rotation.set(-.18, 0, Math.PI * 1.125); face.add(sm); this.smile = sm; this.mouth.position.copy(onFace(0, -.122, .0035)); orient(this.mouth, this.mouth.position); this.eyeDamp = .8;
    }
    this.set({});
  }
  // set({ x, y, z, ry, walk (phase), amp, expr, gaze [-1..1, -1..1], blink, look (rotation tête [y, x]), arms ('down'|'up'|[angles]), rim, op })
  set(o) {
    const t = NOW(), amp = o.amp ?? 1, R = this.root;
    R.position.set(o.x ?? R.position.x, o.y ?? 0, o.z ?? R.position.z); if (o.ry != null) R.rotation.y = o.ry;
    this.contact.position.y = .004 - R.position.y; this.contact.material.opacity = this.cK * Math.max(0, 1 - R.position.y * 2.5);
    if (o.rim != null) this.u.rim.value = o.rim;
    const br = o.breath ?? 1;
    // marche (24/11, sans effet « canard ») : foulée plus longue (AMPW), pied qui se lève (genou plié en phase de vol), bassin qui tourne
    // à l'inverse du torse, léger roulis et transfert latéral, tête stabilisée, bras moins amples. STRIDE3 suit AMPW : pas de glissement.
    let hx = 0, hy = 0, gzx = 0, gzy = 0; const sd = this.seed, A0 = .47;
    this.body.rotation.set(0, 0, 0); this.body.position.x = 0;
    if (o.walk != null) {
      const ph = o.walk, s1 = Math.sin(ph);
      this.legs.forEach((L, i) => { const p = ph + i * Math.PI, s = Math.sin(p), c = Math.cos(p);
        L.hip.rotation.x = -AMPW * amp * s; L.knee.rotation.x = c > 0 ? 1.15 * amp * c * Math.max(0, s + .45) : .06; });
      this.arms.forEach((A, i) => { const s = Math.sin(ph + i * Math.PI); A.sh.rotation.x = .3 * amp * s; A.el.rotation.x = -.3 - .12 * amp * Math.max(0, s); A.sh.position.y = A0; });
      this.body.position.y = this.lift + .014 * amp * Math.abs(Math.cos(ph)); this.body.position.x = .012 * amp * Math.cos(ph);
      this.body.rotation.y = -.07 * amp * s1; this.body.rotation.z = .03 * amp * Math.cos(ph);
      this.torso.rotation.y = .14 * amp * s1; this.torso.rotation.x = .04 * amp; this.torso.rotation.z = -.03 * amp * Math.cos(ph);
      hy = -.07 * amp * s1; hx = -.04 * amp;   // la tête compense le torse : le regard reste droit
    } else {
      this.legs.forEach(L => { L.hip.rotation.x = 0; L.knee.rotation.x = 0; });
      this.arms.forEach(A => { A.sh.rotation.x = 0; A.el.rotation.x = -.12; A.sh.position.y = A0; });
      this.body.position.y = this.lift; this.torso.rotation.set(0, 0, 0);
      this.torso.scale.y = 1 + .008 * br * Math.sin(t * 2.2 + sd);
      if (o.idle !== false && this.idle !== false) {
        // repos : appui qui change de jambe, tête qui dérive, respiration aux épaules, micro-mouvements des yeux (désynchronisés par seed)
        const w = Math.tanh(3 * noise1(t * .11 + sd * 3.7, sd + 40));            // -1..1 : jambe d'appui
        this.body.position.x = .018 * w; this.body.rotation.z = -.035 * w; this.torso.rotation.z = .03 * w;
        this.legs.forEach((L, i) => { const libre = Math.max(0, (i ? -w : w)); L.knee.rotation.x = .16 * libre; L.hip.rotation.x = -.06 * libre; });
        hy = .07 * noise1(t * .17 + sd, sd + 41); hx = .035 * noise1(t * .13 + sd * 2, sd + 42) - .02 * w * 0;
        const b = Math.sin(t * 1.9 + sd * 1.3); this.arms.forEach(A => { A.sh.position.y = A0 + .006 * br * b; A.sh.rotation.z = (.12 + .015 * b) * A.sd; });
        const k = Math.floor((t + sd * .77) / .9), r = rng(k * 131 + sd * 7); if (r() > .35) { gzx = (r() - .5) * .22; gzy = (r() - .5) * .12; }
      }
    }    if (o.arms === 'up') this.arms.forEach(A => { A.sh.rotation.x = -1.2; A.sh.rotation.z = .25 * A.sd; A.el.rotation.x = -1.1; });
    else if (Array.isArray(o.arms)) this.arms.forEach((A, i) => { const a = o.arms[i]; if (a) { A.sh.rotation.x = a[0]; A.sh.rotation.z = (a[1] ?? .12) * A.sd; A.el.rotation.x = a[2] ?? -.2; } });
    // pose couchée (25/11) : pose: 'couche' = sur le dos, la tête sur l'oreiller, bras le long du corps, jambes sous une couette (bosse propre au personnage).
    // Le point (x, z) est le centre de la tête ; le corps s'allonge vers le +z local (ry = π/2 : pieds vers +x). o.lit = hauteur du dessus de l'oreiller (0,6).
    this.couche = o.pose === 'couche'; this.torso.scale.z = 1; this.body.position.z = 0;
    if (this.couche) {
      const H = this.lift + .51 + this.head.position.y, al = .175, yb = (o.lit ?? .6) + .14 - H * Math.sin(al);
      this.body.rotation.set(-Math.PI / 2 + al, 0, 0); this.body.position.set(0, yb, H * Math.cos(al));
      this.legs.forEach((L, i) => { L.hip.rotation.set(0, 0, .03 * (i ? -1 : 1)); L.knee.rotation.x = .06; });
      this.arms.forEach(A => { A.sh.rotation.set(0, 0, .07 * A.sd); A.el.rotation.x = -.06; A.sh.position.y = A0; });
      this.torso.rotation.set(0, 0, 0); this.torso.scale.z = .62; this.torso.scale.y = 1 + .012 * br * Math.sin(t * 1.3 + sd);   // respiration lente du sommeil
      hx = 0; hy = .05 * noise1(t * .07 + sd, sd + 43); gzx = gzy = 0;
      if (!this.couette) {   // couette bombée par le corps : des épaules aux pieds, posée sur celle du lit
        const c = this.couette = new T.Group(); this.root.add(c);
        const m = new T.MeshStandardMaterial({ color: col(o.couette ?? 0x262c3b), roughness: .95, metalness: 0 }), m2 = new T.MeshStandardMaterial({ color: col(o.drap ?? 0xa19d94), roughness: .9, metalness: 0 });
        const a = new T.Mesh(new T.RoundedBoxGeometry(.8, .4, 1.3, 5, .14), m), b = new T.Mesh(new T.RoundedBoxGeometry(.84, .05, .13, 3, .02), m2);   // couette + revers du drap aux épaules
        b.position.set(0, .19, -.56); [a, b].forEach(e => { e.castShadow = e.receiveShadow = true; c.add(e); });
      }
      this.couette.position.set(0, (o.lit ?? .6) - .07, .98); this.couette.rotation.set(.17, 0, 0);
    }
    if (this.couette) this.couette.visible = this.couche;
    this.contact.visible = !this.couche;
    // tête et regard
    const lk = o.look || [0, 0]; this.head.rotation.set(lk[1] + hx, lk[0] + hy, o.tilt ?? 0);
    const nom = o.expr || this.expr || 'neutre', X = n => Object.assign({ lid: 0, trem: 0 }, EXPR3[n] || EXPR[n]);
    const E = X(nom); if (o.expr) this.expr = o.expr;
    // o.de + o.k : passage progressif d'une expression à une autre (k 0 → 1)
    if (o.de != null && o.k != null) { const F = X(o.de); for (const c in E) E[c] = F[c] + (E[c] - F[c]) * o.k; }
    if (this.eyeDamp) E.eyeS = 1 + (E.eyeS - 1) * this.eyeDamp;   // Nora : yeux qui grossissent moitié moins avec l'émotion
    ['brow', 'browOp', 'pupS', 'mouth', 'sweat', 'lid', 'trem'].forEach(k => { if (o[k] != null) E[k] = o[k]; });
    const tr = E.trem, q = Math.floor(t * 7), rq = rng(q * 977 + this.seed * 31), dx = (rq() - .5) * .5 * tr, dy = (rq() - .5) * .25 * tr;   // regard qui fuit par à-coups
    const gz0 = o.gaze || [0, 0], gz = [gz0[0] + gzx + dx, gz0[1] + gzy + dy], bl = Math.max(E.lid, o.blink === 0 ? 0 : (o.blink ?? autoBlink(t, this.seed)));
    if (tr && o.walk == null && !this.couche) { this.torso.scale.y = 1 + .022 * tr * Math.sin(t * 7.5); this.arms.forEach(A => A.sh.position.y = A0 + .009 * tr * Math.sin(t * 7.5)); this.head.rotation.z += .008 * tr * noise1(t * 9, 3); }   // souffle court
    this.eyes.forEach(e => {
      e.g.scale.setScalar(E.eyeS); e.pu.scale.setScalar(E.pupS); e.pu.position.set(gz[0] * .028, gz[1] * .028, .002);
      e.lid.scale.y = bl * 1.15; e.lid.position.y = .07 * (1 - bl);
      // sourcils : fins, discrets ; brow > 0 = intérieur relevé (inquiet, peur), < 0 = relevés droits (choc)
      e.brow.material.opacity = E.browOp; e.brow.position.copy(e.bp); e.brow.position.y += .01 * Math.abs(E.brow) + (E.brow < 0 ? .012 : 0); { const v = e.brow.position; v.z = Math.sqrt(Math.max(0, .245 * .245 - v.x * v.x - v.y * v.y)) + .011; }
      e.brow.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), e.bp.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), (E.brow > 0 ? .5 * E.brow : 0) * -e.sd));
    });
    this.mouth.scale.set(.6 + .5 * E.mouth, (.25 + 1.1 * E.mouth) * (1 + .22 * E.trem * Math.sin(t * 23)), 1); this.mouth.visible = E.mouth > .02; if (this.smile) this.smile.visible = !this.mouth.visible;
    this.drop.material.opacity = E.sweat * (.6 + .4 * Math.sin(t * 3));
    return this;
  }
};
})();
