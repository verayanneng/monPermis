# MonPermis — projet scolaire

Portail fictif de démarches administratives, avec un petit backend Node.js/Express
pour simuler certains parcours.

## Lancer le projet

```bash
npm install
npm start
```

Puis ouvrir http://localhost:3000

## Ce que fait (et ne fait pas) le backend

- `POST /api/login` : simule une connexion. Vérifie seulement que les champs
  e-mail et mot de passe sont remplis, **ne les enregistre jamais**, et crée
  un identifiant de session anonyme.
- `GET /api/points/:sessionId` : renvoie un solde de points (0 à 12) tiré au
  sort une fois par session puis conservé.
- `GET /api/permis-resultat/:sessionId` : renvoie un résultat simulé
  (« valide » ou « echec ») tiré au sort une fois par session puis conservé.

Les données de session (aucune donnée personnelle) sont stockées dans
`data/sessions.json`.

## Changements apportés

- **Je veux passer mon permis** : renvoie directement vers un numéro
  WhatsApp du service client (les sous-options « auto-école » et
  « réviser le code » ont été retirées).
- **Je m'inscris au permis** : bouton supprimé.
- **Connaître mon solde de points** : nouvelle page `points.html` affichant
  le nombre de points ; l'option « Commander mon titre définitif » a été
  retirée.
- **Je télécharge mon résultat** : après connexion, affiche une simulation
  de validation ou d'échec sur `resultat.html`.
- **Immatriculation / Carte d'identité / Application France Identité** :
  redirigent vers `indisponible.html`, qui affiche un message d'erreur
  (fonctionnalités à coder ultérieurement).

## ⚠️ Point de sécurité important

Le formulaire de connexion **n'enregistre volontairement pas** l'adresse
e-mail ni le mot de passe saisis. Ce site imite visuellement un portail de
service public ; un formulaire qui capturerait ces informations
constituerait un mécanisme d'hameçonnage (phishing), même dans un cadre
pédagogique. Si l'exercice nécessite de démontrer un stockage de données
utilisateur, on peut par exemple stocker des données non sensibles
(date de connexion, session) — c'est ce qui est fait ici.
