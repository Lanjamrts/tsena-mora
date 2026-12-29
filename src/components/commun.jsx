import { Link } from 'react-router-dom';
import { Heart, Wheat, Candy, Droplet, Bean, Carrot, Beef, Package, ArrowRight, RefreshCw, TriangleAlert, Loader2 } from 'lucide-react';
import { usePrix, ar, moisFr, moisAffiche } from '../prix.jsx';
import { regionsFiables } from '../../lib/worldbank.js';
import { lienVersReleves, regionLaMoinsCherePam, regionsFiablesPam } from '../../lib/pam.js';
import { donneeAncienne } from '../../lib/produits.js';

const ICONES = [[/rice|wheat|maize|flour/, Wheat], [/sugar/, Candy], [/oil/, Droplet], [/bean/, Bean], [/cassava|potato|onion|tomato/, Carrot], [/meat/, Beef]];
export function IconeProduit({ id, size = 28 }) {
  const Icone = ICONES.find(([r]) => r.test(id))?.[1] ?? Package;
  return <span className="icone"><Icone size={size} strokeWidth={1.7} aria-hidden="true" /></span>;
}

export function Carte({ p, rang = 0 }) {
  const { favoris, basculer, data } = usePrix();
  const actif = favoris.includes(p.id);
  const fiables = regionsFiables(p.regions);
  const affiche = fiables[0] ?? p.regions[0];
  return (
    <article className="carte apparait" style={{ animationDelay: `${Math.min(rang, 8) * 60}ms` }}>
      <button className={`coeur${actif ? ' actif' : ''}`} onClick={() => basculer(p.id)} aria-pressed={actif} aria-label={`Favori : ${p.nom}`}>
        <Heart size={18} fill={actif ? 'currentColor' : 'none'} />
      </button>
      <IconeProduit id={p.id} />
      <h3>{p.nom}{p.unite && <small> · 1 {p.unite}</small>}</h3>
      <p className="prix">{ar(affiche.prix)}</p>
      <p className="discret">
        Estimation · {moisAffiche(p.mois, data?.recupereLe)}<br />
        {fiables.length ? `Moins cher : ${affiche.nom}` : `Données limitées · ${affiche.nom}`} · {affiche.marches} marché{affiche.marches > 1 ? 's' : ''}<br />
        {data?.source?.nom}
      </p>
      <Link to={`/produits/${p.id}`} className="lien">Comparer <ArrowRight size={16} /></Link>
    </article>
  );
}

function ResumeSource({ titre, serie, source, moisRecuperation, pam = false }) {
  const fiables = pam ? regionsFiablesPam(serie?.regions) : regionsFiables(serie?.regions);
  const premier = fiables[0] ?? serie?.regions?.[0];
  return (
    <div className="source-prix">
      <h4>{titre}</h4>
      {serie ? <>
        {premier && <p className="prix">{ar(premier.prix)}</p>}
        <p className="discret">{fiables.length ? `Moins cher : ${premier.nom}` : `Prix disponible : ${premier?.nom ?? 'non indiqué'}`}<br />
          {fiables.length ? `${premier.marches} marchés classés` : 'Aucun classement : moins de 3 marchés par région'}<br />
          {moisAffiche(serie.mois, moisRecuperation)} · 1 {serie.unite?.toLowerCase() || 'unité'}<br />
          {source?.nom}
        </p>
        {donneeAncienne(serie.mois) && <p className="alerte-donnee">Donnée datant de plus de 6 mois.</p>}
      </> : <p className="discret">Aucune donnée correspondante dans cette source.</p>}
    </div>
  );
}

export function CarteCatalogue({ p, rang = 0 }) {
  const { favoris, basculer, data, donneesPam } = usePrix();
  const actif = favoris.includes(p.id);
  const sourcePam = { nom: 'Programme alimentaire mondial (PAM)' };
  return (
    <article className="carte apparait" style={{ animationDelay: `${Math.min(rang, 8) * 60}ms` }}>
      <button className={`coeur${actif ? ' actif' : ''}`} onClick={() => basculer(p.id)} aria-pressed={actif} aria-label={`Favori : ${p.nom}`}>
        <Heart size={18} fill={actif ? 'currentColor' : 'none'} />
      </button>
      <IconeProduit id={p.id} />
      <h3>{p.nom}{p.unite && <small> · 1 {p.unite}</small>}</h3>
      <div className="sources-prix">
        <ResumeSource titre="Relevé observé (PAM)" serie={p.releve} source={sourcePam} moisRecuperation={donneesPam?.recupereLe} pam />
        <ResumeSource titre="Estimation (Banque mondiale)" serie={p.estimation} source={data?.source} moisRecuperation={data?.recupereLe} />
      </div>
      <Link to={`/produits/${p.id}`} className="lien">Comparer <ArrowRight size={16} /></Link>
    </article>
  );
}

// Affiche le chargement ou l'erreur ; sinon le contenu.
export function Etat({ children }) {
  const { chargement, erreur, data, pam, chargerTout } = usePrix();
  if (chargement && pam.chargement) return <div className="etat" role="status"><Loader2 className="tourne" size={34} /><p>Chargement des prix…</p></div>;
  if (!data && !pam.data) return (
    <div className="etat" role="alert">
      <TriangleAlert size={34} /><p>{[erreur, pam.erreur].filter(Boolean).join(' ')}</p>
      <button className="btn" onClick={chargerTout}><RefreshCw size={16} /> Réessayer</button>
    </div>
  );
  return children;
}

// Carte dédiée aux relevés WFP
export function CartePam({ p, rang = 0 }) {
  const fiables = regionsFiablesPam(p.regions);
  const affiche = regionLaMoinsCherePam(p.regions);
  return (
    <article className="carte apparait" style={{ animationDelay: `${Math.min(rang, 8) * 60}ms` }}>
      <IconeProduit id={p.id} />
      <h3>{p.nom}{p.unite && <small> · 1 {p.unite.toLowerCase()}</small>}</h3>
      {affiche && <><p className="prix">{ar(affiche.prix)}</p><p className="discret">
        Relevé observé · {moisFr(p.mois)}<br />
        {fiables.length ? `Moins cher : ${affiche.nom}` : 'données limitées'} · {affiche.marches} marché{affiche.marches > 1 ? 's' : ''}
      </p></>}
      <Link to={lienVersReleves(p.id)} className="lien">Voir les régions <ArrowRight size={16} /></Link>
    </article>
  );
}
