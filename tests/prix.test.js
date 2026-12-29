import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { agreger, lireLignes } from '../lib/worldbank.js';
import { repondre } from '../lib/bot.js';
import { agregerPam } from '../lib/pam.js';
import { lienVersReleves, regionLaMoinsCherePam } from '../lib/pam.js';
import { construireCatalogue, donneeAncienne, prixDansRegion, prioriserProduits } from '../lib/produits.js';

// Valeurs fictives, réservées aux tests.
const l = (mois, region, riz) => ({ ISO3: 'MDG', price_date: `${mois}-01`, adm1_name: region, c_rice: riz, c_food_price_index: 2 });
const lignes = [l('2026-01', 'A', 100), l('2026-02', 'A', 300), l('2026-02', 'B', 200), l('2026-02', 'B', 220), l('2026-02', 'B', 210), l('2026-02', 'C', null)];

test('agrège par région, trie et ignore les vides', () => {
  const [p, ...reste] = agreger(lignes);
  assert.equal(reste.length, 0);
  assert.equal(p.mois, '2026-02');
  assert.deepEqual(p.regions.map((r) => [r.nom, r.prix]), [['B', 210], ['A', 300]]);
  assert.equal(p.historique.length, 2);
});

test('le bot trouve un produit sans accents ni majuscules', () => {
  const produits = construireCatalogue(agreger(lignes), []);
  const reponse = repondre('/prix RIZ', { produits, source: { nom: 'test' } });
  assert.match(reponse, /Estimation \(Banque mondiale\)/);
  assert.match(reponse, /1\. B : 210 Ar/);
  assert.match(repondre('caviar', { produits }), /introuvable/);
});

test('le bot sépare les classements observés et estimés', () => {
  const estimation = { id: 'maize_fao', nom: 'Maïs', unite: 'kg', mois: '2026-02', regions: [{ nom: 'Estimation', prix: 210, marches: 3 }] };
  const releve = { id: 'maize-kg', nom: 'Maïs', unite: 'KG', mois: '2026-02', regions: [{ nom: 'Observation', prix: 100, marches: 3 }] };
  const produits = construireCatalogue([estimation], [releve]);
  const reponse = repondre('mais', { produits, source: { nom: 'Banque mondiale' }, sourcePam: { nom: 'Programme alimentaire mondial' } });
  assert.match(reponse, /Relevé observé.*Observation : 100 Ar/s);
  assert.match(reponse, /Estimation \(Banque mondiale\).*Estimation : 210 Ar/s);
});

test('une erreur de l’API est signalée', async () => {
  await assert.rejects(lireLignes({ fetchFn: async () => ({ ok: false, status: 500, text: async () => '' }), pause: 0 }), /HTTP 500/);
});

test('pagine selon le total annoncé, année par année', async () => {
  const faux = async (url) => {
    const q = new URL(url).searchParams;
    const n = Math.min(1000, 2500 - Number(q.get('offset')));
    return { ok: true, json: async () => ({ found: 2500, data: Array(n).fill({ ISO3: 'MDG', year: q.get('year') }) }) };
  };
  assert.equal((await lireLignes({ fetchFn: faux, anneeCourante: 2026, pause: 0 })).length, 7500);
});

test('s’arrête si le filtre année est ignoré', async () => {
  const faux = async () => ({ ok: true, json: async () => ({ found: 1, data: [{ ISO3: 'MDG', year: '2007' }] }) });
  await assert.rejects(lireLignes({ fetchFn: faux, anneeCourante: 2026, pause: 0 }), /year/);
});

test('lit l’unité annoncée par la source', () => {
  const [p] = agreger([{ ...l('2026-02', 'A', 100), components: 'rice (1 KG, Index Weight = 1)' }]);
  assert.equal(p.unite, 'kg');
});

test('vérifie le libellé, le nombre de marchés et le seuil de classement', () => {
  const [p] = agreger(lignes);
  assert.equal(p.nom, 'Riz local');
  assert.equal(p.regions.find((r) => r.nom === 'B').marches, 3);
});

test('PAM : dernier mois, médiane et nombre de marchés', () => {
  const r = (date, market, price) => ({ date, market, price, admin1: 'A', commodity: 'X', unit: 'KG' });
  const [p] = agregerPam([r('2000-01-15', 'm1', '999'), r('2000-02-15', 'm1', '10'), r('2000-02-15', 'm2', '30'), r('2000-02-15', 'm3', '20')]);
  assert.deepEqual([p.mois, p.regions[0].prix, p.regions[0].marches], ['2000-02', 20, 3]);
});

test('priorise les produits courants avant la limite des cartes', () => {
  const produits = ['Farine', 'Sucre', 'Riz importé', 'Manioc', 'Huile', 'Haricots', 'Riz local', 'Niébé'].map((nom) => ({ id: nom, nom }));
  const tries = prioriserProduits(produits);
  assert.deepEqual(tries.map((p) => p.nom), ['Riz importé', 'Riz local', 'Huile', 'Sucre', 'Manioc', 'Haricots', 'Farine', 'Niébé']);
  assert.deepEqual(tries.slice(0, 8).filter((p) => p.nom.startsWith('Riz')).length, 2);
});

test('la carte PAM choisit la région fiable et son nombre de marchés', () => {
  const regions = [{ nom: 'A', prix: 10, marches: 1 }, { nom: 'B', prix: 20, marches: 4 }, { nom: 'C', prix: 15, marches: 3 }];
  assert.deepEqual(regionLaMoinsCherePam(regions), { nom: 'C', prix: 15, marches: 3 });
  assert.equal(regionLaMoinsCherePam([{ nom: 'A', prix: 10, marches: 2 }]).marches, 2);
});

test('le lien des relevés transmet l’identifiant sélectionné', () => {
  assert.equal(lienVersReleves('rice-local-kg'), '/releves?produit=rice-local-kg');
  assert.equal(lienVersReleves('huile & sucre'), '/releves?produit=huile%20%26%20sucre');
});

test('Actions met à jour chaque source indépendamment', async () => {
  const workflow = await readFile(new URL('../.github/workflows/prix.yml', import.meta.url), 'utf8');
  assert.match(workflow, /run: node scripts\/maj-prix\.js\s+continue-on-error: true/);
  assert.match(workflow, /run: node scripts\/telecharger-pam\.mjs\s+continue-on-error: true/);
  assert.match(workflow, /git add .*public\/data\/pam\.json/);
});

test('le catalogue associe uniquement les identifiants explicitement déclarés', () => {
  const estimation = { id: 'maize_fao', nom: 'Maïs', unite: 'kg' };
  const releveMais = { id: 'maize-kg', nom: 'Maïs', unite: 'KG' };
  const estimationRiz = { id: 'rice', nom: 'Riz local', unite: 'kg' };
  const releveRiz = { id: 'rice-local-kg', nom: 'Riz local', unite: 'KG' };
  const catalogue = construireCatalogue([estimation, estimationRiz], [releveMais, releveRiz]);
  const mais = catalogue.find((p) => p.id === 'maize_fao');
  assert.deepEqual([mais.estimation, mais.releve], [estimation, releveMais]);
  const riz = catalogue.find((p) => p.id === 'rice');
  assert.deepEqual([riz.estimation, riz.releve], [estimationRiz, releveRiz]);
  assert.equal(catalogue.filter((p) => p.nom === 'Riz local').length, 1);
  assert.equal(catalogue.find((p) => p.id === 'pam-rice-local-kg'), undefined);
});

test('rice (Banque mondiale) associé à rice-local-kg (PAM), riz gasy séparé', () => {
  const estimationRiz = { id: 'rice', nom: 'Riz local', unite: 'kg', mois: '2026-02', regions: [] };
  const estimationGasy = { id: 'rice_gasy_fao', nom: 'Riz gasy', unite: 'kg', mois: '2026-02', regions: [] };
  const releveRiz = { id: 'rice-local-kg', nom: 'Riz local', unite: 'KG', mois: '2026-02', regions: [] };
  const catalogue = construireCatalogue([estimationRiz, estimationGasy], [releveRiz]);
  const riz = catalogue.find((p) => p.id === 'rice');
  assert.deepEqual([riz.estimation, riz.releve], [estimationRiz, releveRiz]);
  const gasy = catalogue.find((p) => p.id === 'rice_gasy_fao');
  assert.deepEqual([gasy.estimation, gasy.releve], [estimationGasy, null]);
});

test('signale une donnée de plus de six mois sans rendre récent le mois courant', () => {
  const maintenant = new Date('2026-08-01T12:00:00').getTime();
  assert.equal(donneeAncienne('2026-01', maintenant), true);
  assert.equal(donneeAncienne('2026-03', maintenant), false);
});

test('renvoie le prix local de la région choisie ou aucun prix', () => {
  const serie = { regions: [{ nom: 'Boeny', prix: 900 }, { nom: 'Atsinanana', prix: 1200 }] };
  assert.equal(prixDansRegion(serie, 'Boeny').prix, 900);
  assert.equal(prixDansRegion(serie, 'Sava'), null);
});
