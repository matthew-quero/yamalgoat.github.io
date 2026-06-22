// Trophées : achats uniques qui multiplient TOUTE la production (clic + bâtiments).
// Un trophée n'apparaît dans la boutique qu'une fois le seuil de déblocage atteint
// (comparé au total de buts gagnés sur la partie, jamais remis à zéro hors reset complet).

export const TROPHEES = [
  {
    id: 'homme-du-match',
    nom: 'Homme du match',
    seuilDeblocage: 10000,
    cout: 50000,
    multiplicateur: 2,
    description: 'Récompense individuelle, la production double.',
  },
  {
    id: 'joueur-du-mois',
    nom: 'Joueur du mois',
    seuilDeblocage: 500000,
    cout: 1000000,
    multiplicateur: 3,
    description: 'Reconnaissance sur la durée, production x3.',
  },
  {
    id: 'championnat',
    nom: 'Championnat',
    seuilDeblocage: 10000000,
    cout: 50000000,
    multiplicateur: 5,
    description: 'Le titre national, production x5.',
  },
  {
    id: 'euro',
    nom: 'Euro',
    seuilDeblocage: 100000000,
    cout: 500000000,
    multiplicateur: 8,
    description: 'Le sacre continental, production x8.',
  },
  {
    id: 'ligue-des-champions',
    nom: 'Ligue des Champions',
    seuilDeblocage: 1000000000,
    cout: 5000000000,
    multiplicateur: 15,
    description: 'La plus grande compétition de clubs, production x15.',
  },
  {
    id: 'coupe-du-monde',
    nom: 'Coupe du Monde',
    seuilDeblocage: 10000000000,
    cout: 50000000000,
    multiplicateur: 30,
    description: 'Le sommet absolu, production x30.',
  },
];
