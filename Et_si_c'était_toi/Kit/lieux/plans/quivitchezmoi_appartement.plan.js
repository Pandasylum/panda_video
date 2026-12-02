// PLAN D'ENSEMBLE — « Qui vit chez moi ? » · appartement de Nora (EP1 « Le café »). À VALIDER AVANT MODÉLISATION.
// Source unique des cotes : le modèle 3D (lieux/quivitchezmoi_appartement.js) sera construit à partir de ces données.
// Repère : 1 = 1 m ; x vers l'est, z vers le sud (nord = -z, en haut du plan) ; origine = angle intérieur nord-ouest du séjour.
// Hauteur sous plafond 2,50 m. Murs extérieurs 0,20 m, cloisons 0,10 m. Héros 1,50 m.
// Relevé d'après la vidéo de l'EP1 (episode_quivitchezmoi_ep1.mp4) : temps entre parenthèses.
window.PLANS = window.PLANS || {};
PLANS.quivitchezmoi_appartement = {
  id: 'quivitchezmoi_appartement', titre: 'Appartement de Nora', serie: 'Qui vit chez moi ?', hauteur: 2.5,
  emprise: { x: [-0.2, 9.5], z: [-0.2, 7.0] },   // v2 (26/11) : z jusqu'à 7,0 pour la chambre libre
  pieces: [
    { nom: 'Séjour – cuisine', zone: 'cuisine', x: [0, 5.2], z: [0, 4.4], sol: 'parquet', etiquette: [4.25, 1.75] },
    { nom: 'Couloir', zone: 'entree', x: [5.3, 9.3], z: [3.3, 4.4], sol: 'parquet', etiquette: [6.9, 4.3] },
    { nom: 'Chambre', zone: 'chambre', x: [5.3, 8.0], z: [0, 3.2], sol: 'parquet', etiquette: [6.95, 2.92] },
    { nom: 'Salle d’eau', zone: 'sdb', x: [8.1, 9.3], z: [0, 3.2], sol: 'carrelage', fermee: true, note: 'non modélisée (porte fermée)' },
    // v2 (26/11) : chambre libre / rangement au sud du couloir, derrière le mur sud existant (inchangé) ; intérieur non détaillé
    { nom: 'Chambre libre', zone: 'rangement', x: [6.4, 9.3], z: [4.6, 6.8], sol: 'parquet', fermee: true, note: 'intérieur non détaillé (porte fermée)' }
  ],
  // murs : rectangles [x0, z0, x1, z1] ; ouvertures le long du mur (de → a, en m sur l'axe du mur)
  // porte : gond 'de' | 'a' (côté des gonds), vers : +1 | -1 (côté où s'ouvre le battant : +x/+z ou -x/-z)
  murs: [
    { nom: 'nord', r: [-0.2, -0.2, 9.5, 0], ext: true, ouv: [
      { type: 'fenetre', nom: 'fenêtre cuisine', de: 4.05, a: 5.05, allege: 0.9, haut: 2.3 },
      { type: 'fenetre', nom: 'fenêtre chambre', de: 6.2, a: 7.2, allege: 0.9, haut: 2.2 } ] },
    { nom: 'sud', r: [-0.2, 4.4, 9.5, 4.6], ext: true, ouv: [] },
    { nom: 'ouest', r: [-0.2, 0, 0, 4.4], ext: true, ouv: [] },
    { nom: 'est', r: [9.3, 0, 9.5, 4.4], ext: true, ouv: [
      { type: 'porte', nom: 'porte d’entrée', de: 3.4, a: 4.3, haut: 2.1, gond: 'de', vers: -1, etat: 'entree' } ] },
    { nom: 'séjour | couloir et chambre', r: [5.2, 0, 5.3, 4.4], ouv: [
      { type: 'passage', nom: 'passage séjour ↔ couloir', de: 3.4, a: 4.3, haut: 2.1 } ] },
    { nom: 'chambre et salle d’eau | couloir', r: [5.3, 3.2, 9.3, 3.3], ouv: [
      { type: 'porte', nom: 'porte de la chambre', de: 5.45, a: 6.25, haut: 2.05, gond: 'de', vers: -1, etat: 'chambre' } ] },
    { nom: 'chambre | salle d’eau', r: [8.0, 0, 8.1, 3.2], ouv: [
      { type: 'porte', nom: 'porte de la salle d’eau', de: 2.3, a: 3.0, haut: 2.05, gond: 'a', vers: 1, etat: 'sdb' } ] },
    // v2 (26/11) : murs de la chambre libre (le mur sud du couloir, existant, sert de cloison commune)
    { nom: 'chambre libre ouest', r: [6.2, 4.6, 6.4, 7.0], ext: true, ouv: [] },
    { nom: 'chambre libre sud', r: [6.2, 6.8, 9.5, 7.0], ext: true, ouv: [] },
    { nom: 'chambre libre est', r: [9.3, 4.6, 9.5, 6.8], ext: true, ouv: [] }
  ],
  // v2 (26/11) : porte fermée posée dans le mur sud du couloir, côté couloir (le mur existant n'est pas percé : battant et chambranle en applique)
  // entre le cadre x 7,0 et la console x 7,9 : porte de 0,60 m (débarras) ; gonds côté est (console), poignée côté ouest, s'ouvrirait vers la chambre libre (+z)
  portesFermees: [
    { nom: 'porte de la chambre libre', mur: 'sud', face: 4.4, de: 7.215, a: 7.815, haut: 2.04, gond: 'a', vers: 1, zone: 'rangement' }
  ],
  // meubles : r = emprise au sol [x0, z0, x1, z1], y = [bas, haut] ; rond : c = [x, z], d = diamètre
  meubles: [
    // cuisine (mur nord) — (4,3 s ; 12 s ; 40 s ; 53 s)
    { zone: 'cuisine', nom: 'colonne (placard haut)', r: [0, 0, 0.6, 0.62], y: [0, 2.2] },
    { zone: 'cuisine', nom: 'meubles bas + plan de travail', r: [0.6, 0, 3.9, 0.62], y: [0, 0.9] },
    { zone: 'cuisine', nom: 'évier', r: [1.25, 0.1, 1.75, 0.5], y: [0.9, 0.9], detail: true },
    { zone: 'cuisine', nom: 'plaque', r: [2.4, 0.08, 3.0, 0.55], y: [0.9, 0.91], detail: true },
    { zone: 'cuisine', nom: 'placard haut', r: [0.6, 0, 1.4, 0.35], y: [1.45, 2.25] },
    { zone: 'cuisine', nom: 'étagère (bocaux)', r: [1.5, 0, 3.7, 0.25], y: [1.55, 1.58] },
    { zone: 'cuisine', nom: 'tasse', c: [3.4, 0.35], d: 0.09, y: [0.9, 1.0], detail: true },
    { zone: 'cuisine', nom: 'mot', r: [3.02, 0.26, 3.24, 0.42], y: [0.9, 0.9], detail: true },
    { zone: 'cuisine', nom: 'cadre photo', r: [3.68, 0.12, 3.84, 0.2], y: [0.9, 1.12], detail: true },
    { zone: 'cuisine', nom: 'plante', c: [0.85, 0.3], d: 0.22, y: [0.9, 1.3], detail: true },
    { zone: 'cuisine', nom: 'table ronde', c: [1.4, 2.6], d: 0.9, y: [0, 0.75] },
    { zone: 'cuisine', nom: 'chaise', r: [1.18, 3.02, 1.62, 3.46], y: [0, 0.9] },
    { zone: 'cuisine', nom: 'chaise', r: [1.92, 2.38, 2.36, 2.82], y: [0, 0.9] },
    // séjour
    { zone: 'sejour', nom: 'canapé', r: [2.6, 3.5, 4.6, 4.4], y: [0, 0.8] },
    { zone: 'sejour', nom: 'tapis', r: [2.5, 2.2, 4.7, 3.4], y: [0, 0.01] },
    { zone: 'sejour', nom: 'table basse', r: [3.1, 2.55, 4.1, 3.05], y: [0, 0.4] },
    // couloir / entrée — (16 s ; 18-20 s ; 36 s)
    { zone: 'entree', nom: 'console demi-lune + vide-poche (clés)', r: [7.9, 4.05, 8.6, 4.4], y: [0, 0.8] },
    { zone: 'entree', nom: 'paillasson', r: [8.5, 3.45, 9.25, 4.25], y: [0, 0.01] },
    { zone: 'entree', nom: 'patère', r: [9.0, 4.34, 9.25, 4.4], y: [1.6, 1.75] },
    // chambre — (2-3 s ; 25-27 s)
    { zone: 'chambre', nom: 'lit 140 × 190 (tête à l’ouest)', r: [5.3, 0.6, 7.3, 2.0], y: [0, 0.5] },
    { zone: 'chambre', nom: 'chevet + lampe', r: [5.3, 0.1, 5.75, 0.5], y: [0, 0.5] },
    { zone: 'chambre', nom: 'armoire', r: [7.35, 0.15, 8.0, 1.45], y: [0, 2.0] }
  ],
  // cadres aux murs (position sur le mur, centre à 1,50 m)
  cadres: [
    { zone: 'entree', mur: 'S', x: 6.3, w: 0.35, h: 0.45 }, { zone: 'entree', mur: 'S', x: 7.0, w: 0.3, h: 0.4 }, { zone: 'entree', mur: 'N', x: 7.6, w: 0.4, h: 0.5 },
    { zone: 'chambre', mur: 'O', z: 1.0, w: 0.4, h: 0.3 }, { zone: 'chambre', mur: 'O', z: 1.55, w: 0.3, h: 0.4 }
  ],
  // lumières par zone, avec leurs états (nuit / matin ; allumée / éteinte)
  lumieres: [
    { zone: 'cuisine', nom: 'réglette sous étagère', p: [2.6, 1.5, 0.18], type: 'barre', etats: 'allumée (matin) / éteinte' },
    { zone: 'cuisine', nom: 'suspension table', p: [1.4, 1.95, 2.6], type: 'suspension', etats: 'éteinte (EP1) / allumée' },
    { zone: 'cuisine', nom: 'jour fenêtre cuisine', p: [4.55, 1.6, 0.1], type: 'fenetre', etats: 'nuit (bleu sombre) / matin (bleu-gris)' },
    { zone: 'sejour', nom: 'lampadaire', p: [4.9, 1.6, 4.1], type: 'lampe', etats: 'éteint / allumé' },
    { zone: 'entree', nom: 'plafonnier couloir', p: [7.3, 2.45, 3.85], type: 'plafonnier', etats: 'éteint (nuit) / allumé' },
    { zone: 'entree', nom: 'palier (derrière la porte)', p: [10.2, 2.2, 3.85], type: 'palier', etats: 'filet sous la porte / plein quand la porte s’ouvre' },
    { zone: 'chambre', nom: 'lampe de chevet', p: [5.52, 0.8, 0.3], type: 'lampe', etats: 'éteinte / allumée' },
    { zone: 'chambre', nom: 'jour fenêtre chambre', p: [6.7, 1.6, 0.1], type: 'fenetre', etats: 'nuit (lune) / matin' }
  ],
  // cadrages (ancrages) : cible [x,y,z], distance, angle (0 = caméra au sud de la cible, -π/2 = à l'ouest), hauteur ; ep1 = temps de référence
  cadrages: {
    'entree.porte':         { cible: [9.3, 1.15, 3.85], distance: 2.4, angle: -1.571, hauteur: 0.05, ep1: '0,4 s', ref: true },
    'entree.ouverte':       { cible: [9.3, 1.1, 3.85], distance: 2.6, angle: -1.68, hauteur: 0.05, ep1: '1,8 s' },
    'entree.serrure':       { cible: [9.3, 1.25, 4.12], distance: 0.7, angle: -1.571, hauteur: 0.0, ep1: '18-20 s' },
    'entree.cles':          { cible: [8.25, 0.84, 4.25], distance: 0.95, angle: -2.6, hauteur: 0.45, ep1: '36 s' },
    'couloir.enfilade':     { cible: [9.0, 1.2, 3.85], distance: 3.4, angle: -1.571, hauteur: 0.1, ep1: '16-17 s', ref: true },
    'couloir.chambre':      { cible: [5.95, 1.2, 3.8], distance: 1.9, angle: 1.35, hauteur: 0.05, ep1: '21-24 s' },
    'chambre.lit':          { cible: [5.8, 0.6, 1.3], distance: 2.1, angle: 0.89, hauteur: 0.25, ep1: '2-3 s ; 25-27 s', ref: true },
    'chambre.porte':        { cible: [5.85, 1.1, 3.2], distance: 2.35, angle: 2.83, hauteur: 0.08, ep1: '—' },
    'cuisine.large':        { cible: [2.4, 1.0, 0.8], distance: 3.7, angle: -0.51, hauteur: 0.1, ep1: '40-42 s ; 51-55 s', ref: true },
    'cuisine.comptoir_dos': { cible: [3.1, 1.15, 0.6], distance: 2.6, angle: 0.15, hauteur: 0.08, ep1: '4-5 s ; 12-15 s' },
    'cuisine.visage':       { cible: [3.4, 1.25, 1.2], distance: 1.3, angle: 0, hauteur: 0.0, ep1: '10-11 s ; 32-35 s' },
    'cuisine.fenetre':      { cible: [3.6, 1.15, 1.2], distance: 1.7, angle: -0.25, hauteur: 0.03, ep1: '43-49 s ; 56-61 s' },
    'cuisine.etageres':     { cible: [2.6, 1.55, 0.15], distance: 1.6, angle: 0.1, hauteur: 0.05, ep1: '—' },
    'cuisine.tasse':        { cible: [3.4, 0.95, 0.35], distance: 0.45, angle: -0.5, hauteur: 0.25, ep1: '6-9 s' },
    'cuisine.mot':          { cible: [3.13, 0.91, 0.34], distance: 0.55, angle: 0.3, hauteur: 0.9, ep1: '28-31 s' },
    'sejour.large':         { cible: [2.0, 1.0, 2.0], distance: 3.6, angle: 0.98, hauteur: 0.12, ep1: '—' },
    'couloir.rangement':    { cible: [8.0, 1.1, 4.35], distance: 2.6, angle: -1.85, hauteur: 0.1, ep1: '—', ref: true }   // v2 : la porte de la chambre libre, depuis le bout ouest du couloir, en biais : porte d'entrée, console, porte de la chambre libre
  },
  // places des personnages : pos [x, y, z], ry (0 = regarde vers +z / le sud ; π/2 = vers l'est ; π = vers le nord)
  places: {
    'chambre.lit':           { pos: [5.75, 0, 1.3], ry: 1.571, note: 'couchée (pose à créer)' },
    'couloir.milieu':        { pos: [6.6, 0, 3.85], ry: 1.571 },
    'couloir.porte_chambre': { pos: [5.95, 0, 3.75], ry: 0.6 },
    'cuisine.comptoir':      { pos: [3.0, 0, 1.15], ry: 3.1416 },
    'cuisine.face':          { pos: [3.4, 0, 1.2], ry: 0 },
    'palier.intrus':         { pos: [9.85, 0, 3.85], ry: -1.571 }
  }
};
