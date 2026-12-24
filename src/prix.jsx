import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const Contexte = createContext(null);
export const usePrix = () => useContext(Contexte);

function lireFavoris() {
  try { const f = JSON.parse(localStorage.getItem('tm_favoris')); return Array.isArray(f) ? f : []; }
  catch { return []; }
}

export function PrixProvider({ children }) {
  const [etat, setEtat] = useState({ chargement: true, erreur: '', data: null });
  const [favoris, setFavoris] = useState(lireFavoris);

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

  useEffect(() => { charger(); }, [charger]);
  useEffect(() => { try { localStorage.setItem('tm_favoris', JSON.stringify(favoris)); } catch { /* stockage indisponible */ } }, [favoris]);

  const basculer = (id) => setFavoris((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return <Contexte.Provider value={{ ...etat, produits: etat.data?.produits ?? [], favoris, basculer, charger }}>{children}</Contexte.Provider>;
}

export const ar = (n) => `${n.toLocaleString('fr-FR')} Ar`;
export const moisFr = (m) => new Date(`${m}-01T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
export const sansAccents = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export const moisAffiche = (mois, recupereLe) => `${moisFr(mois)}${String(recupereLe ?? '').slice(0, 7) === mois ? ' (en cours)' : ''}`;
