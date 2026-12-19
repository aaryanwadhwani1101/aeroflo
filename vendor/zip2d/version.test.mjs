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
  assert.deepEqual([FACTS.methodVersion, FACTS.methodDate], [M.ADV_METHOD.version, M.ADV_METHOD.date]);
  const val = M.advValidationSeeds();
  assert.deepEqual(FACTS.validationSeeds, [val[0], val.at(-1)]);
  assert.equal(FACTS.candidates, M.ADV_CANDIDATES);
  assert.equal(FACTS.helpsMin, M.ADV_W.helpsMin);
  assert.equal(FACTS.smallBaseline, M.ADV_SMALL_BASE);
  assert.deepEqual(FACTS.rules, { ...M.ADV_RULES });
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
    for (const s of a.summary) assert.deepEqual(s.policies.map(p => p.id), ["baseline", "playbook", "aeroflo", ...(s.aeroflo.choice === "No response" && s.aeroflo.tested ? ["exploratory"] : [])], `${a.id} ${s.disruption}: a case with no choice also runs its closest candidate`);
    assert.deepEqual(a.meta.policies, ref.policies, `${a.id} policy definitions`);
    assert.ok(a.meta.airportProfile && a.meta.airportProfile.detailed && a.meta.airportProfile.faa.url, `${a.id} records its profile`);
    assert.ok(a.rows.every(r => r.airport === a.id));
    for (const m of a.meta.metrics) assert.ok(m.scope === "airport" || m.scope === "network", m.key);
  }
  const cross = json("docs/benchmark/airports.json");
  assert.deepEqual(cross.meta.airports, [...AIRPORTS]);
  assert.deepEqual(cross.meta.evaluationSeeds, ref.evaluationSeeds);
  assert.equal(cross.rows.length, AIRPORTS.length * all[0].summary.length);
  for (const r of cross.rows) {
    const s = all.find(a => a.id === r.airport).summary.find(x => x.disruption === r.disruption);
    assert.equal(r.choice, s.aeroflo.choice, `${r.airport} ${r.disruption}: the summary repeats the airport's own result`);
    if (r.change) { assert.equal(r.change.median, s.paired.tested.score.change.median); assert.equal(r.improved + r.worsened + r.unchanged, r.n); }
    if (r.pctStatus === "zero") assert.equal(r.pctChange, null);
    assert.ok(r.measures === null || ("avgJfkDep" in r.measures && "avgNet" in r.measures));
  }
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
  const app = new Set([...M.advValidationSeeds(), ...M.advEvalSeeds(Math.max(...M.ADV_EVAL_OPTIONS))]);
  assert.ok(!meta.evaluationSeeds.includes(meta.selectionSeed));
  assert.deepEqual(meta.validationSeeds, M.advValidationSeeds());
  assert.ok(meta.evaluationSeeds.every(s => !app.has(s)), "benchmark seeds overlap in-app evaluation seeds");
  assert.deepEqual([meta.evaluationSeeds[0], meta.evaluationSeeds.at(-1)], FACTS.benchmarkSeeds, "Methods page benchmark seeds");
  for (const s of summary) {
    for (const p of s.policies) assert.deepEqual(rows.filter(r => r.disruption === s.disruption && r.policy === p.id).map(r => r.seed), meta.evaluationSeeds, `${s.disruption}/${p.id} seeds`);
    // identical scenario settings: the recorded settings are the lab defaults for this disruption
    const def = M.inst(s.disruption);
    assert.deepEqual(s.scenario.params, JSON.parse(JSON.stringify(def.p)));
    assert.deepEqual([s.scenario.startMin, s.scenario.durationMin], [def.start, def.dur]);
    // every measure is present for every policy, as a value or marked unavailable
    for (const p of s.policies) for (const m of meta.metrics) assert.ok(p.metrics[m.key] && (p.metrics[m.key].unavailable || Number.isFinite(p.metrics[m.key].median)), `${s.disruption}/${p.id}/${m.key}`);
    for (const c of Object.values(s.paired)) if (c) for (const m of meta.metrics) assert.ok(c.measures[m.key], `paired ${m.key}`);
  }
  assert.equal(rows.length, summary.reduce((t, s) => t + s.policies.length, 0) * meta.evaluationSeeds.length);
  assert.ok(meta.command && meta.outputs.length === 3 && meta.policies.playbook.length);
});

test("sensitivity study: seeds disjoint, matches the Methods page, and lists what was not tested", () => {
  const M = loadModel(), { meta, summary } = json("docs/research/JFK/sensitivity.json");
  const others = new Set([M.ADV_SELECT_SEED, ...M.advValidationSeeds(), ...M.advEvalSeeds(Math.max(...M.ADV_EVAL_OPTIONS)), ...json("docs/benchmark/JFK/results.json").meta.evaluationSeeds]);
  assert.ok(meta.evaluationSeeds.every(s => !others.has(s)));
  assert.equal(meta.samples, FACTS.sensitivity.samples);
  assert.deepEqual([meta.evaluationSeeds[0], meta.evaluationSeeds.at(-1)], FACTS.sensitivity.seeds);
  assert.deepEqual([...meta.tested].sort(), Object.keys(M.ASSUME).sort());
  assert.ok(meta.notTested.length > 0);
  for (const s of summary) assert.ok(s.weightsOnly && s.seedVariation && s.measures.length === M.EVAL_METRICS.length, s.disruption);
});

test("the results page reads the study files and offers every one as a download", () => {
  const src = readFileSync(root("src/components/ResearchPage.tsx"), "utf8"), copier = readFileSync(root("scripts/build-research.mjs"), "utf8");
  for (const f of ["docs/benchmark/airports.json", "docs/research/airports.json"]) assert.ok(src.includes(f), `${f} is imported, not retyped`);
  for (const f of ["docs/benchmark/${id}/results", "docs/research/${id}/sensitivity", "research/assumptions.json"]) assert.ok(copier.includes(f), f);
  const { meta } = json("docs/research/airports.json"), { parameters } = json("research/assumptions.json");
  assert.deepEqual(Object.keys(meta.ranges).sort(), Object.keys(parameters).sort(), "the page lists exactly the assumptions that were varied");
  for (const [k, p] of Object.entries(parameters)) { assert.deepEqual([meta.ranges[k].low, meta.ranges[k].high], [p.low, p.high], k); assert.ok(p.why, `${k} says why its range was chosen`); }
  assert.match(meta.rangesStatus, /not (been )?(expert-)?reviewed/i);
  assert.ok(meta.notTested.length > 0);
});

test("Methods page names every verdict and measure, and its contents list matches its sections", () => {
  const M = loadModel(), text = page.replace(/<[^>]+>/g, "").toLowerCase();
  for (const label of Object.values(M.ADV_CLASSES)) assert.ok(text.includes(label.toLowerCase()), `verdict "${label}"`);
  assert.equal(M.EVAL_METRICS.length, 14);
  for (const words of ["95th-percentile departure delay", "15 or more minutes late", "airborne holding", "operations per hour", "flights operated", "arrivals diverted away", "peak risk index", "ground delay at origin airports", "diversions", "peak delay passed 15 minutes"]) assert.ok(text.includes(words), words);
  const toc = [...page.slice(page.indexOf("const sections"), page.indexOf("];", page.indexOf("const sections"))).matchAll(/\["([a-z-]+)",/g)].map(m => m[1]), ids = [...page.matchAll(/<section id="([a-z-]+)"/g)].map(m => m[1]);
  assert.deepEqual(toc, ids);
  for (const [, id] of page.matchAll(/href="#([a-z-]+)"/g)) assert.ok(ids.includes(id), `#${id}`);
});

test("public text has no stale New York-only wording, sample sizes or results links", () => {
  const readme = readFileSync(root("README.md"), "utf8"), views = readFileSync(root("vendor/zip2d/ui_views.js"), "utf8"), shell = readFileSync(root("vendor/zip2d/index.html"), "utf8"), M = loadModel();
  for (const [name, text] of Object.entries({ readme, views, shell })) assert.doesNotMatch(text, /at New York's airports|NY-metro what-if|New York airports only|Focus NY\b/, name);
  assert.match(page, /href="\/research"/); assert.match(page, /href="\/research#sensitivity"/);
  const val = M.advValidationSeeds();
  assert.ok(readme.includes(`${val[0]}–${val.at(-1)}`), "README states the validation seeds");
  assert.ok(readme.includes("aeroflo.vercel.app/research"));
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

test("the findings in docs/PROJECT.md match the published studies", () => {
  const text = readFileSync(root("docs/PROJECT.md"), "utf8"), { rows } = json("docs/benchmark/airports.json"), sens = json("docs/research/airports.json");
  const chosen = rows.filter(r => !r.exploratory), n = v => chosen.filter(r => r.verdict === v).length, checks = Object.values(sens.meta.hypotheses).flat();
  for (const s of [`${rows.length} cases`, `chose a response in ${chosen.length} and preferred no response in ${rows.length - chosen.length}`, `${n("improved")} consistently improved`, `${n("mixed")} gave mixed results and ${n("worsened")} made it worse`,
    `${sens.rows.filter(r => r.shares.samePick < 0.75).length} of the ${sens.rows.length} choices`, `${checks.filter(h => h.result === "supported").length} of ${checks.length} hypothesis checks`, `${rows.filter(r => r.pctStatus !== "ok").length} of the ${rows.length} cases`]) assert.ok(text.includes(s), s);
});
