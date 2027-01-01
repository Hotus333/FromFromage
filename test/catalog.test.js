import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateCatalog } from "../src/rules/catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "data/cheeses.json"), "utf8"));

test("le catalogue jouable contient 46 AOP, 12 IGP, 19 territoires", () => {
  const result = validateCatalog(catalog);
  assert.equal(result.ok, true, result.errors.join("; "));
  assert.deepEqual(result.counts, { cheeses: 58, aop: 46, igp: 12, territories: 19 });
});

test("chaque fromage appartient à un seul territoire, sans Mothais", () => {
  const names = catalog.cheeses.map((c) => c.name);
  assert.equal(names.includes("Mothais sur feuille"), false);
  const gruyere = catalog.cheeses.find((c) => c.name === "Gruyère");
  assert.equal(gruyere.sign, "IGP");
  assert.equal(gruyere.territory, "Jura");
  for (const cheese of catalog.cheeses) {
    assert.equal(cheese.tastingPlace, null);
    assert.equal(cheese.pairing, null);
  }
});
