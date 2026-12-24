# Instructions pour l'assistant de code

Projet : Tsena Mora. Interface, commentaires et commits en français.

## Règles
- Jamais de prix inventés dans l'application. Toujours afficher la source et le mois.
- Jamais de secret dans le code ou dans Git.
- Thème unique : #cc9966, #4a1a12, #1e1e1e, blanc. Icônes lucide-react, pas d'emoji.
- Respecter prefers-reduced-motion et le responsive.
- Lancer `npm test` et `npm run build` avant de terminer.

## État actuel
API vérifiée le 24/12/2026 : filtre ISO3 OK, prix en MGA, 115 680 lignes pour Madagascar.
À vérifier : filtre year et paramètre fields.
Les prix sont générés dans public/data/prix.json par `npm run maj:prix` (jamais à la main).
Première tâche : vérifier que cette commande aboutit.

## Suite
1. Signalements de prix par les utilisateurs (site et bot), avec base de données, modération, anti-spam,
   affichés séparément des estimations de la Banque mondiale.
2. Admin sécurisé pour la modération.
3. Version malgache de l'interface.
4. Mode hors ligne (PWA).
