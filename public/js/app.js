import { startVillage, stopVillage } from "./village.js";

const mapScreen = document.getElementById("map-screen");
const villageScreen = document.getElementById("village-screen");
const markersEl = document.getElementById("territory-markers");
const catalogStatus = document.getElementById("catalog-status");
const screenTitle = document.getElementById("screen-title");
const villageName = document.getElementById("village-name");
const canvas = document.getElementById("village-canvas");
const backBtn = document.getElementById("back-to-map");

let catalog = null;

function showMap() {
  stopVillage();
  villageScreen.hidden = true;
  villageScreen.classList.add("hidden");
  mapScreen.hidden = false;
  mapScreen.classList.remove("hidden");
  screenTitle.textContent = "Carte de France";
}

function showVillage(territory) {
  mapScreen.hidden = true;
  mapScreen.classList.add("hidden");
  villageScreen.hidden = false;
  villageScreen.classList.remove("hidden");
  screenTitle.textContent = "Village";
  villageName.textContent = territory.name;
  startVillage(canvas);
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

loadCatalog().catch(() => {
  catalogStatus.textContent = "Le catalogue n’a pas pu être chargé.";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
