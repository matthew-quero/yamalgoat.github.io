// Prestige : Ballons d'Or, calculés à partir du total de buts gagnés sur la partie.
// Il faut au moins 10 milliards de buts au total pour obtenir le premier Ballon d'Or.

import { reinitialiserPourPrestige } from '../state.js';

const SEUIL_PREMIER_BALLON_OR = 1e10;

export function ballonsOrPotentiels(state) {
  return Math.floor(Math.cbrt(state.totalButsGagnes / SEUIL_PREMIER_BALLON_OR));
}

export function ballonsOrAGagner(state) {
  return Math.max(0, ballonsOrPotentiels(state) - state.ballonsOr);
}

export function effectuerPrestige(state) {
  const gain = ballonsOrAGagner(state);
  return { etat: reinitialiserPourPrestige(state, gain), gain };
}
