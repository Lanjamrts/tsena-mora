const PRIORITES = [/riz|rice/, /huile|oil/, /sucre|sugar/, /manioc|cassava/, /haricot|bean/];

export function prioriserProduits(produits) {
  const priorite = (produit) => {
    const texte = `${produit.id} ${produit.nom}`.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    const index = PRIORITES.findIndex((motif) => motif.test(texte));
    return index < 0 ? PRIORITES.length : index;
  };
  return [...produits].sort((a, b) => priorite(a) - priorite(b));
}