const test = require("node:test");
const assert = require("node:assert/strict");
const DATA = require("../js/data.js");
const ENGINE = require("../js/engine.js");

test("huit régions, chacune avec une cave et un fromage", () => {
  assert.equal(DATA.REGIONS.length, 8);
  assert.equal(DATA.CHEESES.length, 8);
  for (const region of DATA.REGIONS) {
    const cheese = DATA.cheeseByRegion(region.id);
    assert.ok(cheese, region.id);
    assert.ok(cheese.milk && cheese.paste && cheese.ageing && cheese.origin && cheese.anecdote);
    assert.equal(cheese.quiz.length, 3);
    for (const question of cheese.quiz) {
      assert.equal(question.choices.length, 3);
      assert.ok(question.answer >= 0 && question.answer < 3);
    }
  }
});

test("les héros ont des effets différents", () => {
  const lila = ENGINE.createGame("lila");
  const basile = ENGINE.createGame("basile");
  lila.hunger = 40;
  basile.hunger = 40;
  assert.ok(ENGINE.eat(lila).hunger > ENGINE.eat(basile).hunger);

  const from = "depart";
  const to = "corse";
  assert.ok(ENGINE.travelCost(from, to, "basile").fatigue < ENGINE.travelCost(from, to, "lila").fatigue);
  assert.ok(ENGINE.activityCost("noisette").fatigue < ENGINE.activityCost("lila").fatigue);

  const pepito = ENGINE.createGame("pepito");
  const other = ENGINE.createGame("lila");
  pepito.fatigue = 40;
  other.fatigue = 40;
  assert.ok(ENGINE.rest(pepito).fatigue > ENGINE.rest(other).fatigue);
});

test("un voyage trop coûteux est refusé sans perdre la partie", () => {
  const state = ENGINE.createGame("lila");
  state.hunger = 3;
  state.fatigue = 3;
  const next = ENGINE.travel(state, "corse");
  assert.equal(next.locationId, "depart");
  assert.equal(next.discovered.length, 0);
  assert.match(next.message, /manger|reposer|faim|fatigu/i);
});

test("découvrir un fromage, réussir le quiz et remplir l'album", () => {
  let state = ENGINE.createGame("noisette");
  for (const region of DATA.REGIONS) {
    state.hunger = 90;
    state.fatigue = 90;
    state.picnics = 3;
    state = ENGINE.travel(state, region.id);
    assert.equal(state.locationId, region.id);
    state = ENGINE.learnCheese(state);
    const cheese = DATA.cheeseByRegion(region.id);
    assert.ok(state.learned.includes(cheese.id));
    for (const question of cheese.quiz) {
      state = ENGINE.answerQuiz(state, question.answer);
    }
    assert.ok(state.discovered.includes(cheese.id));
  }
  assert.equal(state.completed, true);
  assert.equal(state.screen, "ending");
  assert.equal(ENGINE.progress(state).found, 8);
});

test("une mauvaise réponse permet de réessayer", () => {
  let state = ENGINE.createGame("basile");
  state = ENGINE.travel(state, "normandie");
  state = ENGINE.learnCheese(state);
  const before = state.quizIndex;
  state = ENGINE.answerQuiz(state, 1);
  assert.equal(state.quizIndex, before);
  assert.equal(state.discovered.length, 0);
  assert.match(state.message, /réessaie/i);
});

test("la sauvegarde se relit correctement", () => {
  let state = ENGINE.createGame("pepito");
  state = ENGINE.travel(state, "jura");
  state = ENGINE.learnCheese(state);
  const raw = ENGINE.serialize(state);
  const loaded = ENGINE.deserialize(raw);
  assert.equal(loaded.heroId, "pepito");
  assert.equal(loaded.locationId, "jura");
  assert.deepEqual(loaded.learned, state.learned);
  assert.equal(ENGINE.deserialize("pas-du-json"), null);
});

test("manger et se reposer restaurent les jauges", () => {
  const state = ENGINE.createGame("lila");
  state.hunger = 20;
  state.fatigue = 20;
  const eaten = ENGINE.eat(state);
  assert.ok(eaten.hunger > state.hunger);
  assert.equal(eaten.picnics, state.picnics - 1);
  const rested = ENGINE.rest(state);
  assert.ok(rested.fatigue > state.fatigue);
});
