import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Trophy, TrendingUp, Calculator } from 'lucide-react';
import { usePrix, ar, moisFr } from '../prix.jsx';
import { Etat, IconeProduit } from '../components/commun.jsx';

function Courbe({ points }) {
  if (points.length < 2) return <p className="discret">Historique insuffisant.</p>;
  const prix = points.map((p) => p.prix);
  const min = Math.min(...prix);
  const ecart = Math.max(...prix) - min || 1;
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${(i / (points.length - 1)) * 600},${180 - ((p.prix - min) / ecart) * 160}`).join(' ');
  return (
    <figure>
      <svg viewBox="-5 0 610 200" role="img" aria-label={`Évolution de ${ar(prix[0])} à ${ar(prix.at(-1))}`}><path className="courbe" d={d} pathLength="1" /></svg>
      <figcaption><span>{moisFr(points[0].mois)} : {ar(prix[0])}</span><span>{moisFr(points.at(-1).mois)} : {ar(prix.at(-1))}</span></figcaption>
    </figure>
  );
}

function Detail() {
  const { id } = useParams();
  const p = usePrix().produits.find((x) => x.id === id);
  if (!p) return <p className="etat">Produit introuvable.</p>;
  const min = p.regions[0];
  const max = p.regions.at(-1);
  return (
    <>
      <div className="entete"><IconeProduit id={p.id} size={36} /><div><h1>{p.nom}</h1><p className="discret">{p.unite && `Prix pour 1 ${p.unite} · `}Estimation de {moisFr(p.mois)}</p></div></div>
      <div className="resume">
        <div className="atout"><Trophy /><p>Moins cher · {min.nom}</p><p className="prix">{ar(min.prix)}</p></div>
        <div className="atout"><TrendingUp /><p>Plus cher · {max.nom}</p><p className="prix">{ar(max.prix)}</p></div>
        <div className="atout"><Calculator /><p>Moyenne des marchés</p><p className="prix">{ar(p.moyenne)}</p></div>
      </div>
      <div className="panneau">
        <h2>Par région</h2>
        <ol className="barres">
          {p.regions.map((r, i) => (
            <li key={r.nom}>
              <span>{r.nom}{i === 0 && p.regions.length > 1 && <em> Moins cher</em>}</span>
              <div><i style={{ width: `${(r.prix / max.prix) * 100}%`, animationDelay: `${i * 50}ms` }} /></div>
              <b>{ar(r.prix)}</b>
            </li>
          ))}
        </ol>
      </div>
      <div className="panneau"><h2>Évolution de la moyenne</h2><Courbe points={p.historique} /></div>
    </>
  );
}

export default function Produit() {
  return <section className="wrap"><Link to="/produits" className="lien"><ArrowLeft size={16} /> Produits</Link><Etat><Detail /></Etat></section>;
}
