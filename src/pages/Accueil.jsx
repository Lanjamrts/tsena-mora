import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin } from 'lucide-react';
import { usePrix } from '../prix.jsx';
import { CarteCatalogue, Etat, SelecteurRegion } from '../components/commun.jsx';
import { donneeAncienne, prioriserProduits } from '../../lib/produits.js';

export default function Accueil() {
  const { catalogue } = usePrix();
  const [q, setQ] = useState('');
  const aller = useNavigate();
  const recents = prioriserProduits(catalogue.filter((produit) => [produit.releve, produit.estimation]
    .some((serie) => serie && !donneeAncienne(serie.mois))));
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="apparait hero-contenu">
            <p className="sur-titre"><MapPin size={16} /> Madagascar</p>
            <h1>Quel produit cherchez-vous ?</h1>
            <p>Comparez les prix observés et estimés, région par région.</p>
            <form className="recherche" onSubmit={(e) => { e.preventDefault(); aller(`/produits?q=${encodeURIComponent(q)}`); }}>
              <Search size={20} aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Riz, sucre, huile…" aria-label="Rechercher un produit" />
              <button className="btn"><Search size={16} aria-hidden="true" /> Rechercher</button>
            </form>
          </div>
        </div>
      </section>
      <section className="wrap">
        <div className="entete-produits">
          <h2>Produits courants</h2>
        </div>
        <SelecteurRegion />
        <Etat>
          {recents.length ? (
            <>
              <div className="grille">{recents.slice(0, 6).map((p, i) => <CarteCatalogue key={p.id} p={p} rang={i} masquerAnciennes />)}</div>
              <div className="entete-produits">
                <Link to="/produits" className="btn">Voir tous les produits</Link>
              </div>
            </>
          )
            : <p className="discret">Aucun produit avec des données de moins de 6 mois n’est disponible.</p>}
        </Etat>
      </section>
    </>
  );
}
