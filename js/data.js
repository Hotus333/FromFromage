/* Données du jeu FromFromage.
 * Pour ajouter une région : copier un bloc dans REGIONS, puis un fromage
 * dans CHEESES avec le même regionId. Les faits doivent rester vérifiables
 * (voir SOURCES.md). Ne pas inventer de durée d'affinage ni de type de lait.
 */
(function (root) {
  "use strict";

  var HEROES = [
    {
      id: "lila",
      name: "Lila",
      species: "souris",
      title: "La gourmande",
      blurb: "Lila adore les pique-niques. Quand elle mange, sa faim remonte davantage.",
      trait: "Les repas rendent plus de faim.",
      color: "#f4a7c3",
      accent: "#e36b96"
    },
    {
      id: "basile",
      name: "Basile",
      species: "renard",
      title: "Le marcheur",
      blurb: "Basile connaît les chemins. Voyager le fatigue moins que les autres.",
      trait: "Les voyages coûtent moins de fatigue.",
      color: "#f0a15a",
      accent: "#d4782e"
    },
    {
      id: "noisette",
      name: "Noisette",
      species: "chouette",
      title: "La curieuse",
      blurb: "Noisette lit chaque fiche avec soin. Dans une cave, elle se fatigue moins et peut demander un indice.",
      trait: "Les visites de cave fatiguent moins, et un indice aide au quiz.",
      color: "#c4b5e0",
      accent: "#7d6bb3"
    },
    {
      id: "pepito",
      name: "Pépito",
      species: "hérisson",
      title: "Le douillet",
      blurb: "Pépito récupère vite dès qu'il se repose. Une sieste lui rend beaucoup d'énergie.",
      trait: "Le repos rend plus de fatigue.",
      color: "#d7b48a",
      accent: "#a67c52"
    }
  ];

  var REGIONS = [
    {
      id: "normandie",
      name: "Normandie",
      mapLabel: "Normandie",
      cellar: "Cave du bocage",
      x: 235.2,
      y: 195.7,
      labelDx: -12,
      labelDy: 20,
      labelAnchor: "end",
      landscape: "prairies et pommiers"
    },
    {
      id: "touraine",
      name: "Touraine",
      mapLabel: "Touraine",
      cellar: "Cave des bords de Loire",
      x: 256.0,
      y: 298.9,
      labelDx: -12,
      labelDy: 18,
      labelAnchor: "end",
      landscape: "bords de Loire"
    },
    {
      id: "brie",
      name: "Brie",
      mapLabel: "Brie",
      cellar: "Cave de la Brie",
      x: 346.0,
      y: 191.6,
      labelDx: 12,
      labelDy: -8,
      labelAnchor: "start",
      landscape: "plateaux et villages"
    },
    {
      id: "vosges",
      name: "Massif vosgien",
      mapLabel: "Vosges",
      cellar: "Cave des Vosges",
      x: 515.6,
      y: 245.0,
      labelDx: 14,
      labelDy: 4,
      labelAnchor: "start",
      landscape: "forêts et sources"
    },
    {
      id: "jura",
      name: "Massif du Jura",
      mapLabel: "Jura",
      cellar: "Cave des fruitières",
      x: 458.7,
      y: 314.5,
      labelDx: 14,
      labelDy: 4,
      labelAnchor: "start",
      landscape: "plateaux et prairies"
    },
    {
      id: "savoie",
      name: "Savoie",
      mapLabel: "Savoie",
      cellar: "Cave des alpages",
      x: 483.4,
      y: 370.2,
      labelDx: 14,
      labelDy: 4,
      labelAnchor: "start",
      landscape: "montagnes et alpages"
    },
    {
      id: "aveyron",
      name: "Roquefort-sur-Soulzon",
      mapLabel: "Roquefort",
      cellar: "Cave des fleurines",
      x: 350.3,
      y: 480.3,
      labelDy: 22,
      landscape: "causses et éboulis"
    },
    {
      id: "corse",
      name: "Corse",
      mapLabel: "Corse",
      cellar: "Cave de l'île",
      x: 591.7,
      y: 586.4,
      labelDy: 24,
      landscape: "maquis et montagnes"
    }
  ];

  var CHEESES = [
    {
      id: "camembert",
      regionId: "normandie",
      name: "Camembert de Normandie",
      milk: "Lait cru de vache",
      paste: "Pâte molle à croûte fleurie",
      ageing: "Au moins 21 jours avant la livraison aux clients",
      origin: "Normandie : Orne, Calvados, Manche et une frange de l'Eure",
      anecdote: "Le fromage tire son nom du village de Camembert, dans l'Orne. Le mot « camembert » est devenu courant, mais seul le Camembert de Normandie bénéficie de l'appellation d'origine.",
      shape: "round",
      rind: "#f7f1e4",
      pasteColor: "#f3e2b0",
      quiz: [
        {
          q: "Avec quel lait fabrique-t-on le Camembert de Normandie ?",
          choices: ["Lait cru de vache", "Lait de chèvre", "Lait de brebis"],
          answer: 0,
          hint: "C'est un lait de vache, et il n'est pas chauffé comme un lait pasteurisé."
        },
        {
          q: "Quel type de pâte a le Camembert de Normandie ?",
          choices: ["Pâte pressée cuite", "Pâte molle à croûte fleurie", "Pâte persillée"],
          answer: 1,
          hint: "Sa croûte est blanche et fleurie."
        },
        {
          q: "Quand le Camembert de Normandie peut-il être livré aux clients ?",
          choices: ["Dès le lendemain", "Après au moins 21 jours", "Seulement après 4 mois"],
          answer: 1,
          hint: "Il faut compter au moins trois semaines."
        }
      ]
    },
    {
      id: "sainte-maure",
      regionId: "touraine",
      name: "Sainte-Maure de Touraine",
      milk: "Lait entier et cru de chèvre",
      paste: "Pâte molle",
      ageing: "Au moins 10 jours",
      origin: "Touraine, en Centre-Val de Loire, autour de l'Indre-et-Loire",
      anecdote: "Une paille de céréale traverse le fromage. Elle servait à consolider une pâte trop fragile. Aujourd'hui, chaque paille porte le nom de l'appellation.",
      shape: "log",
      rind: "#6d7c86",
      pasteColor: "#fffdf8",
      quiz: [
        {
          q: "Quel lait sert au Sainte-Maure de Touraine ?",
          choices: ["Lait de vache", "Lait entier et cru de chèvre", "Petit-lait de brebis"],
          answer: 1,
          hint: "C'est un fromage de chèvre, au lait cru."
        },
        {
          q: "Qu'est-ce qui traverse le Sainte-Maure de Touraine ?",
          choices: ["Une paille de céréale", "Une feuille de châtaignier", "Un ruban de bois"],
          answer: 0,
          hint: "Elle aidait autrefois à tenir le fromage."
        },
        {
          q: "Quelle est la durée minimale d'affinage ?",
          choices: ["2 jours", "10 jours", "90 jours"],
          answer: 1,
          hint: "Un peu plus d'une semaine."
        }
      ]
    },
    {
      id: "brie",
      regionId: "brie",
      name: "Brie de Meaux",
      milk: "Lait cru de vache",
      paste: "Pâte molle à croûte fleurie",
      ageing: "Au moins 4 semaines",
      origin: "Seine-et-Marne et une partie de l'Aube, du Loiret, de la Marne, de la Haute-Marne et de la Meuse",
      anecdote: "Le Brie de Meaux est un grand fromage, d'environ 36 à 37 cm. On le moule encore à la main, avec une pelle à brie.",
      shape: "wheel",
      rind: "#f4efe4",
      pasteColor: "#f6e7b8",
      quiz: [
        {
          q: "Quel lait utilise-t-on pour le Brie de Meaux ?",
          choices: ["Lait cru de vache", "Lait de brebis", "Lait de chèvre"],
          answer: 0,
          hint: "Comme le Camembert de Normandie, c'est un lait de vache non pasteurisé pour l'appellation."
        },
        {
          q: "Quelle est la durée minimale d'affinage du Brie de Meaux ?",
          choices: ["4 jours", "4 semaines", "4 mois"],
          answer: 1,
          hint: "Ce n'est ni quelques jours, ni plusieurs mois."
        },
        {
          q: "Comment est souvent présenté le Brie de Meaux ?",
          choices: ["En toutes petites billes", "En portions taillées en pointe", "Uniquement râpé"],
          answer: 1,
          hint: "On coupe le grand cylindre du centre vers le bord."
        }
      ]
    },
    {
      id: "munster",
      regionId: "vosges",
      name: "Munster",
      milk: "Lait de vache",
      paste: "Pâte molle à croûte lavée",
      ageing: "Au moins 21 jours pour le Munster (14 jours pour le Petit-Munster)",
      origin: "Massif vosgien, en Alsace et en Lorraine notamment",
      anecdote: "Le fromage a deux noms : Munster, du côté de l'Alsace, et Géromé, dans le patois lorrain autour de Gérardmer. Pendant l'affinage, on lave régulièrement la croûte.",
      shape: "round",
      rind: "#e0893a",
      pasteColor: "#f6e7c1",
      quiz: [
        {
          q: "Quel lait sert à fabriquer le Munster ?",
          choices: ["Lait de vache", "Lait de brebis Lacaune", "Uniquement du petit-lait"],
          answer: 0,
          hint: "Ce n'est ni un fromage de brebis, ni un fromage de lactosérum."
        },
        {
          q: "Quel type de croûte a le Munster ?",
          choices: ["Croûte lavée", "Croûte persillée", "Pas de croûte"],
          answer: 0,
          hint: "On le lave pendant l'affinage, et la croûte devient orangée."
        },
        {
          q: "Quel est l'autre nom du Munster, côté lorrain ?",
          choices: ["Géromé", "Reblochon", "Cantal"],
          answer: 0,
          hint: "Ce nom vient du patois autour de Gérardmer."
        }
      ]
    },
    {
      id: "comte",
      regionId: "jura",
      name: "Comté",
      milk: "Lait cru de vache",
      paste: "Pâte pressée cuite",
      ageing: "Au moins 4 mois",
      origin: "Massif du Jura : Doubs, Jura, est de l'Ain, et quelques communes voisines",
      anecdote: "Les fromageries de village s'appellent des fruitières : le lait, « fruit » du travail, y est mis en commun. Une meule pèse en moyenne environ 40 kg.",
      shape: "wheel",
      rind: "#c9843a",
      pasteColor: "#f0d48a",
      quiz: [
        {
          q: "Quel type de pâte a le Comté ?",
          choices: ["Pâte molle", "Pâte pressée cuite", "Pâte fraîche"],
          answer: 1,
          hint: "C'est une grande meule, pas un fromage frais."
        },
        {
          q: "Quelle est la durée minimale d'affinage du Comté ?",
          choices: ["4 jours", "4 semaines", "4 mois"],
          answer: 2,
          hint: "Il faut plusieurs mois, pas seulement quelques semaines."
        },
        {
          q: "Comment appelle-t-on les fromageries de village du Comté ?",
          choices: ["Des fruitières", "Des fleurines", "Des burons corses"],
          answer: 0,
          hint: "Le lait y est mis en commun."
        }
      ]
    },
    {
      id: "reblochon",
      regionId: "savoie",
      name: "Reblochon",
      milk: "Lait cru entier de vache",
      paste: "Pâte pressée non cuite",
      ageing: "Au moins 15 jours",
      origin: "Surtout la Haute-Savoie, et quelques communes de Savoie",
      anecdote: "Le nom vient de la « reblâche », une seconde traite. Autrefois, le fermier terminait la traite après le passage du propriétaire et obtenait un lait très crémeux.",
      shape: "round",
      rind: "#e2b15a",
      pasteColor: "#f7efd2",
      quiz: [
        {
          q: "Quel lait sert au Reblochon ?",
          choices: ["Lait cru entier de vache", "Lait de chèvre", "Lait de brebis"],
          answer: 0,
          hint: "C'est un fromage de Savoie au lait de vache, cru et entier."
        },
        {
          q: "Quel type de pâte a le Reblochon ?",
          choices: ["Pâte pressée non cuite", "Pâte persillée", "Fromage de lactosérum"],
          answer: 0,
          hint: "La pâte est pressée, mais elle n'est pas cuite comme celle du Comté."
        },
        {
          q: "D'où vient le nom Reblochon ?",
          choices: ["De la reblâche, une seconde traite", "Du nom d'une fleur", "D'un port de pêche"],
          answer: 0,
          hint: "L'histoire parle d'une traite faite en deux fois."
        }
      ]
    },
    {
      id: "roquefort",
      regionId: "aveyron",
      name: "Roquefort",
      milk: "Lait cru et entier de brebis",
      paste: "Pâte persillée",
      ageing: "Au moins 90 jours",
      origin: "Lait produit dans le sud du Massif central ; affinage uniquement à Roquefort-sur-Soulzon, dans l'Aveyron",
      anecdote: "Les caves sont ventilées par des cheminées naturelles appelées fleurines. Le Roquefort est le premier fromage reconnu en appellation d'origine, dès 1925. Ses veines viennent du Penicillium roqueforti.",
      shape: "wedge",
      rind: "#f3efe6",
      pasteColor: "#f7f4ea",
      quiz: [
        {
          q: "Quel lait sert au Roquefort ?",
          choices: ["Lait cru et entier de brebis", "Lait de vache", "Lait de chèvre"],
          answer: 0,
          hint: "Ce sont des brebis, souvent de race Lacaune."
        },
        {
          q: "Quel type de pâte a le Roquefort ?",
          choices: ["Pâte persillée", "Pâte molle à croûte fleurie", "Pâte pressée cuite"],
          answer: 0,
          hint: "On voit des veines vert-bleu dans la pâte."
        },
        {
          q: "Comment s'appellent les cheminées naturelles des caves de Roquefort ?",
          choices: ["Les fleurines", "Les fruitières", "Les reblâches"],
          answer: 0,
          hint: "Elles apportent un air frais et humide."
        }
      ]
    },
    {
      id: "brocciu",
      regionId: "corse",
      name: "Brocciu",
      milk: "Lactosérum de chèvre et/ou de brebis, avec du lait cru",
      paste: "Fromage de lactosérum",
      ageing: "Vendu frais, ou affiné au moins 21 jours (brocciu passu)",
      origin: "Toute la Corse : Haute-Corse et Corse-du-Sud",
      anecdote: "Le Brocciu est fabriqué à partir du petit-lait, le lactosérum, récupéré après une première fabrication. On le retrouve dans des plats corses, comme le fiadone.",
      shape: "cone",
      rind: "#f7f4ee",
      pasteColor: "#fffdf8",
      quiz: [
        {
          q: "À partir de quoi fabrique-t-on surtout le Brocciu ?",
          choices: ["Du petit-lait, appelé lactosérum", "Uniquement de la crème", "De la farine de châtaigne"],
          answer: 0,
          hint: "On récupère ce qui reste après une première fabrication de fromage."
        },
        {
          q: "De quels animaux vient le lait utilisé pour le Brocciu ?",
          choices: ["Chèvre et/ou brebis", "Uniquement la vache", "Uniquement la bufflonne"],
          answer: 0,
          hint: "Ce sont des troupeaux corses de chèvres ou de brebis."
        },
        {
          q: "Comment appelle-t-on le Brocciu affiné ?",
          choices: ["Brocciu passu", "Petit Munster", "Cantal vieux"],
          answer: 0,
          hint: "Le nom commence comme le fromage, puis un second mot."
        }
      ]
    }
  ];

  var START = { id: "depart", name: "Le pré du départ", x: 324.9, y: 328.4 };

  var DATA = {
    HEROES: HEROES,
    REGIONS: REGIONS,
    CHEESES: CHEESES,
    START: START,
    SAVE_KEY: "fromfromage-save-v1",
    heroById: function (id) {
      return HEROES.filter(function (h) { return h.id === id; })[0] || null;
    },
    regionById: function (id) {
      return REGIONS.filter(function (r) { return r.id === id; })[0] || null;
    },
    cheeseByRegion: function (regionId) {
      return CHEESES.filter(function (c) { return c.regionId === regionId; })[0] || null;
    },
    cheeseById: function (id) {
      return CHEESES.filter(function (c) { return c.id === id; })[0] || null;
    }
  };

  root.FROMAGE_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = DATA;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
