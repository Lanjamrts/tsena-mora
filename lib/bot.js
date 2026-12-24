const sansAccents = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const ar = (n) => `${n.toLocaleString('fr-FR')} Ar`;

export function repondre(texte, { produits, source, recupereLe }) {
  const q = sansAccents(texte.replace(/^\/(prix)(@\w+)?/i, '').trim());
  const liste = produits.map((p) => `• ${p.nom}`).join('\n');
  if (!q || q.startsWith('/')) return `Salama ! Envoyez le nom d'un produit, par exemple : riz\n\nDisponibles :\n${liste}`;
  const trouves = produits.filter((p) => sansAccents(p.nom).includes(q)).slice(0, 3);
  if (!trouves.length) return `Produit introuvable.\n\nDisponibles :\n${liste}`;
  return trouves.map((p) => {
    const fiables = [...p.regions].filter((r) => r.marches >= 3).sort((a, b) => a.prix - b.prix);
    const lignes = [
      ...fiables.slice(0, 5).map((r, i) => `${i + 1}. ${r.nom} : ${ar(r.prix)} (${r.marches} marchés)`),
      ...p.regions.filter((r) => r.marches < 3).slice(0, 3).map((r) => `• ${r.nom} : ${ar(r.prix)} (données limitées)`),
    ].join('\n');
    const classement = fiables.length
      ? `Moins cher : ${fiables[0].nom} (${fiables[0].marches} marchés)${fiables.length > 1 ? `\nPlus cher : ${fiables.at(-1).nom} (${fiables.at(-1).marches} marchés)` : ''}`
      : 'Aucun classement : aucune région ne compte 3 marchés ou plus.';
    const mois = String(recupereLe ?? '').slice(0, 7) === p.mois ? `${p.mois} (en cours)` : p.mois;
    return `${p.nom}${p.unite ? ` (1 ${p.unite})` : ''}\nEstimation ${mois}\n${classement}\n${lignes}`;
  }).join('\n\n') + `\n\nSource : ${source.nom}`;
}
