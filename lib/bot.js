const sansAccents = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const ar = (n) => `${n.toLocaleString('fr-FR')} Ar`;

export function repondre(texte, { produits, source }) {
  const q = sansAccents(texte.replace(/^\/(prix)(@\w+)?/i, '').trim());
  const liste = produits.map((p) => `• ${p.nom}`).join('\n');
  if (!q || q.startsWith('/')) return `Salama ! Envoyez le nom d'un produit, par exemple : riz\n\nDisponibles :\n${liste}`;
  const trouves = produits.filter((p) => sansAccents(p.nom).includes(q)).slice(0, 3);
  if (!trouves.length) return `Produit introuvable.\n\nDisponibles :\n${liste}`;
  return trouves.map((p) => {
    const lignes = p.regions.slice(0, 5).map((r, i) => `${i + 1}. ${r.nom} : ${ar(r.prix)}`).join('\n');
    return `${p.nom}${p.unite ? ` (1 ${p.unite})` : ''}, estimation ${p.mois}\nLes moins chers :\n${lignes}`;
  }).join('\n\n') + `\n\nSource : ${source.nom}`;
}
