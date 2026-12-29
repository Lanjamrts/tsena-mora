import { Link, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { usePrix, sansAccents } from '../prix.jsx';
import { CarteCatalogue, Etat, SelecteurRegion } from '../components/commun.jsx';
import { donneeAncienne } from '../../lib/produits.js';

export default function Produits({ favorisSeuls = false }) {
  const { catalogue, favoris } = usePrix();
  const [params, setParams] = useSearchParams();
  const [choix, setChoix] = useState(null);
  const q = params.get('q') ?? '';
  const liste = catalogue.filter((p) => (!favorisSeuls || favoris.includes(p.id))
    && sansAccents(`${p.nom} ${p.estimation?.id ?? ''} ${p.releve?.id ?? ''}`).includes(sansAccents(q)));
  const speciale = (p) => Boolean(p.releve?.carburant)
    || (p.releve && donneeAncienne(p.releve.mois))
    || (p.estimation && donneeAncienne(p.estimation.mois));
  const courantes = liste.filter((p) => !speciale(p));
  const speciaux = liste.filter(speciale);
  const ouvert = choix ?? Boolean((q || favorisSeuls) && courantes.length === 0);
  return (
    <section className="section-produits">
      <div className="wrap">
        <h1>{favorisSeuls ? 'Mes favoris' : 'Produits'}</h1>
        <div className="recherche">
          <Search size={20} aria-hidden="true" />
          <input value={q} onChange={(e) => { setChoix(null); setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }); }} placeholder="Rechercher…" aria-label="Rechercher un produit" />
        </div>
        <SelecteurRegion />
        <Etat>
          {!liste.length ? (
            <p className="etat">
              {favorisSeuls && !q ? 'Aucun favori. Touchez le cœur d’un produit pour l’ajouter.' : 'Aucun produit trouvé.'}
              {favorisSeuls && !q && <Link to="/produits" className="btn">Voir les produits</Link>}
            </p>
          ) : (
            <>
              <div className="grille">{courantes.map((p, i) => <CarteCatalogue key={p.id} p={p} rang={i} />)}</div>
              {speciaux.length > 0 && (
                <details className="replie" open={ouvert}>
                  <summary onClick={(e) => { e.preventDefault(); setChoix(!ouvert); }}>
                    Carburants et données de plus de 6 mois ({speciaux.length}){' '}
                    <span aria-hidden="true">{ouvert ? '▾' : '▸'}</span>
                  </summary>
                  <div className="grille">{speciaux.map((p, i) => <CarteCatalogue key={p.id} p={p} rang={i} />)}</div>
                </details>
              )}
            </>
          )}
        </Etat>
      </div>
    </section>
  );
}
