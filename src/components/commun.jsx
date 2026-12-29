import { Link } from 'react-router-dom';
import { Heart, Wheat, Candy, Droplet, Bean, Carrot, Beef, Package, ArrowRight, RefreshCw, TriangleAlert, Loader2, MapPin } from 'lucide-react';
import { usePrix, ar, moisAffiche } from '../prix.jsx';
import { regionsFiables } from '../../lib/worldbank.js';
import { regionsFiablesPam } from '../../lib/pam.js';
import { donneeAncienne, prixDansRegion } from '../../lib/produits.js';

const ICONES = [[/rice|wheat|maize|flour/, Wheat], [/sugar/, Candy], [/oil/, Droplet], [/bean/, Bean], [/cassava|potato|onion|tomato/, Carrot], [/meat/, Beef]];
export function IconeProduit({ id, size = 28 }) {
  const Icone = ICONES.find(([r]) => r.test(id))?.[1] ?? Package;
  return <span className="icone"><Icone size={size} strokeWidth={1.7} aria-hidden="true" /></span>;
}

function ResumeSource({ titre, serie, source, moisRecuperation, regionLocale, pam = false, masquerAnciennes = false }) {
  if (!serie) return null;
  if (masquerAnciennes && donneeAncienne(serie.mois)) return null;
  const fiables = pam ? regionsFiablesPam(serie?.regions) : regionsFiables(serie?.regions);
  const premier = fiables[0] ?? serie?.regions?.[0];
  const local = prixDansRegion(serie, regionLocale);
  const ancien = donneeAncienne(serie.mois);
  const vedette = local ?? premier;
  const limite = Boolean(vedette) && vedette.marches < 3;
  const marches = vedette ? vedette.marches : 0;
  return (
    <div className="source-prix">
      <h4>{titre}</h4>
      {regionLocale ? (
        <>
          <p className="discret">Prix à {regionLocale}</p>
          {local ? (
            <>
              <p className="prix">{ar(local.prix)}</p>
              {local.nom === premier.nom && premier && premier.marches >= 3 && <p className="discret">C'est la région la moins chère.</p>}
              {premier && premier.nom !== local.nom && <p className="moins-cher">Moins cher : {premier.nom}, {ar(premier.prix)}</p>}
              {limite && <p className="discret limite">Données limitées.</p>}
            </>
          ) : (
            <>
              <p className="discret">Pas de donnée pour {regionLocale} dans cette source.</p>
              {premier && <p className="moins-cher">Moins cher : {premier.nom}, {ar(premier.prix)}</p>}
            </>
          )}
        </>
      ) : premier ? (
        <>
          <p className="discret">Moins cher : {premier.nom}</p>
          <p className="prix">{ar(premier.prix)}</p>
          {limite && <p className="discret limite">Données limitées.</p>}
        </>
      ) : (
        <p className="discret">Aucune donnée régionale.</p>
      )}
      <p className="discret source-ligne">{moisAffiche(serie.mois, moisRecuperation)} · {marches} marché{marches > 1 ? 's' : ''}</p>
      {ancien && <p className="alerte-donnee" role="alert">Donnée datant de plus de 6 mois.</p>}
      <p className="discret">{source?.nom}</p>
    </div>
  );
}

export function SelecteurRegion({ sombre = false }) {
  const { regions, regionLocale, changerRegion } = usePrix();
  return (
    <div className={`selecteur-region${sombre ? ' sombre' : ''}`}>
      <label htmlFor="region-locale"><MapPin size={18} aria-hidden="true" /> Ma région</label>
      <select id="region-locale" value={regionLocale} onChange={(event) => changerRegion(event.target.value)}>
        <option value="">Choisir une région</option>
        {regions.map((region) => <option key={region} value={region}>{region}</option>)}
      </select>
    </div>
  );
}

export function CarteCatalogue({ p, rang = 0, masquerAnciennes = false }) {
  const { favoris, basculer, data, donneesPam, regionLocale } = usePrix();
  const actif = favoris.includes(p.id);
  const sourcePam = { nom: 'Programme alimentaire mondial', url: donneesPam?.url };
  return (
    <article className="carte apparait" style={{ animationDelay: `${Math.min(rang, 8) * 60}ms` }}>
      <button className={`coeur${actif ? ' actif' : ''}`} onClick={() => basculer(p.id)} aria-pressed={actif} aria-label={`Favori : ${p.nom}`}>
        <Heart size={18} fill={actif ? 'currentColor' : 'none'} />
      </button>
      <IconeProduit id={p.id} />
      <h3>{p.nom}{p.unite && <small> · 1 {p.unite}</small>}</h3>
      <div className="sources-prix">
        <ResumeSource titre="Relevé observé" serie={p.releve} source={sourcePam} moisRecuperation={donneesPam?.recupereLe} regionLocale={regionLocale} pam masquerAnciennes={masquerAnciennes} />
        <ResumeSource titre="Estimation (Banque mondiale)" serie={p.estimation} source={data?.source} moisRecuperation={data?.recupereLe} regionLocale={regionLocale} masquerAnciennes={masquerAnciennes} />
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
