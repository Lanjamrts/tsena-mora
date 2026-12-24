import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Trophy, TrendingUp, Calculator } from 'lucide-react';
import { usePrix, ar, moisAffiche } from '../prix.jsx';
import { regionsFiables } from '../../lib/worldbank.js';
import { Etat, IconeProduit } from '../components/commun.jsx';

function Courbe({ points, recupereLe }) {
  if (points.length < 2) return <p className="discret">Historique insuffisant.</p>;
  const prix = points.map((p) => p.prix);
  const min = Math.min(...prix);
  const ecart = Math.max(...prix) - min || 1;
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${(i / (points.length - 1)) * 600},${180 - ((p.prix - min) / ecart) * 160}`).join(' ');
  return (
    <figure>
      <svg viewBox="-5 0 610 200" role="img" aria-label={`Évolution de ${ar(prix[0])} à ${ar(prix.at(-1))}`}><path className="courbe" d={d} pathLength="1" /></svg>
      <figcaption><span>{moisAffiche(points[0].mois, recupereLe)} : {ar(prix[0])}</span><span>{moisAffiche(points.at(-1).mois, recupereLe)} : {ar(prix.at(-1))}</span></figcaption>
    </figure>
  );
}

function Detail() {
  const { id } = useParams();
  const { produits, data } = usePrix();
  const p = produits.find((x) => x.id === id);
  if (!p) return <p className="etat">Produit introuvable.</p>;
  const fiables = regionsFiables(p.regions);
  const min = fiables[0];
  const max = fiables.at(-1);
  const maxBarre = Math.max(...p.regions.map((r) => r.prix));
  return (
    <>
      <div className="entete"><IconeProduit id={p.id} size={36} /><div><h1>{p.nom}</h1><p className="discret">Estimation · {p.unite && `Prix pour 1 ${p.unite} · `}{moisAffiche(p.mois, data?.recupereLe)}<br />Source : {data?.source?.nom}</p></div></div>
      {fiables.length > 0 && <div className="resume">
        <div className="atout"><Trophy /><p>Moins cher · {min.nom}</p><p className="prix">{ar(min.prix)}</p><p className="discret">{min.marches} marchés</p></div>
        {fiables.length > 1 && <div className="atout"><TrendingUp /><p>Plus cher · {max.nom}</p><p className="prix">{ar(max.prix)}</p><p className="discret">{max.marches} marchés</p></div>}
        <div className="atout"><Calculator /><p>Moyenne des marchés</p><p className="prix">{ar(p.moyenne)}</p></div>
      </div>}
      {fiables.length === 0 && <p className="discret">Aucune région ne compte 3 marchés ou plus : aucun classement disponible.</p>}
      <div className="panneau">
        <h2>Par région</h2>
        <ol className="barres">
          {p.regions.map((r, i) => {
            const etiquette = r.marches >= 3 && r === min ? ' Moins cher' : r.marches >= 3 && fiables.length > 1 && r === max ? ' Plus cher' : r.marches < 3 ? ' Données limitées' : '';
            return (
              <li key={r.nom}>
                <span>{r.nom}{etiquette && <em>{etiquette}</em>}</span>
                <div><i style={{ width: `${(r.prix / maxBarre) * 100}%`, animationDelay: `${i * 50}ms` }} /></div>
                <b>{ar(r.prix)} · {r.marches} marché{r.marches > 1 ? 's' : ''}</b>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="panneau"><h2>Évolution de la moyenne</h2><Courbe points={p.historique} recupereLe={data?.recupereLe} /></div>
    </>
  );
}

export default function Produit() {
  return <section className="wrap"><Link to="/produits" className="lien"><ArrowLeft size={16} /> Produits</Link><Etat><Detail /></Etat></section>;
}
