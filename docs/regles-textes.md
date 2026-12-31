# Règles pour écrire les textes

Deux sortes de textes : ceux de l'**entraînement libre**, choisis par niveau, et ceux du
**parcours**, qui avancent touche par touche. Les longueurs comptent les espaces.

## Règles communes

1. **Tapable sur un clavier AZERTY.** Pas de `œ`, de majuscule accentuée (`É`), de guillemets
   `« »`, d'apostrophe courbe, de tiret long ni de points de suspension en un seul caractère.
   On écrit `"`, `'`, `-` et `...`.
2. **Français sans faute**, accents compris. Un mot qui demande un accent ne s'écrit jamais
   sans : pour un texte sans accents, on choisit d'autres mots.
3. **Une espace, jamais deux**, pas de retour à la ligne, rien au début ni à la fin.
   Une espace avant `:`, `;`, `?` et `!`, aucune avant `.` et `,`.
4. **Un texte original.** On ne recopie ni livre, ni article, ni paroles de chanson.
5. **Des faits vérifiés.** Si le texte affirme une date, un chiffre ou une découverte, on note
   la source dans le champ `sources` du texte.
6. **Pour tout le monde** : rien de violent, de politique ou de publicitaire, et pas de
   personne privée.
7. **Un sens complet.** Le texte raconte une petite scène ou explique une seule idée, et il a
   une fin.

## Entraînement libre

Les textes sont dans le dépôt de l'API, dans `texts/texts.json`. `npm test` contrôle les règles
mesurables, puis `npm run texts` montre ce qui changerait dans la base.

| | Débutant (`easy`) | Intermédiaire (`medium`) | Expert (`hard`) |
|---|---|---|---|
| Ce qu'on travaille | la position des lettres | les phrases de tous les jours | tout le clavier |
| Forme | des mots séparés par des espaces | des phrases | des phrases plus longues |
| Longueur | 250 à 300 | 400 à 500 | 500 à 750 |
| Longueur des mots | 3 à 10 lettres | courants | libres |
| Majuscules | non | oui, au moins 4 | oui, au moins 4 |
| Accents | non | oui, au moins 10 | oui, au moins 10 |
| Ponctuation | non | `.` `,` et au moins un signe parmi `?` `!` `:` `;` | libre |
| Chiffres | non | non | oui, au moins 3 |
| Symboles | non | non, sauf le trait d'union | au moins 2 différents parmi `"` `(` `)` `-` `:` `;` `/` `%` `€` `@` `+` `=` |
| Sujet | un thème par texte : la mer, la cuisine... | une scène ou un souvenir | une histoire vraie, une science, un métier |

- **Débutant** : pas deux fois le même mot dans un texte, et au moins 15 lettres différentes.
- **Intermédiaire** : des phrases de 15 mots en moyenne au maximum.
- **Titre** : 40 caractères au plus, unique, et qui dit le sujet. Pas de « Random 4 ».
- **Quantité visée** : 10 textes au moins par niveau, pour ne pas retomber sur le même.

## Parcours

La règle la plus importante : **une leçon n'utilise que des touches déjà apprises**.

| Chapitre | Touches nouvelles | Objectif (mots/min) | Longueur des phrases |
|---|---|---|---|
| 1. Premiers repères | `f j d k s l q m` et espace | 8 | pas de phrase |
| 2. Premiers mots | `e i g h` | 10 | 50 à 70 |
| 3. Ligne du haut | `r u t y a p z o` | 12 | 50 à 70 |
| 4. Ligne du bas | `v n b , c x w` | 14 | 60 à 70 |
| 5. Accents | `é è à ç ù`, puis `^` et `¨` | 15 | 60 à 70 |
| 6. Phrases | majuscules, `. ' ? ! ; : - ( )` | 18 | 70 à 90 |
| 7. Chiffres et symboles | `0` à `9`, `/ € % @ _ + =` | 18 | 70 à 80 |
| 8. Vitesse | aucune | 25 | 90 à 280 |

- **Leçon de touches** : 20 à 100 caractères. Chaque touche nouvelle revient souvent.
- **Leçon de mots** : 40 à 90 caractères, de vrais mots.
- **Avant le chapitre 5**, on choisit des mots qui n'ont pas d'accent en français.
- **Jeux** : des mots ou des groupes de lettres séparés par une seule espace.

Les tests de `lessons.test.ts` contrôlent déjà les touches apprises, les caractères du
clavier et les objectifs.

## Avant d'ajouter un texte

- [ ] Je l'ai relu à voix haute, puis tapé en entier une fois.
- [ ] La longueur et les caractères suivent le tableau de son niveau.
- [ ] Le titre n'est pas déjà pris.
- [ ] Les faits sont vérifiés.
