// The public Methods page, the model, the advisor and the checked-in study outputs must agree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { loadModel } from "./model-node.mjs";
import { fingerprint } from "../../scripts/study.mjs";

const root = p => new URL(`../../${p}`, import.meta.url);
const page = readFileSync(root("src/components/MethodsPage.tsx"), "utf8");
const json = p => JSON.parse(readFileSync(root(p), "utf8"));
// FACTS is a plain object literal, so it can be evaluated without compiling the page.
const FACTS = Function(`return (${page.match(/export const FACTS = (\{[\s\S]*?\n\});/)[1]})`)();

test("Methods page states the model's version and date", () => {
  const { MODEL } = loadModel();
  assert.match(page, new RegExp(`MODEL_VERSION = "${MODEL.version.replace(/\./g, "\\.")}"`));
  assert.match(page, new RegExp(`MODEL_DATE = "${MODEL.date}"`));
});

test("Methods page facts match the advisor: seeds, sample size, weights and grid", () => {
  const M = loadModel();
  assert.equal(FACTS.selectionSeed, M.ADV_SELECT_SEED);
  assert.equal(FACTS.evalSeedStart, M.ADV_EVAL_START);
  assert.equal(FACTS.evalDefault, M.ADV_EVAL_DEFAULT);
  assert.deepEqual(FACTS.evalOptions, [...M.ADV_EVAL_OPTIONS]);
  assert.equal(FACTS.limitedBelow, M.ADV_LIMITED_N);
  assert.deepEqual(FACTS.weights, { hold: M.ADV_W.hold, diversion: M.ADV_W.diversion, missing: M.ADV_W.missing });
  assert.equal(FACTS.helpsPct, Math.round(M.ADV_W.helps * 100));
  assert.deepEqual(JSON.parse(JSON.stringify(FACTS.weightGrid)), JSON.parse(JSON.stringify(M.ADV_SENS)));
  // no hard-coded copies of these numbers left in the page text
  assert.doesNotMatch(page, /\b27 weightings\b|seeds \(1–6\)|6 other seeds/);
});

const AIRPORTS = loadModel().DETAILED_IDS;
const studies = [...AIRPORTS].flatMap(id => [
  { name: `${id} benchmark`, file: `docs/benchmark/${id}/results.json`, extra: ["scripts/benchmark.mjs"], cmd: "npm run benchmark" },
  { name: `${id} sensitivity study`, file: `docs/research/${id}/sensitivity.json`, extra: ["scripts/sensitivity.mjs", "research/assumptions.json", "research/hypotheses.json"], cmd: "npm run sensitivity" },
]);
for (const s of studies) {
  test(`checked-in ${s.name} exists and is not stale`, () => {
    assert.ok(existsSync(root(s.file)), `${s.file} is missing; run \`${s.cmd}\``);
    const { meta } = json(s.file), { MODEL } = loadModel();
    assert.equal(meta.model.version, MODEL.version, `re-run \`${s.cmd}\` after changing the model`);
    assert.equal(meta.fingerprint?.hash, fingerprint(s.extra).hash, `the model or script changed since ${s.file} was generated; re-run \`${s.cmd}\``);
    for (const out of ["README.md", s.name.endsWith("benchmark") ? "results.csv" : "sensitivity.csv"]) assert.ok(existsSync(root(s.file.replace(/[^/]+$/, out))), `${out} is missing`);
  });
}

test("Methods page lists the detailed airports and profile version", () => {
  const M = loadModel();
  assert.deepEqual(FACTS.detailedAirports, [...M.DETAILED_IDS]);
  assert.equal(FACTS.profileVersion, M.PROFILE_VERSION);
  assert.equal(FACTS.networkAirports, M.AIRPORTS.length);
  assert.equal(FACTS.faaEffective, M.FAA_RUNWAY_SOURCE.effective);
});

test("airport benchmark: every airport ran the same disruptions, policies and seeds; the summary keeps airport and network apart", () => {
  const all = [...AIRPORTS].map(id => ({ id, ...json(`docs/benchmark/${id}/results.json`) })), ref = all[0].meta;
  for (const a of all) {
    assert.equal(a.meta.focusAirport, a.id);
    assert.deepEqual(a.meta.evaluationSeeds, ref.evaluationSeeds, `${a.id} seeds`);
    assert.equal(a.meta.selectionSeed, ref.selectionSeed);
    assert.deepEqual(a.summary.map(s => s.disruption), all[0].summary.map(s => s.disruption), `${a.id} disruptions`);
    assert.deepEqual(a.summary.map(s => s.policies.map(p => p.id)), all[0].summary.map(s => s.policies.map(p => p.id)));
    assert.deepEqual(a.meta.policies, ref.policies, `${a.id} policy definitions`);
    assert.ok(a.meta.airportProfile && a.meta.airportProfile.detailed && a.meta.airportProfile.faa.url, `${a.id} records its profile`);
    assert.ok(a.rows.every(r => r.airport === a.id));
    for (const m of a.meta.metrics) assert.ok(m.scope === "airport" || m.scope === "network", m.key);
  }
  const cross = json("docs/benchmark/airports.json");
  assert.deepEqual(cross.meta.airports, [...AIRPORTS]);
  assert.deepEqual(cross.meta.evaluationSeeds, ref.evaluationSeeds);
  assert.equal(cross.rows.length, AIRPORTS.length * all[0].summary.length);
  for (const r of cross.rows) assert.ok("airportDepDelay" in r && "networkDepDelay" in r && "networkDiversions" in r);
  assert.ok(existsSync(root("docs/benchmark/README.md")) && existsSync(root("docs/benchmark/airports.csv")));
});

test("cross-airport sensitivity summary covers every airport with the same design", () => {
  const cross = json("docs/research/airports.json");
  assert.deepEqual(cross.meta.airports, [...AIRPORTS]);
  for (const id of AIRPORTS) { const { meta } = json(`docs/research/${id}/sensitivity.json`);
    assert.equal(meta.samples, cross.meta.samples); assert.deepEqual(meta.evaluationSeeds, cross.meta.evaluationSeeds); assert.equal(meta.focusAirport, id); }
  assert.equal(cross.rows.length, AIRPORTS.length * 7);
});

test("benchmark: seeds are disjoint from selection and in-app evaluation, and every policy ran the same seeds and scenario", () => {
  const M = loadModel(), { meta, summary, rows } = json("docs/benchmark/JFK/results.json");
  const app = new Set(M.advEvalSeeds(Math.max(...M.ADV_EVAL_OPTIONS)));
  assert.ok(!meta.evaluationSeeds.includes(meta.selectionSeed));
  assert.ok(meta.evaluationSeeds.every(s => !app.has(s)), "benchmark seeds overlap in-app evaluation seeds");
  assert.deepEqual([meta.evaluationSeeds[0], meta.evaluationSeeds.at(-1)], FACTS.benchmarkSeeds, "Methods page benchmark seeds");
  for (const s of summary) {
    assert.equal(s.policies.length, 3);
    for (const p of s.policies) assert.deepEqual(p.seeds, meta.evaluationSeeds, `${s.disruption}/${p.id} seeds`);
    // identical scenario settings: the recorded settings are the lab defaults for this disruption
    const def = M.inst(s.disruption);
    assert.deepEqual(s.scenario.params, JSON.parse(JSON.stringify(def.p)));
    assert.deepEqual([s.scenario.startMin, s.scenario.durationMin], [def.start, def.dur]);
    // every measure is present for every policy, as a value or marked unavailable
    for (const p of s.policies) for (const m of meta.metrics) assert.ok(p.metrics[m.key] && (p.metrics[m.key].unavailable || Number.isFinite(p.metrics[m.key].median)), `${s.disruption}/${p.id}/${m.key}`);
    for (const c of Object.values(s.paired)) for (const m of meta.metrics) assert.ok(c[m.key], `paired ${m.key}`);
  }
  assert.equal(rows.length, summary.length * 3 * meta.evaluationSeeds.length);
  assert.ok(meta.command && meta.outputs.length === 3 && meta.policies.playbook.length);
});

test("sensitivity study: seeds disjoint, matches the Methods page, and lists what was not tested", () => {
  const M = loadModel(), { meta, summary } = json("docs/research/JFK/sensitivity.json");
  const others = new Set([M.ADV_SELECT_SEED, ...M.advEvalSeeds(Math.max(...M.ADV_EVAL_OPTIONS)), ...json("docs/benchmark/JFK/results.json").meta.evaluationSeeds]);
  assert.ok(meta.evaluationSeeds.every(s => !others.has(s)));
  assert.equal(meta.samples, FACTS.sensitivity.samples);
  assert.deepEqual([meta.evaluationSeeds[0], meta.evaluationSeeds.at(-1)], FACTS.sensitivity.seeds);
  assert.deepEqual([...meta.tested].sort(), Object.keys(M.ASSUME).sort());
  assert.ok(meta.notTested.length > 0);
  for (const s of summary) assert.ok(s.weightsOnly && s.seedVariation && s.measures.length === M.EVAL_METRICS.length, s.disruption);
});

test("research/assumptions.json defaults match the engine, and ranges contain them", () => {
  const { ASSUME } = loadModel(), { parameters } = json("research/assumptions.json");
  assert.deepEqual(Object.keys(parameters).sort(), Object.keys(ASSUME).sort());
  for (const [k, p] of Object.entries(parameters)) {
    assert.equal(p.default, ASSUME[k], k);
    assert.ok(p.low <= p.default && p.default <= p.high, `${k} default outside its range`);
  }
});

test("assumption overrides change results only when given", () => {
  const M = loadModel(), cfg = () => M.advCfg([M.inst("weather")], []);
  const a = M.runHeadless(cfg(), 360, 5).result, b = M.runHeadless(cfg(), 360, 5, {}).result, c = M.runHeadless(cfg(), 360, 5, { lossScale: 1.4 }).result;
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  assert.ok(c.avgJfkDep > a.avgJfkDep, "a more severe disruption should delay departures more");
  const d = M.runHeadless(cfg(), 360, 5, { capacityScale: 0.85 }).result;
  assert.ok(d.avgJfkDep > a.avgJfkDep, "less normal capacity should delay departures more");
  assert.equal(M.MODEL.warmupMin, M.ASSUME.warmupMin);
});
