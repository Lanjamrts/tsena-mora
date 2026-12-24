// Télécharge les prix et les prépare pour le site (public/data/prix.json).
import { writeFile } from 'node:fs/promises';
import { SOURCE, lireLignes, agreger } from '../lib/worldbank.js';

const debut = Date.now();
const duree = () => `${Math.round((Date.now() - debut) / 1000)} s`;
console.log('Téléchargement des prix (plusieurs minutes possibles)…');

const lignes = await lireLignes({ suivi: (m) => console.log(`[${duree()}] ${m}`) });
const produits = agreger(lignes);
if (!produits.length) throw new Error('Aucun prix reçu : le fichier actuel est conservé');

await writeFile(new URL('../public/data/prix.json', import.meta.url),
  JSON.stringify({ source: SOURCE, recupereLe: new Date().toISOString(), produits }));

console.log(`Terminé en ${duree()} : ${lignes.length} lignes`);
for (const p of produits) console.log(`${p.nom} | ${p.mois} | ${p.regions.length} régions | moyenne ${p.moyenne} Ar`);
