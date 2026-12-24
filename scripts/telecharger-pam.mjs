// Télécharge les prix relevés par le PAM (WFP) et les enregistre en CSV daté.
// Usage : node scripts/telecharger-pam.mjs            (téléchargement)
//         node scripts/telecharger-pam.mjs fichier.csv (fichier déjà téléchargé à la main)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { agregerPam } from '../lib/pam.js';

const PAGE = 'https://data.humdata.org/dataset/wfp-food-prices-for-madagascar';
const URL_CSV = 'https://data.humdata.org/dataset/86173d84-f1b5-4470-afb9-5ee56747f4cd/resource/8fc13d1e-abac-4262-8caa-edab795661e6/download/wfp_food_prices_mdg.csv';

function lireCsv(texte) {
  const lignes = [];
  let ligne = [], champ = '', guillemets = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c !== '"') champ += c;
      else if (texte[i + 1] === '"') { champ += '"'; i++; }
      else guillemets = false;
    } else if (c === '"') guillemets = true;
    else if (c === ',') { ligne.push(champ); champ = ''; }
    else if (c === '\n') { ligne.push(champ); lignes.push(ligne); ligne = []; champ = ''; }
    else if (c !== '\r') champ += c;
  }
  if (champ || ligne.length) lignes.push([...ligne, champ]);
  return lignes;
}

const fichier = process.argv[2];
let texte;
if (fichier) texte = await readFile(fichier, 'utf8');
else {
  const res = await fetch(URL_CSV);
  if (!res.ok) throw new Error(`Échec (HTTP ${res.status}). Téléchargez le CSV sur ${PAGE}`);
  texte = await res.text();
}

const [entete, ...corps] = lireCsv(texte.replace(/^\uFEFF/, ''));
const requis = ['date', 'admin1', 'market', 'commodity', 'unit', 'priceflag', 'pricetype', 'currency', 'price'];
const manquants = requis.filter((c) => !entete.includes(c));
if (manquants.length) throw new Error(`Colonnes absentes : ${manquants.join(', ')}`);

// On garde les prix de détail réellement relevés, en ariary (la ligne de balises #date est écartée).
const releves = corps
  .map((l) => Object.fromEntries(entete.map((c, i) => [c, l[i] ?? ''])))
  .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date) && r.currency === 'MGA' && Number(r.price) > 0
    && r.pricetype.toLowerCase() === 'retail' && ['actual', 'aggregate'].includes(r.priceflag.toLowerCase()))
  .sort((a, b) => b.date.localeCompare(a.date));
if (!releves.length) throw new Error('Aucun relevé trouvé : aucun fichier écrit');

const aujourdhui = new Date().toISOString().slice(0, 10);
const cellule = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
const sortie = [
  ['date_releve', 'region', 'marche', 'produit', 'unite', 'prix_ar', 'indicateur_pam', 'type_donnee', 'source', 'source_url', 'date_recuperation'],
  ...releves.map((r) => [r.date, r.admin1, r.market, r.commodity, r.unit, r.price, r.priceflag,
    'releve', 'Programme alimentaire mondial (CC BY-IGO)', PAGE, aujourdhui]),
].map((l) => l.map(cellule).join(',')).join('\n');

const racine = new URL('../', import.meta.url);
await mkdir(new URL('donnees/', racine), { recursive: true });
await writeFile(new URL('donnees/pam_releves.csv', racine), `\uFEFF${sortie}\n`);
await writeFile(new URL('public/data/pam.json', racine),
  JSON.stringify({ recupereLe: aujourdhui, url: PAGE, produits: agregerPam(releves) }));
console.log(`${releves.length} relevés, du ${releves.at(-1).date} au ${releves[0].date} -> donnees/pam_releves.csv`);
