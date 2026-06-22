// Événement aléatoire "Mercato" (équivalent du golden cookie).
// Ce module ne touche pas au DOM : il fournit la logique pure,
// l'affichage est orchestré par main.js via ui/render.js.

export const DELAI_MIN_MS = 60000;
export const DELAI_MAX_MS = 120000;
export const DUREE_AFFICHAGE_MS = 13000;
export const DUREE_FRENZY_MS = 30000;
export const MULTIPLICATEUR_FRENZY = 7;

export function prochainDelai() {
  return DELAI_MIN_MS + Math.random() * (DELAI_MAX_MS - DELAI_MIN_MS);
}

export function tirerBonus(state, productionParSecondeActuelle) {
  const type = Math.random() < 0.5 ? 'frenzy' : 'lucky';

  if (type === 'frenzy') {
    return { type, multiplicateur: MULTIPLICATEUR_FRENZY, dureeMs: DUREE_FRENZY_MS };
  }

  const gain = Math.max(state.buts * 0.15, productionParSecondeActuelle * 13);
  return { type, gain };
}

export function appliquerBonus(state, bonus) {
  if (bonus.type === 'frenzy') {
    state.bonus = {
      type: 'frenzy',
      multiplicateur: bonus.multiplicateur,
      finAt: Date.now() + bonus.dureeMs,
    };
  } else if (bonus.type === 'lucky') {
    state.buts += bonus.gain;
    state.totalButsGagnes += bonus.gain;
    state.totalButsPartie += bonus.gain;
  }
  state.mercatoClicksTotal += 1;
}
