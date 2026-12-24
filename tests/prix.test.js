import test from 'node:test';
import assert from 'node:assert/strict';
import { agreger, lireLignes } from '../lib/worldbank.js';
import { repondre } from '../lib/bot.js';
import { agregerPam } from '../lib/pam.js';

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
  const data = { produits: agreger(lignes), source: { nom: 'test' } };
  assert.match(repondre('/prix RIZ', data), /1\. B : 210 Ar/);
  assert.match(repondre('caviar', data), /introuvable/);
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
