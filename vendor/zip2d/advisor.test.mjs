// Unit tests for the response advisor: loads the real model files into a sandbox and ranks responses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadModel } from "./model-node.mjs";

const M = loadModel();
const { MITS, runHeadless, advCfg, advRank, advOption, advCost, advEvaluate, advEvalSeeds, advValidationSeeds, advScoreSummary, advClassify, advPairRow, advPctStatus, advTradeoffs, medianCI, EVAL_METRICS, ADV_RULES, ADV_SMALL_BASE, ADV_SELECT_SEED, ADV_EVAL_DEFAULT, ADV_EVAL_OPTIONS, ADV_LIMITED_N, inst } = M;
// Full three-stage plans are the slow part, so each one is computed once and shared by the tests that read it.
const plans = new Map(), day = new Map();
const plan = (sid, n = 8) => { const k = `${sid}/${n}`; if (!plans.has(k)) { const trace = []; plans.set(k, { ...M.plan([inst(sid)], { n, trace }), trace }); } return plans.get(k); };
// The selection-seed screening only.
const rank = sid => { if (!day.has(sid)) { const stack = [inst(sid)], runs = {}; for (const [id, on] of [["base", []], ...MITS.map(m => [m.key, [[m.key, 10]]])]) runs[id] = { on, r: runHeadless(advCfg(stack, on)).result }; day.set(sid, { ...advRank(runs), runs }); } return day.get(sid); };
const keys = on => Array.from(on, ([k]) => k);

test("screening finds backup communications for a tower communications loss, and manual procedures for a data outage", () => {
  assert.deepEqual(keys(rank("comms_tower").best.on), ["backupComms"]);
  assert.ok(rank("comms_tower").best.delta < 0, "an improvement is a negative change");
  assert.deepEqual(keys(rank("feed").best.on), ["manualProc"]);
});

test("screening says nothing clearly helps when no response improves the scenario", () => {
  const a = rank("surface");
  assert.equal(a.best, null);
  assert.ok(a.singles.every(o => o.verdict !== "helps"));
});

test("responses with no effect are labeled as such, not as helping", () => {
  const a = rank("weather");
  const comms = a.singles.find(o => o.on[0][0] === "backupComms");
  assert.equal(comms.verdict, "none");
});

test("stopping flights is penalized instead of looking like a cure", () => {
  const base = { avgJfkDep: 10, depN: 300, avgJfkHold: 5, holdN: 300, groundMin: 0, diverted: 0, peakRisk: 30 };
  const fewerFlights = { ...base, avgJfkDep: 9, depN: 200, holdN: 200 }; // slightly lower averages, 200 flights gone
  const o = advOption("x", [["gstop", 10]], fewerFlights, base);
  assert.equal(o.verdict, "worse");
  assert.ok(o.delta > 0);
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
  const parts = Object.values(M.advParts(r, base)).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(parts - advCost(r, base)) < 1e-6);
});

test("weight sensitivity reports counts over the 27-combination grid", () => {
  const se = plan("comms_tower").sensitivity;
  assert.equal(se.total, 27);
  assert.ok(se.same >= 1 && se.same <= 27);
  assert.equal(se.same + se.alternatives.reduce((t, x) => t + x.n, 0), 27);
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
  assert.throws(() => advEvaluate([{ seed: 51, base: {}, r: {} }], []), /validation seeds/);
  assert.throws(() => advEvaluate([{ seed: 101, base: {}, r: {} }, { seed: 101, base: {}, r: {} }], []), /distinct/);
});

test("selection, validation and evaluation seeds never overlap, at any sample size", () => {
  const val = advValidationSeeds();
  assert.equal(val.length, M.ADV_VAL_N);
  for (const n of ADV_EVAL_OPTIONS) { const all = [ADV_SELECT_SEED, ...val, ...advEvalSeeds(n)]; assert.equal(new Set(all).size, all.length, `n = ${n}`); }
});

test("the plan simulates selection, then validation, then evaluation, and the last stage cannot change the choice", () => {
  const p = plan("comms_tower"), phase = n => p.trace.filter(x => x.phase === n), seeds = n => [...new Set(phase(n).map(x => x.seed))];
  assert.deepEqual(p.trace.map(x => x.phase), [...p.trace.map(x => x.phase)].sort((a, b) => a - b), "stages run in order");
  assert.deepEqual(seeds(1), [ADV_SELECT_SEED]);
  assert.deepEqual(seeds(2), advValidationSeeds());
  assert.deepEqual(seeds(3), advEvalSeeds(8));
  // every evaluation day runs only no response and the one fixed choice
  const on = [...new Set(phase(3).map(x => JSON.stringify(x.on)))];
  assert.deepEqual(on, ["[]", JSON.stringify(p.candidate.on)]);
  const without = M.plan([inst("comms_tower")], { evaluate: false });
  assert.equal(without.evaluation, null);
  assert.equal(without.chosen.label, p.chosen.label, "the choice is the same without any evaluation");
});

test("a case with no chosen response still evaluates its closest candidate, labelled exploratory", () => {
  const p = plan("surface");
  assert.equal(p.chosen, null);
  assert.equal(p.decision.recommend, "none");
  assert.equal(p.decision.response, "No response");
  assert.ok(p.decision.exploratory && p.candidate.exploratory);
  assert.equal(p.evaluation.n, 8);
  assert.match(p.decision.why, /exploratory candidate/);
  assert.ok(["supports", "contradicts"].includes(p.decision.support));
});

test("the decision never turns a weak evaluation into a recommendation", () => {
  const cand = { label: "X", passedScreening: true, exploratory: false }, r = { tested: 9 };
  const ev = key => ({ classification: { key, label: M.ADV_CLASSES[key], counts: "" } });
  const decide = (key, chosen = cand) => M.advDecide({ chosen, leading: cand }, ev(key), r).recommend;
  assert.deepEqual(["improved", "mixed", "insufficient", "none", "worsened"].map(k => decide(k)), ["response", "unclear", "unclear", "none", "none"]);
  // not chosen in validation: a good evaluation is reported as contradicting, but does not switch the answer
  assert.equal(decide("improved", null), "none");
  assert.equal(M.advDecide({ chosen: null, leading: cand }, ev("improved"), r).support, "contradicts");
  assert.equal(M.advDecide({ chosen: null, leading: null }, null, r).recommend, "none");
});

/* Score pairs with known values: [no-response score, with-response score]. */
const summary = pairs => advScoreSummary(pairs.map(([a, b], i) => ({ seed: 101 + i, baseScore: a, withScore: b, delta: a == null || b == null ? null : b - a, pctChange: a > 0 && b != null ? (b - a) / a : null, outcome: a == null || b == null ? "unavailable" : M.advOutcome(b - a, a) })));
const many = (n, pair) => Array.from({ length: n }, () => pair), verdict = pairs => advClassify(summary(pairs)).key;

test("verdicts follow the documented rules", () => {
  assert.equal(verdict(many(8, [2000, 1000])), "improved");
  assert.equal(verdict(many(8, [2000, 3000])), "worsened");
  assert.equal(verdict(many(8, [2000, 2010])), "none");
  assert.equal(verdict(many(7, [2000, 1000])), "insufficient", "too few seeds is never a success");
  assert.equal(verdict([...many(5, [2000, 1000]), ...many(3, [2000, 3000])]), "mixed", "a better median with several worse seeds is mixed");
  assert.equal(verdict([...many(4, [2000, 1000]), ...many(4, [2000, 3000])]), "mixed", "a tie between better and worse is mixed");
  // exactly at the limits: 6 of 8 improved and 1 of 8 worse
  assert.equal(verdict([...many(6, [2000, 1000]), [2000, 2000], [2000, 3000]]), "improved");
  assert.equal(verdict([...many(6, [2000, 1000]), ...many(2, [2000, 3000])]), "mixed");
  assert.deepEqual([ADV_RULES.improvedShare, ADV_RULES.worsenedShareMax], [0.75, 0.125]);
});

test("absolute and percentage changes: paired first, then summarised", () => {
  const s = summary([[1000, 900], [2000, 1000], [4000, 3800]]);
  assert.equal(s.change.median, -200);        // median of -100, -1000, -200
  assert.equal(s.medianPctChange, -0.1);      // median of -10%, -50%, -5%
  assert.equal(s.medianBase, 2000); assert.equal(s.medianWith, 1000);
  assert.equal(s.pctStatus, "ok");
  assert.deepEqual([s.improved, s.worsened, s.unchanged], [3, 0, 0]);
});

test("small, zero, missing, negative and extreme cases never produce a false percentage", () => {
  assert.deepEqual([0, 1, ADV_SMALL_BASE - 1, ADV_SMALL_BASE].map(advPctStatus), ["zero", "small", "small", "ok"]);
  // a tiny baseline: +500% is only 50 weighted flight-minutes, below the meaningful amount
  const small = summary(many(8, [10, 60]));
  assert.equal(small.pctStatus, "small"); assert.equal(small.change.median, 50); assert.equal(small.unchanged, 8);
  assert.equal(advClassify(small).key, "none");
  // zero baseline: undefined, not 0%
  const zero = summary(many(8, [0, 500]));
  assert.equal(zero.pctStatus, "zero"); assert.equal(zero.medianPctChange, null); assert.equal(zero.pctN, 0); assert.equal(zero.change.median, 500);
  assert.equal(advClassify(zero).key, "worsened");
  // a real reduction to zero is -100%
  assert.equal(summary(many(8, [1000, 0])).medianPctChange, -1);
  // missing seeds are counted and left out, not treated as zero
  const gaps = summary([...many(8, [2000, 1000]), [null, 5], [5, null]]);
  assert.deepEqual([gaps.n, gaps.missing, gaps.change.median], [8, 2, -1000]);
  const none = summary([[null, null]]);
  assert.deepEqual([none.n, none.change.median, none.medianPctChange, none.pctStatus], [0, null, null, null]);
  assert.equal(advClassify(none).key, "insufficient");
  // extreme values keep their exact value for exports
  assert.equal(summary(many(8, [1000, 101000])).medianPctChange, 100);
  // real runs: no result means unavailable
  assert.deepEqual((({ delta, pctChange, outcome }) => ({ delta, pctChange, outcome }))(advPairRow({ seed: 101, base: null, r: null })), { delta: null, pctChange: null, outcome: "unavailable" });
});

test("the interval for a median needs six values and stays inside the data", () => {
  assert.equal(medianCI([1, 2, 3, 4, 5]), null);
  assert.deepEqual(medianCI([6, 1, 5, 2, 4, 3]), [1, 6]);
  assert.deepEqual(medianCI(Array.from({ length: 16 }, (_, i) => i + 1)), [4, 13]); // standard order statistics for n = 16
});

test("a response that worsens a measure on most seeds is listed as a trade-off even if the score improves", () => {
  const base = { n: 8, tol: 0, unit: "flights", scope: "network" };
  const t = advTradeoffs([{ ...base, key: "diverted", label: "D", dir: "lo", median: 2, worsened: 6 }, { ...base, key: "thr", label: "T", dir: "hi", median: -1, worsened: 5 }, { ...base, key: "late", label: "L", dir: "lo", median: 1, worsened: 4 }, { ...base, key: "x", unavailable: "none" }]);
  assert.deepEqual(t.map(x => x.key), ["diverted", "thr"]);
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
  assert.equal(e.score.change.median, [...e.perSeed.map(x => x.delta)].sort((a, b) => a - b)[1]);
  assert.equal(e.classification.key, "insufficient");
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

test("the whole analysis is deterministic and its range contains its median", () => {
  const a = plan("comms_tower"), b = M.plan([inst("comms_tower")], { n: 8 });
  assert.deepEqual(a.evaluation, b.evaluation);
  const c = a.evaluation.score.change;
  assert.ok(c.min <= c.q1 && c.q1 <= c.median && c.median <= c.q3 && c.q3 <= c.max);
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
