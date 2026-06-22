// Calcul centralisé de toute la production du jeu.
// Tout multiplicateur (bâtiment, trophée, upgrade, hype, prestige, bonus Mercato)
// doit être combiné ICI pour garantir la cohérence entre le clic et le passif.

import { BATIMENTS } from '../config/buildings.js';
import { TROPHEES } from '../config/trophies.js';
import { UPGRADES } from '../config/upgrades.js';

export function coutBatiment(batiment, possede) {
  return Math.round(batiment.coutBase * Math.pow(1.15, possede));
}

// Coût total pour acheter `quantite` exemplaires d'affilée à partir de `possede`.
// Somme les coûts unitaires (chacun arrondi) plutôt qu'une formule fermée, pour
// rester strictement identique à `quantite` achats successifs d'un seul exemplaire.
export function coutBatimentMultiple(batiment, possede, quantite) {
  let total = 0;
  for (let i = 0; i < quantite; i++) {
    total += coutBatiment(batiment, possede + i);
  }
  return total;
}

export function coutTrophee(trophee) {
  return trophee.cout;
}

export function coutUpgrade(upgrade) {
  return upgrade.cout;
}

function multiplicateurBatiment(state, batimentId) {
  let mult = 1;
  for (const upg of UPGRADES) {
    if (!state.upgrades[upg.id]) continue;
    if (upg.type === 'batiment' && upg.cible === batimentId) mult *= upg.valeur;
    if (upg.type === 'tousBatiments') mult *= upg.valeur;
  }
  return mult;
}

function multiplicateurClic(state) {
  let mult = 1;
  for (const upg of UPGRADES) {
    if (state.upgrades[upg.id] && upg.type === 'clic') mult *= upg.valeur;
  }
  return mult;
}

function multiplicateurTrophees(state) {
  let mult = 1;
  for (const t of TROPHEES) {
    if (state.trophies[t.id]) mult *= t.multiplicateur;
  }
  return mult;
}

function multiplicateurHype(state) {
  const nbSucces = Object.values(state.achievements).filter(Boolean).length;
  return 1 + nbSucces * 0.05;
}

function multiplicateurBallonsOr(state) {
  return 1 + state.ballonsOr * 0.05;
}

function multiplicateurBonusActif(state) {
  if (state.bonus && state.bonus.type === 'frenzy' && state.bonus.finAt > Date.now()) {
    return state.bonus.multiplicateur;
  }
  return 1;
}

export function multiplicateurGlobal(state) {
  return (
    multiplicateurTrophees(state) *
    multiplicateurHype(state) *
    multiplicateurBallonsOr(state) *
    multiplicateurBonusActif(state)
  );
}

// Multiplicateur global hors bonus Mercato temporaire (frenzy) : reflète le rythme
// "stable" du joueur, utilisé pour le stat "buts par seconde bruts".
export function multiplicateurGlobalSansBonus(state) {
  return multiplicateurTrophees(state) * multiplicateurHype(state) * multiplicateurBallonsOr(state);
}

export function productionParBatiment(state, batiment) {
  const possede = state.buildings[batiment.id] ?? 0;
  return possede * batiment.productionBase * multiplicateurBatiment(state, batiment.id);
}

function productionBrute(state) {
  let total = 0;
  for (const b of BATIMENTS) {
    total += productionParBatiment(state, b);
  }
  return total;
}

export function productionParSeconde(state) {
  return productionBrute(state) * multiplicateurGlobal(state);
}

export function productionParSecondeSansBonus(state) {
  return productionBrute(state) * multiplicateurGlobalSansBonus(state);
}

export function butsParClic(state) {
  return state.butsParClicBase * multiplicateurClic(state) * multiplicateurGlobal(state);
}

export function bonusActifRestant(state) {
  if (state.bonus && state.bonus.type === 'frenzy' && state.bonus.finAt > Date.now()) {
    return state.bonus.finAt - Date.now();
  }
  return 0;
}
