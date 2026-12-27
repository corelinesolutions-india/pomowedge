import assert from "node:assert/strict";
import {
  computeRemainingMs,
  formatClock,
  getDialScaleMinutes,
  computeWedgeFraction,
  describeWedgePath,
  nextPhaseState,
  encodeSetupHash,
  decodeSetupHash,
  DAMAGED_HASH_NOTICE,
  normalizeConfig
} from "../src/timer.js";

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

test("drift-free countdown math clamps at zero", () => {
  const start = 1700000000000;
  const end = start + 25 * 60 * 1000;
  assert.equal(computeRemainingMs(end, start), 1500000);
  assert.equal(computeRemainingMs(end, start + 60000), 1440000);
  assert.equal(computeRemainingMs(end, end + 5000), 0);
});

test("formatClock formats exact minutes and seconds", () => {
  assert.equal(formatClock(25 * 60 * 1000), "25:00");
  assert.equal(formatClock(24 * 60 * 1000 + 59001), "25:00");
  assert.equal(formatClock(24 * 60 * 1000 + 58999), "24:59");
  assert.equal(formatClock(90 * 60 * 1000), "90:00");
  assert.equal(formatClock(0), "00:00");
});

test("dial scale & wedge fraction math for 60m and 90m dials", () => {
  assert.equal(getDialScaleMinutes(25), 60);
  assert.equal(getDialScaleMinutes(60), 60);
  assert.equal(getDialScaleMinutes(90), 90);
  assert.equal(getDialScaleMinutes(120), 120);
  assert.ok(Math.abs(computeWedgeFraction(25 * 60 * 1000, 25) - 25 / 60) < 1e-6);
  assert.ok(Math.abs(computeWedgeFraction(90 * 60 * 1000, 90) - 1) < 1e-6);
  assert.equal(computeWedgeFraction(0, 25), 0);
});

test("describeWedgePath handles empty, partial, large-arc, and full circle", () => {
  assert.equal(describeWedgePath(160, 160, 114, 0), "");
  const quarter = describeWedgePath(160, 160, 114, 0.25);
  assert.ok(quarter.includes("A 114 114 0 0 1 274.00 160.00"));
  const threeQuarter = describeWedgePath(160, 160, 114, 0.75);
  assert.ok(threeQuarter.includes("A 114 114 0 1 1 46.00 160.00"));
  const full = describeWedgePath(160, 160, 114, 1);
  assert.ok(full.includes("A 114 114 0 1 1 160 274"));
});

test("nextPhaseState transitions through focus, short break, long break, and auto-advance", () => {
  const cfg = normalizeConfig({ focusMin: 25, shortMin: 5, longMin: 15, rounds: 2, autoAdvance: true });
  const s1 = nextPhaseState({ phase: "focus", round: 1, completedFocus: 0 }, cfg);
  assert.equal(s1.phase, "short");
  assert.equal(s1.round, 1);
  assert.equal(s1.completedFocus, 1);
  assert.equal(s1.shouldAutoStart, true);

  const s2 = nextPhaseState({ phase: "short", round: 1, completedFocus: 1 }, cfg);
  assert.equal(s2.phase, "focus");
  assert.equal(s2.round, 2);

  const s3 = nextPhaseState({ phase: "focus", round: 2, completedFocus: 1 }, cfg);
  assert.equal(s3.phase, "long");
  assert.equal(s3.durationMs, 15 * 60 * 1000);

  const s4 = nextPhaseState({ phase: "long", round: 2, completedFocus: 2 }, cfg);
  assert.equal(s4.phase, "focus");
  assert.equal(s4.round, 1);
});

test("singleMode completes focus and resets to focus without auto-starting", () => {
  const cfg = normalizeConfig({ focusMin: 25, singleMode: true, autoAdvance: true });
  const next = nextPhaseState({ phase: "focus", round: 1, completedFocus: 0 }, cfg);
  assert.equal(next.phase, "focus");
  assert.equal(next.completedFocus, 1);
  assert.equal(next.shouldAutoStart, false);
});

test("#s= encode/decode round-trip and damaged-hash fallback", () => {
  const cfg = { focusMin: 50, shortMin: 10, longMin: 25, rounds: 4, sound: "brown", chime: true, autoAdvance: true, singleMode: false };
  const hash = encodeSetupHash(cfg);
  assert.equal(hash, "#s=f50-s10-l25-r4-abrown-c1-x1-m0");

  const dec = decodeSetupHash(hash);
  assert.equal(dec.ok, true);
  assert.deepEqual(dec.config, cfg);

  const bad1 = decodeSetupHash("#s=corrupted-junk");
  assert.equal(bad1.ok, false);
  assert.equal(bad1.error, DAMAGED_HASH_NOTICE);

  const bad2 = decodeSetupHash("#s=f999-s5-l15-r4-aoff-c1-x0-m0");
  assert.equal(bad2.ok, false);
  assert.equal(bad2.error, DAMAGED_HASH_NOTICE);

  const empty = decodeSetupHash("");
  assert.equal(empty.ok, true);
  assert.equal(empty.config, null);
});

console.log(`All ${passed} unit tests passed.`);
