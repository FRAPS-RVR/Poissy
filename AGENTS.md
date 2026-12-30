# Poissy : règles pour Codex

Appli perso de sport pour iPhone, en un seul fichier : `index.html` (branche `main`, servie par GitHub Pages). Ce dépôt est PUBLIC.
Réponds en français, court et direct, sans jargon. Évite de faire cliquer ou choisir pour rien.

## À chaque demande
1. `git fetch origin main`, puis pars toujours de `origin/main`.
2. Ne lis pas `index.html` en entier (images et police en base64). Cherche la fonction, lis l'extrait.
3. Fais la modification la plus petite possible. Augmente `<meta name="version">` (14 chiffres, toujours plus grand).
4. Lance `NODE_PATH=$(npm root -g) node verifier.js`. Tout doit être bon. Ne retire jamais un contrôle pour faire passer le test. Ajoute un contrôle si tu ajoutes un écran.
5. Regarde les images produites (390 et 320 px) : rien ne se chevauche, rien n'est coupé. Montre-les.
6. Demande « Je mets en ligne ? » et attends un oui clair. Une demande de modification n'est pas un oui.
7. Après le oui : un seul commit sur `main`, sans force. Attends une à deux minutes, puis vérifie que la page servie porte la nouvelle version. Dis de fermer et rouvrir l'appli, deux fois si besoin.
8. Si un droit manque ou si un test échoue, dis-le simplement. Ne contourne rien.

## À ne jamais faire
- Mettre dans le dépôt une clé, un jeton, un lien privé, une photo du propriétaire, ou ses vraies données (poids, sommeil, séances).
- Appeler le vrai serveur pendant un test. `verifier.js` utilise des données inventées.
- Changer une carte gagnée : elle est à vie. Ne touche ni à l'ordre d'`ALBUM` et de `PIECES`, ni à la graine 2265, ni aux clés du téléphone (`localStorage`).
- Toucher au calcul des « Points faibles ».
- Inventer une donnée. Absente, elle s'affiche comme absente.
- Ajouter un son, ou une saisie des crans des machines (vraie photo seulement).
- Partager quoi que ce soit avec l'autre appli, OL Academy.
- Modifier le logo du club. Supprimer le dépôt `poissy-2`, qui contient les dessins du bonhomme.

## Style
- Paris Saint-Germain, « nuit de match » : bleu nuit, un seul accent rouge, titres très gros, panneaux à plat.
- Pas de look « fait par une IA » : ni décor 3D, ni lueur, ni dégradé décoratif, ni phrase toute faite.
- Couleurs vives réservées aux cartes et aux boosters.
- Photos : de vraies photos libres de droits, cadrées sur le sujet, auteur et licence cités dans les crédits de l'écran « Fonds ». Format `photo-nom.webp`, 720 x 1367, sujet en haut, fondu vers #060A17 en bas, moins de 170 Ko.
- Une photo remplacée doit changer de nom : le téléphone garde l'ancienne en mémoire.

## Repères dans le code
- Écrans : `home`, `week`, `loads`, `cards`, `sante`, `repas`, `shape`. Séance : `seance`, `start`, `bilan`.
- Photos : `DECORS`, `decorDe`, `fondDe`, `photoSeance`. Séance du jour ou repos : `seanceJour`.
- Le serveur (Google Apps Script) n'est pas dans ce dépôt. S'il faut le changer, dis-le.
