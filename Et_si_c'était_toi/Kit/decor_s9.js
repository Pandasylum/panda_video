// decor_s9.js — décors 3D réutilisables du « Signal 9 » (vaisseau Orphée). Palette : bleu acier nuit, cyan écran, rouge #e8323a.
// Chaque fonction ajoute ses objets à la scène S et renvoie les lumières à animer.
const S9 = { steel: '#34424f', steel2: '#26313c', dark: '#151b22', floor: '#1d242b', cyan: 0x4fd6ff, red: 0xe8323a, warm: 0xffd9a8, cold: 0xcfe0ff };

// Couloir annulaire : panneaux usés, arceaux tous les 1,6 m, grille au sol, conduits, bandeaux de plafond.
// o : len (m, 14), w (2,4), h (2,6), dead (indices de bandeaux grillés), red (lampe rouge au fond, true).
function corridorS9(S, o = {}) {
  const L = o.len ?? 14, W = o.w ?? 2.4, H = o.h ?? 2.6, z0 = 2, zc = z0 - L / 2;
  const wall = matte('#fff', { map: grimeTex(S9.steel, 3, [L / 2.4, 1]) }), floor = matte('#fff', { map: grimeTex(S9.floor, 4, [W / 1.2, L / 1.2], 1.4) });
  const ceil = matte(S9.dark), rib = matte(S9.steel2), pipe = matte('#4a3c34'), pipe2 = matte('#2f3e48');
  box3(S, floor, [W, .1, L], [0, -.05, zc], { cast: false });
  box3(S, ceil, [W, .1, L], [0, H + .05, zc], { cast: false });
  for (const sd of [-1, 1]) {
    box3(S, wall, [.1, H, L], [sd * (W / 2 + .05), H / 2, zc], { cast: false });
    box3(S, matte(S9.steel2), [.06, .5, L], [sd * (W / 2 - .02), .25, zc], { cast: false });            // plinthe
    cyl3(S, sd < 0 ? pipe : pipe2, [.05, .05, L, 8], [sd * (W / 2 - .12), H - .25, zc]).rotation.x = Math.PI / 2;
    cyl3(S, pipe2, [.03, .03, L, 6], [sd * (W / 2 - .1), H - .42, zc]).rotation.x = Math.PI / 2;
  }
  // arceaux et panneaux en relief (facettes)
  for (let z = z0 - .4; z > z0 - L; z -= 1.6) {
    for (const sd of [-1, 1]) {
      box3(S, rib, [.16, H, .14], [sd * (W / 2 - .06), H / 2, z]);
      const a = box3(S, rib, [.5, .14, .14], [sd * (W / 2 - .2), H - .18, z]); a.rotation.z = sd * .7;
      box3(S, matte(S9.steel, { flat: true }), [.04, .9, 1.2], [sd * (W / 2 - .02), 1.25, z - .8], { cast: false });
    }
    box3(S, rib, [W, .14, .14], [0, H - .05, z]);
  }
  // bandeaux de plafond : chacun éclaire son voisinage, grandes zones sombres entre eux
  const lights = [], dead = new Set(o.dead ?? [2]);
  let i = 0;
  for (let z = z0 - 1.2; z > z0 - L; z -= 3.2, i++) {
    const on = !dead.has(i);
    box3(S, on ? glow(S9.cold, .9) : matte('#2a3038'), [.5, .03, .9], [0, H - .02, z], { cast: false });
    if (on) { const l = pool3(S, [0, H - .3, z], S9.cold, 4.5, 3.6, { bulb: false, shadow: i === 0 }); l.idx = i; lights.push(l); }
  }
  if (o.red !== false) { const zr = z0 - L + .3; box3(S, glow(S9.red), [.3, .12, .05], [0, H - .4, zr], { cast: false }); lights.red = pool3(S, [0, H - .5, zr + .3], S9.red, 5, 4, { bulb: false }); }
  // porte du fond (sas) entrouverte sur du noir
  if (o.door !== false) { const zd = z0 - L + .06; box3(S, matte(S9.steel2), [W * .42, H * .8, .08], [-W * .27, H * .4, zd]); box3(S, matte(S9.steel2), [W * .42, H * .8, .08], [W * .3, H * .4, zd]); }
  return lights;
}

// Capsule d'hibernation : coque, vitre givrée, voyant ; on = voyant cyan (occupée), off = rouge.
function capsuleS9(S, [x, y, z], ry = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g);
  const shell = matte('#fff', { map: grimeTex('#3c4a56', 7 + (o.seed || 0), [1, 1]) });
  const b = box3(S, shell, [.8, 2, .7], [0, 1, 0], { r: .3, p: g });
  const glass = new THREE.Mesh(new THREE.CapsuleGeometry(.26, 1.05, 6, 16), new THREE.MeshStandardMaterial({ color: 0x9fd8ee, roughness: .25, metalness: .1, transparent: true, opacity: .35, emissive: 0x1a4a5a, emissiveIntensity: o.on === false ? .2 : .8 }));
  glass.position.set(0, 1.05, .25); glass.scale.z = .45; g.add(glass);
  const led = box3(S, glow(o.on === false ? S9.red : S9.cyan), [.16, .05, .02], [0, 1.85, .36], { p: g, cast: false });
  const l = pool3(S, [x + Math.sin(ry) * .6, y + 1.2, z + Math.cos(ry) * .6], o.on === false ? S9.red : S9.cyan, 1.4, 1.8, { bulb: false });
  return { g, led, l, glass };
}

// Console avec écran (texte dans un cadre, centré). Renvoie l'écran : appeler scr.text([...]) dans update.
function consoleS9(S, [x, y, z], ry = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g);
  const m = matte('#fff', { map: grimeTex('#2c3843', 9, [1, 1]) });
  box3(S, m, [1.4, .9, .6], [0, .45, 0], { p: g });
  const top = box3(S, m, [1.4, .06, .7], [0, .92, .05], { p: g }); top.rotation.x = -.25;
  const leds = [];
  for (let i = 0; i < 8; i++) leds.push(box3(S, glow(i === 5 ? S9.red : (i % 3 ? 0x2a6a80 : S9.cyan), .8), [.06, .015, .06], [-.5 + i * .14, .97, .12], { p: g, cast: false }));
  box3(S, matte(S9.dark), [1.3, .85, .06], [0, 1.55, -.22], { p: g });
  const scr = screen3(S, o.size ?? [1.16, .72], [0, 1.55, -.185], Object.assign({ p: g }, o));
  scr.leds = leds;   // voyants du pupitre (à faire clignoter dans life)
  return scr;
}
