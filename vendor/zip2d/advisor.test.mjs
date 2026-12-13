// Unit tests for the response advisor: loads the real model files into a sandbox and ranks responses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadModel } from "./model-node.mjs";

const { SCEN, MITS, runHeadless, advCfg, advRank, advOption, advCost, advSensitivity, advEvaluate, advEvalSeeds, EVAL_METRICS, ADV_SELECT_SEED, ADV_EVAL_DEFAULT, ADV_LIMITED_N, inst, rank: rankStack } = loadModel();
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

test("weight sensitivity reports counts over the 27-combination grid", () => {
  const a = rank(["comms_tower"]), se = advSensitivity(a.runs);
  assert.equal(se.total, 27);
  assert.ok(se.same >= 1 && se.same <= 27);
});

test("evaluation seeds are separate from the selection seed, deterministic and sized as documented", () => {
  const seeds = advEvalSeeds();
  assert.equal(seeds.length, ADV_EVAL_DEFAULT);
  assert.ok(!seeds.includes(ADV_SELECT_SEED));
  assert.deepEqual(seeds, advEvalSeeds(ADV_EVAL_DEFAULT));
  assert.equal(new Set(seeds).size, seeds.length);
  // never overlaps the benchmark (1001+) or the sensitivity study (2001+)
  assert.ok(advEvalSeeds(32).every(s => s < 1000));
  assert.throws(() => advEvaluate([{ seed: ADV_SELECT_SEED, base: {}, r: {} }], []), /selection seed/);
});

/* Synthetic results with known values, to check the summary arithmetic without running the model. */
const fake = o => ({ avgJfkDep: 10, p95JfkDep: 40, jfkLate: 20, avgJfkHold: 5, p95JfkHold: 15, thr: 60, depN: 100, holdN: 100, diverted: 2, peakRisk: 50, groundMin: 0, ...o });
test("evaluation summary: median, counts per direction, unavailable measures", () => {
  const on = [[MITS[0].key, 10]];
  const pairs = [
    { seed: 101, base: fake({}), r: fake({ avgJfkDep: 5, thr: 62, diverted: 2 }) },   // better delay, better throughput, same diversions
    { seed: 102, base: fake({}), r: fake({ avgJfkDep: 8, thr: 59, diverted: 3 }) },   // better delay, worse throughput, worse diversions
    { seed: 103, base: fake({}), r: fake({ avgJfkDep: 12, thr: 60.05, diverted: 1 }) }, // worse delay, unchanged throughput, better diversions
  ];
  const e = advEvaluate(pairs, on), m = k => e.metrics.find(x => x.key === k);
  assert.equal(e.n, 3);
  assert.equal(e.limited, 3 < ADV_LIMITED_N);
  assert.deepEqual(e.seeds, [101, 102, 103]);
  assert.equal(e.score.improved + e.score.worsened + e.score.unchanged, 3);
  assert.equal(e.score.median, [...e.perSeed.map(x => x.pct)].sort((a, b) => a - b)[1]);
  assert.deepEqual([m("avgJfkDep").improved, m("avgJfkDep").worsened, m("avgJfkDep").unchanged, m("avgJfkDep").median], [2, 1, 0, -2]);
  // higher throughput is better
  assert.deepEqual([m("thr").dir, m("thr").improved, m("thr").worsened, m("thr").unchanged], ["hi", 1, 1, 1]);
  assert.deepEqual([m("diverted").improved, m("diverted").worsened, m("diverted").unchanged], [1, 1, 1]);
  // every documented measure is present, and the composite score is kept apart from them
  assert.deepEqual(e.metrics.map(x => x.key), EVAL_METRICS.map(x => x[0]));
  assert.ok(!e.metrics.some(x => x.key === "score"));
  // a measure with no data is unavailable with a reason, not zero
  const none = advEvaluate(pairs.map(p => ({ ...p, base: fake({ p95JfkHold: null }), r: fake({ p95JfkHold: null }) })), on);
  const h = none.metrics.find(x => x.key === "p95JfkHold");
  assert.ok(h.unavailable && h.median === undefined && h.n === 0);
  const some = advEvaluate([{ ...pairs[0], r: fake({ p95JfkHold: null }) }, pairs[1]], on).metrics.find(x => x.key === "p95JfkHold");
  assert.equal(some.n, 1); assert.match(some.note, /missing in 1 seed/);
});

test("evaluation on real model runs is deterministic", () => {
  const stack = [inst("comms_tower")], a = rank(["comms_tower"]);
  const pairs = () => advEvalSeeds(3).map(seed => ({ seed, base: runHeadless(advCfg(stack, []), 360, seed).result, r: runHeadless(advCfg(stack, a.best.on), 360, seed).result }));
  const e1 = advEvaluate(pairs(), a.best.on), e2 = advEvaluate(pairs(), a.best.on);
  assert.deepEqual(e1, e2);
  assert.ok(e1.score.min <= e1.score.median && e1.score.median <= e1.score.max);
});

test("percentile delays are reported and at least the average", () => {
  const r = runHeadless(advCfg([inst("weather")], [])).result;
  assert.ok(r.p95JfkDep >= r.avgJfkDep && r.p95JfkHold >= r.avgJfkHold);
  // with no samples, averages and percentiles are unavailable (null), and the score still treats them as no minutes
  const empty = runHeadless(advCfg([inst("weather")], []), 1).result;
  assert.ok(empty.avgJfkHold === null || typeof empty.avgJfkHold === "number");
  assert.ok(Number.isFinite(advCost(empty, null)));
  assert.ok(r.jfkLate <= r.depN);
});
