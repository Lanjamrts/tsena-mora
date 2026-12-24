import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Scale, RefreshCw, MapPin } from 'lucide-react';
import { usePrix } from '../prix.jsx';
import { Carte, Etat } from '../components/commun.jsx';

export default function Accueil() {
  const { produits } = usePrix();
  const [q, setQ] = useState('');
  const aller = useNavigate();
  const nbRegions = new Set(produits.flatMap((p) => p.regions.map((r) => r.nom))).size;
  useEffect(() => {
    const elements = document.querySelectorAll('.defile');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('visible'));
      return;
    }
    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => observateur.observe(element));
    return () => observateur.disconnect();
  }, []);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="apparait hero-contenu">
            <p className="sur-titre"><MapPin size={16} /> Madagascar</p>
            <h1>Comparez les prix <em>région par région</em></h1>
            <p>Trouvez où les produits de première nécessité sont les moins chers.</p>
            <form className="recherche" onSubmit={(e) => { e.preventDefault(); aller(`/produits?q=${encodeURIComponent(q)}`); }}>
              <Search size={20} aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Riz, sucre, huile…" aria-label="Rechercher un produit" />
              <button className="btn">Rechercher</button>
            </form>
            {produits.length > 0 && <p className="chiffres"><b>{produits.length}</b> produits · <b>{nbRegions}</b> régions</p>}
          </div>
        </div>
      </section>
      <section className="wrap atouts defile">
        {[[Scale, 'Comparaison', 'Le même produit, côte à côte dans chaque région.'],
          [RefreshCw, 'Mise à jour automatique', 'Les données viennent directement de la source.'],
          [MapPin, 'Source affichée', 'Des estimations datées, avec leur origine.']].map(([I, t, d]) => (
          <div key={t} className="atout"><I size={26} /><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>
      <section className="wrap">
        <div className="entete-produits defile">
          <h2>Produits suivis</h2>
          <Link to="/produits" className="lien">Tout voir</Link>
        </div>
        <Etat><div className="grille">{produits.slice(0, 8).map((p, i) => <Carte key={p.id} p={p} rang={i} />)}</div></Etat>
      </section>
    </>
  );
}
