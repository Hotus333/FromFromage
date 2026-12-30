(function () {
  "use strict";

  var DATA = window.FROMAGE_DATA;
  var ENGINE = window.FROMAGE_ENGINE;
  var ART = window.FROMAGE_ART;

  var screenEl = document.getElementById("screen");
  var topbar = document.getElementById("topbar");
  var dock = document.getElementById("dock");
  var gaugesEl = document.getElementById("gauges");
  var heroLabel = document.getElementById("hero-label");

  var state = null;
  var view = "title";

  function save() {
    if (!state) return;
    try {
      localStorage.setItem(DATA.SAVE_KEY, ENGINE.serialize(state));
    } catch (err) {
      /* La sauvegarde locale peut être indisponible : le jeu continue. */
    }
  }

  function load() {
    try {
      return ENGINE.deserialize(localStorage.getItem(DATA.SAVE_KEY));
    } catch (err) {
      return null;
    }
  }

  function clearSave() {
    try {
      localStorage.removeItem(DATA.SAVE_KEY);
    } catch (err) {}
  }

  function setState(next) {
    state = next;
    if (state && state.screen) view = state.screen;
    save();
    render();
  }

  function gaugeHtml(label, value, kind) {
    return (
      '<div class="gauge"><span>' + label + '</span><div class="bar ' + kind + '" role="meter" aria-label="' + label + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + value + '"><span style="width:' + value + '%"></span></div><span>' + value + "</span></div>"
    );
  }

  function renderChrome() {
    var playing = !!state && view !== "title" && view !== "heroes";
    topbar.hidden = !playing;
    dock.hidden = !playing;
    if (!playing) return;
    var hero = DATA.heroById(state.heroId);
    heroLabel.textContent = hero.name + " · " + ENGINE.progress(state).found + "/" + ENGINE.progress(state).total;
    gaugesEl.innerHTML =
      gaugeHtml("Faim", 100 - state.hunger, "hunger") +
      gaugeHtml("Fatigue", 100 - state.fatigue, "fatigue") +
      '<div class="gauge"><span>Panier</span><div class="bar"><span style="width:' + (state.picnics * 20) + '%;background:#f0b429"></span></div><span>' + state.picnics + "</span></div>";
  }

  function titleView() {
    var saved = load();
    return (
      '<section class="panel title-card">' +
      '<p class="ornament" aria-hidden="true">❀ ✿ ❀</p>' +
      "<h1>FromFromage</h1>" +
      '<p class="lead">Un tour de France tout doux, de cave en cave, pour découvrir les fromages des régions.</p>' +
      "<p>Choisis ton héros, voyage sur la carte, apprends d'où vient chaque fromage, puis réponds à un petit quiz. Surveille ta faim et ta fatigue : manger et se reposer font partie du voyage.</p>" +
      '<div class="actions">' +
      '<button class="btn" type="button" data-action="new">Nouvelle partie</button>' +
      (saved ? '<button class="btn secondary" type="button" data-action="continue">Continuer</button>' : "") +
      "</div></section>"
    );
  }

  function heroesView() {
    var cards = DATA.HEROES.map(function (hero) {
      return (
        '<button class="hero-card" type="button" data-hero="' + hero.id + '">' +
        ART.heroSvg(hero, 110) +
        "<h3>" + hero.name + "</h3>" +
        "<p>" + hero.title + " · " + hero.species + "</p>" +
        "<p>" + hero.blurb + "</p>" +
        '<span class="trait">' + hero.trait + "</span>" +
        "</button>"
      );
    }).join("");
    return (
      '<section class="panel"><h1>Choisis ton héros</h1>' +
      '<p class="lead">Chacun a un petit talent qui change la façon de voyager.</p>' +
      '<div class="hero-grid">' + cards + "</div>" +
      '<div class="actions"><button class="btn ghost" type="button" data-action="title">Retour</button></div>' +
      "</section>"
    );
  }

  function mapView() {
    var prog = ENGINE.progress(state);
    var here = state.locationId === DATA.START.id ? DATA.START : DATA.regionById(state.locationId);
    return (
      '<div class="layout-map">' +
      '<section class="panel">' +
      "<h2>Tour de France des fromages</h2>" +
      '<p class="message">' + state.message + "</p>" +
      ART.franceMap(DATA.REGIONS, state, DATA) +
      "</section>" +
      '<section class="panel">' +
      "<h3>Où aller ?</h3>" +
      "<p>Tu es à : <strong>" + here.name + "</strong>.</p>" +
      '<p class="progress">Album : ' + prog.found + " / " + prog.total + "</p>" +
      "<p>Touche une cave. Plus le voyage est long, plus il coûte de faim et de fatigue.</p>" +
      "<p>Les jauges montent quand la faim ou la fatigue augmente.</p>" +
      (ENGINE.needsCare(state) ? '<p class="message">Une jauge est basse. Mange ou repose-toi avant un long voyage.</p>' : "") +
      '<div class="actions">' +
      (DATA.regionById(state.locationId) ? '<button class="btn" type="button" data-action="enter">Entrer dans la cave</button>' : "") +
      '<button class="btn ghost" type="button" data-action="restart">Recommencer</button>' +
      "</div></section></div>"
    );
  }

  function cellarView() {
    var region = DATA.regionById(state.cellarRegionId || state.locationId);
    var cheese = DATA.cheeseByRegion(region.id);
    var hero = DATA.heroById(state.heroId);
    var learned = state.learned.indexOf(cheese.id) !== -1;
    var done = state.discovered.indexOf(cheese.id) !== -1;
    var body = "";

    if (!learned) {
      body =
        "<p>La " + region.cellar + " sent bon le lait et le bois. Découvre le fromage de la région avant le quiz.</p>" +
        '<button class="btn" type="button" data-action="learn">Découvrir le fromage</button>';
    } else {
      body =
        '<div class="facts">' +
        fact("Lait", cheese.milk) +
        fact("Pâte", cheese.paste) +
        fact("Affinage", cheese.ageing) +
        fact("Origine", cheese.origin) +
        fact("Le saviez-vous ?", cheese.anecdote) +
        fact("Signe", "Appellation d'origine protégée (AOP)") +
        "</div>";
      if (!done) {
        var question = cheese.quiz[state.quizIndex];
        body +=
          '<div class="quiz"><h3>Question ' + (state.quizIndex + 1) + " / " + cheese.quiz.length + "</h3>" +
          "<p>" + question.q + "</p>" +
          question.choices.map(function (choice, index) {
            return '<button class="choice" type="button" data-choice="' + index + '">' + choice + "</button>";
          }).join("") +
          (ENGINE.heroMods(hero.id).hint
            ? '<div class="actions"><button class="btn secondary" type="button" data-action="hint">Demander un indice</button></div>'
            : "") +
          "</div>";
      } else {
        body += "<p>Ce fromage est déjà dans ton album. Tu peux relire la fiche quand tu veux.</p>";
      }
    }

    return (
      '<section class="panel">' +
      '<div class="cellar-head">' + ART.cheeseSvg(cheese, learned || done) +
      "<div><h2>" + region.cellar + "</h2><p>" + region.name + " · " + region.landscape + "</p>" +
      "<h3>" + (learned ? cheese.name : "Un fromage à découvrir") + "</h3></div></div>" +
      '<p class="message">' + state.message + "</p>" +
      body +
      '<div class="actions"><button class="btn ghost" type="button" data-action="map">Retour à la carte</button></div>' +
      "</section>"
    );
  }

  function fact(label, value) {
    return '<div class="fact"><strong>' + label + "</strong>" + value + "</div>";
  }

  function albumView() {
    var cards = DATA.CHEESES.map(function (cheese) {
      var found = state.discovered.indexOf(cheese.id) !== -1;
      var region = DATA.regionById(cheese.regionId);
      return (
        '<article class="album-card ' + (found ? "found" : "locked") + '">' +
        ART.cheeseSvg(cheese, found) +
        "<h3>" + (found ? cheese.name : "Fromage mystère") + "</h3>" +
        "<p>" + region.name + "</p>" +
        "<p>" + (found ? cheese.milk : "À découvrir dans la cave") + "</p>" +
        "</article>"
      );
    }).join("");
    var prog = ENGINE.progress(state);
    return (
      '<section class="panel"><h2>Album des fromages</h2>' +
      '<p class="progress">' + prog.found + " fromage" + (prog.found > 1 ? "s" : "") + " sur " + prog.total + "</p>" +
      '<div class="album-grid">' + cards + "</div></section>"
    );
  }

  function endingView() {
    var hero = DATA.heroById(state.heroId);
    return (
      '<section class="panel ending">' +
      ART.heroSvg(hero, 140) +
      "<h1>Bravo, " + hero.name + " !</h1>" +
      "<p>Tu as visité les huit caves et rempli ton album. Le tour de France des fromages est terminé.</p>" +
      '<p class="progress">8 / 8 fromages</p>' +
      '<div class="actions" style="justify-content:center">' +
      '<button class="btn" type="button" data-action="album">Voir l\'album</button>' +
      '<button class="btn ghost" type="button" data-action="restart">Recommencer</button>' +
      "</div></section>"
    );
  }

  function render() {
    renderChrome();
    if (view === "title") screenEl.innerHTML = titleView();
    else if (view === "heroes") screenEl.innerHTML = heroesView();
    else if (view === "album") screenEl.innerHTML = albumView();
    else if (view === "cellar") screenEl.innerHTML = cellarView();
    else if (view === "ending") screenEl.innerHTML = endingView();
    else screenEl.innerHTML = mapView();
  }

  function restart() {
    var ok = window.confirm("Recommencer une nouvelle partie ? La sauvegarde actuelle sera effacée.");
    if (!ok) return;
    clearSave();
    state = null;
    view = "heroes";
    render();
  }

  document.body.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action], [data-hero], [data-region], [data-choice]");
    if (!target) return;

    if (target.dataset.action === "new") {
      view = "heroes";
      render();
      return;
    }
    if (target.dataset.action === "continue") {
      var saved = load();
      if (saved) setState(saved);
      return;
    }
    if (target.dataset.action === "title") {
      view = "title";
      state = null;
      render();
      return;
    }
    if (target.dataset.hero) {
      setState(ENGINE.createGame(target.dataset.hero));
      return;
    }
    if (target.dataset.action === "restart") {
      restart();
      return;
    }
    if (!state) return;

    if (target.dataset.region) {
      setState(ENGINE.travel(state, target.dataset.region));
      return;
    }
    if (target.dataset.choice) {
      setState(ENGINE.answerQuiz(state, Number(target.dataset.choice)));
      return;
    }

    var action = target.dataset.action;
    if (action === "map") setState(ENGINE.goMap(state));
    else if (action === "album") setState(ENGINE.goAlbum(state));
    else if (action === "eat") setState(ENGINE.eat(state));
    else if (action === "rest") setState(ENGINE.rest(state));
    else if (action === "enter") setState(ENGINE.openCellar(state));
    else if (action === "learn") setState(ENGINE.learnCheese(state));
    else if (action === "hint") setState(ENGINE.useHint(state));
  });

  document.body.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    var pin = event.target.closest("[data-region]");
    if (!pin || !state) return;
    event.preventDefault();
    setState(ENGINE.travel(state, pin.dataset.region));
  });

  view = "title";
  render();
})();
