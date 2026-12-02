# Moteur « formats courts » (2D, couleurs vives, style manga d'horreur original)

## But
Produire vite des vidéos verticales de 10 à 20 s, très dynamiques, à interaction (ex. « Choisis ta couleur »).
Moteur séparé des kits 2D et 3D existants (nouveau dossier). `moteur.py` fourni = prototype de référence, à refondre.

## Sortie
MP4 1080x1920, 30 i/s, H.264 + AAC. Couverture PNG. Fonctionne sur Windows (le prototype utilise rsvg-convert : choisir un moteur de rendu facile à installer).

## Calibrage (priorité 1)
- Décor de face, façon théâtre : immeubles en une ligne au fond, sol simple. Pas de façades en fuite.
- Une ligne d'horizon unique ; taille d'un perso = k x (y des pieds - horizon). Jamais de taille posée à la main.
- Zone sûre TikTok : rien d'important sous les boutons ni sous la légende.
- Aucun bord vide quand la caméra zoome, tremble ou penche.
- Mode « planche » : une image fixe par plan, pour valider avant le rendu complet.

## Bibliothèque de montage
- Persos : bonhomme paramétrable (couleur, gris) ; poses : course, peur, bras tendus.
- Disparitions : confettis, gomme, éclats, dégonflage, flaque.
- Caméra : zoom sec sur cible, secousse, flash.
- Textes : bandeau calé sur la voix, onomatopées, pastilles « restants ».
- Décors : palette qui bascule, rayons, trame de points.
- Son : voix + pistes optionnelles (musique discrète, bruitages Earshot).

## Épisode = un fichier de données
Liste d'événements (temps, action, cible, texte). Aucun code à écrire pour un nouvel épisode du même type.
Calage sur les silences du mp3 ; durée de la voix jamais modifiée.

## Style
Encrage épais, ombres dures, hachures, couleurs saturées. Persos et signatures originaux (rien de repris de JoJo). Pas de gore.

## Premier jalon
1. Décor + 6 persos calibrés, en une image à valider.
2. Refaire « Choisis ta couleur » avec le mp3 fourni.
S'arrêter après chaque jalon.
