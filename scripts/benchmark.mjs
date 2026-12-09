#!/usr/bin/env node
// Multi-seed benchmark: for each disruption, compare
//   1. Baseline   – the disruption with no response;
//   2. Playbook   – a fixed, transparent rule chosen from the disruption's category (written down below,
//                   before any results were looked at);
//   3. AeroFlo    – the response the in-app advisor picks, using only its own selection seed (11).
// All three are evaluated on the same evaluation seeds, which the advisor never sees, so the comparison
// is out-of-sample with respect to seed. It is NOT independent validation: the playbook, the scenarios,
// the responses and the score all live inside the same synthetic model.
//
//   npm run benchmark                       # 20 evaluation seeds, focus JFK
//   npm run benchmark -- --seeds 40 --focus LGA
//
// Writes docs/benchmark/<focus>/results.json, results.csv and README.md.
import { mkdirSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { loadModel } from "../vendor/zip2d/model-node.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const N_SEEDS = Math.max(2, Math.min(200, Number(arg("seeds", 20)) || 20));
const FOCUS = String(arg("focus", "JFK")).toUpperCase();
const EVAL_SEEDS = Array.from({ length: N_SEEDS }, (_, i) => 1001 + i); // disjoint from 11 (selection) and 1–6 (in-app check)

const M = loadModel();
if (!["JFK", "LGA", "EWR"].includes(FOCUS)) throw new Error("--focus must be JFK, LGA or EWR");
M.applyAirfield(FOCUS);
if (EVAL_SEEDS.includes(M.ADV_SELECT_SEED) || EVAL_SEEDS.some(s => M.ADV_CHECK_SEEDS.includes(s))) throw new Error("evaluation seeds overlap selection seeds");

// Representative disruptions: severe weather, runway closure, communications and data degradation, plus
// infrastructure and surface cases where no response may help (kept in on purpose).
const DISRUPTIONS = ["weather", "runway", "comms_tower", "comms_collapse", "feed", "power", "surface"];

// The rule-based playbook: one fixed response per category, started 10 min after onset. Written from the
// response descriptions, not tuned on results.
const PLAYBOOK = {
  Weather: [["gdp", 10]],                                  // meter arrivals to the reduced capacity
  "Airport surface": [["rwycfg", 10]],                     // move to the best available runway configuration
  Communications: [["backupComms", 10]],                   // switch to backup frequencies
  Data: [["manualProc", 10]],                              // fall back to manual coordination
  Infrastructure: [["backupComms", 10], ["manualProc", 10]],
};
const PLAYBOOK_TEXT = Object.entries(PLAYBOOK).map(([c, on]) => `${c} → ${on.map(([k, at]) => `${M.MITS.find(m => m.key === k).name} (+${at} min)`).join(" + ")}`);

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

// Student-t critical values (two-sided 95%) for small samples; normal approximation above 30.
const T95 = { 1: 12.71, 2: 4.30, 3: 3.18, 4: 2.78, 5: 2.57, 6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 10: 2.23, 12: 2.18, 15: 2.13, 19: 2.09, 20: 2.09, 25: 2.06, 29: 2.05, 30: 2.04 };
const t95 = df => { if (df > 30) return 1.96; const k = Object.keys(T95).map(Number).filter(x => x <= df).pop(); return T95[k]; };
function stats(xs) {
  const n = xs.length, mean = xs.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0, half = n > 1 ? t95(n - 1) * sd / Math.sqrt(n) : 0;
  const s = [...xs].sort((a, b) => a - b);
  return { n, mean, sd, ci95: [mean - half, mean + half], min: s[0], median: s[Math.floor((n - 1) / 2)], max: s[n - 1] };
}
const r2 = v => Math.round(v * 100) / 100;
const round = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(r2) : typeof v === "number" ? r2(v) : v]));

const t0 = Date.now(), rows = [], summary = [];
for (const sid of DISRUPTIONS) {
  const scen = M.SCEN[sid], stack = [M.inst(sid)];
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
    for (const p of policies) res[p.id] = M.runHeadless(M.advCfg(stack, p.on), 360, seed).result;
    for (const p of policies) {
      const r = res[p.id], row = { disruption: sid, policy: p.id, response: p.label, seed,
        score: M.advCost(r, res.baseline), ops: (r.depN || 0) + (r.holdN || 0), normalOps: (normal.depN || 0) + (normal.holdN || 0) };
      for (const [k] of METRICS) if (!(k in row)) row[k] = r[k];
      rows.push(row); (per[p.id] ||= []).push(row);
    }
  }
  const pol = policies.map(p => ({ id: p.id, label: p.label, on: p.on, metrics: Object.fromEntries(METRICS.map(([k]) => [k, round(stats(per[p.id].map(x => x[k])))])) }));
  // Paired comparisons on the disruption score: same seed, different policy.
  const paired = (a, b) => { const d = per[a].map((x, i) => x.score - per[b][i].score), s = stats(d); return { ...round(s), better: d.filter(v => v < -1e-9).length, worse: d.filter(v => v > 1e-9).length, ties: d.filter(v => Math.abs(v) <= 1e-9).length }; };
  summary.push({ disruption: sid, name: scen.name, category: scen.cat, window: `${scen.start}–${scen.start + scen.dur} min`, aeroflo: { label: policies[2].label, selectedOnSeed: M.ADV_SELECT_SEED, selectionPct: pick ? r2(pick.pct * 100) : null },
    policies: pol, paired: { aerofloVsBaseline: paired("aeroflo", "baseline"), playbookVsBaseline: paired("playbook", "baseline"), aerofloVsPlaybook: paired("aeroflo", "playbook") } });
  process.stdout.write(`${sid.padEnd(15)} AeroFlo: ${policies[2].label}\n`);
}

let commit = "unknown"; try { commit = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() + (execSync("git status --porcelain", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() ? " (uncommitted changes)" : ""); } catch { /* not a git checkout */ }
const meta = {
  model: M.MODEL, focusAirport: FOCUS, generated: new Date().toISOString().slice(0, 10), commit, node: process.version, runtimeSec: Math.round((Date.now() - t0) / 1000),
  evaluationSeeds: EVAL_SEEDS, selectionSeed: M.ADV_SELECT_SEED, inAppCheckSeeds: M.ADV_CHECK_SEEDS,
  scoreWeights: { hold: M.ADV_W.hold, diversion: M.ADV_W.diversion, missing: M.ADV_W.missing },
  playbook: PLAYBOOK_TEXT,
  caveats: [
    "All traffic is synthetic and generated from the seed; nothing is observed data.",
    "The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.",
    "Scenario parameters are the lab defaults; results at other severities, timings or airports may differ.",
    "The disruption score is a design choice; component metrics are reported so readers can weigh them differently.",
  ],
};

const dir = new URL(`../docs/benchmark/${FOCUS}/`, import.meta.url);
mkdirSync(dir, { recursive: true });

const cols = ["disruption", "policy", "response", "seed", ...METRICS.map(([k]) => k), "normalOps"];
writeFileSync(new URL("results.csv", dir), [cols.join(","), ...rows.map(r => cols.map(c => { const v = r[c]; const s = typeof v === "number" ? String(r2(v)) : String(v ?? ""); return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(","))].join("\n") + "\n");

// Human-readable report.
const fmt = s => `${s.mean.toFixed(1)} ± ${s.sd.toFixed(1)}`;
const md = [`# AeroFlo benchmark: ${FOCUS}`, "",
  `> Synthetic model output, not validation against real operations. Generated ${meta.generated} by \`npm run benchmark\` with ${meta.model.name} ${meta.model.version}, commit ${commit}.`, "",
  "## Design", "",
  `- **Disruptions** (lab defaults): ${summary.map(s => s.name).join(", ")}.`,
  `- **Policies**: no response; a fixed rule-based playbook; and AeroFlo's pick, chosen by the in-app advisor on selection seed ${meta.selectionSeed}.`,
  `- **Playbook rules** (fixed in advance, start 10 min after onset): ${PLAYBOOK_TEXT.join("; ")}.`,
  `- **Evaluation**: every policy on the same ${N_SEEDS} traffic seeds (${EVAL_SEEDS[0]}–${EVAL_SEEDS[EVAL_SEEDS.length - 1]}), none used for selection. Values are mean ± standard deviation across seeds; paired differences use the same seed for both policies, with a 95% t-interval.`,
  `- **Disruption score** = departure delay + origin ground delay + ${meta.scoreWeights.hold} × airborne holding + ${meta.scoreWeights.diversion} min per diversion + ${meta.scoreWeights.missing} min per flight not operated (vs no response). Lower is better.`, "",
  "## Results", ""];
for (const s of summary) {
  md.push(`### ${s.name}`, "", `AeroFlo's pick: **${s.aeroflo.label}**${s.aeroflo.selectionPct != null ? ` (−${s.aeroflo.selectionPct}% score on its selection seed)` : ""}.`, "");
  md.push(`| Metric | ${s.policies.map(p => `${p.id === "baseline" ? "No response" : p.id === "playbook" ? "Playbook: " + p.label : "AeroFlo: " + p.label}`).join(" | ")} |`, `|---|${s.policies.map(() => "---").join("|")}|`);
  for (const [k, l, u] of METRICS) md.push(`| ${l} (${u}) | ${s.policies.map(p => fmt(p.metrics[k])).join(" | ")} |`);
  const a = s.paired.aerofloVsBaseline, b = s.paired.playbookVsBaseline, c = s.paired.aerofloVsPlaybook;
  const line = (name, x) => `${name}: mean change ${x.mean.toFixed(0)} (95% CI ${x.ci95[0].toFixed(0)} to ${x.ci95[1].toFixed(0)}); lower in ${x.better} of ${x.n} seeds, higher in ${x.worse}, tied in ${x.ties}.`;
  md.push("", "Paired disruption-score differences (negative = better):", "", `- ${line("AeroFlo vs no response", a)}`, `- ${line("Playbook vs no response", b)}`, `- ${line("AeroFlo vs playbook", c)}`, "");
}
// Flag weak, uncertain or surprising results automatically so they cannot be left out of the report.
const flags = [];
for (const s of summary) {
  const a = s.paired.aerofloVsBaseline, b = s.paired.playbookVsBaseline, c = s.paired.aerofloVsPlaybook;
  if (s.aeroflo.selectionPct == null) flags.push(`${s.name}: the advisor found no response that helps; nothing to evaluate.`);
  else if (a.ci95[1] >= 0) flags.push(`${s.name}: AeroFlo's pick (${s.aeroflo.label}) looked good on its selection seed (−${s.aeroflo.selectionPct}%) but its improvement on new seeds is not distinguishable from zero (better in ${a.better} of ${a.n}).`);
  if (b.ci95[0] > 0) flags.push(`${s.name}: the playbook (${s.policies[1].label}) makes the score worse than doing nothing in this model (worse in ${b.worse} of ${b.n} seeds). Check whether the modeled response is realistic before reading this as a finding.`);
  if (s.aeroflo.selectionPct != null && c.ci95[0] <= 0 && c.ci95[1] >= 0) flags.push(`${s.name}: AeroFlo and the playbook are not distinguishable (${c.better} better, ${c.worse} worse, ${c.ties} tied).`);
}
md.splice(md.indexOf("## Results"), 0, "## Weak, uncertain or surprising results", "", ...(flags.length ? flags.map(f => `- ${f}`) : ["- None flagged."]), "");
md.push("## Caveats", "", ...meta.caveats.map(c => `- ${c}`), "", "Raw per-seed rows: [`results.csv`](results.csv). Full output, including the seeds and weights: [`results.json`](results.json).", "");
writeFileSync(new URL("README.md", dir), md.join("\n"));
writeFileSync(new URL("results.json", dir), JSON.stringify({ meta, flags, summary, rows }, null, 1) + "\n");
console.log(`\n${rows.length} runs on ${N_SEEDS} evaluation seeds in ${meta.runtimeSec}s → docs/benchmark/${FOCUS}/`);
