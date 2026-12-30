# Brumelame

Jeu de rôle original en français, qui tourne dans le navigateur sans installation : ouvrez `index.html`.

Pélagie (factrice-harponneuse), Tocsin (cloche de garde) et Virgule (poulpe-scribe) livrent les trois dernières lettres d'un archipel dont la brume efface les noms.

Le nom, le monde, les personnages, les textes, les dessins et la musique sont des créations originales. Le jeu s'inscrit dans le genre du RPG au tour par tour humoristique, mais il n'est affilié à aucune licence existante et n'en reprend aucun élément.

## Jouer

| Action | Commande |
| --- | --- |
| Se déplacer | Flèches, ZQSD, WASD, ou maintenir le clic / le doigt |
| Agir, passer un dialogue | Espace, Entrée ou le bouton affiché |
| Sac | Échap ou bouton « Sac » |
| Combat | Clic, ou touches 1 à 9 |

- **Ligne de temps** : l'ordre des tours est visible, et les ennemis annoncent leur prochain coup.
- **Timbres** : sel, bronze, encre. Frapper une cible déjà timbrée avec un timbre différent l'oblitère (gros dégâts, retard, élan).
- 4 îles, 12 créatures dont 4 boss, talents, timbres rares, une énigme, une quête annexe, 3 difficultés.

La partie est enregistrée dans le navigateur.

## Code

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Héros, techniques, ennemis, objets, difficultés |
| `js/battle.js` | Moteur de combat, sans affichage |
| `js/world.js` | Cartes, dialogues, quêtes |
| `js/art.js` | Dessins vectoriels sur canvas |
| `js/audio.js` | Musique et bruitages synthétisés |
| `js/main.js` | Exploration, interface, mise en scène |

## Tests

```sh
node tests/check.js            # accessibilité des cartes et équilibrage simulé
node tests/e2e.js [captures/]  # les quatre chapitres dans un navigateur (Playwright)
```
