import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Trophy, TrendingUp, Calculator } from 'lucide-react';
import { usePrix, ar, moisAffiche } from '../prix.jsx';
import { regionsFiables } from '../../lib/worldbank.js';
import { regionsFiablesPam } from '../../lib/pam.js';
import { donneeAncienne } from '../../lib/produits.js';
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
  const { catalogue, data, donneesPam } = usePrix();
  const p = catalogue.find((x) => x.id === id);
  if (!p) return <p className="etat">Produit introuvable.</p>;
  const sourcePam = { nom: 'Programme alimentaire mondial (PAM)', url: donneesPam?.url };
  return (
    <>
      <div className="entete"><IconeProduit id={p.id} size={36} /><div><h1>{p.nom}</h1></div></div>
      <BlocSource titre="Relevé observé (PAM)" serie={p.releve} source={sourcePam} recupereLe={donneesPam?.recupereLe} pam />
      <BlocSource titre="Estimation (Banque mondiale)" serie={p.estimation} source={data?.source} recupereLe={data?.recupereLe} />
      {p.estimation && <div className="panneau"><h2>Évolution de l’estimation moyenne</h2><Courbe points={p.estimation.historique} recupereLe={data?.recupereLe} /></div>}
    </>
  );
}

function BlocSource({ titre, serie, source, recupereLe, pam = false }) {
  const regions = serie?.regions ?? [];
  const fiables = pam ? regionsFiablesPam(regions) : regionsFiables(regions);
  const moinsCher = fiables[0];
  const maximum = Math.max(1, ...regions.map((region) => region.prix));
  return (
    <div className="panneau">
      <h2>{titre}</h2>
      {serie ? <>
        <p className="discret">{moisAffiche(serie.mois, recupereLe)} · prix pour 1 {serie.unite?.toLowerCase() || 'unité'}<br />
          Source : {source?.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.nom}</a> : source?.nom}</p>
        {donneeAncienne(serie.mois) && <p className="alerte-donnee" role="alert">Attention : cette donnée date de plus de 6 mois.</p>}
        {fiables.length === 0 && <p className="discret">Aucun classement : aucune région ne compte 3 marchés ou plus.</p>}
        <ol className="barres">
          {regions.map((region, index) => {
            const etiquette = region === moinsCher ? ' Moins cher' : region.marches < 3 ? ' Données limitées' : '';
            return (
              <li key={region.nom}>
                <span>{region.nom}{etiquette && <em>{etiquette}</em>}</span>
                <div><i style={{ width: `${(region.prix / maximum) * 100}%`, animationDelay: `${index * 50}ms` }} /></div>
                <b>{ar(region.prix)} · {region.marches} marché{region.marches > 1 ? 's' : ''}</b>
              </li>
            );
          })}
        </ol>
      </> : <p className="discret">Aucune donnée correspondante n’est disponible pour cette source.</p>}
    </div>
  );
}

export default function Produit() {
  return <section className="wrap"><Link to="/produits" className="lien"><ArrowLeft size={16} /> Produits</Link><Etat><Detail /></Etat></section>;
}
