// Airport profiles: every detailed airport loads from vendor/zip2d/profiles.js, drives the focus-airport model,
// keeps airport and network measures apart, and fails loudly when its data is missing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadModel } from "./model-node.mjs";
import { DISRUPTIONS } from "../../scripts/study.mjs";

const M = loadModel();
// The model runs in a vm sandbox, so compare plain copies (its arrays have another realm's prototype).
const plain = x => JSON.parse(JSON.stringify(x)), eq = (a, b, msg) => assert.deepEqual(plain(a), plain(b), msg);
const EXPECTED = ["JFK", "LGA", "EWR", "LAX", "ORD", "DFW", "IAH", "DTW"];
const faa = JSON.parse(readFileSync(new URL("../../research/airport-sources/faa-nfdc-runways.json", import.meta.url), "utf8"));

test("all 8 detailed profiles load with valid, complete fields", () => {
  eq([...M.DETAILED_IDS], EXPECTED);
  for (const id of EXPECTED) {
    eq(M.validateProfile(id), [], id);
    const p = M.AIRPORT_PROFILES[id], s = M.profileSummary(id);
    for (const k of ["name", "region", "tracon"]) assert.ok(typeof p[k] === "string" && p[k], `${id}.${k}`);
    assert.ok(Math.abs(p.faa.arp[0]) <= 90 && Math.abs(p.faa.arp[1]) <= 180, `${id} coordinates`);
    assert.ok(M.AP[id] && M.AP[id].detailed && M.AP[id].cap > 0, `${id} is a network airport with a rate`);
    assert.equal(s.detailed, true); assert.equal(s.profileVersion, M.PROFILE_VERSION);
    assert.match(s.faa.url, /nfdc\.faa\.gov/); assert.ok(s.synthetic.origin, `${id} states where its assumptions come from`);
    const shares = Object.values(s.synthetic.runwayLossShare);
    assert.equal(shares.length, p.faa.runways.length, `${id}: one loss share per runway`);
    for (const v of shares) assert.ok(v > 0 && v < 1, `${id} loss share ${v}`);
  }
});

test("profile runway data matches the checked-in FAA extraction exactly", () => {
  for (const id of EXPECTED) {
    const src = faa.airports[id], prof = M.AIRPORT_PROFILES[id].faa;
    assert.equal(prof.name, src.name, `${id} FAA name`);
    eq(prof.arp, src.arp, `${id} reference point`);
    const norm = r => r.replace(/(^|\/)0/g, "$1");
    eq(prof.runways.map(r => [r[0], r[1], r[2]]), src.runways.map(r => [r.id.split("/").map(norm).join("/"), r.lengthFt, r.widthFt]), `${id} runways`);
  }
});

test("a missing or broken profile fails visibly instead of producing zeros", () => {
  const X = loadModel();
  assert.ok(X.validateProfile("ATL").length, "a network-only airport has no profile");
  assert.throws(() => X.applyAirfield("ATL"), /No detailed airport profile/);
  const bad = JSON.parse(JSON.stringify(X.AIRPORT_PROFILES.ORD));
  bad.model.flows.W.arr = ["99Z"]; delete bad.tracon;
  X.AIRPORT_PROFILES.BAD = bad;
  const errs = X.validateProfile("BAD");
  assert.ok(errs.some(e => /unknown runway end 99Z/.test(e)) && errs.some(e => /missing tracon/.test(e)), errs.join("; "));
  assert.equal(X.profileSummary("ATL").detailed, false);
});

test("selecting each airport updates runways, facilities, scenario defaults and scopes", () => {
  for (const id of EXPECTED) {
    M.applyAirfield(id);
    const p = M.AIRPORT_PROFILES[id];
    assert.equal(M.focus(), id);
    eq(Object.keys(M.AIRFIELD[id].rwy), p.faa.runways.map(r => r[0]));
    const runway = M.inst("runway");
    assert.ok(Object.keys(M.AIRFIELD[id].rwy).includes(runway.p.r1), `${id} closure default ${runway.p.r1} is one of its runways`);
    eq([...M.FAC_GROUPS["Airport facilities"]], [`${id}_TWR`, `${id}_GND`, p.tracon]);
    assert.ok(M.FACILITIES.some(f => f.id === p.tracon), `${id} TRACON ${p.tracon} is a facility`);
    eq({ ...M.WX_SCOPE["Airport only"] }, { [id]: 1 });
    assert.equal(M.WX_SCOPE["Metro area"][id], 1, `${id} metro weather includes itself at full strength`);
  }
  M.applyAirfield("JFK");
});

test("metro spill-over and alternates come from airport relationships, never the focus itself", () => {
  eq([...M.metroMembers("JFK")], ["JFK", "LGA", "EWR"]);
  for (const id of ["LAX", "ORD", "DFW", "IAH", "DTW"]) eq([...M.metroMembers(id)], [id], `${id} has no metro neighbours in the network`);
  for (const id of EXPECTED) { const alt = M.AIRFIELD[id].alternates; if (alt) assert.ok(!alt.includes(id), `${id} does not divert to itself`); }
  // Older links name the New York scopes; they still mean New York.
  eq({ ...M.WX_SCOPE["NY metro"] }, { JFK: 1, LGA: 0.95, EWR: 0.9, PHL: 0.5 });
});

test("every built-in disruption runs at every detailed airport", () => {
  for (const id of EXPECTED) {
    M.applyAirfield(id);
    for (const sid of DISRUPTIONS) {
      const t = M.advTemplateFor([M.inst(sid)], id), r = M.runHeadless(M.advCfg(t.stack, []), 360, 101).result;
      assert.equal(r.focus, id);
      for (const k of ["thr", "avgNet"]) assert.ok(Number.isFinite(r[k]), `${id} ${sid} ${k}`);
      assert.ok(r.avgJfkDep === null || Number.isFinite(r.avgJfkDep), `${id} ${sid} delay is a number or unavailable`);
    }
  }
  M.applyAirfield("JFK");
});

test("airport and network measures are separate and not conflated", () => {
  const scopes = M.EVAL_METRICS.map(m => m[5]);
  assert.ok(scopes.every(s => s === "airport" || s === "network"));
  const keys = M.EVAL_METRICS.map(m => m[0]);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.includes("focusDiverted") && keys.includes("diverted"));
  assert.equal(M.EVAL_METRICS.find(m => m[0] === "diverted")[5], "network");
  assert.equal(M.EVAL_METRICS.find(m => m[0] === "focusDiverted")[5], "airport");
  M.applyAirfield("ORD");
  const r = M.runHeadless(M.advCfg([M.inst("weather", { p: { scope: "Region", type: "Thunderstorms", sev: 1 } })], []), 360, 101).result;
  assert.ok(r.focusDiverted <= r.diverted, "diversions from the focus airport are a subset of network diversions");
  assert.ok(r.depN <= r.netDep, "focus-airport departures are a subset of network departures");
  M.applyAirfield("JFK");
});

test("identical inputs give identical results at every airport", () => {
  for (const id of ["LGA", "LAX", "DTW"]) {
    M.applyAirfield(id);
    const cfg = () => M.advCfg([M.inst("runway")], [["rwycfg", 10]]);
    eq(M.runHeadless(cfg(), 360, 103).result, M.runHeadless(cfg(), 360, 103).result, id);
  }
  M.applyAirfield("JFK");
});

test("profile-level assumptions only change results when given", () => {
  M.applyAirfield("JFK");
  const cfg = () => M.advCfg([M.inst("runway")], []);
  const base = M.runHeadless(cfg(), 360, 1001).result;
  eq(M.runHeadless(cfg(), 360, 1001, { focusCapScale: 1, rwyLossScale: 1 }).result, base);
  assert.ok(M.runHeadless(cfg(), 360, 1001, { focusCapScale: 0.8 }).result.avgJfkDep > base.avgJfkDep);
});

test("same-response comparison keeps one response and the same seeds, and reports template changes", () => {
  const stack = [M.inst("runway")], on = [["rwycfg", 10]], seeds = M.advEvalSeeds(8), out = [];
  for (const id of ["JFK", "ORD"]) {
    M.applyAirfield(id);
    const t = M.advTemplateFor(stack, id), run = M.runner(t.stack);
    out.push(M.advCompareSummary(id, { pairs: seeds.map(seed => ({ seed, base: run([], seed), r: run(on, seed) })), on, changes: t.changes, stack: t.stack }));
  }
  M.applyAirfield("JFK");
  for (const r of out) { assert.equal(r.mode, "same"); eq(r.response.on, on); eq(r.evaluation.on, on); assert.ok(!r.decision, "nothing is chosen in this mode"); }
  eq(out[0].evaluation.seeds, out[1].evaluation.seeds);
  eq(out[0].templateChanges, []);
  assert.match(out[1].templateChanges[0], /13R\/31L is not at ORD/);
  assert.equal(out[1].profile.closure.runway, M.AIRFIELD.ORD.def);
  for (const r of out) for (const m of r.evaluation.metrics) assert.ok(m.scope === "airport" || m.scope === "network");
});

test("independent comparison chooses separately at each airport, on the same seeds", () => {
  const out = [];
  for (const id of ["JFK", "ORD"]) {
    M.applyAirfield(id);
    const t = M.advTemplateFor([M.inst("weather")], id), plan = M.plan(t.stack, { n: 8 });
    out.push(M.advCompareSummary(id, { plan, changes: t.changes, stack: t.stack }));
    eq(out.at(-1).response.on, plan.candidate.on, `${id} shows its own candidate`);
    eq(out.at(-1).evaluation.on, plan.candidate.on);
    assert.equal(out.at(-1).selection.seed, M.ADV_SELECT_SEED);
    eq(out.at(-1).validation.seeds, M.advValidationSeeds());
  }
  M.applyAirfield("JFK");
  assert.ok(out.every(r => r.mode === "own"));
  eq(out[0].evaluation.seeds, out[1].evaluation.seeds);
  // JFK gets a response for the default storm and ORD gets none, so this is a real difference, not one shared answer
  assert.ok(out[0].decision.recommend !== out[1].decision.recommend, out.map(r => r.decision.recommend).join(" / "));
});
