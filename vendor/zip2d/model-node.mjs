// Loads the browser model files (data, engine, advisor) into one function scope, unchanged, so tests, the benchmark
// and the sensitivity study run exactly the code the map runs. Each call returns an independent copy of the model.
import { readFileSync } from "node:fs";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8").replace(/^if \(typeof module.*$/m, "");
// The advisor's browser display code is not needed here (and needs a page), so only its calculation part is loaded.
const pure = text => text.slice(0, text.indexOf("/* ---------- background runner"));

export function loadModel() {
  const api = Function(`const f1 = v => (Math.round(v * 10) / 10).toFixed(1);\n${read("profiles.js")}\n${read("data.js")}\n${read("engine.js")}\n${pure(read("advisor.js"))}
return { Sim, WX_LOSS, AIRPORT_PROFILES, DETAILED_IDS, METRO_GROUPS, PROFILE_VERSION, FAA_RUNWAY_SOURCE, validateProfile, profileSummary, profileModel, AIRFIELD, AIRPORTS, AP, FACILITIES, WX_SCOPE, FAC_GROUPS, SCOPE_ALIAS, metroMembers, SCEN, MITS, MODEL, ASSUME, runHeadless, newCfg, applyAirfield,
  advCfg, advRank, advPhase2, advOption, advCost, advParts, advLabel, advSensitivity, advCandidates, advValidate, advDecide, advPlan, advChoose, advPairRow, advScoreSummary, advClassify, advOutcome, advThreshold, advPctStatus, advTradeoffs, medianCI, quantile, median,
  advEvaluate, advEvalSeeds, advValidationSeeds, advTemplateFor, advProfileFacts, advCompareSummary, CMP_MODES, EVAL_METRICS, METRIC_SCOPE, ADV_METHOD, ADV_W, ADV_SENS, ADV_RULES, ADV_CLASSES, ADV_SMALL_BASE, ADV_PCT_CAP, ADV_SELECT_SEED, ADV_VAL_START, ADV_VAL_N, ADV_CANDIDATES, ADV_EVAL_DEFAULT, ADV_EVAL_OPTIONS, ADV_EVAL_START, ADV_LIMITED_N, ADV_DEFAULT_AT, focus: () => FOC };`)();
  // Stack entry with a scenario's default parameters and timing, as the lab creates it.
  api.inst = (sid, over = {}) => { const s = api.SCEN[sid], p = {}; for (const q of s.params || []) p[q.key] = q.def; return { uid: 1, sid, p, start: s.start, dur: s.dur, restore: s.restore, ...over }; };
  // One simulated day at the current focus airport. Results are remembered per call of `runner`, so a day that two
  // policies share is simulated once.
  api.runner = (stack, assume) => { const seen = new Map();
    return (on, seed) => { const k = JSON.stringify([on, seed]); if (!seen.has(k)) seen.set(k, api.runHeadless(api.advCfg(stack, on), 360, seed, assume).result); return seen.get(k); }; };
  // The advisor's three-stage plan, as the browser runs it. { evaluate: false } stops after the choice is made.
  api.plan = (stack, { n = api.ADV_EVAL_DEFAULT, evaluate = true, assume, run = api.runner(stack, assume), trace } = {}) => {
    const g = api.advPlan(n, { evaluate }); let step = g.next();
    while (!step.done) { if (trace) trace.push(step.value); step = g.next(run(step.value.on, step.value.seed)); }
    return step.value;
  };
  return api;
}
