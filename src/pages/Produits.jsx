import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { usePrix, sansAccents } from '../prix.jsx';
import { CarteCatalogue, Etat, SelecteurRegion } from '../components/commun.jsx';

export default function Produits({ favorisSeuls = false }) {
  const { catalogue, favoris } = usePrix();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const liste = catalogue.filter((p) => (!favorisSeuls || favoris.includes(p.id))
    && sansAccents(`${p.nom} ${p.estimation?.id ?? ''} ${p.releve?.id ?? ''}`).includes(sansAccents(q)));
  return (
    <section className="section-produits">
      <div className="wrap">
        <h1>{favorisSeuls ? 'Mes favoris' : 'Produits'}</h1>
        <div className="recherche">
          <Search size={20} aria-hidden="true" />
          <input value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} placeholder="Rechercher…" aria-label="Rechercher un produit" />
        </div>
        <SelecteurRegion sombre />
        <Etat>
          {liste.length ? <div className="grille">{liste.map((p, i) => <CarteCatalogue key={p.id} p={p} rang={i} />)}</div>
            : <p className="etat">{favorisSeuls && !q ? 'Aucun favori. Touchez le cœur d’un produit pour l’ajouter.' : 'Aucun produit trouvé.'}</p>}
        </Etat>
      </div>
    </section>
  );
}
