# Tsena Mora

Comparateur de prix des produits de première nécessité à Madagascar. React (Vite) + fonctions Vercel.

## Démarrer
    npm install
    npm run maj:prix    # À FAIRE EN PREMIER : télécharge les prix (plusieurs minutes possibles)
    npm run dev
    npm test
    npm run build

## Mettre sur Vercel
1. Poussez le dossier sur GitHub.
2. Vercel > Add New > Project, importez le dépôt (framework détecté : Vite).
3. Deploy. Aucune base de données n'est nécessaire.

## Mise à jour automatique
GitHub Actions (`.github/workflows/prix.yml`) relance `maj:prix` chaque jour et enregistre
`public/data/prix.json`. Vercel redéploie alors le site. Dans GitHub : Settings > Actions > General >
Workflow permissions > Read and write permissions. On peut aussi le lancer depuis l'onglet Actions.

## Activer le bot Telegram (gratuit)
1. Dans Telegram, écrivez à @BotFather : /newbot. Il donne le jeton.
2. Dans Vercel, ajoutez TELEGRAM_BOT_TOKEN, TELEGRAM_SECRET (longue suite aléatoire de lettres et chiffres) et VITE_BOT_USERNAME, puis redéployez.
3. Enregistrez le webhook (remplacez les valeurs) :

       curl "https://api.telegram.org/bot<JETON>/setWebhook" -d "url=https://<votre-site>.vercel.app/api/telegram" -d "secret_token=<TELEGRAM_SECRET>"

Ne mettez jamais le jeton dans le code ni dans Git.

## Limites des données
Source : Banque mondiale, Real Time Food Prices. Ce sont des estimations mensuelles, en partie
calculées par un modèle, et elles ne couvrent pas tous les PPN. Lisez ses conditions d'utilisation.
