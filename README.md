# Fastype

Application web pour améliorer sa vitesse et sa précision de frappe au clavier.

**Démo : [fastype.desem.dev](https://fastype.desem.dev)**

![Capture d'écran de Fastype](https://i.imgur.com/eoJLsFD.png)

## Fonctionnalités

- Parcours de 120 leçons et jeux, des deux premières touches aux longs textes, sans compte
- Test de niveau pour trouver sa leçon de départ
- Page « Mes progrès » : vitesse, précision, touches ratées, régularité et records
- Entraînement libre sur des textes de trois niveaux : débutant, intermédiaire, expert
- Clavier ISO à l'écran qui montre la prochaine touche et le doigt à utiliser
- Vitesse (mots par minute), précision et durée à la fin de chaque texte
- Historique des entraînements et graphiques de progression sur 7 et 30 jours
- Connexion par email ou avec Google

La progression du parcours est gardée dans le navigateur (localStorage) et, avec un
compte, envoyée à l'API pour la retrouver sur ses autres appareils. Les résultats de
l'entraînement libre sont liés au compte.

## Technologies

- React 18, TypeScript et Vite
- Redux Toolkit pour l'utilisateur connecté
- styled-components pour les styles
- Firebase Authentication
- Jest et Testing Library

Les textes et les statistiques viennent d'une API séparée :
[RandomTextsAPI](https://github.com/Incisif/RandomTextsAPI) (Express et Firestore
sur Cloud Functions).

## Lancer le projet

```bash
git clone https://github.com/Incisif/fastype.git
cd fastype/fastype
npm install
npm run dev
```

L'API n'accepte que les requêtes venant du site en ligne. En local, l'interface
s'affiche, mais le navigateur bloque le chargement des textes (CORS).

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types et build de production |
| `npm run lint` | ESLint |
| `npm test` | Tests |

## Organisation du code

```
fastype/src
├── api          appels à l'API et jeton d'authentification
├── components   composants d'interface (parcours/ : leçons, jeux et graphiques)
├── features     données et calculs (parcours, entraînement libre, utilisateur)
├── hooks        hooks partagés
├── pages        une page par route
└── router       routes et protection des pages privées
```

## Calcul de la vitesse

Un mot vaut cinq caractères. Seuls les caractères corrects comptent :

```
vitesse = (caractères corrects / 5) / durée en minutes
```
