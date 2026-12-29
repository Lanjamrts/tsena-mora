import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBasket, Heart, Send } from 'lucide-react';
import { PrixProvider } from './prix.jsx';
import Accueil from './pages/Accueil.jsx';
import Produits from './pages/Produits.jsx';
import Produit from './pages/Produit.jsx';
import Bot from './pages/Bot.jsx';
import Releves from './pages/Releves.jsx';
import './style.css';

const liens = [
  ['/', 'Accueil', Home], ['/produits', 'Produits', ShoppingBasket],
  ['/favoris', 'Favoris', Heart],
];

function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <header className="nav">
        <div className="wrap">
          <Link to="/" className="marque"><img src="/media/logo.webp" alt="" width="54" height="36" loading="lazy" decoding="async" />Tsena Mora</Link>
          <nav aria-label="Navigation principale">
            {liens.map(([to, nom, Icone]) => (
              <NavLink key={to} to={to} end={to === '/'}><Icone size={18} aria-hidden="true" /><span>{nom}</span></NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main key={pathname} className="page">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/produits" element={<Produits />} />
          <Route path="/favoris" element={<Produits favorisSeuls />} />
          <Route path="/produits/:id" element={<Produit />} />
          <Route path="/bot" element={<Bot />} />
          <Route path="/releves" element={<Releves />} />
          <Route path="*" element={<div className="wrap etat"><h1>Page introuvable</h1><Link className="btn" to="/">Accueil</Link></div>} />
        </Routes>
      </main>
      <footer>
        <div className="wrap">
          <img className="footer-logo" src="/media/logo.webp" alt="Tsena Mora" width="108" height="72" loading="lazy" decoding="async" />
          <p>Les prix observés et les estimations sont affichés séparément. Vérifiez le mois indiqué : un prix n’est pas nécessairement celui du jour.<br />
            <strong>Prix observés :</strong> <a href="https://data.humdata.org/dataset/wfp-food-prices-for-madagascar" target="_blank" rel="noreferrer">Programme alimentaire mondial</a>, licence CC BY-IGO.<br />
            <strong>Estimations :</strong> <a href="https://microdata.worldbank.org/index.php/catalog/study/WLD_2021_RTFP_v02_M" target="_blank" rel="noreferrer">Banque mondiale, Real Time Food Prices</a>.</p>
          <Link className="lien lien-bot" to="/bot"><Send size={16} /> Bot Telegram</Link>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><PrixProvider><App /></PrixProvider></BrowserRouter></StrictMode>,
);
