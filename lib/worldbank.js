// Source : Banque mondiale, Real Time Food Prices (estimations mensuelles par marché).
export const SOURCE = {
  nom: 'Banque mondiale, Real Time Food Prices',
  url: 'https://microdata.worldbank.org/index.php/catalog/study/WLD_2021_RTFP_v02_M',
};
const API = 'https://microdata.worldbank.org/index.php/api/tables/data/fcv/wld_2021_rtfp_v02_m';
const PAGE = 1000; // maximum accepté par l'API
const PARALLELE = 4;
const MAX_PAGES = 30; // par année
const HISTORIQUE = 24; // mois

// Libellés français. Les clés sont des colonnes existantes de l'API : on ne demande que celles-ci.
const PRODUITS = {
  rice: 'Riz local', rice_gasy_fao: 'Riz gasy', rice_fao: 'Riz (série FAO)',
  maize: 'Maïs', maize_fao: 'Maïs', maize_flour: 'Farine de maïs', wheat_flour: 'Farine de blé',
  cassava: 'Manioc', cassava_fao: 'Manioc (série FAO)', cassava_flour: 'Farine de manioc',
  potatoes: 'Pommes de terre', potatoes_fao: 'Pommes de terre (série FAO)', beans: 'Haricots', beans_fao: 'Haricots (série FAO)',
  onions: 'Oignons', onions_fao: 'Oignons (série FAO)', tomatoes: 'Tomates', tomatoes_fao: 'Tomates (série FAO)',
  sugar: 'Sucre', sugar_fao: 'Sucre (série FAO)', salt: 'Sel', oil: 'Huile', oil_fao: 'Huile (série FAO)',
  meat_beef: 'Viande de zébu', meat_beef_fao: 'Viande de zébu (série FAO)', meat_pork: 'Viande de porc', meat_chicken: 'Poulet',
  fish: 'Poisson', eggs: 'Œufs', milk: 'Lait', groundnuts: 'Arachides', bananas: 'Bananes', bread: 'Pain',
};
const CHAMPS = ['ISO3', 'adm1_name', 'price_date', 'year', 'currency', 'components', 'last_survey_point',
  ...Object.keys(PRODUITS).map((id) => `c_${id}`)].join(',');

const nombre = (v) => (v === null || v === '' || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));

async function lirePage(annee, page, { fetchFn, pause, suivi }) {
  const url = `${API}?limit=${PAGE}&offset=${page * PAGE}&ISO3=MDG&year=${annee}&fields=${CHAMPS}`;
  let res;
  for (let essai = 1; ; essai++) {
    try {
      res = await fetchFn(url, { signal: AbortSignal.timeout(120000) });
      if (res.ok) break;
      const detail = (await res.text().catch(() => '')).slice(0, 300);
      throw new Error(`API Banque mondiale : HTTP ${res.status} sur ${url}\n${detail}`);
    } catch (e) {
      if (essai === 3) throw e;
      suivi(`  nouvel essai (${annee}, page ${page + 1}) : ${e.message.split('\n')[0]}`);
      await new Promise((r) => setTimeout(r, pause * essai));
    }
  }
  const corps = await res.json();
  if (!Array.isArray(corps.data)) throw new Error('Format de réponse inattendu');
  // Si un filtre est ignoré, mieux vaut s'arrêter que télécharger toute la base.
  if (corps.data.some((l) => l.ISO3 !== 'MDG')) throw new Error('Le filtre ISO3=MDG est ignoré par l’API');
  if (corps.data.some((l) => Number(l.year) !== annee)) throw new Error('Le filtre year est ignoré par l’API');
  return corps;
}

async function lireAnnee(annee, options) {
  const premiere = await lirePage(annee, 0, options);
  const pages = Math.ceil((premiere.found ?? 0) / PAGE);
  if (pages > MAX_PAGES) throw new Error('Trop de pages');
  const lignes = [...premiere.data];
  options.suivi(`${annee} : page 1/${pages}`);
  for (let debut = 1; debut < pages; debut += PARALLELE) {
    const lot = Array.from({ length: Math.min(PARALLELE, pages - debut) }, (_, i) => lirePage(annee, debut + i, options));
    for (const c of await Promise.all(lot)) lignes.push(...c.data);
    options.suivi(`${annee} : page ${Math.min(debut + PARALLELE, pages)}/${pages}`);
  }
  return lignes;
}

// Trois années suffisent pour 24 mois d'historique.
export async function lireLignes({ fetchFn = fetch, anneeCourante = new Date().getFullYear(), pause = 3000, suivi = () => {} } = {}) {
  const lignes = [];
  for (const annee of [anneeCourante - 2, anneeCourante - 1, anneeCourante]) {
    lignes.push(...await lireAnnee(annee, { fetchFn, pause, suivi }));
  }
  return lignes;
}

// Unités annoncées par la source, ex. "rice (1 KG, Index Weight = 1)".
function lireUnites(lignes) {
  const unites = {};
  for (const l of lignes) {
    for (const [, id, unite] of String(l.components ?? '').matchAll(/(\w+) \(1 ([A-Za-z]+),/g)) unites[id] = unite.toLowerCase();
  }
  return unites;
}

// Transforme les lignes (un marché x un mois) en produits -> régions -> historique.
export function agreger(lignes) {
  const acc = new Map(); // produit -> mois -> région -> valeurs
  for (const ligne of lignes) {
    const mois = String(ligne.price_date ?? '').slice(0, 7);
    const region = ligne.adm1_name;
    if (!/^\d{4}-\d{2}$/.test(mois) || !region || /average/i.test(region)) continue;
    for (const [cle, brut] of Object.entries(ligne)) {
      // Les colonnes "c_<produit>" contiennent le prix estimé de clôture du mois.
      if (!cle.startsWith('c_')) continue;
      const id = cle.slice(2);
      const prix = nombre(brut);
      if (id === 'food_price_index' || prix === null || prix <= 0) continue;
      if (!acc.has(id)) acc.set(id, new Map());
      const parMois = acc.get(id);
      if (!parMois.has(mois)) parMois.set(mois, new Map());
      const parRegion = parMois.get(mois);
      if (!parRegion.has(region)) parRegion.set(region, []);
      parRegion.get(region).push(prix);
    }
  }

  const unites = lireUnites(lignes);
  const moyenne = (t) => Math.round(t.reduce((a, b) => a + b, 0) / t.length);

  return [...acc.entries()].map(([id, parMois]) => {
    const mois = [...parMois.keys()].sort().slice(-HISTORIQUE);
    const dernier = mois.at(-1);
    const regions = [...parMois.get(dernier)]
      .map(([nom, v]) => ({ nom, prix: moyenne(v), marches: v.length }))
      .sort((a, b) => a.prix - b.prix);
    const historique = mois.map((m) => ({ mois: m, prix: moyenne([...parMois.get(m).values()].flat()) }));
    const nom = PRODUITS[id] ?? id.replaceAll('_', ' ');
    const unite = unites[id] ?? '';
    return {
      id, nom, unite, mois: dernier, regions, historique,
      moyenne: moyenne([...parMois.get(dernier).values()].flat()),
    };
  }).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
}

export const regionsFiables = (regions = []) => regions.filter((r) => r.marches >= 3).sort((a, b) => a.prix - b.prix);
