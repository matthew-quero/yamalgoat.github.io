// État global du jeu + sauvegarde/chargement localStorage.

import { BATIMENTS } from './config/buildings.js';
import { TROPHEES } from './config/trophies.js';
import { UPGRADES } from './config/upgrades.js';
import { SUCCES } from './config/achievements.js';

const CLE_SAUVEGARDE = 'yamal-clicker-save';

export function creerEtatInitial() {
  const buildings = {};
  BATIMENTS.forEach((b) => (buildings[b.id] = 0));

  const trophies = {};
  TROPHEES.forEach((t) => (trophies[t.id] = false));

  const upgrades = {};
  UPGRADES.forEach((u) => (upgrades[u.id] = false));

  const achievements = {};
  SUCCES.forEach((a) => (achievements[a.id] = false));

  // Une fois révélé (seuil de prix atteint), un bâtiment/trophée/amélioration reste
  // visible pour toujours (même si les fonds redescendent), jusqu'à son achat le cas
  // échéant. Le premier bâtiment est révélé dès le départ.
  const batimentsReveles = {};
  BATIMENTS.forEach((b, i) => { if (i === 0) batimentsReveles[b.id] = true; });
  const tropheesReveles = {};
  const ameliorationsRevelees = {};

  return {
    version: 1,
    buts: 0,
    totalButsGagnes: 0,
    totalButsPartie: 0,
    ballonsOr: 0,
    butsParClicBase: 1,
    buildings,
    trophies,
    upgrades,
    achievements,
    batimentsReveles,
    tropheesReveles,
    ameliorationsRevelees,
    mercatoClicksTotal: 0,
    bonus: null,
    dateDebut: Date.now(),
    clicsTotal: 0,
    butsFaitsMain: 0,
    productionMaxPartie: 0,
  };
}

export function sauvegarder(state) {
  try {
    localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(state));
  } catch (erreur) {
    console.error('Sauvegarde impossible :', erreur);
  }
}

export function charger() {
  try {
    const brut = localStorage.getItem(CLE_SAUVEGARDE);
    if (!brut) return null;
    return fusionnerAvecDefaut(JSON.parse(brut));
  } catch (erreur) {
    console.error('Chargement impossible :', erreur);
    return null;
  }
}

// Fusionne la sauvegarde avec un état par défaut frais, pour rester compatible
// si de nouveaux bâtiments/trophées/upgrades/succès sont ajoutés à la config.
function fusionnerAvecDefaut(data) {
  const defaut = creerEtatInitial();
  return {
    ...defaut,
    ...data,
    buildings: { ...defaut.buildings, ...(data.buildings ?? {}) },
    trophies: { ...defaut.trophies, ...(data.trophies ?? {}) },
    upgrades: { ...defaut.upgrades, ...(data.upgrades ?? {}) },
    achievements: { ...defaut.achievements, ...(data.achievements ?? {}) },
    batimentsReveles: { ...defaut.batimentsReveles, ...(data.batimentsReveles ?? {}) },
    tropheesReveles: { ...defaut.tropheesReveles, ...(data.tropheesReveles ?? {}) },
    ameliorationsRevelees: { ...defaut.ameliorationsRevelees, ...(data.ameliorationsRevelees ?? {}) },
  };
}

export function reinitialiserComplet() {
  localStorage.removeItem(CLE_SAUVEGARDE);
  return creerEtatInitial();
}

// Reset de prestige : conserve le total historique (moteur du prestige),
// les Ballons d'Or déjà possédés (+ ceux gagnés) et les statistiques "depuis
// toujours" (mercato, clics, date de début). "totalButsPartie" et
// "productionMaxPartie" redémarrent à zéro car ils décrivent CETTE ascension.
export function reinitialiserPourPrestige(state, ballonsOrGagnes) {
  const nouveau = creerEtatInitial();
  nouveau.totalButsGagnes = state.totalButsGagnes;
  nouveau.ballonsOr = state.ballonsOr + ballonsOrGagnes;
  nouveau.mercatoClicksTotal = state.mercatoClicksTotal;
  nouveau.dateDebut = state.dateDebut;
  nouveau.clicsTotal = state.clicsTotal;
  nouveau.butsFaitsMain = state.butsFaitsMain;
  return nouveau;
}
