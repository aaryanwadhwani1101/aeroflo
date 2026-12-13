// Loads the browser model files (data, engine, advisor) into a Node sandbox, unchanged, so tests and the
// benchmark run exactly the code the map runs. Each call returns an independent copy of the model.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8").replace(/^if \(typeof module.*$/m, "");

export function loadModel() {
  const sandbox = { Math, JSON, Map, Set, setTimeout, console };
  vm.createContext(sandbox);
  vm.runInContext(`const f1 = v => (Math.round(v * 10) / 10).toFixed(1);\n${read("profiles.js")}\n${read("data.js")}\n${read("engine.js")}\n${read("advisor.js")}
globalThis.api = { AIRPORT_PROFILES, DETAILED_IDS, METRO_GROUPS, PROFILE_VERSION, FAA_RUNWAY_SOURCE, validateProfile, profileSummary, profileModel, AIRFIELD, AIRPORTS, AP, FACILITIES, WX_SCOPE, FAC_GROUPS, SCOPE_ALIAS, metroMembers, SCEN, MITS, MODEL, ASSUME, runHeadless, newCfg, applyAirfield, advCfg, advRank, advPhase2, advOption, advCost, advParts, advSensitivity,
  advEvaluate, advEvalSeeds, advTemplateFor, advProfileFacts, advCompareSummary, EVAL_METRICS, METRIC_SCOPE, ADV_W, ADV_SENS, ADV_SELECT_SEED, ADV_EVAL_DEFAULT, ADV_EVAL_OPTIONS, ADV_EVAL_START, ADV_LIMITED_N, ADV_DEFAULT_AT, focus: () => FOC };`, sandbox);
  const api = sandbox.api;
  // Stack entry with a scenario's default parameters and timing, as the lab creates it.
  api.inst = (sid, over = {}) => { const s = api.SCEN[sid], p = {}; for (const q of s.params || []) p[q.key] = q.def; return { uid: 1, sid, p, start: s.start, dur: s.dur, restore: s.restore, ...over }; };
  // The advisor's full search (singles, then pairs and timings) on one seed, as the browser runs it.
  api.rank = (stack, seed = api.ADV_SELECT_SEED, assume) => {
    const runs = {};
    const go = list => { for (const [id, on] of list) runs[id] = { on, r: api.runHeadless(api.advCfg(stack, on), 360, seed, assume).result }; };
    go([["base", []], ...api.MITS.map(m => [m.key, [[m.key, api.ADV_DEFAULT_AT]]])]);
    go(api.advPhase2(runs));
    return { ...api.advRank(runs), runs };
  };
  return api;
}
