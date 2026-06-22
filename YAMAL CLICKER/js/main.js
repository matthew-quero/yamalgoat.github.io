// Point d'entrée : game loop (requestAnimationFrame) + câblage des événements.

import { creerEtatInitial, charger, sauvegarder, reinitialiserComplet } from './state.js';
import { BATIMENTS } from './config/buildings.js';
import { TROPHEES } from './config/trophies.js';
import { UPGRADES } from './config/upgrades.js';
import { SUCCES } from './config/achievements.js';
import { coutBatimentMultiple, productionParSeconde, productionParSecondeSansBonus } from './systems/production.js';
import { gererClicBallon } from './systems/clicker.js';
import * as mercato from './systems/mercato.js';
import { ballonsOrAGagner, effectuerPrestige } from './systems/prestige.js';
import * as render from './ui/render.js';
import { formatButs } from './ui/format.js';

const INTERVALLE_SAUVEGARDE_MS = 10000;
const INTERVALLE_RENDU_BOUTIQUE_MS = 250;

// Un bâtiment/trophée/amélioration devient révélé en approchant de son prix (75%),
// puis le reste pour toujours (voir verifierRevelations) même si les fonds redescendent.
const SEUIL_REVELATION = 0.75;

let state = charger() ?? creerEtatInitial();
let els = null;
let dernierTimestamp = null;
let accumulateurRendu = 0;
let timeoutMercatoMasquage = null;
let quantiteAchat = 1;

function demarrer() {
  els = render.init();

  verifierRevelations();
  render.renderEntete(state);
  render.renderBoutique(state, quantiteAchat);
  render.renderSucces(state);

  attacherEvenements();
  planifierMercato();

  setInterval(() => sauvegarder(state), INTERVALLE_SAUVEGARDE_MS);
  window.addEventListener('beforeunload', () => sauvegarder(state));

  requestAnimationFrame(boucle);
}

function boucle(timestamp) {
  if (dernierTimestamp === null) dernierTimestamp = timestamp;
  const deltaSecondes = (timestamp - dernierTimestamp) / 1000;
  dernierTimestamp = timestamp;

  if (state.bonus && state.bonus.type === 'frenzy' && state.bonus.finAt <= Date.now()) {
    state.bonus = null;
  }

  const production = productionParSeconde(state);
  if (production > 0) {
    state.buts += production * deltaSecondes;
    state.totalButsGagnes += production * deltaSecondes;
    state.totalButsPartie += production * deltaSecondes;
  }

  const productionBrute = productionParSecondeSansBonus(state);
  if (productionBrute > state.productionMaxPartie) {
    state.productionMaxPartie = productionBrute;
  }

  render.renderEntete(state);

  accumulateurRendu += deltaSecondes * 1000;
  if (accumulateurRendu >= INTERVALLE_RENDU_BOUTIQUE_MS) {
    accumulateurRendu = 0;
    verifierRevelations();
    render.renderBoutique(state, quantiteAchat);
    verifierSucces();
  }

  requestAnimationFrame(boucle);
}

// Marque définitivement comme révélés les bâtiments/trophées/améliorations qui
// viennent d'atteindre leur condition de déblocage + seuil de prix : une fois
// flaggé, un élément reste visible dans la boutique même si les fonds redescendent.
function verifierRevelations() {
  BATIMENTS.forEach((b, i) => {
    if (state.batimentsReveles[b.id]) return;
    if (i === 0) {
      state.batimentsReveles[b.id] = true;
      return;
    }
    const precedent = BATIMENTS[i - 1];
    const precedentPossede = (state.buildings[precedent.id] ?? 0) > 0;
    if (precedentPossede && state.buts >= b.coutBase * SEUIL_REVELATION) {
      state.batimentsReveles[b.id] = true;
    }
  });

  TROPHEES.forEach((t) => {
    if (state.tropheesReveles[t.id]) return;
    if (state.totalButsGagnes >= t.seuilDeblocage && state.buts >= t.cout * SEUIL_REVELATION) {
      state.tropheesReveles[t.id] = true;
    }
  });

  UPGRADES.forEach((u) => {
    if (state.ameliorationsRevelees[u.id]) return;
    if (u.condition(state) && state.buts >= u.cout * SEUIL_REVELATION) {
      state.ameliorationsRevelees[u.id] = true;
    }
  });
}

function verifierSucces() {
  const ctx = {
    state,
    productionParSeconde: productionParSeconde(state),
    batiments: BATIMENTS,
    trophees: TROPHEES,
  };

  let nouveauteDetectee = false;
  for (const succes of SUCCES) {
    if (state.achievements[succes.id]) continue;
    if (succes.condition(ctx)) {
      state.achievements[succes.id] = true;
      render.notifierSucces(succes);
      nouveauteDetectee = true;
    }
  }

  if (nouveauteDetectee) {
    render.renderSucces(state);
    render.renderEntete(state);
  }
}

function attacherEvenements() {
  els.zoneClic.addEventListener('click', surClicBallon);
  els.listeBatiments.addEventListener('click', surClicBatiment);
  els.quantiteAchat.addEventListener('click', surClicQuantiteAchat);
  els.listeTrophees.addEventListener('click', surClicTrophee);
  els.listeUpgrades.addEventListener('click', surClicUpgrade);
  els.boutonPrestige.addEventListener('click', surClicPrestige);
  els.boutonReset.addEventListener('click', surClicReset);
  els.boutonStats.addEventListener('click', () => render.afficherStats(state));
  els.statsFermer.addEventListener('click', () => render.masquerStats());
  els.modaleConfirmer.addEventListener('click', surConfirmerPrestige);
  els.modaleAnnuler.addEventListener('click', () => render.masquerModalePrestige());
}

function surClicBallon(evenement) {
  if (evenement.target.closest('#mercato')) return;

  const gain = gererClicBallon(state);
  render.animerBallon();
  render.exploserBallons();

  const rectZone = els.zoneClic.getBoundingClientRect();
  render.afficherFeedbackClic(gain, evenement.clientX - rectZone.left, evenement.clientY - rectZone.top);

  render.renderEntete(state);
  verifierSucces();
}

function surClicQuantiteAchat(evenement) {
  const bouton = evenement.target.closest('[data-quantite]');
  if (!bouton) return;

  quantiteAchat = Number(bouton.dataset.quantite);
  render.definirQuantiteActive(quantiteAchat);
  render.renderBatiments(state, quantiteAchat);
}

function surClicBatiment(evenement) {
  const carte = evenement.target.closest('[data-id]');
  if (!carte || carte.disabled) return;

  const batiment = BATIMENTS.find((b) => b.id === carte.dataset.id);
  const possede = state.buildings[batiment.id] ?? 0;
  const cout = coutBatimentMultiple(batiment, possede, quantiteAchat);
  if (state.buts < cout) return;

  state.buts -= cout;
  state.buildings[batiment.id] += quantiteAchat;
  render.animerAchat(carte);
  apresAchat();
}

function surClicTrophee(evenement) {
  const carte = evenement.target.closest('[data-id]');
  if (!carte || carte.disabled) return;

  const trophee = TROPHEES.find((t) => t.id === carte.dataset.id);
  if (state.trophies[trophee.id] || state.buts < trophee.cout) return;

  state.buts -= trophee.cout;
  state.trophies[trophee.id] = true;
  apresAchat();
}

function surClicUpgrade(evenement) {
  const carte = evenement.target.closest('[data-id]');
  if (!carte || carte.disabled) return;

  const upgrade = UPGRADES.find((u) => u.id === carte.dataset.id);
  if (state.upgrades[upgrade.id] || state.buts < upgrade.cout) return;

  state.buts -= upgrade.cout;
  state.upgrades[upgrade.id] = true;
  render.animerAchat(carte);
  apresAchat();
}

function apresAchat() {
  verifierRevelations();
  render.renderEntete(state);
  render.renderBoutique(state, quantiteAchat);
  verifierSucces();
  sauvegarder(state);
}

function planifierMercato() {
  setTimeout(declencherMercato, mercato.prochainDelai());
}

function declencherMercato() {
  const position = { x: 5 + Math.random() * 80, y: 10 + Math.random() * 65 };
  render.afficherMercato(position, surClicMercato);

  timeoutMercatoMasquage = setTimeout(() => {
    render.masquerMercato();
    planifierMercato();
  }, mercato.DUREE_AFFICHAGE_MS);
}

function surClicMercato() {
  clearTimeout(timeoutMercatoMasquage);

  const bonus = mercato.tirerBonus(state, productionParSeconde(state));
  mercato.appliquerBonus(state, bonus);

  if (bonus.type === 'frenzy') {
    render.afficherBanniereBonus(`Frenzy : production x${bonus.multiplicateur} pendant 30s`, bonus.dureeMs);
  } else {
    render.afficherBanniereBonus(`Lucky : +${formatButs(bonus.gain)} buts`, 4000);
  }

  render.masquerMercato();
  verifierRevelations();
  render.renderEntete(state);
  render.renderBoutique(state, quantiteAchat);
  verifierSucces();
  sauvegarder(state);
  planifierMercato();
}

function surClicPrestige() {
  render.afficherModalePrestige(ballonsOrAGagner(state));
}

function surConfirmerPrestige() {
  const { etat, gain } = effectuerPrestige(state);
  if (gain <= 0) return;

  state = etat;
  sauvegarder(state);
  render.masquerModalePrestige();
  render.renderEntete(state);
  render.renderBoutique(state, quantiteAchat);
  render.renderSucces(state);
}

function surClicReset() {
  const confirmation = window.confirm('Réinitialiser complètement la partie ? Cette action est irréversible.');
  if (!confirmation) return;

  state = reinitialiserComplet();
  render.renderEntete(state);
  render.renderBoutique(state, quantiteAchat);
  render.renderSucces(state);
}

demarrer();
