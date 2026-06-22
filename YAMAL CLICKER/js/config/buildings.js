// Données des bâtiments (générateurs passifs de buts/seconde).
// Le coût d'achat suit la formule : cout = base x 1.15^possede (voir production.js).
// Pour rééquilibrer le jeu, modifie uniquement les valeurs ci-dessous.

export const BATIMENTS = [
  {
    id: 'dribble',
    nom: 'Dribble',
    coutBase: 15,
    productionBase: 0.3,
    description: 'Un crochet rapide sur l\'aile, toujours efficace.',
  },
  {
    id: 'petit-pont',
    nom: 'Petit pont',
    coutBase: 100,
    productionBase: 3,
    description: 'Humilie le défenseur et fait avancer le jeu.',
  },
  {
    id: 'passe-pedri',
    nom: 'Passe de Pedri',
    coutBase: 1100,
    productionBase: 24,
    description: 'Une ouverture millimétrée entre les lignes.',
  },
  {
    id: 'une-deux',
    nom: 'Une-deux',
    coutBase: 12000,
    productionBase: 141,
    description: 'Un mur avec le partenaire le plus proche.',
  },
  {
    id: 'centre',
    nom: 'Centre',
    coutBase: 130000,
    productionBase: 780,
    description: 'Un centre tendu plein surface, prêt à être repris.',
  },
  {
    id: 'contre-attaque',
    nom: 'Contre-attaque',
    coutBase: 1400000,
    productionBase: 4200,
    description: 'Récupération haute et transition éclair vers le but.',
  },
];
