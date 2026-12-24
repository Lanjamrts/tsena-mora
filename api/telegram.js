import prix from '../public/data/prix.json' with { type: 'json' };
import { repondre } from '../lib/bot.js';

export default async function handler(req, res) {
  const secret = process.env.TELEGRAM_SECRET;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (req.method !== 'POST') return res.status(405).end();
  if (!secret || !token || req.headers['x-telegram-bot-api-secret-token'] !== secret) return res.status(401).end();

  const { message } = req.body ?? {};
  if (message?.text) {
    const text = prix.produits.length
      ? repondre(message.text, prix)
      : 'Les prix ne sont pas encore disponibles. Réessayez plus tard.';
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: message.chat.id, text }),
    });
  }
  res.status(200).end();
}
