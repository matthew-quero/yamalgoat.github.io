// Logique du clic principal sur le ballon.

import { butsParClic } from './production.js';

export function gererClicBallon(state) {
  const gain = Math.round(butsParClic(state));
  state.buts += gain;
  state.totalButsGagnes += gain;
  state.totalButsPartie += gain;
  state.clicsTotal += 1;
  state.butsFaitsMain += gain;
  return gain;
}
