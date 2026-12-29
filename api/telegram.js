import prix from '../public/data/prix.json' with { type: 'json' };
import pam from '../public/data/pam.json' with { type: 'json' };
import { repondre } from '../lib/bot.js';
import { construireCatalogue } from '../lib/produits.js';

const catalogue = construireCatalogue(prix.produits, pam.produits);
const sourcePam = { nom: 'Programme alimentaire mondial (PAM)', url: pam.url };

export default async function handler(req, res) {
  const secret = process.env.TELEGRAM_SECRET;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (req.method !== 'POST') return res.status(405).end();
  if (!secret || !token || req.headers['x-telegram-bot-api-secret-token'] !== secret) return res.status(401).end();

  const { message } = req.body ?? {};
  if (message?.text) {
    const text = catalogue.length
      ? repondre(message.text, { produits: catalogue, source: prix.source, sourcePam, recupereLe: prix.recupereLe, recupereLePam: pam.recupereLe })
      : 'Les prix ne sont pas encore disponibles. Réessayez plus tard.';
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: message.chat.id, text }),
    });
  }
  res.status(200).end();
}
