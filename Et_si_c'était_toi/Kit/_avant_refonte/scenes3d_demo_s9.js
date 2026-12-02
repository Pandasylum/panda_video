// scenes3d.js — DÉMO 3D du Signal 9 (12 s) : modèle de fichier de scènes 3D. Même structure que scenes2.js.
const shots = [];
const TM = window.TIMING;
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const DURV = 12.4;
const EV = { voice: Wd(3, 1) };
const CFG = { clockBase: 2 * 3600 + 14 * 60, counter: [[0, 'JOUR 212']], btnT: [99, 99], pA: [99, 99], pB: [99, 99], both: 99,
  labelA: 'RÉPONDRE', labelB: 'REMONTER', title: 'SIGNAL 9', gradeTop: '#4a5a70', gradeBottom: '#0e1a2a', fogColor: '150,190,220' };
const RED = ['212', 'seul', 'neuf', 'voix'];

// ===== 1. Anneau B : le héros avance vers nous dans le couloir =====
shots.push({ t0: 0, loc: 'ANNEAU B', cam: (lt, d) => ({ z: 1 + .04 * lt / d }), build(g) {
  return shot3d(g, (S, cam) => {
    const L = corridorS9(S, { len: 16, dead: [2] });
    const h = new Hero3(S, { rim: .8 });
    return (lt, t) => {
      L.forEach(l => setK(l, l.idx === 1 ? dying(t, 3, .8) : flickerSoft(t, .95, .05, l.idx)));
      const ph = lt * 5.2, z = -6 + STRIDE3 * .9 * ph;
      h.set({ x: 0, z, ry: 0, walk: ph, amp: .9, gaze: [0, -.1] });
      look(cam, [.15, 1.35, z + 3.2], [0, 1.15, z - 2]);
    };
  });
} });

// ===== 2. Passerelle : l'écran du canal 09, héros de 3/4 dos =====
shots.push({ t0: Ts(1) - .1, loc: 'PASSERELLE', cam: (lt, d) => ({ z: 1.02 + .05 * lt / d }), build(g) {
  return shot3d(g, (S, cam) => {
    const W = matte('#fff', { map: grimeTex(S9.steel2, 12, [3, 1]) });
    box3(S, matte('#fff', { map: grimeTex(S9.floor, 4, [3, 3], 1.4) }), [8, .1, 8], [0, -.05, -2], { cast: false });
    box3(S, W, [8, 3, .1], [0, 1.5, -2.2], { cast: false });
    // hublot : Tessara IV dans le noir
    const port = cyl3(S, matte(S9.dark), [.75, .75, .12, 24], [1.9, 1.75, -2.14]); port.rotation.x = Math.PI / 2;
    const pl = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 20), new THREE.MeshBasicMaterial({ color: 0x3a5a6a, fog: false })); pl.position.set(2.1, 1.5, -2.6); S.add(pl);
    const scr = consoleS9(S, [-.3, 0, -1.5], 0, { c: S9.cyan, k: 2.2 });
    const c2 = consoleS9(S, [-2.1, 0, -1.4], .5, { c: S9.cyan, k: 1, size: [1.16, .72] });
    const top = cone3(S, [-.6, 2.9, -.3], [-.4, 0, -.6], S9.cold, 14, .45, { vis: .07 });
    const h = new Hero3(S, { rim: .9 });
    return (lt, t) => {
      scr.text([['CANAL 09', .22], ['● SIGNAL ENTRANT', .14, '#e8323a'], ['O2  17,1 %', .16]], .9 + .1 * Math.sin(t * 20) * (Math.sin(t * 3) > .7));
      c2.text([['ANNEAU B', .16], ['CAPSULES 4/4', .16]], .7);
      h.set({ x: -.2, z: -.35, ry: Math.PI + .35, expr: lt > 2 ? 'inquiet' : 'neutre', look: [-.15, 0], gaze: [-.3, .2] });
      look(cam, [.9, 1.45, 1.5], [-.35, 1.3, -1.4]);
    };
  }, { fogD: .07 });
} });

// ===== 3. Capsules : travelling latéral, le héros passe de profil ; noir lisible en fin de plan =====
shots.push({ t0: Ts(2) - .1, loc: 'SOUTE CRYO', cam: (lt, d) => ({ z: 1 }), build(g) {
  const up = shot3d(g, (S, cam) => {
    box3(S, matte('#fff', { map: grimeTex(S9.floor, 5, [6, 2], 1.4) }), [14, .1, 4], [0, -.05, -1], { cast: false });
    box3(S, matte('#fff', { map: grimeTex(S9.steel, 13, [5, 1]) }), [14, 3, .1], [0, 1.5, -2.2], { cast: false });
    const caps = [-3, -1.5, 0, 1.5].map((x, i) => capsuleS9(S, [x, 0, -1.7], 0, { seed: i }));
    const lamp = cone3(S, [0, 2.8, 0], [0, 0, -.6], S9.cold, 18, .55, { vis: .06 });
    const h = new Hero3(S, { rim: .9 });
    return (lt, t) => {
      const ph = lt * 4.6, x = -2.4 + STRIDE3 * .8 * ph;
      h.set({ x, z: -.2, ry: Math.PI / 2, walk: ph, amp: .8, expr: t > EV.voice ? 'peur' : 'inquiet', look: [t > EV.voice ? -.9 : 0, 0] });
      setK(lamp, t > EV.voice ? .25 : 1);
      look(cam, [x * .7, 1.3, 3], [x * .7, 1.05, -1]);
    };
  });
  const dk = darkness(g, 270, 600, 260, .9);   // voile 2D par-dessus la 3D (charte : ≤ 0,7)
  return (lt, t) => { up(lt, t); A(dk, { opacity: t > EV.voice ? .7 : 0 }); };
} });
