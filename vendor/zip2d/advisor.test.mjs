// Unit tests for the response advisor: loads the real model files into a sandbox and ranks responses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadModel } from "./model-node.mjs";

const { SCEN, MITS, runHeadless, advCfg, advRank, advOption, advCost, advSensitivity, advSeedCheck, inst, rank: rankStack } = loadModel();
const rank = ids => rankStack(ids.map(sid => inst(sid)));

test("recommends backup communications for a tower communications loss", () => {
  const a = rank(["comms_tower"]);
  assert.deepEqual(Array.from(a.best.on, ([k]) => k), ["backupComms"]);
  assert.ok(a.best.pct > 0.5, `expected a large improvement, got ${a.best.pct}`);
});

test("recommends manual procedures for a data-feed outage", () => {
  assert.deepEqual(Array.from(rank(["feed"]).best.on, ([k]) => k), ["manualProc"]);
});

test("says nothing clearly helps when no response improves the scenario", () => {
  const a = rank(["surface"]);
  assert.equal(a.best, null);
  assert.ok(a.singles.every(o => o.verdict !== "helps"));
});

test("responses with no effect are labeled as such, not as helping", () => {
  const a = rank(["weather"]);
  const comms = a.singles.find(o => o.on[0][0] === "backupComms");
  assert.equal(comms.verdict, "none");
});

test("stopping flights is penalized instead of looking like a cure", () => {
  const base = { avgJfkDep: 10, depN: 300, avgJfkHold: 5, holdN: 300, groundMin: 0, diverted: 0, peakRisk: 30 };
  const fewerFlights = { ...base, avgJfkDep: 9, depN: 200, holdN: 200 }; // slightly lower averages, 200 flights gone
  const o = advOption("x", [["gstop", 10]], fewerFlights, base);
  assert.equal(o.verdict, "worse");
  assert.ok(o.trade.some(t => t.includes("fewer")));
  assert.ok(advCost(fewerFlights, base) > advCost(base));
});

test("a ground delay program ends with the scenario instead of running all day", () => {
  const stack = [inst("weather")];
  const r = runHeadless(advCfg(stack, [["gdp", 10]])).result;
  // Before the fix it assigned ~28,000 minutes of ground delay for a 2-hour storm.
  assert.ok(r.groundMin < 20000, `ground delay ${r.groundMin} min`);
});

test("score parts add up to the total cost", () => {
  const base = runHeadless(advCfg([inst("weather")], [])).result, r = runHeadless(advCfg([inst("weather")], [["gdp", 10]])).result;
  const parts = Object.values(loadModel().advParts(r, base)).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(parts - advCost(r, base)) < 1e-6);
});

test("weight sensitivity and seed check report counts", () => {
  const stack = [inst("comms_tower")], a = rank(["comms_tower"]);
  const se = advSensitivity(a.runs);
  assert.equal(se.total, 27);
  assert.ok(se.same >= 1 && se.same <= 27);
  const pairs = [1, 2].map(seed => ({ seed, base: runHeadless(advCfg(stack, []), 360, seed).result, r: runHeadless(advCfg(stack, a.best.on), 360, seed).result }));
  const sc = advSeedCheck(pairs, a.best.on);
  assert.equal(sc.n, 2);
  assert.ok(sc.held <= 2 && sc.min <= sc.max);
});

test("percentile delays are reported and at least the average", () => {
  const r = runHeadless(advCfg([inst("weather")], [])).result;
  assert.ok(r.p95JfkDep >= r.avgJfkDep && r.p95JfkHold >= r.avgJfkHold);
  assert.ok(r.jfkLate <= r.depN);
});
