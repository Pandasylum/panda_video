// Test EP2 : jeu du visage, lumière calme → angoisse, décor vivant. 6 s, sans voix.
const shots = [];
const DURV = 6;
const T1 = 2.2, T2 = 3.0;   // bascule vers l'angoisse
window.HAND3 = .6;
const CFG = { handheld: 0, pill: false, clock: t => fmt(7 * 3600 + 5 * 60 + t), labelA: 'LA POLICE', labelB: 'LA CAMÉRA', btnT: [99, 99], pA: [99, 99], pB: [99, 99], both: 99,
  gradeTop: '#5a5048', gradeBottom: '#141a26', fogColor: '170,165,160' };
const RED = [];
const peur = t => easeInOut(prog(t, T1, T2));
const L = lieu3d('quivitchezmoi_appartement', {
  ajouts(S, D) { D.nora = new Hero3(S, { modele: 'f', rim: .7, nom: 'Nora' }); },
  etat: (D, t) => { const k = peur(t), vac = k > .5 && t > 3.2 && t < 3.6 ? (Math.sin(t * 70) > 0 ? .2 : 1) : 1;
    return { moment: 'matin', heure: '07:05', cles: false, entree: .06 * easeOut(prog(t, T1, T2)),
      plafonnier: lerp(1.9, .15, k) * vac, reglette: lerp(1.8, .2, k) * vac, lampadaire: lerp(1.4, 0, k), suspension: lerp(1.5, 0, k), palier: lerp(.4, .7, k), vapeur: 1 }; },
  anime(D, t) {
    const e = t < T1 ? { expr: 'neutre' } : t < T2 ? { expr: 'surprise', de: 'neutre', k: easeOut(prog(t, T1, T1 + .25)) }
      : t < 4.4 ? { expr: 'peur', de: 'surprise', k: easeInOut(prog(t, T2, T2 + .5)) } : { expr: 'effroi', de: 'peur', k: easeInOut(prog(t, 4.4, 4.9)) };
    D.nora.set(Object.assign(place('cuisine.face'), e, { gaze: t > T1 && t < 3.4 ? [-.8, 0] : [0, 0], look: t > T1 && t < 3.4 ? [-.35 * smooth(prog(t, T1, T1 + .3)), 0] : [0, 0] }));
  }
});
const env = t => ({ amb: 1 });
const P = (t0, o, ex) => shots.push(Object.assign({ t0, loc: 'CUISINE', cam: () => ({ z: 1 }), build: g => L.plan(g, o) }, ex));
P(0, { env: { amb: 4.2 }, cam: (c, lt) => aim(c, 'cuisine.visage', { d: undefined, dd: .45 - .15 * lt / T1 }) });
P(T1, { env: { amb: 1.5 }, cam: (c, lt) => aim(c, 'cuisine.visage', { dd: .2 - .15 * lt / 1.8, dyaw: -.15 }) }, { tr: 'cut' });
P(4.0, { env: { amb: 1.1 }, cam: (c, lt) => aim(c, 'cuisine.visage', { dd: .05 - .25 * smooth(clamp(lt / 2)) }) });
CFG.tint = t => .28 * peur(t);
// moments normaux : image claire et chaude ; angoisse : sombre et froide
const R0 = () => { const k = peur(window.__T || 0), sc = document.getElementById('rig'); sc.style.filter = `brightness(${lerp(1.22, .95, k)}) sepia(${lerp(.18, 0, k)})`; document.getElementById('shade').style.opacity = lerp(.45, 1, k); };
addEventListener('load', () => { const r = window.render; window.render = t => { r(t); R0(); }; });
