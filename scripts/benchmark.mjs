#!/usr/bin/env node
// Multi-seed benchmark: for each disruption, compare
//   1. Baseline   – the disruption with no response;
//   2. Playbook   – a fixed, transparent rule chosen from the disruption's category (written down in
//                   scripts/study.mjs before any results were looked at);
//   3. AeroFlo    – the response the in-app advisor picks, using only its own selection seed (11).
// All three run on the same scenario settings and the same evaluation seeds, which the advisor never sees,
// so the comparison is out-of-sample with respect to seed. It is NOT independent validation: the playbook,
// the scenarios, the responses and the score all live inside the same synthetic model.
//
//   npm run benchmark                       # 20 evaluation seeds, focus JFK
//   npm run benchmark -- --seeds 40 --focus LGA
//
// Writes docs/benchmark/<focus>/results.json, results.csv and README.md.
import { mkdirSync, writeFileSync } from "node:fs";
import { loadModel } from "../vendor/zip2d/model-node.mjs";
import { DISRUPTIONS, PLAYBOOK, fingerprint, gitCommit, playbookText } from "./study.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const N_SEEDS = Math.max(2, Math.min(200, Number(arg("seeds", 20)) || 20));
const FOCUS = String(arg("focus", "JFK")).toUpperCase();
const BENCH_SEED_START = 1001;
const EVAL_SEEDS = Array.from({ length: N_SEEDS }, (_, i) => BENCH_SEED_START + i);

const M = loadModel();
if (!["JFK", "LGA", "EWR"].includes(FOCUS)) throw new Error("--focus must be JFK, LGA or EWR");
M.applyAirfield(FOCUS);
// The benchmark seeds must not overlap the advisor's selection seed or any seed the app evaluates on.
const appSeeds = M.advEvalSeeds(Math.max(...M.ADV_EVAL_OPTIONS));
if (EVAL_SEEDS.includes(M.ADV_SELECT_SEED) || EVAL_SEEDS.some(s => appSeeds.includes(s))) throw new Error("benchmark seeds overlap the selection or in-app evaluation seeds");

const PLAYBOOK_TEXT = playbookText(M);

// key, label, unit, better when (lo = lower, hi = higher). The composite score comes first and is kept apart.
const METRICS = [
  ["score", "Disruption score", "weighted min", "lo"],
  ["avgJfkDep", "Avg departure delay", "min", "lo"],
  ["p95JfkDep", "95th-pct departure delay", "min", "lo"],
  ["jfkLate", "Departures 15+ min late", "flights", "lo"],
  ["avgJfkHold", "Avg airborne holding", "min", "lo"],
  ["p95JfkHold", "95th-pct airborne holding", "min", "lo"],
  ["thr", "Operations per hour (window)", "ops/hr", "hi"],
  ["ops", "Flights operated", "flights", "hi"],
  ["diverted", "Diversions", "flights", "lo"],
  ["groundMin", "Origin ground delay", "min", "lo"],
  ["peakRisk", "Peak risk index", "0–100", "lo"],
];
const num = v => typeof v === "number" && Number.isFinite(v) ? v : null;

// Student-t critical values (two-sided 95%) for small samples; normal approximation above 30.
const T95 = { 1: 12.71, 2: 4.30, 3: 3.18, 4: 2.78, 5: 2.57, 6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 10: 2.23, 12: 2.18, 15: 2.13, 19: 2.09, 20: 2.09, 25: 2.06, 29: 2.05, 30: 2.04 };
const t95 = df => { if (df > 30) return 1.96; const k = Object.keys(T95).map(Number).filter(x => x <= df).pop(); return T95[k]; };
const median = s => s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
// Summary of the values that exist; missing values are counted, never treated as zero.
function stats(all) {
  const xs = all.filter(v => v != null), n = xs.length, missing = all.length - n;
  if (!n) return { n: 0, missing, unavailable: true };
  const mean = xs.reduce((a, b) => a + b, 0) / n, sd = n > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0, half = n > 1 ? t95(n - 1) * sd / Math.sqrt(n) : 0;
  const s = [...xs].sort((a, b) => a - b);
  return { n, missing, mean, sd, ci95: [mean - half, mean + half], min: s[0], median: median(s), max: s[n - 1] };
}
const r2 = v => Math.round(v * 100) / 100;
const round = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(r2) : typeof v === "number" ? r2(v) : v]));

const t0 = Date.now(), rows = [], summary = [];
for (const sid of DISRUPTIONS) {
  const scen = M.SCEN[sid], stack = [M.inst(sid)];
  const scenario = { id: sid, name: scen.name, category: scen.cat, params: stack[0].p, startMin: stack[0].start, durationMin: stack[0].dur, recoveryMin: stack[0].restore || 0 };
  const pick = M.rank(stack).best; // selection on seed 11 only
  const policies = [
    { id: "baseline", label: "No response", on: [] },
    { id: "playbook", label: PLAYBOOK[scen.cat] ? PLAYBOOK[scen.cat].map(([k]) => M.MITS.find(m => m.key === k).name).join(" + ") : "No rule", on: PLAYBOOK[scen.cat] || [] },
    { id: "aeroflo", label: pick ? pick.label : "No response (advisor found none that helps)", on: pick ? pick.on.map(([k, at]) => [k, at]) : [] },
  ];
  const per = {};
  for (const seed of EVAL_SEEDS) {
    const normal = M.runHeadless(M.newCfg(), 360, seed).result; // normal day, for "flights operated" reference
    const res = {};
    for (const p of policies) res[p.id] = M.runHeadless(M.advCfg(stack, p.on), 360, seed).result; // same stack, same seed for every policy
    for (const p of policies) {
      const r = res[p.id], row = { disruption: sid, policy: p.id, response: p.label, seed,
        score: M.advCost(r, res.baseline), ops: num(r.depN) != null && num(r.holdN) != null ? r.depN + r.holdN : null, normalOps: (normal.depN || 0) + (normal.holdN || 0) };
      for (const [k] of METRICS) if (!(k in row)) row[k] = num(r[k]);
      rows.push(row); (per[p.id] ||= []).push(row);
    }
  }
  const pol = policies.map(p => ({ id: p.id, label: p.label, on: p.on, seeds: per[p.id].map(x => x.seed), metrics: Object.fromEntries(METRICS.map(([k]) => [k, round(stats(per[p.id].map(x => x[k])))])) }));
  // Paired comparisons, per measure: same seed, different policy. "Better" follows each measure's direction.
  const paired = (a, b, k, dir) => {
    const d = per[a].map((x, i) => x[k] == null || per[b][i][k] == null ? null : x[k] - per[b][i][k]), ok = d.filter(v => v != null), s = stats(d);
    const better = v => dir === "lo" ? v < -1e-9 : v > 1e-9, worse = v => dir === "lo" ? v > 1e-9 : v < -1e-9;
    return { ...round(s), better: ok.filter(better).length, worse: ok.filter(worse).length, ties: ok.filter(v => !better(v) && !worse(v)).length };
  };
  const cmp = (a, b) => Object.fromEntries(METRICS.map(([k, , , dir]) => [k, paired(a, b, k, dir)]));
  const pct = per.aeroflo.map((x, i) => { const b = per.baseline[i].score; return b > 0 ? 1 - x.score / b : 0; });
  summary.push({ disruption: sid, name: scen.name, category: scen.cat, scenario, window: `${scen.start}–${scen.start + scen.dur} min`,
    aeroflo: { label: policies[2].label, selectedOnSeed: M.ADV_SELECT_SEED, selectionPct: pick ? r2(pick.pct * 100) : null, evaluationMedianPct: r2(median([...pct].sort((a, b) => a - b)) * 100) },
    policies: pol, paired: { aerofloVsBaseline: cmp("aeroflo", "baseline"), playbookVsBaseline: cmp("playbook", "baseline"), aerofloVsPlaybook: cmp("aeroflo", "playbook") } });
  process.stdout.write(`${sid.padEnd(15)} AeroFlo: ${policies[2].label}\n`);
}

const commit = gitCommit(), command = `npm run benchmark -- --seeds ${N_SEEDS} --focus ${FOCUS}`;
const meta = {
  model: M.MODEL, focusAirport: FOCUS, generated: new Date().toISOString().slice(0, 10), commit, node: process.version, runtimeSec: Math.round((Date.now() - t0) / 1000),
  command, fingerprint: fingerprint(["scripts/benchmark.mjs"]),
  evaluationSeeds: EVAL_SEEDS, selectionSeed: M.ADV_SELECT_SEED, inAppEvaluationSeeds: { start: M.ADV_EVAL_START, default: M.ADV_EVAL_DEFAULT, max: Math.max(...M.ADV_EVAL_OPTIONS) },
  horizonMin: 360, scoreWeights: { hold: M.ADV_W.hold, diversion: M.ADV_W.diversion, missing: M.ADV_W.missing }, helpsThreshold: M.ADV_W.helps,
  policies: { baseline: "The disruption with no response.", playbook: PLAYBOOK_TEXT, aeroflo: `The in-app advisor's pick: every response at +${M.ADV_DEFAULT_AT} min, then the best pairs and start times, ranked on selection seed ${M.ADV_SELECT_SEED} only.` },
  metrics: METRICS.map(([key, label, unit, dir]) => ({ key, label, unit, betterWhen: dir === "lo" ? "lower" : "higher" })),
  outputs: [`docs/benchmark/${FOCUS}/README.md`, `docs/benchmark/${FOCUS}/results.json`, `docs/benchmark/${FOCUS}/results.csv`],
  caveats: [
    "All traffic is synthetic and generated from the seed; nothing is observed data.",
    "The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.",
    "Scenario parameters are the lab defaults; results at other severities, timings or airports may differ.",
    "The disruption score is a design choice; component metrics are reported so readers can weigh them differently.",
    "Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.",
  ],
};

const dir = new URL(`../docs/benchmark/${FOCUS}/`, import.meta.url);
mkdirSync(dir, { recursive: true });

const cols = ["disruption", "policy", "response", "seed", ...METRICS.map(([k]) => k), "normalOps"];
writeFileSync(new URL("results.csv", dir), [cols.join(","), ...rows.map(r => cols.map(c => { const v = r[c]; const s = typeof v === "number" ? String(r2(v)) : String(v ?? ""); return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(","))].join("\n") + "\n");

// Human-readable report.
const fmt = s => s.unavailable ? "unavailable" : `${s.mean.toFixed(1)} ± ${s.sd.toFixed(1)}; ${s.median.toFixed(1)} [${s.min.toFixed(1)}–${s.max.toFixed(1)}]${s.missing ? ` (n=${s.n})` : ""}`;
const sgn = v => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;
const pctTxt = v => `${v >= 0 ? "−" : "+"}${Math.abs(Math.round(v))}%`;
const md = [`# AeroFlo benchmark: ${FOCUS}`, "",
  `> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated ${meta.generated} by \`${command}\` with ${meta.model.name} ${meta.model.version}, commit ${commit}, code fingerprint \`${meta.fingerprint.hash}\`.`, "",
  "## At a glance", "",
  `Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the ${N_SEEDS} evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.`, "",
  "| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |", "|---|---|---|---|---|---|",
  ...summary.map(s => { const a = s.paired.aerofloVsBaseline.score, c = s.paired.aerofloVsPlaybook.score, none = s.aeroflo.selectionPct == null;
    return `| ${s.name} | ${s.aeroflo.label} | ${none ? "—" : pctTxt(s.aeroflo.selectionPct)} | ${none ? "—" : pctTxt(s.aeroflo.evaluationMedianPct)} | ${a.better} / ${a.worse} / ${a.ties} | ${c.better} / ${c.worse} / ${c.ties} |`; }), "",
  "## Design", "",
  `- **Disruptions** (lab defaults; settings below and in \`results.json\`): ${summary.map(s => s.name).join(", ")}.`,
  `- **Policies**: no response; a fixed rule-based playbook; and AeroFlo's pick, chosen by the in-app advisor on selection seed ${meta.selectionSeed}.`,
  `- **Playbook rules** (fixed in advance, start 10 min after onset): ${PLAYBOOK_TEXT.join("; ")}.`,
  `- **Evaluation**: every policy runs the same scenario settings on the same ${N_SEEDS} traffic seeds (${EVAL_SEEDS[0]}–${EVAL_SEEDS[EVAL_SEEDS.length - 1]}). None is the selection seed (${meta.selectionSeed}) or an in-app evaluation seed (${M.ADV_EVAL_START}–${appSeeds[appSeeds.length - 1]}).`,
  "- **Reported**: per policy, mean ± standard deviation; median [min–max] across seeds. Paired differences use the same seed for both policies: median difference, a 95% t-interval for the mean difference, and the count of seeds better, worse and tied in each measure's own direction.",
  `- **Disruption score** = departure delay + origin ground delay + ${meta.scoreWeights.hold} × airborne holding + ${meta.scoreWeights.diversion} min per diversion + ${meta.scoreWeights.missing} min per flight not operated (vs no response). Lower is better. It is a composite; the individual measures are reported separately.`, "",
  "## Results", ""];
for (const s of summary) {
  const sc = s.scenario;
  md.push(`### ${s.name}`, "", `Scenario: \`${sc.id}\`, starts at minute ${sc.startMin}, lasts ${sc.durationMin} min${sc.recoveryMin ? `, ${sc.recoveryMin} min recovery` : ""}; parameters \`${JSON.stringify(sc.params)}\`.`, "",
    `AeroFlo's pick: **${s.aeroflo.label}**${s.aeroflo.selectionPct != null ? ` (${pctTxt(s.aeroflo.selectionPct)} score on its selection seed; ${pctTxt(s.aeroflo.evaluationMedianPct)} median on the evaluation seeds)` : ""}.`, "");
  md.push(`| Measure (better when) | ${s.policies.map(p => `${p.id === "baseline" ? "No response" : p.id === "playbook" ? "Playbook: " + p.label : "AeroFlo: " + p.label}`).join(" | ")} |`, `|---|${s.policies.map(() => "---").join("|")}|`);
  for (const [k, l, u, dir] of METRICS) md.push(`| ${l} (${u}; ${dir === "lo" ? "lower" : "higher"}) | ${s.policies.map(p => fmt(p.metrics[k])).join(" | ")} |`);
  md.push("", "Paired, same seed (median difference; seeds better / worse / tied):", "",
    "| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |", "|---|---|---|---|");
  for (const [k, l] of METRICS) md.push(`| ${l} | ${["aerofloVsBaseline", "playbookVsBaseline", "aerofloVsPlaybook"].map(c => { const x = s.paired[c][k]; return x.unavailable ? "unavailable" : `${sgn(x.median)}; ${x.better} / ${x.worse} / ${x.ties}`; }).join(" | ")} |`);
  const a = s.paired.aerofloVsBaseline.score;
  md.push("", `Mean score difference, AeroFlo vs no response: ${a.mean.toFixed(0)} (95% CI ${a.ci95[0].toFixed(0)} to ${a.ci95[1].toFixed(0)}).`, "");
}
// Flag weak, uncertain or surprising results automatically so they cannot be left out of the report.
const flags = [];
for (const s of summary) {
  const a = s.paired.aerofloVsBaseline.score, b = s.paired.playbookVsBaseline.score, c = s.paired.aerofloVsPlaybook.score;
  const samePolicy = JSON.stringify(s.policies[1].on) === JSON.stringify(s.policies[2].on);
  if (s.aeroflo.selectionPct == null) flags.push(`${s.name}: the advisor found no response that helps; nothing to evaluate.`);
  else if (a.ci95[1] >= 0) flags.push(`${s.name}: AeroFlo's pick (${s.aeroflo.label}) looked good on its selection seed (${pctTxt(s.aeroflo.selectionPct)}) but its improvement on new seeds is not distinguishable from zero (better in ${a.better} of ${a.n}, worse in ${a.worse}).`);
  else if (a.worse > 0) flags.push(`${s.name}: AeroFlo's pick is better on average but worse than no response on ${a.worse} of ${a.n} seeds.`);
  if (s.aeroflo.selectionPct != null && s.aeroflo.evaluationMedianPct < s.aeroflo.selectionPct / 2) flags.push(`${s.name}: the evaluation median (${pctTxt(s.aeroflo.evaluationMedianPct)}) is less than half the selection-seed result (${pctTxt(s.aeroflo.selectionPct)}).`);
  if (b.ci95[0] > 0) flags.push(`${s.name}: the playbook (${s.policies[1].label}) makes the score worse than doing nothing in this model (worse in ${b.worse} of ${b.n} seeds). Check whether the modeled response is realistic before reading this as a finding.`);
  if (samePolicy && s.aeroflo.selectionPct != null) flags.push(`${s.name}: AeroFlo picked exactly the playbook's response, so the two cannot differ here.`);
  else if (s.aeroflo.selectionPct != null && c.ci95[0] <= 0 && c.ci95[1] >= 0) flags.push(`${s.name}: AeroFlo and the playbook are not distinguishable (${c.better} better, ${c.worse} worse, ${c.ties} tied).`);
  for (const [k, l, , dir] of METRICS.slice(1)) { const x = s.paired.aerofloVsBaseline[k];
    if (!x.unavailable && s.aeroflo.selectionPct != null && x.worse > x.n / 2) flags.push(`${s.name}: AeroFlo's pick worsens ${l.toLowerCase()} on ${x.worse} of ${x.n} seeds (${dir === "lo" ? "higher" : "lower"} than no response).`); }
}
md.splice(md.indexOf("## Design"), 0, "## Weak, mixed or surprising results", "", ...(flags.length ? flags.map(f => `- ${f}`) : ["- None flagged."]), "");
md.push("## Reproduce", "", "```bash", command, "```", "",
  `- Model: ${meta.model.name} ${meta.model.version} (${meta.model.date}); code fingerprint \`${meta.fingerprint.hash}\` over ${meta.fingerprint.files.map(f => `\`${f}\``).join(", ")}. \`npm test\` fails if these files change without re-running the benchmark.`,
  `- Seeds: selection ${meta.selectionSeed}; evaluation ${EVAL_SEEDS[0]}–${EVAL_SEEDS[EVAL_SEEDS.length - 1]} (n = ${N_SEEDS}). Horizon ${meta.horizonMin} min; focus airport ${FOCUS}; default model assumptions.`,
  `- Outputs: ${meta.outputs.map(o => `\`${o}\``).join(", ")}. The run is deterministic: the same command and code give the same numbers.`, "",
  "## Caveats", "", ...meta.caveats.map(c => `- ${c}`), "", "Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).", "");
writeFileSync(new URL("README.md", dir), md.join("\n"));
writeFileSync(new URL("results.json", dir), JSON.stringify({ meta, flags, summary, rows }, null, 1) + "\n");
console.log(`\n${rows.length} runs on ${N_SEEDS} evaluation seeds in ${meta.runtimeSec}s → docs/benchmark/${FOCUS}/`);
