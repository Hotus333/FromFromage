const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("les chemins restent relatifs pour GitHub Pages", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /href="css\/style\.css"/);
  assert.match(html, /src="js\/data\.js"/);
  assert.match(html, /src="js\/map-shapes\.js"/);
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /src="\//);
});
