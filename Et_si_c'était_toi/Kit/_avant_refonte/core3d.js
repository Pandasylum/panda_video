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
    r.setPixelRatio(1); r.setSize(this.W, this.H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping;
  },
  snap(S, cam) { this.init(); this.r.render(S, cam); return this.r.domElement.toDataURL('image/jpeg', this.q); }
};

// Plan 3D. build(S, cam, g) construit la scène et renvoie update(lt, t) ; ce qui est ajouté à g en SVG passe au-dessus.
// o : bg, fog (couleur), fogD (densité, 0,06 à 0,14), fov, amb (lumière d'ambiance, 0,25 par défaut), ambCol.
window.shot3d = function (g, build, o = {}) {
  const S = new T.Scene();
  S.background = new T.Color(o.bg ?? 0x05080d);
  S.fog = new T.FogExp2(o.fog ?? 0x0a1220, o.fogD ?? .09);
  S.add(new T.HemisphereLight(o.ambCol ?? 0x5a6c90, 0x0a0c12, o.amb ?? .5));
  const cam = new T.PerspectiveCamera(o.fov ?? 50, 540 / 960, .05, 80);
  const img = el('image', { x: 0, y: 0, width: 540, height: 960, preserveAspectRatio: 'none' }, g);
  const upd = build(S, cam, g);
  return (lt, t) => { if (upd) upd(lt, t); img.setAttribute('href', R3.snap(S, cam)); };
};
window.V3 = (x, y, z) => new T.Vector3(x, y, z);
window.look = (cam, p, at) => { cam.position.set(...p); cam.lookAt(...at); };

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
  return grimeCache[key] = t;
};

// ---------- formes ----------
window.box3 = (S, m, [w, h, d], [x, y, z], o = {}) => {
  const e = new T.Mesh(o.r ? new T.RoundedBoxGeometry(w, h, d, 2, o.r) : new T.BoxGeometry(w, h, d), m);
  e.position.set(x, y, z); e.castShadow = o.cast ?? true; e.receiveShadow = true; (o.p || S).add(e); return e;
};
window.cyl3 = (S, m, [r0, r1, h, seg = 12], [x, y, z], o = {}) => {
  const e = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg, 1, !!o.open), m); e.position.set(x, y, z);
  e.castShadow = o.cast ?? true; e.receiveShadow = true; (o.p || S).add(e); return e;
};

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
const LEG = [.26, .25], AMPW = .4;
window.STRIDE3 = 2 * (LEG[0] + LEG[1]) * Math.sin(AMPW) / Math.PI;   // avance (m) par radian de phase à amp = 1 : pieds qui ne glissent pas

window.Hero3 = class {
  constructor(S, o = {}) {
    this.seed = o.seed ?? 1;
    const u = this.u = { rim: { value: o.rim ?? .8 }, rimCol: { value: col(o.rimCol ?? 0x8fb4ff) } };
    const M = (c, ex = 0, o2 = {}) => addRim(new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: .85, metalness: 0, emissive: col(c).multiplyScalar(ex) }, o2)), u);
    const mesh = (geo, m, p, pos = [0, 0, 0]) => { const e = new T.Mesh(geo, m); e.position.set(...pos); e.castShadow = true; e.receiveShadow = true; p.add(e); return e; };
    const root = this.root = new T.Group(); S.add(root);
    const body = this.body = new T.Group(); root.add(body);
    const sweat = M(o.sweat ?? HC.yel, o.glow ?? .22), jean = M(o.jean ?? HC.jean), shoe = M(HC.shoe);
    const sw2 = o.sweat ? col(o.sweat).multiplyScalar(.72) : HC.yel2;   // seconds rôles : bande et col dans leur couleur, jamais de jaune (23/11)
    // jambes : hanche → genou → pied
    this.legs = [-1, 1].map(sd => {
      const hip = new T.Group(); hip.position.set(.1 * sd, .51, 0); body.add(hip);
      mesh(new T.CapsuleGeometry(.058, LEG[0] - .06, 4, 10), jean, hip, [0, -LEG[0] / 2, 0]);
      const knee = new T.Group(); knee.position.y = -LEG[0]; hip.add(knee);
      mesh(new T.CapsuleGeometry(.055, LEG[1] - .07, 4, 10), jean, knee, [0, -LEG[1] / 2, 0]);
      const f = mesh(new T.SphereGeometry(.07, 14, 10), shoe, knee, [0, -LEG[1] + .02, .04]); f.scale.set(1, .6, 1.5);
      return { hip, knee };
    });
    // torse (sweat arrondi), bande basse plus foncée, poche, col
    const torso = this.torso = new T.Group(); torso.position.y = .51; body.add(torso);
    mesh(new T.RoundedBoxGeometry(.54, .54, .36, 4, .15), sweat, torso, [0, .26, 0]);
    mesh(new T.RoundedBoxGeometry(.545, .12, .365, 3, .05), M(sw2, .15), torso, [0, .06, 0]);
    const pk = mesh(new T.RoundedBoxGeometry(.3, .14, .03, 2, .012), M(o.sweat ? col(o.sweat).multiplyScalar(.8) : HC.yel2, .15), torso, [0, .2, .182]);
    pk.castShadow = false;
    mesh(new T.TorusGeometry(.13, .04, 8, 20), M(sw2, .18), torso, [0, .53, 0]).rotation.x = Math.PI / 2;
    // bras : épaule → coude → main
    this.arms = [-1, 1].map(sd => {
      const sh = new T.Group(); sh.position.set(.29 * sd, .47, 0); torso.add(sh);
      mesh(new T.CapsuleGeometry(.058, .17, 4, 10), sweat, sh, [0, -.11, 0]);
      const el2 = new T.Group(); el2.position.y = -.23; sh.add(el2);
      mesh(new T.CapsuleGeometry(.054, .14, 4, 10), sweat, el2, [0, -.09, 0]);
      mesh(new T.SphereGeometry(.066, 12, 10), M(HC.skin, .35), el2, [0, -.22, 0]);
      sh.rotation.z = .12 * sd; return { sh, el: el2, sd };
    });
    // tête : ronde, pas d'ombre marquée sur le visage (émission de peau)
    const head = this.head = new T.Group(); head.position.set(0, .75, 0); torso.add(head);
    const skinM = M(HC.skin, .42);
    mesh(new T.CylinderGeometry(.06, .07, .1, 12), M(HC.skin2, .3), head, [0, -.2, 0]);
    mesh(new T.SphereGeometry(.245, 40, 30), skinM, head);
    // cheveux courts : calotte + frange remontée (place des sourcils)
    const hair = mesh(new T.SphereGeometry(.256, 40, 20, 0, Math.PI * 2, 0, Math.PI * .4), M(o.hair ?? HC.hair, .12), head, [0, .005, -.012]);
    hair.rotation.x = -.22;
    const back = mesh(new T.SphereGeometry(.252, 32, 16, Math.PI * .15, Math.PI * .7, Math.PI * .3, Math.PI * .3), M(o.hair ?? HC.hair, .05), head); back.rotation.y = Math.PI;
    // visage : yeux, pupilles, sourcils fins, bouche, goutte de sueur
    const face = this.face = new T.Group(); head.add(face);
    const Z = new T.Vector3(0, 0, 1), orient = (e, p) => e.quaternion.setFromUnitVectors(Z, p.clone().normalize());
    const onFace = (x, y, dz = 0) => { const v = new T.Vector3(x, y, 0); v.z = Math.sqrt(Math.max(0, .245 * .245 - x * x - y * y)) + dz; return v; };
    const flat = c => new T.MeshBasicMaterial({ color: col(c) });
    this.eyes = [-1, 1].map(sd => {
      const g = new T.Group(); const p = onFace(.095 * sd, .02, .003); g.position.copy(p); orient(g, p); face.add(g);
      const w = new T.Mesh(new T.CircleGeometry(.064, 28), flat(HC.eye)); w.scale.y = 1.1; g.add(w);
      const pu = new T.Mesh(new T.CircleGeometry(.031, 20), flat(HC.pup)); pu.position.z = .002; g.add(pu);
      const lid = new T.Mesh(new T.CircleGeometry(.068, 28), skinM); lid.position.z = .004; lid.scale.y = 0; g.add(lid);
      const bp = onFace(.095 * sd, .1, .004), brow = new T.Mesh(new T.PlaneGeometry(.085, .011), new T.MeshBasicMaterial({ color: col(HC.hair), transparent: true }));
      brow.position.copy(bp); orient(brow, bp); face.add(brow);
      return { g, w, pu, lid, brow, sd, bp };
    });
    const mp = onFace(0, -.1, .004); this.mouth = new T.Mesh(new T.CircleGeometry(.03, 20), flat(0x5a2a22)); this.mouth.position.copy(mp); orient(this.mouth, mp); face.add(this.mouth);
    const dp = onFace(.2, .05, .01); this.drop = new T.Mesh(new T.SphereGeometry(.022, 10, 8), new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0 })); this.drop.position.copy(dp); this.drop.scale.y = 1.5; face.add(this.drop);
    this.set({});
  }
  // set({ x, y, z, ry, walk (phase), amp, expr, gaze [-1..1, -1..1], blink, look (rotation tête [y, x]), arms ('down'|'up'|[angles]), rim, op })
  set(o) {
    const t = NOW(), amp = o.amp ?? 1, R = this.root;
    R.position.set(o.x ?? R.position.x, o.y ?? 0, o.z ?? R.position.z); if (o.ry != null) R.rotation.y = o.ry;
    if (o.rim != null) this.u.rim.value = o.rim;
    const br = o.breath ?? 1;
    // marche : jambes en balancier, genou plié sur la jambe qui avance, bras opposés, petit rebond
    if (o.walk != null) {
      const ph = o.walk;
      this.legs.forEach((L, i) => { const p = ph + i * Math.PI, s = Math.sin(p), c = Math.cos(p);
        L.hip.rotation.x = -AMPW * amp * s; L.knee.rotation.x = c > 0 ? .9 * amp * c * Math.max(0, s + .3) : .05; });
      this.arms.forEach((A, i) => { const s = Math.sin(o.walk + i * Math.PI); A.sh.rotation.x = .45 * amp * s; A.el.rotation.x = -.25 - .15 * amp * Math.max(0, s); });
      this.body.position.y = .02 * amp * Math.abs(Math.cos(ph)); this.torso.rotation.y = .06 * amp * Math.sin(ph); this.torso.rotation.x = .04 * amp;
    } else {
      this.legs.forEach(L => { L.hip.rotation.x = 0; L.knee.rotation.x = 0; });
      this.arms.forEach(A => { A.sh.rotation.x = 0; A.el.rotation.x = -.12; });
      this.body.position.y = 0; this.torso.rotation.y = 0; this.torso.rotation.x = 0;
      this.torso.scale.y = 1 + .008 * br * Math.sin(t * 2.2 + this.seed);
    }
    if (o.arms === 'up') this.arms.forEach(A => { A.sh.rotation.x = -1.2; A.sh.rotation.z = .25 * A.sd; A.el.rotation.x = -1.1; });
    else if (Array.isArray(o.arms)) this.arms.forEach((A, i) => { const a = o.arms[i]; if (a) { A.sh.rotation.x = a[0]; A.sh.rotation.z = (a[1] ?? .12) * A.sd; A.el.rotation.x = a[2] ?? -.2; } });
    // tête et regard
    const lk = o.look || [0, 0]; this.head.rotation.set(lk[1] + (o.tilt ?? 0) * 0, lk[0], o.tilt ?? 0);
    const E = Object.assign({}, EXPR[o.expr || this.expr || 'neutre']); if (o.expr) this.expr = o.expr;
    ['brow', 'browOp', 'pupS', 'mouth', 'sweat'].forEach(k => { if (o[k] != null) E[k] = o[k]; });
    const gz = o.gaze || [0, 0], bl = o.blink === 0 ? 0 : (o.blink ?? autoBlink(t, this.seed));
    this.eyes.forEach(e => {
      e.g.scale.setScalar(E.eyeS); e.pu.scale.setScalar(E.pupS); e.pu.position.set(gz[0] * .028, gz[1] * .028, .002);
      e.lid.scale.y = bl * 1.15; e.lid.position.y = .07 * (1 - bl);
      // sourcils : fins, discrets ; brow > 0 = intérieur relevé (inquiet, peur), < 0 = relevés droits (choc)
      e.brow.material.opacity = E.browOp; e.brow.position.copy(e.bp); e.brow.position.y += .012 * Math.abs(E.brow) + (E.brow < 0 ? .015 : 0);
      e.brow.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), e.bp.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), (E.brow > 0 ? .35 * E.brow : 0) * -e.sd));
    });
    this.mouth.scale.set(.6 + .5 * E.mouth, .25 + 1.3 * E.mouth, 1); this.mouth.visible = E.mouth > .02;
    this.drop.material.opacity = E.sweat * (.6 + .4 * Math.sin(t * 3));
    return this;
  }
};
})();
