// Succès : débloqués automatiquement quand leur condition devient vraie.
// condition reçoit un contexte { state, productionParSeconde, batiments, trophees }
// et doit renvoyer un booléen. Pour ajouter un succès, ajouter un objet ci-dessous.

export const SUCCES = [
  {
    id: 'premier-but',
    nom: 'Premier but',
    description: 'Marquer votre premier but.',
    condition: (ctx) => ctx.state.totalButsGagnes >= 1,
  },
  {
    id: 'petit-prodige',
    nom: 'Petit prodige',
    description: 'Atteindre 100 buts au total.',
    condition: (ctx) => ctx.state.totalButsGagnes >= 100,
  },
  {
    id: 'crack-du-quartier',
    nom: 'Crack du quartier',
    description: 'Atteindre 10 000 buts au total.',
    condition: (ctx) => ctx.state.totalButsGagnes >= 10000,
  },
  {
    id: 'star-montante',
    nom: 'Star montante',
    description: 'Atteindre 1 000 000 buts au total.',
    condition: (ctx) => ctx.state.totalButsGagnes >= 1000000,
  },
  {
    id: 'ballon-en-feu',
    nom: 'Ballon en feu',
    description: 'Atteindre 100 buts par seconde.',
    condition: (ctx) => ctx.productionParSeconde >= 100,
  },
  {
    id: 'recrue',
    nom: 'Recrue',
    description: 'Acheter votre premier bâtiment.',
    condition: (ctx) => totalBatimentsPossedes(ctx.state) >= 1,
  },
  {
    id: 'effectif-complet',
    nom: 'Effectif complet',
    description: 'Posséder au moins un de chaque bâtiment.',
    condition: (ctx) => ctx.batiments.every((b) => (ctx.state.buildings[b.id] ?? 0) >= 1),
  },
  {
    id: 'armoire-a-trophees',
    nom: 'Armoire à trophées',
    description: 'Acheter tous les trophées.',
    condition: (ctx) => ctx.trophees.every((t) => ctx.state.trophies[t.id]),
  },
  {
    id: 'mercato-malin',
    nom: 'Mercato malin',
    description: 'Cliquer sur 10 événements Mercato.',
    condition: (ctx) => ctx.state.mercatoClicksTotal >= 10,
  },
];

function totalBatimentsPossedes(state) {
  return Object.values(state.buildings).reduce((somme, n) => somme + n, 0);
}
