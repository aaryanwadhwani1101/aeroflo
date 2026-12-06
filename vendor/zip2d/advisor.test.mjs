// Unit tests for the response advisor: loads the real model files into a sandbox and ranks responses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8").replace(/^if \(typeof module.*$/m, "");
const sandbox = { Math, JSON, Map, setTimeout, console };
vm.createContext(sandbox);
vm.runInContext(`const f1 = v => (Math.round(v * 10) / 10).toFixed(1);\n${read("data.js")}\n${read("engine.js")}\n${read("advisor.js")}
globalThis.api = { SCEN, MITS, runHeadless, advCfg, advRank, advPhase2, advOption, advCost };`, sandbox);
const { SCEN, MITS, runHeadless, advCfg, advRank, advPhase2, advOption, advCost } = sandbox.api;

const inst = sid => { const s = SCEN[sid], p = {}; for (const q of s.params || []) p[q.key] = q.def; return { uid: 1, sid, p, start: s.start, dur: s.dur, restore: s.restore }; };
function rank(ids) {
  const stack = ids.map(inst), runs = {};
  const go = list => { for (const [id, on] of list) runs[id] = { on, r: runHeadless(advCfg(stack, on)).result }; };
  go([["base", []], ...MITS.map(m => [m.key, [[m.key, 10]]])]);
  go(advPhase2(runs));
  return advRank(runs);
}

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
