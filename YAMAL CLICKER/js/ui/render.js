// Rendu et mise à jour du DOM. Ce module ne modifie jamais l'état du jeu :
// il lit l'état et l'affiche. Les actions (achats, clics) sont gérées par main.js.
//
// Les listes (bâtiments/trophées/upgrades/succès) sont synchronisées en place
// (synchroniserListe) plutôt que régénérées en innerHTML : les noeuds DOM existants
// sont réutilisés et juste mis à jour, ce qui évite de casser un clic en cours
// et évite que le survol (hover) clignote à chaque rafraîchissement périodique.

import { BATIMENTS } from '../config/buildings.js';
import { TROPHEES } from '../config/trophies.js';
import { UPGRADES } from '../config/upgrades.js';
import { SUCCES } from '../config/achievements.js';
import {
  coutBatimentMultiple,
  productionParSeconde,
  productionParSecondeSansBonus,
  productionParBatiment,
  butsParClic,
  multiplicateurGlobal,
} from '../systems/production.js';
import { formatButs, formatTaux, formatNombre, formatDuree, formatDureeEcoulee } from './format.js';

let els = null;
let timerBanniere = null;
let fileNotificationsSucces = [];
let notificationSuccesActive = false;

// Icônes par id : ⚽ tant qu'aucune image n'a été déposée dans assets/ pour cet élément.
const ICONES_BATIMENTS = {
  dribble: 'assets/dribble.webp',
  'petit-pont': 'assets/petit-pont.webp',
  'passe-pedri': 'assets/passe-pedri.webp',
  'une-deux': 'assets/une-deux.webp',
  centre: 'assets/centre.webp',
  'contre-attaque': 'assets/contre-attaque.webp',
};
const ICONES_TROPHEES = {
  'homme-du-match': 'assets/homme-du-match.webp',
  'joueur-du-mois': 'assets/joueur-du-mois.webp',
  championnat: 'assets/championnat.webp',
  euro: 'assets/euro.webp',
  'ligue-des-champions': 'assets/ligue-des-champions.webp',
  'coupe-du-monde': 'assets/coupe-du-monde.webp',
};

function rendreIcone(chemin) {
  return chemin ? `<img src="${chemin}" alt="" loading="lazy">` : '⚽';
}

// Une amélioration ciblant un bâtiment ('type' === 'batiment') reprend l'icône de
// ce bâtiment ; les améliorations génériques (clic, tous bâtiments) restent en ⚽.
function iconeAmelioration(upgrade) {
  return upgrade.type === 'batiment' ? ICONES_BATIMENTS[upgrade.cible] : undefined;
}

export function init() {
  els = {
    valeurButs: document.getElementById('valeur-buts'),
    valeurTaux: document.getElementById('valeur-taux'),
    valeurBallonsOr: document.getElementById('valeur-ballons-or'),
    valeurParClic: document.getElementById('valeur-par-clic'),
    ballon: document.getElementById('ballon'),
    zoneClic: document.getElementById('zone-clic'),
    feedbackClics: document.getElementById('feedback-clics'),
    mercato: document.getElementById('mercato'),
    mercatoBouton: document.getElementById('mercato-bouton'),
    bonusBanniere: document.getElementById('bonus-banniere'),
    bonusTexte: document.getElementById('bonus-texte'),
    bonusTemps: document.getElementById('bonus-temps'),
    listeBatiments: document.getElementById('liste-batiments'),
    quantiteAchat: document.getElementById('quantite-achat'),
    listeTrophees: document.getElementById('liste-trophees'),
    listeUpgrades: document.getElementById('liste-upgrades'),
    listeSucces: document.getElementById('liste-succes'),
    notificationSucces: document.getElementById('notification-succes'),
    notificationNom: document.getElementById('notification-nom'),
    notificationDescription: document.getElementById('notification-description'),
    notificationFermer: document.getElementById('notification-fermer'),
    boutonPrestige: document.getElementById('bouton-prestige'),
    boutonReset: document.getElementById('bouton-reset'),
    modalePrestige: document.getElementById('modale-prestige'),
    modaleGain: document.getElementById('modale-gain'),
    modaleConfirmer: document.getElementById('modale-confirmer'),
    modaleAnnuler: document.getElementById('modale-annuler'),
    boutonStats: document.getElementById('bouton-stats'),
    modaleStats: document.getElementById('modale-stats'),
    statsFermer: document.getElementById('stats-fermer'),
    statButsBanque: document.getElementById('stat-buts-banque'),
    statButsPartie: document.getElementById('stat-buts-partie'),
    statButsToujours: document.getElementById('stat-buts-toujours'),
    statDebut: document.getElementById('stat-debut'),
    statConstructions: document.getElementById('stat-constructions'),
    statButsSec: document.getElementById('stat-buts-sec'),
    statButsSecBruts: document.getElementById('stat-buts-sec-bruts'),
    statButsClic: document.getElementById('stat-buts-clic'),
    statClics: document.getElementById('stat-clics'),
    statButsMain: document.getElementById('stat-buts-main'),
    statMercatoClics: document.getElementById('stat-mercato-clics'),
    statBallonsOr: document.getElementById('stat-ballons-or'),
    statSucces: document.getElementById('stat-succes'),
    statTrophees: document.getElementById('stat-trophees'),
    statAmeliorations: document.getElementById('stat-ameliorations'),
    infoLaterale: document.getElementById('info-laterale'),
    infoLateraleIcone: document.getElementById('info-laterale-icone'),
    infoLateraleNom: document.getElementById('info-laterale-nom'),
    infoLateraleCout: document.getElementById('info-laterale-cout'),
    infoLateraleBadge: document.getElementById('info-laterale-badge'),
    infoLateraleDescription: document.getElementById('info-laterale-description'),
    infoLateralePied: document.getElementById('info-laterale-pied'),
  };

  els.notificationFermer.addEventListener('click', fermerNotificationSucces);

  return els;
}

// Synchronise une liste d'éléments avec son conteneur DOM sans tout détruire :
// les noeuds déjà présents sont réutilisés et seulement mis à jour sur place.
// Un noeud déjà existant n'est JAMAIS déplacé (appendChild/insertBefore sur un
// noeud déjà inséré le retire puis le réinsère quand même : le navigateur perd
// alors la correspondance :hover en cours et la recalcule au même endroit, ce qui
// relance la transition CSS en boucle à chaque rendu périodique = clignotement).
// Seuls les noeuds tout juste créés sont insérés, à la bonne position.
function synchroniserListe(conteneur, items, idDe, construireNoeud, mettreAJourNoeud) {
  const existants = new Map();
  Array.from(conteneur.children).forEach((n) => {
    if (n.dataset && n.dataset.id) {
      existants.set(n.dataset.id, n);
    } else {
      // résidu d'un autre mode d'affichage du conteneur (ex: message "vide")
      n.remove();
    }
  });

  const idsVus = new Set();
  let noeudPrecedent = null;

  items.forEach((item) => {
    const id = idDe(item);
    idsVus.add(id);
    let noeud = existants.get(id);
    if (!noeud) {
      noeud = construireNoeud(item);
      noeud.dataset.id = id;
      const reference = noeudPrecedent ? noeudPrecedent.nextSibling : conteneur.firstChild;
      conteneur.insertBefore(noeud, reference);
    }
    mettreAJourNoeud(noeud, item);
    noeudPrecedent = noeud;
  });

  existants.forEach((noeud, id) => {
    if (!idsVus.has(id)) noeud.remove();
  });
}

function afficherMessageVide(conteneur, texte) {
  conteneur.innerHTML = `<p class="liste-vide">${texte}</p>`;
}

// Panneau d'info au survol : un seul panneau fixe (voir CSS .info-laterale), mis à
// jour avec les données de l'élément survolé plutôt qu'une bulle par carte. Chaque
// noeud porte ses données courantes dans `_infoLaterale`, rafraîchies à chaque rendu.
function afficherInfoLaterale(donnees) {
  if (!donnees) return;
  els.infoLateraleIcone.innerHTML = rendreIcone(donnees.icone);
  els.infoLateraleNom.textContent = donnees.nom;
  els.infoLateraleCout.textContent = donnees.cout;
  els.infoLateraleBadge.textContent = donnees.badge;
  els.infoLateraleDescription.textContent = donnees.description;
  els.infoLateralePied.textContent = donnees.pied;
  els.infoLaterale.hidden = false;
}

function masquerInfoLaterale() {
  els.infoLaterale.hidden = true;
}

function activerInfoLaterale(noeud) {
  noeud.addEventListener('mouseenter', () => afficherInfoLaterale(noeud._infoLaterale));
  noeud.addEventListener('mouseleave', masquerInfoLaterale);
}

export function definirQuantiteActive(quantite) {
  els.quantiteAchat.querySelectorAll('.quantite-bouton').forEach((bouton) => {
    bouton.classList.toggle('actif', Number(bouton.dataset.quantite) === quantite);
  });
}

export function renderEntete(state) {
  els.valeurButs.textContent = formatButs(state.buts);
  els.valeurTaux.textContent = formatTaux(productionParSeconde(state));
  els.valeurBallonsOr.textContent = formatNombre(state.ballonsOr);
  els.valeurParClic.textContent = formatButs(butsParClic(state));
}

// La décision de révélation (seuil de prix franchi une fois) est prise et mémorisée
// dans l'état par main.js (verifierRevelations) : ici on se contente de lire le
// résultat, pour qu'un élément révélé ne disparaisse jamais si les fonds redescendent.
function batimentEstRevele(state, batiment) {
  return !!state.batimentsReveles[batiment.id] || (state.buildings[batiment.id] ?? 0) > 0;
}

function construireLigneBatiment(b) {
  const bouton = document.createElement('button');
  bouton.className = 'ligne ligne-batiment';
  bouton.innerHTML = `
    <span class="ligne-icone">${rendreIcone(ICONES_BATIMENTS[b.id])}</span>
    <span class="ligne-nom"></span>
    <span class="ligne-possede"></span>
    <span class="ligne-taux"></span>
    <span class="ligne-cout"></span>
  `;
  bouton._refs = {
    nom: bouton.querySelector('.ligne-nom'),
    possede: bouton.querySelector('.ligne-possede'),
    taux: bouton.querySelector('.ligne-taux'),
    cout: bouton.querySelector('.ligne-cout'),
  };
  activerInfoLaterale(bouton);
  return bouton;
}

export function renderBatiments(state, quantiteAchat) {
  const visibles = BATIMENTS.filter((b) => batimentEstRevele(state, b));
  synchroniserListe(
    els.listeBatiments,
    visibles,
    (b) => b.id,
    construireLigneBatiment,
    (noeud, b) => {
      const possede = state.buildings[b.id] ?? 0;
      const cout = coutBatimentMultiple(b, possede, quantiteAchat);
      const abordable = state.buts >= cout;
      noeud._refs.nom.textContent = b.nom;
      noeud._refs.possede.textContent = `x${possede}`;
      noeud._refs.taux.textContent = `${formatTaux(productionParBatiment(state, b))} /s`;
      noeud._refs.cout.textContent = `${formatButs(cout)} buts`;
      noeud.classList.toggle('abordable', abordable);
      noeud.classList.toggle('inabordable', !abordable);
      if (noeud.disabled !== !abordable) noeud.disabled = !abordable;
      noeud._infoLaterale = {
        icone: ICONES_BATIMENTS[b.id],
        nom: b.nom,
        badge: 'Bâtiment',
        cout: `${formatButs(cout)} buts`,
        description: '',
        pied: abordable ? 'Clique pour acheter.' : 'Pas encore assez de buts.',
      };
    }
  );
}

function construireLigneTrophee(t) {
  const bouton = document.createElement('button');
  bouton.className = 'ligne ligne-trophee';
  bouton.innerHTML = `
    <span class="ligne-icone">${rendreIcone(ICONES_TROPHEES[t.id])}</span>
    <span class="ligne-nom"></span>
    <span class="ligne-multiplicateur"></span>
    <span class="ligne-cout"></span>
  `;
  bouton._refs = {
    nom: bouton.querySelector('.ligne-nom'),
    multiplicateur: bouton.querySelector('.ligne-multiplicateur'),
    cout: bouton.querySelector('.ligne-cout'),
  };
  activerInfoLaterale(bouton);
  return bouton;
}

// Idem que pour les bâtiments : la décision est prise et mémorisée par main.js,
// un trophée déjà obtenu reste lui aussi toujours affiché.
function tropheeEstRevele(state, trophee) {
  return state.trophies[trophee.id] || !!state.tropheesReveles[trophee.id];
}

export function renderTrophees(state) {
  const visibles = TROPHEES.filter((t) => tropheeEstRevele(state, t));
  if (visibles.length === 0) {
    afficherMessageVide(els.listeTrophees, 'Aucun trophée débloqué pour le moment.');
    return;
  }
  synchroniserListe(
    els.listeTrophees,
    visibles,
    (t) => t.id,
    construireLigneTrophee,
    (noeud, t) => {
      const possede = state.trophies[t.id];
      const abordable = !possede && state.buts >= t.cout;
      noeud._refs.nom.textContent = t.nom;
      noeud._refs.multiplicateur.textContent = `x${t.multiplicateur}`;
      noeud._refs.cout.textContent = possede ? 'Obtenu' : `${formatButs(t.cout)} buts`;
      noeud.classList.toggle('obtenu', !!possede);
      noeud.classList.toggle('abordable', abordable);
      noeud.classList.toggle('inabordable', !possede && !abordable);
      const desactive = possede || !abordable;
      if (noeud.disabled !== desactive) noeud.disabled = desactive;
      noeud._infoLaterale = {
        icone: ICONES_TROPHEES[t.id],
        nom: t.nom,
        badge: 'Trophée',
        cout: possede ? 'Obtenu' : `${formatButs(t.cout)} buts`,
        description: `${t.description} Multiplicateur global x${t.multiplicateur}.`,
        pied: possede ? '' : abordable ? 'Clique pour acheter.' : 'Pas encore assez de buts.',
      };
    }
  );
}

function construireLigneUpgrade() {
  const bouton = document.createElement('button');
  bouton.className = 'ligne ligne-upgrade';
  bouton.innerHTML = `<span class="ligne-nom"></span>`;
  bouton._refs = {
    nom: bouton.querySelector('.ligne-nom'),
  };
  activerInfoLaterale(bouton);
  return bouton;
}

// Une amélioration révélée (voir verifierRevelations) reste visible pour toujours,
// jusqu'à son achat : elle disparaît alors de la grille pour laisser la place aux suivantes.
export function renderUpgrades(state) {
  const visibles = UPGRADES.filter((u) => state.ameliorationsRevelees[u.id] && !state.upgrades[u.id]);
  if (visibles.length === 0) {
    afficherMessageVide(els.listeUpgrades, 'Aucune amélioration disponible pour le moment.');
    return;
  }
  synchroniserListe(
    els.listeUpgrades,
    visibles,
    (u) => u.id,
    construireLigneUpgrade,
    (noeud, u) => {
      const abordable = state.buts >= u.cout;
      noeud._refs.nom.textContent = u.nom;
      noeud.classList.toggle('abordable', abordable);
      noeud.classList.toggle('inabordable', !abordable);
      if (noeud.disabled !== !abordable) noeud.disabled = !abordable;
      noeud._infoLaterale = {
        icone: iconeAmelioration(u),
        nom: u.nom,
        badge: 'Amélioration',
        cout: `${formatButs(u.cout)} buts`,
        description: u.description,
        pied: abordable ? 'Clique pour acheter.' : 'Pas encore assez de buts.',
      };
    }
  );
}

export function renderBoutique(state, quantiteAchat) {
  renderBatiments(state, quantiteAchat);
  renderTrophees(state);
  renderUpgrades(state);
}

function construireLigneSucces() {
  const div = document.createElement('div');
  div.className = 'ligne ligne-succes';
  div.innerHTML = `<span class="ligne-nom"></span>`;
  div._refs = {
    nom: div.querySelector('.ligne-nom'),
  };
  activerInfoLaterale(div);
  return div;
}

export function renderSucces(state) {
  const obtenus = SUCCES.filter((s) => state.achievements[s.id]);
  if (obtenus.length === 0) {
    afficherMessageVide(els.listeSucces, 'Aucun succès débloqué pour le moment.');
    return;
  }
  synchroniserListe(
    els.listeSucces,
    obtenus,
    (s) => s.id,
    construireLigneSucces,
    (noeud, s) => {
      noeud._refs.nom.textContent = s.nom;
      noeud._infoLaterale = {
        nom: s.nom,
        badge: 'Succès',
        cout: '',
        description: s.description,
        pied: '',
      };
    }
  );
}

export function animerBallon() {
  els.ballon.classList.remove('ballon-clic');
  void els.ballon.offsetWidth;
  els.ballon.classList.add('ballon-clic');
}

// Anime un achat réussi (bâtiment ou amélioration) : même principe que animerBallon,
// réutilisable sur n'importe quelle ligne/case achetée.
export function animerAchat(noeud) {
  noeud.classList.remove('achat-clic');
  void noeud.offsetWidth;
  noeud.classList.add('achat-clic');
}

export function afficherFeedbackClic(valeur, x, y) {
  const span = document.createElement('span');
  span.className = 'feedback-clic';
  span.textContent = `+${formatButs(valeur)}`;
  span.style.left = `${x}px`;
  span.style.top = `${y}px`;
  els.feedbackClics.appendChild(span);
  setTimeout(() => span.remove(), 900);
}

// À chaque clic, quelques ballons partent du joueur dans toutes les directions.
const NB_PARTICULES_CLIC = 8;

export function exploserBallons() {
  const rectBallon = els.ballon.getBoundingClientRect();
  const rectZone = els.zoneClic.getBoundingClientRect();
  const centreX = rectBallon.left + rectBallon.width / 2 - rectZone.left;
  const centreY = rectBallon.top + rectBallon.height / 2 - rectZone.top;

  for (let i = 0; i < NB_PARTICULES_CLIC; i++) {
    const angle = (Math.PI * 2 * i) / NB_PARTICULES_CLIC + (Math.random() - 0.5) * 0.4;
    const distance = 70 + Math.random() * 60;

    const particule = document.createElement('span');
    particule.className = 'particule-ballon';
    particule.textContent = '⚽';
    particule.style.left = `${centreX}px`;
    particule.style.top = `${centreY}px`;
    particule.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    particule.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    els.feedbackClics.appendChild(particule);
    setTimeout(() => particule.remove(), 650);
  }
}

export function afficherMercato(positionPourcent, onClic) {
  els.mercato.style.left = `${positionPourcent.x}%`;
  els.mercato.style.top = `${positionPourcent.y}%`;
  els.mercato.hidden = false;
  els.mercatoBouton.onclick = onClic;
}

export function masquerMercato() {
  els.mercato.hidden = true;
  els.mercatoBouton.onclick = null;
}

export function afficherBanniereBonus(texte, dureeMs) {
  clearInterval(timerBanniere);
  els.bonusBanniere.hidden = false;
  els.bonusTexte.textContent = texte;
  let restantMs = dureeMs;
  const maj = () => {
    els.bonusTemps.textContent = formatDuree(restantMs / 1000);
    restantMs -= 1000;
    if (restantMs < 0) {
      clearInterval(timerBanniere);
      els.bonusBanniere.hidden = true;
    }
  };
  maj();
  timerBanniere = setInterval(maj, 1000);
}

// Notification de succès : centrée, empilée en file, et reste affichée tant que
// le joueur ne clique pas sur le bouton de fermeture (pas de disparition automatique).
export function notifierSucces(succes) {
  fileNotificationsSucces.push(succes);
  if (!notificationSuccesActive) afficherProchaineNotificationSucces();
}

function afficherProchaineNotificationSucces() {
  if (fileNotificationsSucces.length === 0) {
    notificationSuccesActive = false;
    els.notificationSucces.hidden = true;
    return;
  }
  notificationSuccesActive = true;
  const succes = fileNotificationsSucces.shift();
  els.notificationNom.textContent = succes.nom;
  els.notificationDescription.textContent = succes.description;
  els.notificationSucces.hidden = false;
}

function fermerNotificationSucces() {
  afficherProchaineNotificationSucces();
}

export function afficherModalePrestige(gain) {
  els.modaleGain.textContent = formatNombre(gain);
  els.modaleConfirmer.disabled = gain <= 0;
  els.modalePrestige.hidden = false;
}

export function masquerModalePrestige() {
  els.modalePrestige.hidden = true;
}

function formatProgression(nbObtenus, total) {
  const pourcentage = total > 0 ? Math.round((nbObtenus / total) * 100) : 0;
  return `${nbObtenus}/${total} (${pourcentage}%)`;
}

export function afficherStats(state) {
  const constructions = Object.values(state.buildings).reduce((somme, n) => somme + n, 0);
  const nbSucces = Object.values(state.achievements).filter(Boolean).length;
  const nbTrophees = Object.values(state.trophies).filter(Boolean).length;
  const nbAmeliorations = Object.values(state.upgrades).filter(Boolean).length;

  els.statButsBanque.textContent = `${formatButs(state.buts)} buts`;
  els.statButsPartie.textContent = `${formatButs(state.totalButsPartie)} buts`;
  els.statButsToujours.textContent = `${formatButs(state.totalButsGagnes)} buts`;
  els.statDebut.textContent = formatDureeEcoulee(Date.now() - state.dateDebut);
  els.statConstructions.textContent = constructions;
  els.statButsSec.textContent = `${formatTaux(productionParSeconde(state))} (multiplicateur : ${Math.round(multiplicateurGlobal(state) * 100)}%)`;
  els.statButsSecBruts.textContent = `${formatTaux(productionParSecondeSansBonus(state))} (plus élevé cette partie : ${formatTaux(state.productionMaxPartie)})`;
  els.statButsClic.textContent = `${formatButs(butsParClic(state))} buts`;
  els.statClics.textContent = formatNombre(state.clicsTotal);
  els.statButsMain.textContent = `${formatButs(state.butsFaitsMain)} buts`;
  els.statMercatoClics.textContent = formatNombre(state.mercatoClicksTotal);
  els.statBallonsOr.textContent = formatNombre(state.ballonsOr);
  els.statSucces.textContent = formatProgression(nbSucces, SUCCES.length);
  els.statTrophees.textContent = formatProgression(nbTrophees, TROPHEES.length);
  els.statAmeliorations.textContent = formatProgression(nbAmeliorations, UPGRADES.length);

  els.modaleStats.hidden = false;
}

export function masquerStats() {
  els.modaleStats.hidden = true;
}
