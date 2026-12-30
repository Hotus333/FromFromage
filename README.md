# FromFromage

Simulation de vie basée sur la nourriture.

FromFromage est un petit jeu de navigateur : un tour de France des fromages. On choisit un héros, on voyage de cave en cave, on apprend d'où vient chaque fromage, et l'on surveille sa faim et sa fatigue.

## Jouer

Le jeu est un site statique. Aucun compte, aucun serveur de jeu, aucun suivi.

En local, dans ce dossier :

```bash
python3 -m http.server 8080
```

Puis ouvrir [http://localhost:8080](http://localhost:8080).

Sur GitHub Pages, le jeu est prévu pour l'adresse du dépôt, sous le chemin `/FromFromage/`. Tous les fichiers sont appelés avec des chemins relatifs.

## Ce que l'on peut faire

- Choisir Lila, Basile, Noisette ou Pépito, quatre héros humains. Chacun a un talent utile.
- Voyager sur une carte de France aux contours réels, vers huit caves. Les zones coloriées suivent les départements des territoires visités.
- Lire la fiche d'un fromage : lait, pâte, affinage, origine, anecdote.
- Répondre à un quiz. Une erreur permet simplement de réessayer.
- Manger et se reposer. Si une jauge est trop basse, le voyage attend, sans faire perdre la partie.
- Remplir l'album. La partie se sauvegarde toute seule dans le navigateur.
- Recommencer depuis la carte ou l'écran de fin.

## Pour ajouter une région

1. Ajouter la région dans `js/data.js`, avec sa position sur la carte.
2. Ajouter son fromage, sa fiche et trois questions de quiz.
3. Vérifier chaque fait et l'ajouter dans `SOURCES.md`.
4. Lancer `npm test`.

## Sources

Les faits fromagers et leurs sources sont listés dans [SOURCES.md](SOURCES.md).
