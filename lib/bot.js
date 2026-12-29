import { regionsFiables } from './worldbank.js';
import { regionsFiablesPam } from './pam.js';
import { donneeAncienne } from './produits.js';

const sansAccents = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const ar = (n) => `${n.toLocaleString('fr-FR')} Ar`;

function blocSource(titre, serie, source, recupereLe, pam = false) {
  if (!serie) return `${titre}\nAucune donnée correspondante dans cette source.`;
  const fiables = pam ? regionsFiablesPam(serie.regions) : regionsFiables(serie.regions);
  const lignes = [
    `${titre} · ${serie.mois} · 1 ${serie.unite?.toLowerCase() || 'unité'}`,
    source?.nom ? `Source : ${source.nom}` : '',
    donneeAncienne(serie.mois) ? 'Donnée datant de plus de 6 mois.' : '',
    fiables.length ? `Moins cher : ${fiables[0].nom} (${fiables[0].marches} marchés)` : 'Aucun classement : aucune région ne compte 3 marchés ou plus.',
    ...fiables.slice(0, 5).map((region, index) => `${index + 1}. ${region.nom} : ${ar(region.prix)} (${region.marches} marchés)`),
    ...serie.regions.filter((region) => region.marches < 3).slice(0, 3).map((region) => `• ${region.nom} : ${ar(region.prix)} (données limitées)`),
  ];
  return lignes.filter(Boolean).join('\n');
}

export function repondre(texte, { produits, source, sourcePam, recupereLe, recupereLePam }) {
  const q = sansAccents(texte.replace(/^\/(prix)(@\w+)?/i, '').trim());
  const liste = produits.map((p) => `• ${p.nom}${p.estimation && !p.releve ? ' (estimation)' : !p.estimation && p.releve ? ' (relevé observé)' : ''}`).join('\n');
  if (!q || q.startsWith('/')) return `Salama ! Envoyez le nom d'un produit, par exemple : riz\n\nDisponibles :\n${liste}`;
  const trouves = produits.filter((p) => sansAccents(p.nom).includes(q)).slice(0, 3);
  if (!trouves.length) return `Produit introuvable.\n\nDisponibles :\n${liste}`;
  return trouves.map((p) => `${p.nom}\n${blocSource('Relevé observé (PAM)', p.releve, sourcePam, recupereLePam, true)}\n\n${blocSource('Estimation (Banque mondiale)', p.estimation, source, recupereLe)}`).join('\n\n');
}
