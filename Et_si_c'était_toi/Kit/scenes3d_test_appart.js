// scenes3d_test_appart.js — ÉPISODE DE TEST du lieu « appartement de Nora » (Qui vit chez moi ?) : sert aux contrôles du kit
// (ombres limitées à 2 par plan, ombres de contact, rendu tonal, durée de rendu, marche, ambiance). Ouvrir index3d.html?scenes=scenes3d_test_appart.js
// Calage : timing_demo.js (aucune voix). Les plans reprennent des cadrages de l'EP1 par leurs ancrages.
const shots = [];
const TM = window.TIMING, ENV = window.ENV || [];
const Ts = i => TM[i].start, Te = i => TM[i].end, Wd = (i, k) => TM[i].words[k][1];
const DURV = 24;
const CFG = { clockBase: 7 * 3600 + 4 * 60, pill: false, btnT: [99, 99], pA: [99, 99], pB: [99, 99], both: 99, labelA: 'POLICE', labelB: 'CAMÉRA',
  gradeTop: '#5a5048', gradeBottom: '#141a26', fogColor: '170,165,160' };
const RED = [];
const EV = { nuit: 4, matin: 4 };   // 0-4 s : la nuit (porte d'entrée qui s'ouvre) ; ensuite le matin
const L = lieu3d('quivitchezmoi_appartement', {
  ajouts(S, D) { D.hero = new Hero3(S, { rim: .7, nom: 'héros' }); D.intrus = new Hero3(S, { sweat: 0x2a2c33, hair: 0x15161a, rim: .25, glow: 0, nom: 'intrus' }); },
  etat: (D, t) => t < EV.nuit
    ? { moment: 'nuit', heure: '03:17', plafonnier: 0, reglette: 0, palier: 1, entree: easeInOut(prog(t, .6, 2.2)) * .62, tasse: false, mot: false, vapeur: 0 }
    : { moment: 'matin', heure: '07:04', chambre: .22 },
  anime(D, t) {
    const I = place('palier.intrus'); D.intrus.root.visible = t < EV.nuit; D.intrus.set({ x: I.x, z: I.z, ry: I.ry, expr: 'neutre' });
    if (t < EV.nuit) { D.hero.root.visible = false; return; }
    D.hero.root.visible = true;
    if (t < 12) {   // couloir : il marche vers la porte d'entrée
      const ph = (t - EV.nuit) * 5.2, a = place('couloir.milieu'), x = Math.min(7.6, 5.7 + STRIDE3 * .9 * ph);
      D.hero.set({ x, z: a.z, ry: a.ry, walk: x < 7.6 ? ph : null, amp: .9 });   // s'arrête avant la console demi-lune (le couloir est trop étroit pour passer à côté)
    } else { const c = place(t < 18 ? 'cuisine.comptoir' : 'cuisine.face'); D.hero.set(Object.assign(c, { expr: t > 18 ? 'inquiet' : 'neutre' })); }
  }
});
const P = (t0, loc, o, extra = {}) => shots.push(Object.assign({ t0, loc, cam: () => ({ z: 1 }), build: g => L.plan(g, o) }, extra));
P(0, 'ENTRÉE', { cam: c => aim(c, 'entree.ouverte') });
P(EV.matin, 'COULOIR', { cam: (c, lt) => aim(c, 'couloir.enfilade', { dd: -.3 * lt / 8 }) }, { tr: 'cut' });
P(12, 'CUISINE', { cam: (c, lt) => aim(c, 'cuisine.comptoir_dos', { dd: -.2 * lt / 3 }) });
P(15, 'CUISINE', { cam: c => aim(c, 'cuisine.large') });
P(18, 'CUISINE', { cam: (c, lt) => aim(c, 'cuisine.fenetre', { dd: -.15 * lt / 6 }) }, { tr: 'cut' });
