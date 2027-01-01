# FromFromage

PWA de voyage fromager. Le serveur Node livre les fichiers du jeu et le catalogue. Il n’intervient pas pendant la partie.

## Lancer

```bash
npm install
npm start
```

Puis ouvrir `http://127.0.0.1:3000` en portrait.

## Premier livrable

- page portrait installable ;
- carte de France illustrée en image 2D, 19 territoires fromagers ;
- village Three.js chargé depuis des modèles Blender : arrivée, marché, gîte, producteurs, table de dégustation ; chaque territoire a son village régional ;
- fromages Blender avec croûte, couleur et texture, agrandis et tournés au clic, plus petits dans le carnet ;
- catalogue `data/cheeses.json` : 46 AOP et 12 IGP.

Les règles sans écran commencent dans `src/rules/`.

Les fichiers sources Blender sont dans `assets/blender/`. Pour régénérer les GLB :

```bash
blender --background --python tools/blender/build_assets.py
```
