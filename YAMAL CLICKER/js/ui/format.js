// Formatage des nombres : toujours des entiers (1K, 3M, 1B...), jamais de virgule
// affichée au joueur. L'état interne du jeu garde des floats pour le calcul,
// seul l'affichage est arrondi ici.

const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

export function formatNombre(valeur) {
  if (!Number.isFinite(valeur)) return '0';
  const signe = valeur < 0 ? '-' : '';
  const abs = Math.abs(valeur);

  if (abs < 1000) {
    return signe + Math.round(abs).toString();
  }

  let ordre = Math.min(Math.floor(Math.log10(abs) / 3), SUFFIXES.length - 1);
  let arrondie = Math.round(abs / Math.pow(1000, ordre));

  if (arrondie >= 1000 && ordre < SUFFIXES.length - 1) {
    ordre += 1;
    arrondie = Math.round(abs / Math.pow(1000, ordre));
  }

  return signe + arrondie + SUFFIXES[ordre];
}

export function formatButs(valeur) {
  return formatNombre(valeur);
}

export function formatTaux(valeur) {
  return formatNombre(valeur);
}

export function formatDuree(secondes) {
  const s = Math.max(0, Math.ceil(secondes));
  const minutes = Math.floor(s / 60);
  const reste = s % 60;
  if (minutes <= 0) return `${reste}s`;
  return `${minutes}m ${reste}s`;
}

// Durée écoulée longue, pour l'écran de statistiques ("il y a X heures, Y minutes").
export function formatDureeEcoulee(ms) {
  const secondesTotal = Math.max(0, Math.floor(ms / 1000));
  const heures = Math.floor(secondesTotal / 3600);
  const minutes = Math.floor((secondesTotal % 3600) / 60);

  if (heures > 0) {
    return `${heures} heure${heures > 1 ? 's' : ''}, ${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
  if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
  return `${secondesTotal} seconde${secondesTotal > 1 ? 's' : ''}`;
}
