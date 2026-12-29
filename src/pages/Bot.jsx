import { Send, MessageCircle } from 'lucide-react';

// Renseignez VITE_BOT_USERNAME (sans @) dans Vercel pour activer le bouton.
const nom = import.meta.env.VITE_BOT_USERNAME;

export default function Bot() {
  return (
    <section className="wrap etat">
      <MessageCircle size={44} />
      <h1>Les prix sur Telegram</h1>
      <p>Envoyez le nom d’un produit : le bot distingue les relevés observés des estimations et indique leur mois et leur source.</p>
      {nom ? <a className="btn" href={`https://t.me/${nom}`} target="_blank" rel="noreferrer"><Send size={16} /> Ouvrir le bot</a>
        : <p className="discret">Le bot sera bientôt disponible.</p>}
    </section>
  );
}
