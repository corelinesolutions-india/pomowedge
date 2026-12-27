import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { encodeSetupHash } from "../src/timer.js";

const data = new Map();
let writes = 0;
globalThis.localStorage = {
  getItem: key => data.get(key),
  setItem(key, value) { writes++; data.set(key, value); },
  removeItem(key) { writes++; data.delete(key); }
};
async function load(hash = "", pathname = "/") {
  const nodes = Object.fromEntries(["pomowedge-app", "btn-plus-5", "btn-defaults", "clock-readout"].map(id =>
    [id, { dataset: {}, addEventListener(name, fn) { this[name] = fn; } }]));
  globalThis.document = { getElementById: id => nodes[id], querySelectorAll: () => [], addEventListener() {} };
  globalThis.window = { location: { hash, pathname }, addEventListener() {} };
  await import("../src/app.js?visit=" + ++visit);
  return nodes;
}
let visit = 0;
const clock = nodes => nodes["clock-readout"].textContent;
const first = await load();
assert.equal(writes, 0);
first["btn-plus-5"].click();
assert.equal(clock(await load()), "30:00");
assert.equal(clock(await load("", "/study-timer")), "25:00");
const shared = await load(encodeSetupHash({ focusMin: 45 }));
assert.equal(clock(shared), "45:00");
shared["btn-plus-5"].click();
assert.equal(writes, 1);
const restored = await load();
assert.equal(clock(restored), "30:00");
restored["btn-defaults"].click();
assert.equal(clock(await load()), "25:00");
for (const page of ["about", "privacy"]) {
  assert.match(readFileSync(page + ".html", "utf8"), /class="timer-return" href="\//);
}
assert.match(readFileSync("assets/styles.css", "utf8"), /\.timer-return\s*\{[^}]*min-height:\s*44px/);
console.log("PASS setup persistence, isolation, defaults and return links");
