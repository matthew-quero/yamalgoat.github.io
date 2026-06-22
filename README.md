# Yamal Clicker

Cookie Clicker en vanilla JS, HTML et CSS, thème Lamine Yamal. La monnaie du jeu est le but (⚽).

Le jeu ne fonctionne pas en ouvrant directement `index.html` dans le navigateur, car les modules ES (`import`/`export`) exigent un serveur HTTP. Lance un serveur statique local depuis ce dossier, par exemple avec `npx serve .` ou l'extension Live Server de VS Code, puis ouvre l'URL indiquée (ex: `http://localhost:3000`).

Structure du projet :

- `index.html` : squelette de la page
- `css/style.css` : tous les styles
- `js/main.js` : point d'entrée, boucle de jeu et câblage des événements
- `js/state.js` : état du jeu, sauvegarde et chargement via `localStorage`
- `js/config/` : données ajustables (bâtiments, trophées, upgrades, succès)
- `js/systems/` : logique pure (clic, production, mercato, prestige)
- `js/ui/` : rendu DOM (`render.js`) et formatage des nombres (`format.js`)
- `assets/` : dossier réservé aux sprites définitifs

L'équilibrage se modifie uniquement dans `js/config/` : coût et production de base des bâtiments dans `buildings.js`, seuils et multiplicateurs des trophées dans `trophies.js`, conditions et effets des upgrades dans `upgrades.js`, conditions des succès dans `achievements.js`. Le calcul des multiplicateurs combinés (bâtiments, trophées, upgrades, succès, Ballons d'Or, bonus Mercato) est centralisé dans `js/systems/production.js`.

La partie est sauvegardée automatiquement toutes les 10 secondes et à la fermeture de l'onglet. Le bouton Réinitialiser efface complètement la sauvegarde après confirmation.

Pour les sprites, dépose tes fichiers dans `assets/` et remplace les emojis ⚽ utilisés comme placeholders dans `index.html` (ballon principal et icône Mercato) par des balises `img` pointant vers tes images.
