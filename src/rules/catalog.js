/** Catalog checks. No DOM. Safe to run under Node. */

export const EXPECTED = {
  cheeses: 58,
  aop: 46,
  igp: 12,
  territories: 19,
};

export function validateCatalog(catalog) {
  const errors = [];
  if (!catalog || !Array.isArray(catalog.cheeses) || !Array.isArray(catalog.territories)) {
    return { ok: false, errors: ["catalogue incomplet"] };
  }

  const cheeses = catalog.cheeses;
  const territories = catalog.territories;
  const aop = cheeses.filter((c) => c.sign === "AOP").length;
  const igp = cheeses.filter((c) => c.sign === "IGP").length;

  if (cheeses.length !== EXPECTED.cheeses) {
    errors.push(`fromages: ${cheeses.length} au lieu de ${EXPECTED.cheeses}`);
  }
  if (aop !== EXPECTED.aop) errors.push(`AOP: ${aop} au lieu de ${EXPECTED.aop}`);
  if (igp !== EXPECTED.igp) errors.push(`IGP: ${igp} au lieu de ${EXPECTED.igp}`);
  if (territories.length !== EXPECTED.territories) {
    errors.push(`territoires: ${territories.length} au lieu de ${EXPECTED.territories}`);
  }

  const names = new Set();
  const ids = new Set();
  const territoryIds = new Set(territories.map((t) => t.id));

  for (const cheese of cheeses) {
    if (!cheese.name || !cheese.sign || !cheese.territory) {
      errors.push(`fiche incomplète: ${cheese.id || "?"}`);
    }
    if (cheese.sign !== "AOP" && cheese.sign !== "IGP") {
      errors.push(`signe invalide: ${cheese.name}`);
    }
    if (cheese.name === "Mothais sur feuille") {
      errors.push("Mothais sur feuille ne doit pas entrer dans le catalogue des 58");
    }
    if (cheese.name === "Gruyère" && cheese.sign !== "IGP") {
      errors.push("le Gruyère du catalogue doit être l’IGP française");
    }
    if (names.has(cheese.name)) errors.push(`nom en double: ${cheese.name}`);
    if (ids.has(cheese.id)) errors.push(`id en double: ${cheese.id}`);
    names.add(cheese.name);
    ids.add(cheese.id);
    if (!territoryIds.has(cheese.territoryId)) {
      errors.push(`territoire inconnu pour ${cheese.name}`);
    }
  }

  const assigned = new Map();
  for (const territory of territories) {
    for (const cheeseId of territory.cheeseIds || []) {
      if (assigned.has(cheeseId)) {
        errors.push(`${cheeseId} placé dans plus d’un territoire`);
      }
      assigned.set(cheeseId, territory.id);
    }
  }
  for (const cheese of cheeses) {
    if (assigned.get(cheese.id) !== cheese.territoryId) {
      errors.push(`${cheese.name} n’est pas rattaché une seule fois`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    counts: { cheeses: cheeses.length, aop, igp, territories: territories.length },
  };
}

export function cheesesForTerritory(catalog, territoryId) {
  return catalog.cheeses.filter((cheese) => cheese.territoryId === territoryId);
}
