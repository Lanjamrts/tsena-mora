// Résume les relevés du PAM : pour chaque produit, le dernier mois relevé, région par région.
const NOMS = {
  'Rice (local)': 'Riz local', 'Rice (imported)': 'Riz importé', 'Maize': 'Maïs',
  'Oil (vegetable)': 'Huile végétale', 'Oil (vegetable, imported)': 'Huile végétale importée',
  'Beans (white)': 'Haricots blancs', 'Beans (haricot, white)': 'Haricots blancs',
  'Beans (red)': 'Haricots rouges', 'Beans (haricot, red)': 'Haricots rouges',
  'Sugar': 'Sucre', 'Wheat flour': 'Farine de blé', 'Cassava (fresh)': 'Manioc frais',
  'Cassava (dry)': 'Manioc sec', 'Groundnuts (Bambara)': 'Arachides Bambara',
  'Fuel (diesel)': 'Diesel', 'Fuel (petrol-gasoline)': 'Essence', 'Fuel (kerosene)': 'Kérosène',
  'Beans (niebe)': 'Niébé', 'Beans (niebe, red)': 'Niébé rouge', 'Beans (niebe, white)': 'Niébé blanc',
  'Beans (pois de cap)': 'Pois de cap', 'Maize (crushed)': 'Maïs concassé',
  'Oil (vegetable, packaged)': 'Huile végétale conditionnée',
};

const mediane = (t) => {
  const v = [...t].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return Math.round(v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2);
};

export function agregerPam(releves) {
  const groupes = grouper(releves, (r) => `${r.commodity}|${r.unit}`);
  return [...groupes.values()].map((lignes) => {
    const mois = lignes.map((r) => r.date.slice(0, 7)).sort().at(-1);
    const recentes = lignes.filter((r) => r.date.startsWith(mois));
    const regions = [...grouper(recentes, (r) => r.admin1)].map(([nom, l]) => ({
      nom, prix: mediane(l.map((r) => Number(r.price))), marches: new Set(l.map((r) => r.market)).size,
    })).sort((a, b) => a.prix - b.prix);
    const { commodity, unit } = lignes[0];
    const nom = NOMS[commodity] ?? commodity;
    const id = `${commodity}-${unit}`.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, '-');
    const carburant = /fuel|diesel|petrol|gasoline|kerosene/i.test(commodity);
    return { id, nom, unite: unit, mois, regions, carburant };
  }).sort((a, b) => Number(a.carburant) - Number(b.carburant) || b.mois.localeCompare(a.mois) || a.nom.localeCompare(b.nom, 'fr'));
  }

  export function regionsFiablesPam(regions = []) {
    return regions.filter((region) => region.marches >= 3).sort((a, b) => a.prix - b.prix);
  }

  export function regionLaMoinsCherePam(regions = []) {
    return regionsFiablesPam(regions)[0] ?? regions[0];
  }

  export function lienVersReleves(id) {
    return `/releves?produit=${encodeURIComponent(id)}`;
  }

function grouper(liste, cle) {
  const m = new Map();
  for (const x of liste) m.set(cle(x), [...(m.get(cle(x)) ?? []), x]);
  return m;
}
