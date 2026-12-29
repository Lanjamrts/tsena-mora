const PRIORITES = [/riz|rice/, /huile|oil/, /sucre|sugar/, /manioc|cassava/, /haricot|bean/];

export const CORRESPONDANCES_PRODUITS = [
  { banqueMondiale: 'maize_fao', pam: 'maize-kg' },
  { banqueMondiale: 'rice', pam: 'rice-local-kg' },
];

export function prioriserProduits(produits) {
  const priorite = (produit) => {
    const texte = `${produit.id} ${produit.nom}`.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    const index = PRIORITES.findIndex((motif) => motif.test(texte));
    return index < 0 ? PRIORITES.length : index;
  };
  return [...produits].sort((a, b) => priorite(a) - priorite(b));
}

export function construireCatalogue(produits = [], produitsPam = []) {
  const banqueMondiale = new Map(produits.map((produit) => [produit.id, produit]));
  const pam = new Map(produitsPam.map((produit) => [produit.id, produit]));
  const utilisesBanque = new Set();
  const utilisesPam = new Set();
  const catalogue = [];

  for (const correspondance of CORRESPONDANCES_PRODUITS) {
    const estimation = banqueMondiale.get(correspondance.banqueMondiale);
    const releve = pam.get(correspondance.pam);
    if (!estimation && !releve) continue;
    catalogue.push({
      id: correspondance.banqueMondiale,
      nom: estimation?.nom ?? releve.nom,
      unite: estimation?.unite ?? releve.unite.toLowerCase(),
      estimation: estimation ?? null,
      releve: releve ?? null,
    });
    if (estimation) utilisesBanque.add(estimation.id);
    if (releve) utilisesPam.add(releve.id);
  }

  for (const estimation of produits) {
    if (utilisesBanque.has(estimation.id)) continue;
    catalogue.push({ id: estimation.id, nom: estimation.nom, unite: estimation.unite, estimation, releve: null });
  }
  for (const releve of produitsPam) {
    if (utilisesPam.has(releve.id)) continue;
    catalogue.push({
      id: `pam-${releve.id}`,
      nom: releve.nom,
      unite: releve.unite.toLowerCase(),
      estimation: null,
      releve,
    });
  }

  return prioriserProduits(catalogue);
}

export function donneeAncienne(mois, maintenant = Date.now()) {
  const date = new Date(`${mois}-01T12:00:00`).getTime();
  return Number.isFinite(date) && maintenant - date > 183 * 24 * 60 * 60 * 1000;
}

export function prixDansRegion(serie, nomRegion) {
  return serie?.regions?.find((region) => region.nom === nomRegion) ?? null;
}