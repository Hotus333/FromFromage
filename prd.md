# FromFromage — PRD

Statut : brouillon de travail, 1er janvier 2027. Le périmètre est la France entière. Le catalogue retenu est celui des fromages AOP et IGP.

## 1. Vision

FromFromage est une simulation de voyage gourmand. Le joueur parcourt la France, région par région, rencontre des producteurs, déguste, et remplit un carnet. Chaque région se termine par un plateau. La France est réussie quand tous les plateaux régionaux ont été servis.

Une phrase : une PWA mobile, hébergée par un serveur Node.js, où l’on voyage sur une carte de France puis dans un diorama Three.js de la région choisie, et où l’on apprend, en amateur, à déguster les fromages AOP et IGP avant de servir le plateau de chaque région.

## 2. Décidé

### Joueur et ton

- Fantasme : voyageur gourmand, région par région, sur toute la France.
- Public : amateurs de fromage, déjà à l’aise avec le vocabulaire.
- Ton : cosy et précis. La pédagogie arrive après la dégustation, jamais avant.
- Langue : français.

### Boucle

Ouvrir la carte de France, choisir une région, explorer un lieu, rencontrer un producteur, déguster, débloquer la découverte, continuer le voyage.

Une session de référence dure 10 à 20 minutes.

### Vie autour du voyage

Un carnet suit les jours et les saisons. Météo, hébergement et fatigue légère existent. Certains fromages ne se fabriquent qu’à certaines saisons, comme le Mont d’Or. Il n’y a pas de game over.

La cave garde les fromages déjà fabriqués. La saison décide de ce qui est mis en fabrication.

### Dégustation

Le joueur observe, sent, goûte, puis note la croûte, la pâte, le stade et l’accord. La fiche du producteur se révèle seulement après la note.

Un fromage nommé compte pour une découverte. Les stades d’affinage sont des notes dans sa fiche. Un Comté jeune et un Comté vieux restent le même fromage.

### Carte

Le joueur voit d’abord la carte de France. Il choisit une région, puis entre dans le diorama 3D de cette région. On ne marche pas dans un monde continu.

Les régions de jeu sont des territoires fromagers. Ce ne sont pas les régions administratives.

La liste est tranchée : 19 territoires, 58 fromages, chaque fromage dans un seul territoire. Les territoires sont : Normandie, Thiérache, Brie, Bourgogne, Vosges, Jura, Savoie, Dauphiné, Lyonnais, Auvergne, Aubrac, Causses, Cévennes, Pyrénées, Provence, Corse, Berry, Touraine, Poitou. Le rattachement complet de chaque fromage est dans `cheese-territories.md`.

### Fin

Chaque région a son plateau. Le plateau s’ouvre quand chaque fromage AOP ou IGP de cette région a une note complète dans le carnet. La France est réussie quand les plateaux régionaux ont tous été servis.

### Sauvegarde

La partie est solo. Le carnet reste sur le téléphone. Pas de compte.

### Catalogue

Le catalogue contient les fromages sous signe officiel, et eux seuls :

- 46 fromages AOP ;
- 12 fromages IGP.

Total : 58 fromages. Ce choix remplace l’idée de 100 à 120 fromages principaux. Les beurres AOP et les crèmes AOP ou IGP sont hors catalogue.

Sources de référence : chiffres clés CNAOL / INAO 2025, publiés en septembre 2026. La liste nominative sera recopiée depuis le registre INAO dans `data/cheeses.json`, fromage par fromage, sans reconstruction de mémoire.

Les IGP retenus d’après cette source sont : Brillat-Savarin, Cancoillotte, Emmental de Savoie, Emmental français Est-Central, Gruyère, Raclette de Savoie, Saint-Marcellin, Soumaintrain, Tomme de Savoie, Tomme des Pyrénées, Tome fraîche de l’Aubrac, Pérail.

Le Gruyère du catalogue est l’IGP française, pas le fromage suisse.

Le Mothais sur feuille reste hors du catalogue des 58.

Le Berry reste un exemple de profondeur de dégustation : Crottin de Chavignol, Valençay, Pouligny-Saint-Pierre. Levroux n’est pas une AOP séparée. Selles-sur-Cher et Sainte-Maure de Touraine entrent dans le catalogue national, puisqu’ils sont AOP.

Les légendes, comme celle de Napoléon pour le Valençay, sont racontées comme des légendes.

Hors jeu : la gestion de boutique, le multijoueur, un compte, le paiement, les fromages sans AOP ni IGP.

### Écran et rendu

- Téléphone, portrait, PWA installable depuis le navigateur.
- Carte de France, puis diorama régional.
- Paysage et personnages stylisés. Fromage beaucoup plus détaillé : silhouette, croûte, pâte.
- Three.js pour le rendu.
- JavaScript. Le serveur d’hébergement est en Node.js.

### Rôle de Qwen

Qwen 3.5, en local, sert à préparer les textes et à relire des captures. Le téléphone du joueur ne l’appelle pas. Les faits d’appellation restent relus à la main, à partir du registre INAO.

## 3. Règle de catalogue

Chaque fiche de fromage porte au minimum :

- le nom officiel ;
- AOP ou IGP ;
- la région de jeu ;
- le lieu de dégustation ;
- le lait : vache, chèvre, brebis, ou mixte quand le cahier des charges le prévoit ;
- la silhouette à rendre lisible en 3D ;
- la saison de fabrication, ou « toute l’année » si la cave et l’affinage le permettent ;
- un accord, révélé après la dégustation.

Deux fromages qui se ressemblent doivent se distinguer sans texte quand leur forme officielle diffère. Exemple : Valençay, pyramide tronquée cendrée ; Pouligny-Saint-Pierre, pyramide haute sans cendre ; Crottin de Chavignol, petit cylindre.

## 4. Hypothèses à confirmer

1. La carte de France est le hub. Chaque territoire a un lieu d’arrivée, un marché et un gîte.
2. La fatigue ferme les trajets longs jusqu’au lendemain. Le gîte remet la fatigue à zéro.
3. Le serveur Node livre la PWA et le catalogue. Le téléphone fait le rendu, le carnet, les saisons et les règles des plateaux.
4. Les règles de jeu sont en JavaScript sans dépendance au navigateur, pour pouvoir les lancer sous Node.
5. Cible d’affichage : stable sur un téléphone milieu de gamme, une seule scène Three.js chargée à la fois.

## 5. Architecture prévue

- `server/` : serveur Node qui sert la PWA et le catalogue.
- `public/` : page portrait, manifeste PWA, carte de France, dioramas Three.js.
- `data/cheeses.json` : les 58 fromages, les régions, les lieux, le calendrier.
- `src/rules/` : carnet, saisons, fatigue, plateaux. Modules sans DOM.

Le premier livrable de code, après validation de ce PRD : le serveur Node sert une page portrait, la carte de France, un diorama régional encore vide, et le JSON du catalogue.

## 6. Réussite

- Une partie permet d’ouvrir une région, de déguster, et de servir son plateau, sans fiche lue avant la dégustation.
- Le catalogue jouable contient les 46 AOP et les 12 IGP, chacun rattaché à une région.
- Un amateur reconnaît un fromage à sa silhouette avant de lire son nom.
- La PWA s’installe et se joue en portrait.
- Le serveur Node sert le jeu tel quel.

## 7. À trancher ensemble

Le périmètre France, le catalogue AOP et IGP, la carte en deux temps, les territoires fromagers, la liste des 19 territoires et la règle des plateaux sont tranchés. Restent les hypothèses de la section 4.
