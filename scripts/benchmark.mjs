#!/usr/bin/env node
// Multi-seed benchmark: for each disruption, compare
//   1. No response – the disruption on its own;
//   2. Playbook    – a fixed, transparent rule chosen from the disruption's category (written down in
//                    scripts/study.mjs before any results were looked at);
//   3. AeroFlo     – what the in-app advisor chooses (a response, or none) with its selection seed and validation
//                    seeds. It never sees the benchmark seeds.
//   4. Exploratory – only when the advisor chooses no response: the closest candidate, run anyway, so the report
//                    shows what was turned down.
// All of them run on the same scenario settings and the same benchmark seeds, so the comparison is out-of-sample
// with respect to seed. It is NOT independent validation: the playbook, the scenarios, the responses and the score
// all live inside the same synthetic model.
//
// Every detailed airport (vendor/zip2d/profiles.js) runs the same disruption templates, policies and seeds.
// Airports keep their own profiles (capacity, runways, flows, neighbours), which the benchmark does not hold
// fixed, so results describe each airport's own synthetic setup; they are not a like-for-like airport ranking.
//
//   npm run benchmark                       # 20 benchmark seeds, all 8 detailed airports, one process per airport
//   npm run benchmark -- --seeds 40 --focus LGA
//
// Writes docs/benchmark/<airport>/results.json, results.csv and README.md for each airport, and
// docs/benchmark/README.md, airports.json and airports.csv comparing them.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadModel } from "../vendor/zip2d/model-node.mjs";
import { DISRUPTIONS, PLAYBOOK, csvCell, eachAirport, fingerprint, gitCommit, pctText, playbookLabel, playbookText, signed } from "./study.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const N_SEEDS = Math.max(8, Math.min(200, Number(arg("seeds", 20)) || 20));
const FOCUS = String(arg("focus", "all")).toUpperCase();
const SEEDS = Array.from({ length: N_SEEDS }, (_, i) => 1001 + i);

const M = loadModel();
if (FOCUS !== "ALL" && !M.AIRPORT_PROFILES[FOCUS]) throw new Error(`--focus must be "all" or one of ${M.DETAILED_IDS.join(", ")} (detailed airport profiles); got ${FOCUS}`);
// The benchmark seeds must not overlap any seed the app selects, validates or evaluates on.
const VAL_SEEDS = M.advValidationSeeds(), appSeeds = [M.ADV_SELECT_SEED, ...VAL_SEEDS, ...M.advEvalSeeds(Math.max(...M.ADV_EVAL_OPTIONS))];
if (SEEDS.some(s => appSeeds.includes(s))) throw new Error("benchmark seeds overlap the in-app selection, validation or evaluation seeds");

// The composite score is kept apart from the individual measures, which are the app's own list.
const METRICS = M.EVAL_METRICS.map(([key, label, unit, dir, tol, scope]) => ({ key, label, unit, dir, tol, scope }));
const scopeTxt = sc => sc === "airport" ? "airport" : "network";
const num = v => typeof v === "number" && Number.isFinite(v) ? v : null;
const value = (r, k) => k === "ops" ? (num(r.depN) == null || num(r.holdN) == null ? null : r.depN + r.holdN) : num(r[k]);

// Student-t critical values (two-sided 95%) for small samples; normal approximation above 30.
const T95 = { 1: 12.71, 2: 4.30, 3: 3.18, 4: 2.78, 5: 2.57, 6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 10: 2.23, 12: 2.18, 15: 2.13, 19: 2.09, 20: 2.09, 25: 2.06, 29: 2.05, 30: 2.04 };
const t95 = df => { if (df > 30) return 1.96; const k = Object.keys(T95).map(Number).filter(x => x <= df).pop(); return T95[k]; };
// Summary of the values that exist; missing values are counted, never treated as zero.
function stats(all) {
  const xs = all.filter(v => v != null), n = xs.length, missing = all.length - n;
  if (!n) return { n: 0, missing, unavailable: true };
  const mean = xs.reduce((a, b) => a + b, 0) / n, sd = n > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0, half = n > 1 ? t95(n - 1) * sd / Math.sqrt(n) : 0;
  return { n, missing, mean, sd, meanCI95: [mean - half, mean + half], median: M.median(xs), medianCI95: M.medianCI(xs), q1: M.quantile(xs, 0.25), q3: M.quantile(xs, 0.75), min: Math.min(...xs), max: Math.max(...xs) };
}
const r2 = v => typeof v === "number" ? Math.round(v * 100) / 100 : v;
const round = o => JSON.parse(JSON.stringify(o, (k, v) => r2(v)));
const keep4 = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v)); // score summaries hold fractions
const ci = (c, d = 0) => c ? `${signed(c[0], d)} to ${signed(c[1], d)}` : "n/a";
const iwu = s => `${s.improved} / ${s.worsened} / ${s.unchanged}`; // seeds improved / worse / unchanged

if (FOCUS === "ALL") { await runAll(); process.exit(0); }
M.applyAirfield(FOCUS);
const t0 = Date.now(), rows = [], summary = [];
for (const sid of DISRUPTIONS) {
  const scen = M.SCEN[sid], stack = M.advTemplateFor([M.inst(sid)], FOCUS).stack, run = M.runner(stack); // the scenario template at this airport (lab defaults resolve to its own runways)
  const scenario = { id: sid, name: scen.name, category: scen.cat, params: stack[0].p, startMin: stack[0].start, durationMin: stack[0].dur, recoveryMin: stack[0].restore || 0 };
  const plan = M.plan(stack, { evaluate: false, run }), chosen = plan.chosen, lead = plan.candidate; // seeds 11 and 51–58 only
  const policies = [
    { id: "baseline", label: "No response", on: [] },
    { id: "playbook", label: playbookLabel(M, scen.cat), on: PLAYBOOK[scen.cat] || [] },
    { id: "aeroflo", label: chosen ? chosen.label : "No response", on: chosen ? chosen.on : [] },
    ...(!chosen && lead ? [{ id: "exploratory", label: lead.label, on: lead.on }] : []),
  ];
  const per = {};
  for (const seed of SEEDS) {
    const base = run([], seed);
    for (const p of policies) {
      const r = run(p.on, seed), pair = M.advPairRow({ seed, base, r });
      const row = { airport: FOCUS, disruption: sid, policy: p.id, response: p.label, seed, score: pair.withScore, scoreChange: pair.delta, scorePctChange: pair.pctChange == null ? null : 100 * pair.pctChange, scorePctStatus: pair.pctStatus, scoreOutcome: pair.outcome };
      for (const m of METRICS) row[m.key] = value(r, m.key);
      rows.push(row); (per[p.id] ||= []).push(row);
    }
  }
  const keys = [{ key: "score" }, ...METRICS];
  const pol = policies.map(p => ({ id: p.id, label: p.label, on: p.on, metrics: Object.fromEntries(keys.map(({ key }) => [key, round(stats(per[p.id].map(x => x[key])))])) }));
  // Paired comparisons on the same seed. The score uses the app's own summary and verdict rules.
  const score = (a, b) => { const s = M.advScoreSummary(per[a].map((x, i) => { const y = per[b][i], base = per.baseline[i].score, d = x.score == null || y.score == null ? null : x.score - y.score;
    return { seed: x.seed, baseScore: y.score, withScore: x.score, delta: d, pctChange: d != null && y.score > 0 ? d / y.score : null, outcome: d == null ? "unavailable" : M.advOutcome(d, base) }; }));
    const st = stats(per[a].map((x, i) => x.score == null || per[b][i].score == null ? null : x.score - per[b][i].score)); return { ...keep4(s), mean: r2(st.mean), sd: r2(st.sd), meanCI95: round(st.meanCI95) }; };
  const measures = (a, b) => Object.fromEntries(METRICS.map(m => { const d = per[a].map((x, i) => x[m.key] == null || per[b][i][m.key] == null ? null : x[m.key] - per[b][i][m.key]), ok = d.filter(v => v != null), lo = m.dir === "lo";
    return [m.key, { ...round(stats(d)), improved: ok.filter(v => lo ? v < -m.tol : v > m.tol).length, worsened: ok.filter(v => lo ? v > m.tol : v < -m.tol).length, unchanged: ok.filter(v => Math.abs(v) <= m.tol).length }]; }));
  const cmp = (a, b) => { const s = score(a, b); return { policy: a, against: b, score: s, ...(b === "baseline" ? { verdict: M.advClassify(s) } : {}), measures: measures(a, b) }; };
  const tested = chosen ? "aeroflo" : lead ? "exploratory" : null;
  summary.push({ disruption: sid, name: scen.name, category: scen.cat, scenario,
    aeroflo: { choice: chosen ? chosen.label : "No response", tested: tested && { policy: tested, label: (chosen || lead).label, on: (chosen || lead).on }, why: plan.decision.why, optionsScreened: plan.tested,
      selection: lead && { seed: M.ADV_SELECT_SEED, ...keep4(lead.screening), pctStatus: M.advPctStatus(lead.screening.base), passed: lead.passedScreening }, validation: lead && { seeds: VAL_SEEDS, ...keep4(lead.validation.score), passed: lead.validation.passed },
      candidates: keep4(plan.candidates.map(c => ({ label: c.label, on: c.on, selectionChange: c.screening.delta, validationChange: c.validation.score.change.median, validationImproved: c.validation.score.improved, validationWorsened: c.validation.score.worsened, passed: c.validation.passed }))) },
    policies: pol, paired: { tested: tested ? cmp(tested, "baseline") : null, playbookVsBaseline: cmp("playbook", "baseline"), aerofloVsPlaybook: cmp("aeroflo", "playbook") } });
  process.stdout.write(`${sid.padEnd(15)} AeroFlo: ${chosen ? chosen.label : "No response" + (lead ? ` (exploratory: ${lead.label})` : "")}\n`);
}

const commit = gitCommit(), command = `npm run benchmark -- --seeds ${N_SEEDS} --focus ${FOCUS}`, seedText = `${SEEDS[0]}–${SEEDS[SEEDS.length - 1]}`;
const meta = {
  model: M.MODEL, advisorMethod: M.ADV_METHOD, focusAirport: FOCUS, airportProfile: M.profileSummary(FOCUS), generated: new Date().toISOString().slice(0, 10), commit, node: process.version, runtimeSec: Math.round((Date.now() - t0) / 1000),
  command, fingerprint: fingerprint(["scripts/benchmark.mjs"]),
  evaluationSeeds: SEEDS, selectionSeed: M.ADV_SELECT_SEED, validationSeeds: VAL_SEEDS, inAppEvaluationSeeds: { start: M.ADV_EVAL_START, default: M.ADV_EVAL_DEFAULT, max: Math.max(...M.ADV_EVAL_OPTIONS) },
  horizonMin: 360, scoreWeights: { hold: M.ADV_W.hold, diversion: M.ADV_W.diversion, missing: M.ADV_W.missing }, meaningfulChange: { shareOfBaseline: M.ADV_W.helps, atLeastWeightedMin: M.ADV_W.helpsMin }, smallBaselineBelow: M.ADV_SMALL_BASE, verdictRules: M.ADV_RULES, assumptions: M.ASSUME,
  policies: { baseline: "The disruption with no response.", playbook: playbookText(M), aeroflo: `The in-app advisor's choice: screening on seed ${M.ADV_SELECT_SEED}, then a choice between the best candidates, or no response, on validation seeds ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}.`, exploratory: "Only where the advisor chooses no response: its closest candidate, run anyway." },
  metrics: METRICS.map(m => ({ key: m.key, label: m.label, unit: m.unit, betterWhen: m.dir === "lo" ? "lower" : "higher", unchangedWithin: m.tol, scope: m.scope })),
  scopes: { airport: `${FOCUS} only`, network: "all network airports, including the focus airport" },
  percentUnits: "rows[].scorePctChange and every CSV percentage are in percent (-36 = -36%). medianPctChange and pctChange elsewhere in the JSON are fractions (-0.36 = -36%).",
  outputs: [`docs/benchmark/${FOCUS}/README.md`, `docs/benchmark/${FOCUS}/results.json`, `docs/benchmark/${FOCUS}/results.csv`],
  caveats: [
    "All traffic is synthetic and generated from the seed; nothing is observed data.",
    "The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.",
    "Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.",
    "Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.",
    "The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.",
    "Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.",
    "Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.",
  ],
};

const dir = new URL(`../docs/benchmark/${FOCUS}/`, import.meta.url);
mkdirSync(dir, { recursive: true });
const cols = ["airport", "disruption", "policy", "response", "seed", "score", "scoreChange", "scorePctChange", "scorePctStatus", "scoreOutcome", ...METRICS.map(m => m.key)];
writeFileSync(new URL("results.csv", dir), [cols.join(","), ...rows.map(r => cols.map(c => csvCell(r[c] ?? "unavailable")).join(","))].join("\n") + "\n");

// Human-readable report.
const fmt = s => s.unavailable ? "unavailable" : `${s.median.toFixed(1)} [${s.q1.toFixed(1)}–${s.q3.toFixed(1)}]${s.missing ? ` (n=${s.n})` : ""}`;
const glance = s => { const t = s.paired.tested, a = s.aeroflo;
  return t ? `| ${s.name} | ${a.choice}${t.policy === "exploratory" ? `<br>_exploratory: ${a.tested.label}_` : ""} | ${Math.round(t.score.medianBase)} | ${signed(a.selection.delta)} | ${signed(a.validation.change.median)} | **${signed(t.score.change.median)}** (${ci(t.score.change.ci95)}) | ${pctText(t.score.medianPctChange, t.score.pctStatus)} | ${iwu(t.score)} | ${t.verdict.label} |`
    : `| ${s.name} | No response (no option changed the score) | ${Math.round(s.policies[0].metrics.score.median)} | — | — | — | — | — | — |`; };
const md = [`# AeroFlo benchmark: ${FOCUS}`, "",
  `> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated ${meta.generated} by \`${command}\` with ${meta.model.name} ${meta.model.version}, advisor method ${M.ADV_METHOD.version}, commit ${commit}, code fingerprint \`${meta.fingerprint.hash}\`.`, "",
  "## At a glance", "",
  `Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on ${N_SEEDS} other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.`, "",
  "| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |", "|---|---|---|---|---|---|---|---|---|",
  ...summary.map(glance), "",
  "## Design", "",
  `- **Disruptions** (lab defaults; settings below and in \`results.json\`): ${summary.map(s => s.name).join(", ")}.`,
  `- **Policies**: no response; a fixed rule-based playbook; AeroFlo's choice; and, where that is no response, its closest candidate as an exploratory run.`,
  `- **AeroFlo's choice**: screening on seed ${meta.selectionSeed}, then the best candidates against no response on validation seeds ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}. In the app, the choice is then evaluated on seeds from ${M.ADV_EVAL_START}, which can lower its verdict but never changes the choice.`,
  `- **Playbook rules** (fixed in advance, start 10 min after onset): ${meta.policies.playbook.join("; ")}.`,
  `- **Benchmark seeds**: ${seedText}, the same for every policy. None is a selection, validation or in-app evaluation seed.`,
  `- **Reported**: medians with quartiles. Paired differences use the same seed for both policies: the median, a distribution-free 95% interval for it, the mean with a 95% t-interval, and how many seeds improved, worsened or were unchanged. A score change counts only if it is at least ${Math.round(M.ADV_W.helps * 100)}% of the no-response score and at least ${M.ADV_W.helpsMin} weighted flight-minutes.`,
  `- **Percentages** are the median of the per-seed percentage changes. They are not shown when the median no-response score is under ${M.ADV_SMALL_BASE}, where a small absolute change looks huge; \`results.json\` keeps them with a status flag. A zero baseline has no percentage.`,
  `- **Disruption score** = departure delay + origin ground delay + ${meta.scoreWeights.hold} × airborne holding + ${meta.scoreWeights.diversion} min per diversion + ${meta.scoreWeights.missing} min per flight not operated (vs no response). Lower is better. It is a composite; the individual measures are reported separately.`, "",
  "## Results", ""];
for (const s of summary) {
  const sc = s.scenario, t = s.paired.tested, P = s.paired;
  md.push(`### ${s.name}`, "", `Scenario: \`${sc.id}\`, starts at minute ${sc.startMin}, lasts ${sc.durationMin} min${sc.recoveryMin ? `, ${sc.recoveryMin} min recovery` : ""}; parameters \`${JSON.stringify(sc.params)}\`.`, "", `AeroFlo's choice: **${s.aeroflo.choice}**. ${s.aeroflo.why}`, "");
  const name = p => ({ baseline: "No response", playbook: "Playbook: " + p.label, aeroflo: "AeroFlo: " + p.label, exploratory: "Exploratory: " + p.label })[p.id];
  md.push("Median [quartiles] across seeds:", "", `| Measure (scope; better when) | ${s.policies.map(name).join(" | ")} |`, `|---|${s.policies.map(() => "---").join("|")}|`, `| Disruption score (weighted min; airport; lower) | ${s.policies.map(p => fmt(p.metrics.score)).join(" | ")} |`);
  for (const m of METRICS) md.push(`| ${m.label} (${m.unit}; ${scopeTxt(m.scope)}; ${m.dir === "lo" ? "lower" : "higher"}) | ${s.policies.map(p => fmt(p.metrics[m.key])).join(" | ")} |`);
  const cols = [...(t ? [[t, `${t.policy === "exploratory" ? "Exploratory candidate" : "AeroFlo"} vs no response`]] : []), [P.playbookVsBaseline, "Playbook vs no response"], ...(s.aeroflo.choice === "No response" ? [] : [[P.aerofloVsPlaybook, "AeroFlo vs playbook"]])];
  md.push("", "Paired, same seed: median change; seeds improved / worse / unchanged:", "", `| Measure | ${cols.map(c => c[1]).join(" | ")} |`, `|---|${cols.map(() => "---").join("|")}|`, `| Disruption score (airport) | ${cols.map(([c]) => `${signed(c.score.change.median)}; ${iwu(c.score)}`).join(" | ")} |`);
  for (const m of METRICS) md.push(`| ${m.label} (${scopeTxt(m.scope)}) | ${cols.map(([c]) => { const x = c.measures[m.key]; return x.unavailable ? "unavailable" : `${signed(x.median, 1)}; ${iwu(x)}`; }).join(" | ")} |`);
  if (t) md.push("", `${t.policy === "exploratory" ? "Exploratory candidate" : "AeroFlo"} vs no response, score: median ${signed(t.score.change.median)} (95% interval ${ci(t.score.change.ci95)}); mean ${signed(t.score.mean)}, SD ${Math.round(t.score.sd)} (95% t-interval ${ci(t.score.meanCI95)}); range ${signed(t.score.change.min)} to ${signed(t.score.change.max)}; n = ${t.score.n}.`);
  md.push("");
}
// Flag weak, uncertain or surprising results automatically so they cannot be left out of the report.
const sameSet = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort()); // "A + B" and "B + A" are the same response
const flags = [];
for (const s of summary) {
  const t = s.paired.tested, b = s.paired.playbookVsBaseline, c = s.paired.aerofloVsPlaybook.score, chose = s.aeroflo.choice !== "No response", label = s.aeroflo.tested && s.aeroflo.tested.label;
  if (!t) { flags.push(`${s.name}: no option changed the score on the selection seed, so there was nothing to test.`); continue; }
  const counts = `${t.score.improved} of ${t.score.n} seeds improved, ${t.score.worsened} got worse`;
  if (!chose) flags.push(`${s.name}: AeroFlo chose no response. Its closest candidate (${label}) came out as "${t.verdict.label}" on the benchmark seeds (${counts})${t.verdict.key === "improved" ? ", so the advisor may have turned down something that helps in this model" : ""}.`);
  else if (t.verdict.key !== "improved") flags.push(`${s.name}: AeroFlo chose ${label}, but the benchmark verdict is "${t.verdict.label}" (${counts}).`);
  else if (t.score.worsened > 0) flags.push(`${s.name}: AeroFlo's choice improved the score overall but made it worse on ${t.score.worsened} of ${t.score.n} seeds.`);
  if (t.score.pctStatus !== "ok") flags.push(`${s.name}: the median no-response score is only ${Math.round(t.score.medianBase)} weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.`);
  if (b.verdict.key === "worsened") flags.push(`${s.name}: the playbook (${s.policies[1].label}) makes the score worse than doing nothing in this model (${b.score.worsened} of ${b.score.n} seeds). Check whether the modeled response is realistic before reading this as a finding.`);
  if (chose && sameSet(s.policies[1].on, s.policies[2].on)) flags.push(`${s.name}: AeroFlo chose exactly the playbook's response, so the two cannot differ here.`);
  else if (chose && c.change.ci95 && c.change.ci95[0] <= 0 && c.change.ci95[1] >= 0) flags.push(`${s.name}: AeroFlo and the playbook are not distinguishable (AeroFlo better on ${c.improved} seeds, worse on ${c.worsened}, about equal on ${c.unchanged}).`);
  if (chose) for (const m of METRICS) { const x = t.measures[m.key]; if (!x.unavailable && x.worsened > x.n / 2) flags.push(`${s.name}: AeroFlo's choice makes ${m.label.charAt(0).toLowerCase() + m.label.slice(1)} (${scopeTxt(m.scope)}) worse on ${x.worsened} of ${x.n} seeds.`); }
}
md.splice(md.indexOf("## Design"), 0, "## Weak, mixed or surprising results", "", ...(flags.length ? flags.map(f => `- ${f}`) : ["- None flagged."]), "");
md.push("## Airport profile", "", `${meta.airportProfile.name} (${FOCUS}), profile ${meta.airportProfile.profileVersion}. Runways (FAA data, ${meta.airportProfile.faa.effective}): ${meta.airportProfile.faa.runways.map(r => r.id).join(", ")}. Modeled hourly rate ${M.AP[FOCUS].cap} (synthetic). Synthetic: flows ${Object.values(meta.airportProfile.synthetic.flows).map(f => f.name).join(" / ")}; runway-loss shares ${Object.entries(meta.airportProfile.synthetic.runwayLossShare).map(([r, v]) => `${r} ${Math.round(v * 100)}%`).join(", ")}; metro neighbours ${meta.airportProfile.metro.filter(x => x !== FOCUS).join(", ") || "none in the network"}.`, "");
md.push("## Reproduce", "", "```bash", command, "```", "",
  `- Model: ${meta.model.name} ${meta.model.version} (${meta.model.date}); advisor method ${M.ADV_METHOD.version} (${M.ADV_METHOD.date}); code fingerprint \`${meta.fingerprint.hash}\` over ${meta.fingerprint.files.map(f => `\`${f}\``).join(", ")}. \`npm test\` fails if these files change without re-running the benchmark.`,
  `- Seeds: selection ${meta.selectionSeed}; validation ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}; benchmark ${seedText} (n = ${N_SEEDS}). Horizon ${meta.horizonMin} min; focus airport ${FOCUS}; default model assumptions.`,
  `- Outputs: ${meta.outputs.map(o => `\`${o}\``).join(", ")}. The run is deterministic: the same command and code give the same numbers.`, "",
  "## Caveats", "", ...meta.caveats.map(c => `- ${c}`), "", "Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).", "");
writeFileSync(new URL("README.md", dir), md.join("\n"));
writeFileSync(new URL("results.json", dir), JSON.stringify({ meta, flags, summary, rows }, null, 1) + "\n");
console.log(`${rows.length} policy runs on ${N_SEEDS} benchmark seeds in ${meta.runtimeSec}s → docs/benchmark/${FOCUS}/`);

/* Every airport, one process each, then one row per airport and disruption. Airport and network results stay separate. */
async function runAll() {
  const t0 = Date.now(), ids = [...M.DETAILED_IDS]; await eachAirport(fileURLToPath(import.meta.url), ids, ["--seeds", String(N_SEEDS)]);
  const all = ids.map(id => ({ id, ...JSON.parse(readFileSync(new URL(`../docs/benchmark/${id}/results.json`, import.meta.url), "utf8")) }));
  const mv = (t, k) => { const x = t.measures[k]; return x.unavailable ? null : { median: x.median, q1: x.q1, q3: x.q3, improved: x.improved, worsened: x.worsened, unchanged: x.unchanged, n: x.n }; };
  const table = all.flatMap(({ id, summary }) => summary.map(s => { const t = s.paired.tested, a = s.aeroflo, pv = s.paired.aerofloVsPlaybook.score, pb = s.paired.playbookVsBaseline;
    return { airport: id, disruption: s.disruption, name: s.name, choice: a.choice, tested: a.tested && a.tested.label, exploratory: !!t && t.policy === "exploratory",
      selection: a.selection && { change: a.selection.delta, base: a.selection.base, pctStatus: a.selection.pctStatus, passed: a.selection.passed }, validation: a.validation && { change: a.validation.change.median, improved: a.validation.improved, worsened: a.validation.worsened, unchanged: a.validation.unchanged, n: a.validation.n, passed: a.validation.passed },
      noResponseScore: t ? t.score.medianBase : s.policies[0].metrics.score.median, withScore: t && t.score.medianWith, change: t && t.score.change, pctChange: t && t.score.medianPctChange, pctStatus: t && t.score.pctStatus, improved: t && t.score.improved, worsened: t && t.score.worsened, unchanged: t && t.score.unchanged, n: t && t.score.n, verdict: t && t.verdict.key, verdictLabel: t && t.verdict.label,
      playbook: { label: s.policies[1].label, change: pb.score.change.median, verdict: pb.verdict.key, verdictLabel: pb.verdict.label }, vsPlaybook: { change: pv.change.median, ci95: pv.change.ci95, improved: pv.improved, worsened: pv.worsened, unchanged: pv.unchanged },
      measures: t && Object.fromEntries(METRICS.map(m => [m.key, mv(t, m.key)])) }; }));
  const command = `npm run benchmark -- --seeds ${N_SEEDS}`, d = new URL("../docs/benchmark/", import.meta.url), seedText = `${SEEDS[0]}–${SEEDS[SEEDS.length - 1]}`;
  const tally = {}; for (const r of table) { const k = `${r.exploratory ? "exploratory" : "chosen"}`; (tally[k] ||= {})[r.verdict] = (tally[k][r.verdict] || 0) + 1; }
  const meta = { model: M.MODEL, advisorMethod: M.ADV_METHOD, profileVersion: M.PROFILE_VERSION, airports: ids, generated: new Date().toISOString().slice(0, 10), commit: gitCommit(), command, wallSec: Math.round((Date.now() - t0) / 1000), fingerprint: fingerprint(["scripts/benchmark.mjs"]),
    evaluationSeeds: SEEDS, selectionSeed: M.ADV_SELECT_SEED, validationSeeds: VAL_SEEDS, disruptions: DISRUPTIONS, faaSource: M.FAA_RUNWAY_SOURCE, smallBaselineBelow: M.ADV_SMALL_BASE, metrics: all[0].meta.metrics, playbook: playbookText(M), tally,
    design: "Each airport runs the same disruption templates (lab defaults resolved at that airport), the same policies and the same benchmark seeds. Airport profiles are not held equal, so differences between airports reflect their synthetic profiles as much as the response." };
  writeFileSync(new URL("airports.json", d), JSON.stringify({ meta, rows: table, flags: Object.fromEntries(all.map(a => [a.id, a.flags])) }, null, 1) + "\n");
  const csv = [["airport", r => r.airport], ["disruption", r => r.disruption], ["aeroflo_choice", r => r.choice], ["tested_response", r => r.tested], ["exploratory", r => r.exploratory], ["no_response_score_median", r => r.noResponseScore], ["with_response_score_median", r => r.withScore], ["selection_seed_change", r => r.selection?.change], ["validation_median_change", r => r.validation?.change],
    ["median_change", r => r.change?.median], ["ci95_low", r => r.change?.ci95?.[0]], ["ci95_high", r => r.change?.ci95?.[1]], ["q1", r => r.change?.q1], ["q3", r => r.change?.q3], ["median_pct_change", r => r.pctChange == null ? null : r.pctChange * 100], ["pct_status", r => r.pctStatus], ["improved", r => r.improved], ["worse", r => r.worsened], ["unchanged", r => r.unchanged], ["n", r => r.n], ["verdict", r => r.verdictLabel],
    ["playbook", r => r.playbook.label], ["playbook_median_change", r => r.playbook.change], ["playbook_verdict", r => r.playbook.verdictLabel], ["vs_playbook_median_change", r => r.vsPlaybook.change], ["vs_playbook_improved", r => r.vsPlaybook.improved], ["vs_playbook_worse", r => r.vsPlaybook.worsened], ["vs_playbook_unchanged", r => r.vsPlaybook.unchanged],
    ...METRICS.map(m => [`${m.scope}_${m.key}_median_change`, r => r.measures?.[m.key]?.median])];
  writeFileSync(new URL("airports.csv", d), [csv.map(c => c[0]).join(","), ...table.map(r => csv.map(([, f]) => csvCell(f(r) ?? "unavailable")).join(","))].join("\n") + "\n");
  const md = ["# AeroFlo benchmark across detailed airports", "",
    `> **Internal comparison inside a synthetic model, not real-world evidence, not validation against real airport performance, and not for operational use.** Generated ${meta.generated} by \`${command}\` with ${M.MODEL.name} ${M.MODEL.version}, advisor method ${M.ADV_METHOD.version}, airport profiles ${M.PROFILE_VERSION}, commit ${meta.commit}.`, "",
    "## Design", "",
    `- **Airports**: ${ids.join(", ")}: every airport with a detailed profile in \`vendor/zip2d/profiles.js\`. Runway layouts are FAA data (${M.FAA_RUNWAY_SOURCE.name}, effective ${M.FAA_RUNWAY_SOURCE.effective}); hourly rates, flows, runway-loss shares and surface items are synthetic assumptions.`,
    `- **Matched setup**: at every airport, the same ${DISRUPTIONS.length} disruption templates (lab defaults resolved at that airport; a runway closure closes the runway with the largest modeled loss share), the same policies and the same ${N_SEEDS} benchmark seeds (${seedText}).`,
    `- **Separate seeds**: AeroFlo screens on seed ${M.ADV_SELECT_SEED} and chooses on seeds ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}. It never sees the benchmark seeds.`,
    "- **Not controlled**: each airport keeps its own capacity, runway layout, traffic share and neighbours. Only New York has metro neighbours in the network, so only New York airports pass capacity loss to neighbours. Read differences between airports as differences between synthetic profiles, not as findings about real airports.",
    "- **Scopes**: \"airport\" columns are the focus airport only; \"network\" columns are all 30 network airports, including the focus airport.", "",
    "## AeroFlo's choice vs no response, by airport", "",
    `Changes are the response minus no response, in weighted flight-minutes: negative is better. Where AeroFlo chose no response, the row shows its closest candidate, marked _exploratory_. Percentages are not shown when the no-response score is under ${M.ADV_SMALL_BASE}.`, "",
    "| Airport | Disruption | AeroFlo's choice | No-response score | Selection seed | Validation | Benchmark median (95% interval) | Median % | Improved / worse / unchanged | Verdict | Airport: avg dep delay (min) | Network: avg dep delay (min) |", "|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...table.map(r => `| ${r.airport} | ${r.name} | ${r.choice}${r.exploratory ? `; _exploratory: ${r.tested}_` : ""} | ${Math.round(r.noResponseScore)} | ${r.selection ? signed(r.selection.change) : "—"} | ${r.validation ? signed(r.validation.change) : "—"} | ${r.change ? `${signed(r.change.median)} (${ci(r.change.ci95)})` : "—"} | ${r.change ? pctText(r.pctChange, r.pctStatus) : "—"} | ${r.change ? iwu(r) : "—"} | ${r.verdictLabel || "—"} | ${signed(r.measures?.avgJfkDep?.median, 1)} | ${signed(r.measures?.avgNet?.median, 1)} |`), "",
    "## Weak, mixed or surprising results", "", ...all.flatMap(a => a.flags.length ? a.flags.map(f => `- **${a.id}**: ${f}`) : [`- **${a.id}**: none flagged.`]), "",
    "## Per-airport reports", "", ...ids.map(f => `- [${f}](${f}/README.md): per-policy, per-measure, per-seed results ([CSV](${f}/results.csv), [JSON](${f}/results.json)).`), "",
    "## Reproduce", "", "```bash", command, "```", "", `Deterministic: the same command and code give the same numbers. One process per airport (${meta.wallSec} s wall time here). Outputs: \`docs/benchmark/README.md\`, \`docs/benchmark/airports.json\`, \`docs/benchmark/airports.csv\` and \`docs/benchmark/<airport>/\`. The website shows the same files at \`/research\`.`, ""];
  writeFileSync(new URL("README.md", d), md.join("\n"));
  console.log(`Cross-airport summary → docs/benchmark/README.md, airports.json, airports.csv (${meta.wallSec}s)`);
}
