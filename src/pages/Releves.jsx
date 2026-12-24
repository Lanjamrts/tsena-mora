import { useEffect, useState } from 'react';
import { ar, moisFr } from '../prix.jsx';

const ancien = (mois) => Date.now() - new Date(`${mois}-01T12:00:00`).getTime() > 183 * 24 * 3600 * 1000;
const marches = (n) => `${n} marché${n > 1 ? 's' : ''}`;

export default function Releves() {
  const [data, setData] = useState(undefined);
  const [selection, setSelection] = useState('');
  useEffect(() => {
    fetch('/data/pam.json').then((r) => r.json()).then((d) => {
      setData(d);
      setSelection(d.produits?.[0]?.id ?? '');
    }).catch(() => setData(null));
  }, []);

  return (
    <section className="wrap">
      <h1>Prix relevés par le PAM</h1>
      {data === undefined && <p role="status">Chargement…</p>}
      {data === null && <p>Aucun relevé disponible pour le moment.</p>}
      {data && (() => {
        const produit = data.produits.find((p) => p.id === selection) ?? data.produits[0];
        if (!produit) return <p>Aucun relevé disponible pour le moment.</p>;
        const fiables = [...produit.regions].filter((r) => r.marches >= 3).sort((a, b) => a.prix - b.prix);
        const moinsCher = fiables[0];
        const maximum = Math.max(...produit.regions.map((r) => r.prix));
        return <>
          <p className="discret">Prix de détail observés ou agrégés depuis des observations. Source : <a href={data.url} target="_blank" rel="noreferrer">Programme alimentaire mondial</a> (CC BY-IGO), récupération du {new Date(data.recupereLe).toLocaleDateString('fr-FR')}.</p>
          <div className="entete" style={{ flexWrap: 'wrap' }} role="group" aria-label="Choisir un produit">
            {data.produits.map((p) => (
              <button key={p.id} type="button" className="btn" aria-pressed={p.id === produit.id} onClick={() => setSelection(p.id)} style={p.id === produit.id ? undefined : { background: 'var(--creme)', color: 'var(--brun)' }}>
                {p.nom}
              </button>
            ))}
          </div>
          <div className="panneau">
            <h2>{produit.nom} · 1 {produit.unite.toLowerCase()}</h2>
            <p className="discret">Mois de l’enquête : {moisFr(produit.mois)}</p>
            {ancien(produit.mois) && <p role="alert" style={{ color: 'var(--brun)', fontWeight: 700, marginTop: '.5rem' }}>Attention : ce relevé date de plus de 6 mois.</p>}
            {!moinsCher && <p className="discret" style={{ marginTop: '.5rem' }}>données limitées</p>}
            <ol className="barres" style={{ marginTop: '1rem' }}>
              {produit.regions.map((r, i) => (
                <li key={r.nom}>
                  <span>{r.nom}{r === moinsCher && <em> Moins cher</em>}</span>
                  <div><i style={{ width: `${maximum ? (r.prix / maximum) * 100 : 0}%`, animationDelay: `${i * 50}ms` }} /></div>
                  <b>{ar(r.prix)} · {marches(r.marches)}</b>
                </li>
              ))}
            </ol>
          </div>
        </>;
      })()}
    </section>
  );
}
