import { startVillage, stopVillage } from "./village.js";
import { cheeseThumbImg, startCheeseViewer, stopCheeseViewer } from "./cheese.js";

const mapScreen = document.getElementById("map-screen");
const villageScreen = document.getElementById("village-screen");
const journalScreen = document.getElementById("journal-screen");
const cheeseScreen = document.getElementById("cheese-screen");
const markersEl = document.getElementById("territory-markers");
const catalogStatus = document.getElementById("catalog-status");
const screenTitle = document.getElementById("screen-title");
const villageName = document.getElementById("village-name");
const villageCanvas = document.getElementById("village-canvas");
const cheeseCanvas = document.getElementById("cheese-canvas");
const tastingEl = document.getElementById("tasting-cheeses");
const journalGrid = document.getElementById("journal-grid");
const journalLead = document.getElementById("journal-lead");
const cheeseName = document.getElementById("cheese-name");
const cheeseMeta = document.getElementById("cheese-meta");
const backBtn = document.getElementById("back-to-map");

let catalog = null;
let currentTerritory = null;
let journalScope = "all";
let cheeseReturn = "map";

function hideAll() {
  stopVillage();
  stopCheeseViewer();
  for (const screen of [mapScreen, villageScreen, journalScreen, cheeseScreen]) {
    screen.hidden = true;
    screen.classList.add("hidden");
  }
}

function show(screen) {
  screen.hidden = false;
  screen.classList.remove("hidden");
}

function cheesesOf(territory) {
  return catalog.cheeses.filter((cheese) => cheese.territoryId === territory.id);
}

function tastingCheeses(territory) {
  const list = cheesesOf(territory);
  const trioIds = ["valencay", "pouligny-saint-pierre", "crottin-de-chavignol"];
  const trio = trioIds.map((id) => list.find((cheese) => cheese.id === id)).filter(Boolean);
  if (trio.length === 3) {
    const extra = list.find((cheese) => cheese.id === "selles-sur-cher");
    return extra ? [...trio, extra] : trio;
  }
  return list.slice(0, 4);
}

function showMap() {
  hideAll();
  show(mapScreen);
  screenTitle.textContent = "Carte de France";
}

function renderTastingRow(territory) {
  tastingEl.replaceChildren();
  for (const cheese of tastingCheeses(territory)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cheese-chip";
    button.append(cheeseThumbImg(cheese));
    const label = document.createElement("span");
    label.textContent = cheese.name;
    button.append(label);
    button.addEventListener("click", () => openCheese(cheese, "village"));
    tastingEl.append(button);
  }
}

function showVillage(territory) {
  currentTerritory = territory;
  hideAll();
  show(villageScreen);
  screenTitle.textContent = "Village";
  villageName.textContent = territory.name;
  renderTastingRow(territory);
  startVillage(villageCanvas, {
    territoryId: territory.id,
    cheeses: tastingCheeses(territory),
    onCheeseClick: (cheese) => openCheese(cheese, "village"),
  });
}

function renderJournal() {
  journalGrid.replaceChildren();
  const cheeses =
    journalScope === "territory" && currentTerritory
      ? cheesesOf(currentTerritory)
      : catalog.cheeses;
  journalLead.textContent =
    journalScope === "territory" && currentTerritory
      ? `Fromages du territoire ${currentTerritory.name}.`
      : "Collection des 58 fromages.";
  for (const cheese of cheeses) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "journal-card";
    const milk =
      cheese.fieldStatus?.milk === "verified" && cheese.milk ? ` · ${cheese.milk}` : "";
    button.append(cheeseThumbImg(cheese));
    const title = document.createElement("strong");
    title.textContent = cheese.name;
    const meta = document.createElement("small");
    meta.textContent = `${cheese.sign}${milk}`;
    button.append(title, meta);
    button.addEventListener("click", () => openCheese(cheese, "journal"));
    journalGrid.append(button);
  }
}

function showJournal(scope) {
  journalScope = scope;
  hideAll();
  show(journalScreen);
  screenTitle.textContent = "Carnet";
  renderJournal();
}

function openCheese(cheese, from) {
  cheeseReturn = from;
  hideAll();
  show(cheeseScreen);
  screenTitle.textContent = "Fromage";
  cheeseName.textContent = cheese.name;
  const bits = [cheese.sign, cheese.territory];
  if (cheese.fieldStatus?.milk === "verified" && cheese.milk) bits.push(`lait de ${cheese.milk}`);
  cheeseMeta.textContent = bits.join(" · ");
  startCheeseViewer(cheeseCanvas, cheese);
}

function renderMarkers() {
  markersEl.replaceChildren();
  for (const territory of catalog.territories) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "marker";
    button.style.left = `${territory.map.x}%`;
    button.style.top = `${territory.map.y}%`;
    button.textContent = territory.name;
    button.addEventListener("click", () => showVillage(territory));
    markersEl.append(button);
  }
}

async function loadCatalog() {
  const response = await fetch("/data/cheeses.json");
  if (!response.ok) throw new Error("catalogue indisponible");
  catalog = await response.json();
  const count = catalog.cheeses?.length ?? 0;
  catalogStatus.textContent = `${count} fromages chargés · ${catalog.territories.length} territoires`;
  renderMarkers();
}

backBtn.addEventListener("click", showMap);
document.getElementById("open-journal-map").addEventListener("click", () => showJournal("all"));
document.getElementById("open-journal-village").addEventListener("click", () => showJournal("territory"));
document.getElementById("back-from-journal").addEventListener("click", () => {
  if (journalScope === "territory" && currentTerritory) showVillage(currentTerritory);
  else showMap();
});
document.getElementById("back-from-cheese").addEventListener("click", () => {
  if (cheeseReturn === "village" && currentTerritory) showVillage(currentTerritory);
  else if (cheeseReturn === "journal") showJournal(journalScope);
  else showMap();
});

loadCatalog().catch(() => {
  catalogStatus.textContent = "Le catalogue n’a pas pu être chargé.";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
