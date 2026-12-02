// timing_demo.js — calage de DÉMONSTRATION (structure de l'Ascenseur EP5 : 23 phrases), chargé par index3d.html
// seulement si timing.js est absent. Sert aux tests du kit 3D (shot, rendu, mesures). Un vrai épisode utilise timing.js (timing.py).
(function () {
  if (window.TIMING) return;
  const P = [
    'Vous avez choisi de lire le message.',
    'Tu appuies, mais un bruit sourd monte derrière la porte du fond.',
    'Une voix enregistrée parle.', 'Elle répète ton nom, encore et encore.', 'Puis elle te demande de sortir.',
    'Coupure.', 'Plus rien. Le silence.',
    'Et dans ton dos, sans un bruit, la porte s’ouvre lentement.',
    'Ils sont là, trois silhouettes debout, parfaitement immobiles, dans le noir.',
    'Tu ne bouges pas. Tu cherches une sortie.',
    'Et d’un coup, ils tournent la tête vers toi.',
    'L’un d’eux fait un pas en avant.', 'Puis un autre.', 'Il s’approche sans te quitter des yeux.', 'Tu sens ton cœur cogner.',
    'Il s’arrête à deux mètres de toi.', 'On t’attendait. Tu es des nôtres.',
    'Il te reste deux choix.', 'A : l’approcher et lui répondre.', 'B : courir vers le sas.',
    'Alors, dis-moi, A ou B', 'Réponds.', 'Parce que… ils sont déjà là, avec nous.'
  ];
  let t = .35; const T = [];
  P.forEach((p, i) => {
    const w = p.replace(/[.,:…]/g, ' ').split(/\s+/).filter(Boolean), start = t, words = [];
    w.forEach(x => { words.push([x, +t.toFixed(3)]); t += .16 + .045 * x.length; });
    T.push({ text: p, start: +start.toFixed(3), end: +t.toFixed(3), words });
    t += (i === 4 || i === 6 || i === 16 || i === 19) ? .9 : .35;
  });
  window.TIMING = T;
})();
