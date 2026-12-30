/* Règles du jeu : jauges, voyages, caves, album, sauvegarde.
 * Aucune dépendance au navigateur, pour pouvoir tester avec Node.
 */
(function (root) {
  "use strict";

  var DATA = root.FROMAGE_DATA;
  if (!DATA && typeof require === "function") {
    DATA = require("./data.js");
  }

  var MAX = 100;
  var LOW = 18;

  function clamp(n) {
    if (n < 0) return 0;
    if (n > MAX) return MAX;
    return Math.round(n);
  }

  function heroMods(heroId) {
    var mods = {
      hungerMeal: 34,
      travelFatigue: 1,
      activityFatigue: 1,
      restFatigue: 32,
      hint: false
    };
    if (heroId === "lila") mods.hungerMeal = 48;
    if (heroId === "basile") mods.travelFatigue = 0.65;
    if (heroId === "noisette") {
      mods.activityFatigue = 0.6;
      mods.hint = true;
    }
    if (heroId === "pepito") mods.restFatigue = 46;
    return mods;
  }

  function distance(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function placeById(id) {
    if (id === DATA.START.id) return DATA.START;
    return DATA.regionById(id);
  }

  function travelCost(fromId, toId, heroId) {
    var from = placeById(fromId);
    var to = placeById(toId);
    var dist = distance(from, to);
    var mods = heroMods(heroId);
    var hunger = Math.max(4, Math.round(dist / 28));
    var fatigue = Math.max(5, Math.round((dist / 22) * mods.travelFatigue));
    return { hunger: hunger, fatigue: fatigue, distance: dist };
  }

  function activityCost(heroId) {
    var mods = heroMods(heroId);
    return {
      hunger: 3,
      fatigue: Math.max(3, Math.round(8 * mods.activityFatigue))
    };
  }

  function createGame(heroId) {
    if (!DATA.heroById(heroId)) {
      throw new Error("Héros inconnu");
    }
    return {
      version: 1,
      heroId: heroId,
      hunger: 78,
      fatigue: 82,
      picnics: 3,
      locationId: DATA.START.id,
      discovered: [],
      learned: [],
      screen: "map",
      cellarRegionId: null,
      quizIndex: 0,
      quizMisses: 0,
      hintUsed: false,
      message: "Choisis une cave sur la carte. Pense à manger et à te reposer.",
      completed: false
    };
  }

  function copy(state) {
    return JSON.parse(JSON.stringify(state));
  }

  function needsCare(state) {
    return state.hunger <= LOW || state.fatigue <= LOW;
  }

  function canPay(state, cost) {
    return state.hunger > cost.hunger && state.fatigue > cost.fatigue;
  }

  function gentleBlock(state, cost) {
    var next = copy(state);
    if (state.hunger <= cost.hunger && state.fatigue <= cost.fatigue) {
      next.message = "Tu as besoin de manger et de te reposer avant de continuer. Rien n'est perdu.";
    } else if (state.hunger <= cost.hunger) {
      next.message = "Ton ventre gargouille. Prends un pique-nique, puis reprends la route.";
    } else {
      next.message = "La fatigue est trop grande pour cela. Repose-toi un moment, puis continue.";
    }
    return next;
  }

  function travel(state, regionId) {
    var next = copy(state);
    var region = DATA.regionById(regionId);
    if (!region) {
      next.message = "Cette cave n'existe pas encore.";
      return next;
    }
    if (state.locationId === regionId) {
      next.screen = "cellar";
      next.cellarRegionId = regionId;
      next.message = "Tu es déjà devant la " + region.cellar + ".";
      return next;
    }
    var cost = travelCost(state.locationId, regionId, state.heroId);
    if (!canPay(state, cost)) return gentleBlock(state, cost);
    next.hunger = clamp(state.hunger - cost.hunger);
    next.fatigue = clamp(state.fatigue - cost.fatigue);
    next.locationId = regionId;
    next.screen = "cellar";
    next.cellarRegionId = regionId;
    next.quizIndex = 0;
    next.quizMisses = 0;
    next.hintUsed = false;
    next.message = "Te voici en " + region.name + ", devant la " + region.cellar + ".";
    return next;
  }

  function openCellar(state) {
    var next = copy(state);
    if (!DATA.regionById(state.locationId)) {
      next.message = "Voyage d'abord jusqu'à une cave.";
      next.screen = "map";
      return next;
    }
    next.screen = "cellar";
    next.cellarRegionId = state.locationId;
    return next;
  }

  function learnCheese(state) {
    var next = copy(state);
    var regionId = state.cellarRegionId || state.locationId;
    var cheese = DATA.cheeseByRegion(regionId);
    if (!cheese) return next;
    if (state.learned.indexOf(cheese.id) !== -1) {
      next.message = "Tu connais déjà la fiche du " + cheese.name + ".";
      return next;
    }
    var cost = activityCost(state.heroId);
    if (!canPay(state, cost)) return gentleBlock(state, cost);
    next.hunger = clamp(state.hunger - cost.hunger);
    next.fatigue = clamp(state.fatigue - cost.fatigue);
    next.learned = state.learned.concat([cheese.id]);
    next.quizIndex = 0;
    next.quizMisses = 0;
    next.message = "Tu as découvert le " + cheese.name + ". À toi de répondre aux questions.";
    return next;
  }

  function answerQuiz(state, choiceIndex) {
    var next = copy(state);
    var regionId = state.cellarRegionId || state.locationId;
    var cheese = DATA.cheeseByRegion(regionId);
    if (!cheese) return next;
    if (state.learned.indexOf(cheese.id) === -1) {
      next.message = "Lis d'abord la fiche du fromage.";
      return next;
    }
    if (state.discovered.indexOf(cheese.id) !== -1) {
      next.message = "Ce fromage est déjà dans ton album.";
      return next;
    }
    var question = cheese.quiz[state.quizIndex];
    if (!question) return next;
    if (choiceIndex === question.answer) {
      next.quizIndex = state.quizIndex + 1;
      next.quizMisses = 0;
      next.hintUsed = false;
      if (next.quizIndex >= cheese.quiz.length) {
        next.discovered = state.discovered.concat([cheese.id]);
        next.hunger = clamp(state.hunger + 10);
        next.picnics = Math.min(5, state.picnics + 1);
        next.message = "Bravo ! Le " + cheese.name + " rejoint ton album. Une petite dégustation te redonne des forces.";
        if (next.discovered.length >= DATA.CHEESES.length) {
          next.completed = true;
          next.screen = "ending";
          next.message = "Le tour de France des fromages est terminé !";
        }
      } else {
        next.message = "Bonne réponse ! Question suivante.";
      }
      return next;
    }
    next.quizMisses = state.quizMisses + 1;
    next.message = "Presque ! Relis la fiche, puis réessaie. Tu peux te tromper autant de fois que tu veux.";
    return next;
  }

  function useHint(state) {
    var next = copy(state);
    if (!heroMods(state.heroId).hint) {
      next.message = "Seul un héros curieux peut demander un indice.";
      return next;
    }
    next.hintUsed = true;
    var cheese = DATA.cheeseByRegion(state.cellarRegionId || state.locationId);
    var question = cheese && cheese.quiz[state.quizIndex];
    next.message = question ? "Indice : " + question.hint : "Pas d'indice pour le moment.";
    return next;
  }

  function eat(state) {
    var next = copy(state);
    if (state.picnics <= 0) {
      next.message = "Ton panier est vide. Termine une cave pour recevoir un nouveau pique-nique.";
      return next;
    }
    if (state.hunger >= MAX) {
      next.message = "Tu n'as pas faim pour le moment.";
      return next;
    }
    var mods = heroMods(state.heroId);
    next.picnics = state.picnics - 1;
    next.hunger = clamp(state.hunger + mods.hungerMeal);
    next.message = "Miam ! Le pique-nique te redonne des forces.";
    return next;
  }

  function rest(state) {
    var next = copy(state);
    if (state.fatigue >= MAX) {
      next.message = "Tu es déjà bien reposé.";
      return next;
    }
    var mods = heroMods(state.heroId);
    next.fatigue = clamp(state.fatigue + mods.restFatigue);
    next.hunger = clamp(state.hunger - 4);
    next.message = "Quelle bonne sieste ! La fatigue s'envole un peu.";
    if (next.hunger <= LOW) {
      next.message = "La sieste t'a fait du bien, mais ton ventre commence à gargouiller.";
    }
    return next;
  }

  function goMap(state) {
    var next = copy(state);
    next.screen = "map";
    next.message = "La carte du tour de France.";
    return next;
  }

  function goAlbum(state) {
    var next = copy(state);
    next.screen = "album";
    next.message = "Ton album des fromages découverts.";
    return next;
  }

  function progress(state) {
    return {
      found: state.discovered.length,
      total: DATA.CHEESES.length
    };
  }

  function serialize(state) {
    return JSON.stringify(state);
  }

  function deserialize(raw) {
    if (!raw) return null;
    var state;
    try {
      state = JSON.parse(raw);
    } catch (err) {
      return null;
    }
    if (!state || state.version !== 1 || !DATA.heroById(state.heroId)) return null;
    if (!Array.isArray(state.discovered) || !Array.isArray(state.learned)) return null;
    state.hunger = clamp(Number(state.hunger) || 0);
    state.fatigue = clamp(Number(state.fatigue) || 0);
    state.picnics = Math.max(0, Math.min(5, Number(state.picnics) || 0));
    return state;
  }

  var ENGINE = {
    MAX: MAX,
    LOW: LOW,
    heroMods: heroMods,
    travelCost: travelCost,
    activityCost: activityCost,
    createGame: createGame,
    needsCare: needsCare,
    travel: travel,
    openCellar: openCellar,
    learnCheese: learnCheese,
    answerQuiz: answerQuiz,
    useHint: useHint,
    eat: eat,
    rest: rest,
    goMap: goMap,
    goAlbum: goAlbum,
    progress: progress,
    serialize: serialize,
    deserialize: deserialize
  };

  root.FROMAGE_ENGINE = ENGINE;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = ENGINE;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
