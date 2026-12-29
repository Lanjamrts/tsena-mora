import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { construireCatalogue } from '../lib/produits.js';

const Contexte = createContext(null);
export const usePrix = () => useContext(Contexte);

function lireFavoris() {
  try { const f = JSON.parse(localStorage.getItem('tm_favoris')); return Array.isArray(f) ? f : []; }
  catch { return []; }
}

function lireRegion() {
  try { return localStorage.getItem('tm_region') ?? ''; }
  catch { return ''; }
}

export function PrixProvider({ children }) {
  const [etat, setEtat] = useState({ chargement: true, erreur: '', data: null });
  const [pam, setPam] = useState({ chargement: true, erreur: '', data: null });
  const [favoris, setFavoris] = useState(lireFavoris);
  const [regionLocale, setRegionLocale] = useState(lireRegion);

  const charger = useCallback(async () => {
    setEtat((e) => ({ ...e, chargement: !e.data, erreur: '' }));
    try {
      const res = await fetch('/data/prix.json');
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!data.produits.length) throw new Error();
      setEtat({ chargement: false, erreur: '', data });
    } catch {
      setEtat((e) => ({ ...e, chargement: false, erreur: 'Impossible de récupérer les prix.' }));
    }
  }, []);

  const chargerPam = useCallback(async () => {
    try {
      const res = await fetch('/data/pam.json');
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!Array.isArray(data.produits)) throw new Error();
      setPam({ chargement: false, erreur: '', data });
    } catch {
      setPam({ chargement: false, erreur: 'Impossible de récupérer les prix observés.', data: null });
    }
  }, []);

  const chargerTout = useCallback(() => { charger(); chargerPam(); }, [charger, chargerPam]);

  useEffect(() => { charger(); chargerPam(); }, [charger, chargerPam]);
  useEffect(() => { try { localStorage.setItem('tm_favoris', JSON.stringify(favoris)); } catch { /* stockage indisponible */ } }, [favoris]);
  useEffect(() => { try { localStorage.setItem('tm_region', regionLocale); } catch { /* stockage indisponible */ } }, [regionLocale]);

  const basculer = (id) => setFavoris((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const produits = etat.data?.produits ?? [];
  const produitsPam = pam.data?.produits ?? [];
  const catalogue = construireCatalogue(produits, produitsPam);
  const regions = [...new Set([...produits, ...produitsPam].flatMap((produit) => produit.regions.map((region) => region.nom)))].sort((a, b) => a.localeCompare(b, 'fr'));
  return <Contexte.Provider value={{ ...etat, pam, produits, produitsPam, catalogue, donneesPam: pam.data, favoris, basculer, regionLocale, changerRegion: setRegionLocale, regions, charger, chargerPam, chargerTout }}>{children}</Contexte.Provider>;
}

export const ar = (n) => `${n.toLocaleString('fr-FR')} Ar`;
export const moisFr = (m) => new Date(`${m}-01T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
export const sansAccents = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export const moisAffiche = (mois, recupereLe) => `${moisFr(mois)}${String(recupereLe ?? '').slice(0, 7) === mois ? ' (en cours)' : ''}`;
