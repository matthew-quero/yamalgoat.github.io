// Upgrades : achats uniques ciblés, débloqués par seuil (buts ou bâtiments possédés).
// type 'clic'          -> multiplie les buts par clic
// type 'batiment'      -> multiplie la production d'un seul bâtiment (cible = id du bâtiment)
// type 'tousBatiments' -> multiplie la production de tous les bâtiments
// Pour ajouter un upgrade : ajouter un objet ci-dessous avec une fonction condition().
//
// Chaque bâtiment a au moins 2 améliorations dédiées : une débloquée dès le premier
// exemplaire possédé, une autre débloquée à 25 exemplaires (coût et déblocage plus
// élevés au fil du jeu).

export const UPGRADES = [
  {
    id: 'crampons-or',
    nom: 'Crampons en or',
    cout: 1000,
    type: 'clic',
    valeur: 2,
    description: 'Buts par clic x2.',
    condition: (state) => state.totalButsGagnes >= 500,
  },
  {
    id: 'frappe-surpuissante',
    nom: 'Frappe surpuissante',
    cout: 50000,
    type: 'clic',
    valeur: 2,
    description: 'Buts par clic x2.',
    condition: (state) => state.totalButsGagnes >= 20000,
  },
  {
    id: 'coup-de-canon',
    nom: 'Coup de canon',
    cout: 2000000,
    type: 'clic',
    valeur: 3,
    description: 'Buts par clic x3.',
    condition: (state) => state.totalButsGagnes >= 500000,
  },
  {
    id: 'frappe-de-legende',
    nom: 'Frappe de légende',
    cout: 100000000,
    type: 'clic',
    valeur: 3,
    description: 'Buts par clic x3.',
    condition: (state) => state.totalButsGagnes >= 20000000,
  },
  {
    id: 'geste-de-classe-mondiale',
    nom: 'Geste de classe mondiale',
    cout: 5000000000,
    type: 'clic',
    valeur: 5,
    description: 'Buts par clic x5.',
    condition: (state) => state.totalButsGagnes >= 1000000000,
  },
  {
    id: 'pressing-haut',
    nom: 'Pressing haut',
    cout: 10000,
    type: 'tousBatiments',
    valeur: 1.1,
    description: 'Production de tous les bâtiments x1.1.',
    condition: (state) => totalBatimentsPossedes(state) >= 10,
  },

  // Dribble
  {
    id: 'crochet-sec',
    nom: 'Crochet plus sec',
    cout: 150,
    type: 'batiment',
    cible: 'dribble',
    valeur: 2,
    description: 'Production des Dribble x2.',
    condition: (state) => (state.buildings['dribble'] ?? 0) >= 1,
  },
  {
    id: 'acceleration-explosive',
    nom: 'Accélération explosive',
    cout: 1500,
    type: 'batiment',
    cible: 'dribble',
    valeur: 2,
    description: 'Production des Dribble x2.',
    condition: (state) => (state.buildings['dribble'] ?? 0) >= 25,
  },

  // Petit pont
  {
    id: 'sang-froid',
    nom: 'Sang-froid',
    cout: 1000,
    type: 'batiment',
    cible: 'petit-pont',
    valeur: 2,
    description: 'Production des Petit pont x2.',
    condition: (state) => (state.buildings['petit-pont'] ?? 0) >= 1,
  },
  {
    id: 'humiliation-totale',
    nom: 'Humiliation totale',
    cout: 10000,
    type: 'batiment',
    cible: 'petit-pont',
    valeur: 2,
    description: 'Production des Petit pont x2.',
    condition: (state) => (state.buildings['petit-pont'] ?? 0) >= 25,
  },

  // Passe de Pedri
  {
    id: 'vision-de-jeu',
    nom: 'Vision de jeu',
    cout: 5000,
    type: 'batiment',
    cible: 'passe-pedri',
    valeur: 2,
    description: 'Production des Passe de Pedri x2.',
    condition: (state) => (state.buildings['passe-pedri'] ?? 0) >= 1,
  },
  {
    id: 'tiki-taka',
    nom: 'Tiki-taka',
    cout: 50000,
    type: 'batiment',
    cible: 'passe-pedri',
    valeur: 2,
    description: 'Production des Passe de Pedri x2.',
    condition: (state) => (state.buildings['passe-pedri'] ?? 0) >= 25,
  },

  // Une-deux
  {
    id: 'combinaison-parfaite',
    nom: 'Combinaison parfaite',
    cout: 120000,
    type: 'batiment',
    cible: 'une-deux',
    valeur: 2,
    description: 'Production des Une-deux x2.',
    condition: (state) => (state.buildings['une-deux'] ?? 0) >= 1,
  },
  {
    id: 'triangle-magique',
    nom: 'Triangle magique',
    cout: 1200000,
    type: 'batiment',
    cible: 'une-deux',
    valeur: 2,
    description: 'Production des Une-deux x2.',
    condition: (state) => (state.buildings['une-deux'] ?? 0) >= 25,
  },

  // Centre
  {
    id: 'centre-au-cordeau',
    nom: 'Centre au cordeau',
    cout: 1300000,
    type: 'batiment',
    cible: 'centre',
    valeur: 2,
    description: 'Production des Centre x2.',
    condition: (state) => (state.buildings['centre'] ?? 0) >= 1,
  },
  {
    id: 'avant-centre-opportuniste',
    nom: 'Avant-centre opportuniste',
    cout: 13000000,
    type: 'batiment',
    cible: 'centre',
    valeur: 2,
    description: 'Production des Centre x2.',
    condition: (state) => (state.buildings['centre'] ?? 0) >= 25,
  },

  // Contre-attaque
  {
    id: 'transition-eclair',
    nom: 'Transition éclair',
    cout: 14000000,
    type: 'batiment',
    cible: 'contre-attaque',
    valeur: 2,
    description: 'Production des Contre-attaque x2.',
    condition: (state) => (state.buildings['contre-attaque'] ?? 0) >= 1,
  },
  {
    id: 'coup-de-grace',
    nom: 'Coup de grâce',
    cout: 140000000,
    type: 'batiment',
    cible: 'contre-attaque',
    valeur: 2,
    description: 'Production des Contre-attaque x2.',
    condition: (state) => (state.buildings['contre-attaque'] ?? 0) >= 25,
  },
];

function totalBatimentsPossedes(state) {
  return Object.values(state.buildings).reduce((somme, n) => somme + n, 0);
}
