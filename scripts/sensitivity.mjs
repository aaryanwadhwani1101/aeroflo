#!/usr/bin/env node
// Assumption-sensitivity study. The benchmark varies only the traffic seed; this varies the model's own
// uncertain assumptions (research/assumptions.json) and asks, for each disruption:
//   - does the advisor still pick the same response?
//   - does its pick still beat doing nothing, and the rule-based playbook?
//   - which assumptions drive the result?
// It also checks the pre-registered hypotheses in research/hypotheses.json.
//
//   npm run sensitivity                          # 24 assumption samples, 4 traffic seeds each, all 8 detailed airports
//   npm run sensitivity -- --samples 64 --seeds 6 --focus EWR
//
// Writes docs/research/<airport>/README.md, sensitivity.json and sensitivity.csv. With --focus all (the default)
// each airport runs in its own process and docs/research/README.md, airports.json and airports.csv compare them.
// The assumption ranges are placeholders until reviewed by aviation experts; see research/README.md.
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadModel } from "../vendor/zip2d/model-node.mjs";
import { DISRUPTIONS, PLAYBOOK, fingerprint, gitCommit, playbookLabel } from "./study.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const N = Math.max(4, Math.min(500, Number(arg("samples", 24)) || 24));
const K = Math.max(1, Math.min(20, Number(arg("seeds", 4)) || 4));
const FOCUS = String(arg("focus", "all")).toUpperCase();
const SAMPLE_SEED = 2026;                                            // fixes which assumption sets are drawn
const EVAL_SEEDS = Array.from({ length: K }, (_, i) => 2001 + i);    // traffic seeds, disjoint from selection (11)

const readText = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const hashOf = text => createHash("sha256").update(text).digest("hex").slice(0, 16);
const rangesText = readText("research/assumptions.json"), hypText = readText("research/hypotheses.json");
const RANGES = JSON.parse(rangesText).parameters, NOT_TESTED = JSON.parse(rangesText).notTested || [], CHANGES = JSON.parse(rangesText).designChanges || [], HYP = JSON.parse(hypText).hypotheses;
const PARAMS = Object.keys(RANGES);

const M = loadModel();
if (FOCUS !== "ALL" && !M.AIRPORT_PROFILES[FOCUS]) throw new Error(`--focus must be "all" or one of ${M.DETAILED_IDS.join(", ")}; got ${FOCUS}`);
if (FOCUS !== "ALL") M.applyAirfield(FOCUS);
for (const p of PARAMS) if (M.ASSUME[p] !== RANGES[p].default) throw new Error(`research/assumptions.json default for ${p} (${RANGES[p].default}) does not match the engine (${M.ASSUME[p]})`);

// Latin hypercube sample: each parameter's range is cut into N strata and every stratum is used once, so
// N samples cover each range evenly. Seeded, so the same N always gives the same assumption sets.
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rng = mulberry32(SAMPLE_SEED);
const samples = Array.from({ length: N }, () => ({}));
for (const p of PARAMS) {
  const { low, high, integer } = RANGES[p], order = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((stratum, i) => { const v = low + (high - low) * (stratum + rng()) / N; samples[i][p] = integer ? Math.round(v) : Math.round(v * 1000) / 1000; });
}

// Spearman rank correlation, with average ranks for ties.
function ranks(xs) {
  const idx = xs.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = new Array(xs.length);
  for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; }
  return r;
}
function spearman(xs, ys) {
  const a = ranks(xs), b = ranks(ys), n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da && db ? num / Math.sqrt(da * db) : 0;
}
const quantile = (xs, q) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))] : null; };
const r3 = v => v == null ? null : Math.round(v * 1000) / 1000;
const pct = v => { const r = Math.round(v * 100); return r === 0 ? "0%" : `${r > 0 ? "−" : "+"}${Math.abs(r)}%`; }; // score change, as the app shows it
const f1 = v => v == null ? "—" : (Math.round(v * 10) / 10).toFixed(1).replace(/^-0\.0$/, "0.0");

// Individual measures whose change (pick minus no response) is tracked across assumption sets.
const MEASURES = M.EVAL_METRICS.map(([key, label, unit, dir, , scope]) => ({ key, label, unit, dir, scope }));
const scopeTxt = sc => sc === "airport" ? `${FOCUS} only` : "all airports";
const measure = (r, k) => k === "ops" ? (r.depN == null || r.holdN == null ? null : r.depN + r.holdN) : (typeof r[k] === "number" && Number.isFinite(r[k]) ? r[k] : null);
const mean = xs => { const v = xs.filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

// One assumption set and one disruption: the advisor's pick on the selection seed, then the mean score of
// no response, the playbook and the pick across the evaluation seeds, plus the pick's mean change in each measure.
function evaluate(sid, assume) {
  const scen = M.SCEN[sid], stack = [M.inst(sid)], ranked = M.rank(stack, M.ADV_SELECT_SEED, assume), best = ranked.best;
  const pb = PLAYBOOK[scen.cat] || [], pick = best ? best.on : [];
  let base = 0, play = 0, aero = 0; const perSeed = [], deltas = Object.fromEntries(MEASURES.map(m => [m.key, []]));
  for (const seed of EVAL_SEEDS) {
    const b = M.runHeadless(M.advCfg(stack, []), 360, seed, assume).result, a = pick.length ? M.runHeadless(M.advCfg(stack, pick), 360, seed, assume).result : b;
    const cb = M.advCost(b, b), ca = M.advCost(a, b);
    base += cb; play += M.advCost(M.runHeadless(M.advCfg(stack, pb), 360, seed, assume).result, b); aero += ca;
    perSeed.push(cb > 0 ? 1 - ca / cb : 0);
    for (const m of MEASURES) { const x = measure(b, m.key), y = measure(a, m.key); deltas[m.key].push(x == null || y == null ? null : y - x); }
  }
  base /= K; play /= K; aero /= K;
  // Name a pick by its set of responses, so "A + B" and "B + A" (different timings of the same pair) count as one.
  const name = best ? best.on.map(([k]) => M.MITS.find(m => m.key === k).name).sort().join(" + ") : "No response";
  return { pick: name, improve: base > 0 ? 1 - aero / base : 0, playImprove: base > 0 ? 1 - play / base : 0, beatsPlaybook: aero <= play + 1e-9,
    perSeed, change: Object.fromEntries(MEASURES.map(m => [m.key, mean(deltas[m.key])])), runs: ranked.runs };
}

if (FOCUS === "ALL") { await runAll(); process.exit(0); }
const t0 = Date.now(), rows = [], summary = [];
for (const sid of DISRUPTIONS) {
  const scen = M.SCEN[sid], ref = evaluate(sid, {}); // defaults, for reference and pick stability
  const res = samples.map(a => evaluate(sid, a));
  res.forEach((r, i) => rows.push({ disruption: sid, sample: i + 1, ...samples[i], pick: r.pick, improve: r3(r.improve), playbookImprove: r3(r.playImprove), beatsPlaybook: r.beatsPlaybook, samePick: r.pick === ref.pick,
    ...Object.fromEntries(MEASURES.map(m => [`change_${m.key}`, r3(r.change[m.key])])) }));
  // Score weights only: default assumptions, selection seed, the app's grid of weightings.
  const w = M.advSensitivity(ref.runs);
  // Which assumptions go with the pick changing: rank correlation with a "different pick" indicator.
  const changed = res.map(r => r.pick === ref.pick ? 0 : 1);
  const pickDrivers = changed.some(Boolean) ? PARAMS.map(p => ({ param: p, rho: r3(spearman(samples.map(s => s[p]), changed)) })).sort((a, b) => Math.abs(b.rho) - Math.abs(a.rho)) : [];
  const measures = MEASURES.map(m => { const v = res.map(r => r.change[m.key]).filter(x => x != null), at = ref.change[m.key];
    return { key: m.key, label: m.label, unit: m.unit, scope: m.scope, betterWhen: m.dir === "lo" ? "lower" : "higher", atDefaults: r3(at), n: v.length, p10: r3(quantile(v, 0.1)), median: r3(quantile(v, 0.5)), p90: r3(quantile(v, 0.9)),
      worseShare: v.length ? r3(v.filter(x => m.dir === "lo" ? x > 0.1 : x < -0.1).length / v.length) : null }; });
  const picks = {}; for (const r of res) picks[r.pick] = (picks[r.pick] || 0) + 1;
  const imp = res.map(r => r.improve);
  const drivers = PARAMS.map(p => ({ param: p, rho: r3(spearman(samples.map(s => s[p]), imp)) })).sort((a, b) => Math.abs(b.rho) - Math.abs(a.rho));
  summary.push({
    disruption: sid, name: scen.name, playbook: playbookLabel(M, scen.cat),
    defaults: { pick: ref.pick, improve: r3(ref.improve), playbookImprove: r3(ref.playImprove) },
    shares: { samePick: r3(res.filter(r => r.pick === ref.pick).length / N), improves: r3(res.filter(r => r.improve >= M.ADV_W.helps).length / N), beatsPlaybook: r3(res.filter(r => r.beatsPlaybook).length / N) },
    improve: { p10: r3(quantile(imp, 0.1)), median: r3(quantile(imp, 0.5)), p90: r3(quantile(imp, 0.9)) },
    playbookImprove: { p10: r3(quantile(res.map(r => r.playImprove), 0.1)), median: r3(quantile(res.map(r => r.playImprove), 0.5)), p90: r3(quantile(res.map(r => r.playImprove), 0.9)) },
    picks: Object.entries(picks).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, n })), drivers, pickDrivers, measures,
    seedVariation: { seeds: EVAL_SEEDS, n: K, improve: ref.perSeed.map(r3), min: r3(Math.min(...ref.perSeed)), max: r3(Math.max(...ref.perSeed)) },
    weightsOnly: { seed: M.ADV_SELECT_SEED, grid: w.grid, total: w.total, same: w.same, alternatives: w.alternatives },
  });
  process.stdout.write(`${sid.padEnd(15)} default pick: ${ref.pick}; same pick in ${picks[ref.pick] || 0}/${N}\n`);
}

// Hypotheses: a share of samples must reach the stated threshold.
const SHARE = { improves: "improves", beatsPlaybook: "beatsPlaybook", pickStable: "samePick" };
const hypotheses = HYP.map(h => { const s = summary.find(x => x.disruption === h.disruption), share = s ? s.shares[SHARE[h.test]] : null;
  return { ...h, observed: share, result: share == null ? "not evaluated" : share >= h.atLeast ? "supported" : "not supported" }; });

const critical = r3(1.96 / Math.sqrt(N - 1)); // rough two-sided 5% threshold for a rank correlation with N samples
const meta = {
  model: { name: M.MODEL.name, version: M.MODEL.version, date: M.MODEL.date }, focusAirport: FOCUS, airportProfile: M.profileSummary(FOCUS), scoreWeightGrid: M.ADV_SENS, generated: new Date().toISOString().slice(0, 10), commit: gitCommit(), node: process.version,
  samples: N, sampleSeed: SAMPLE_SEED, sampling: "Latin hypercube over research/assumptions.json ranges", evaluationSeeds: EVAL_SEEDS, selectionSeed: M.ADV_SELECT_SEED,
  assumptionsHash: hashOf(rangesText), hypothesesHash: hashOf(hypText), rangesStatus: JSON.parse(rangesText).status, correlationThreshold: critical,
  runtimeSec: Math.round((Date.now() - t0) / 1000), command: `npm run sensitivity -- --samples ${N} --seeds ${K} --focus ${FOCUS}`, heldFixed: "Everything not listed under tested: the airport profile's structure, scenario settings (lab defaults), traffic volume and the response definitions.",
  fingerprint: fingerprint(["scripts/sensitivity.mjs", "research/assumptions.json", "research/hypotheses.json"]),
  tested: PARAMS, notTested: NOT_TESTED,
};
const dir = new URL(`../docs/research/${FOCUS}/`, import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("sensitivity.json", dir), JSON.stringify({ meta, hypotheses, summary, samples, rows }, null, 1) + "\n");
const cols = ["disruption", "sample", ...PARAMS, "pick", "samePick", "improve", "playbookImprove", "beatsPlaybook", ...MEASURES.map(m => `change_${m.key}`)];
writeFileSync(new URL("sensitivity.csv", dir), [cols.join(","), ...rows.map(r => cols.map(c => { const s = String(r[c] ?? ""); return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(","))].join("\n") + "\n");

const md = [`# AeroFlo assumption sensitivity: ${FOCUS}`, "",
  `> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated ${meta.generated} by \`npm run sensitivity\` with ${meta.model.name} ${meta.model.version}, commit ${meta.commit}.`, "",
  "## Design", "",
  `- **What varies:** ${PARAMS.length} model assumptions (listed below), drawn by Latin hypercube sampling: ${N} assumption sets, sample seed ${SAMPLE_SEED}. Ranges are in [\`research/assumptions.json\`](../../../research/assumptions.json) (hash \`${meta.assumptionsHash}\`).`,
  `- **For each disruption and assumption set:** the advisor picks a response on selection seed ${M.ADV_SELECT_SEED}, exactly as the app does. No response, the rule-based playbook and the pick are then scored on ${K} traffic seeds (${EVAL_SEEDS.join(", ")}), and the mean scores are compared.`,
  `- **Score weights grid** (exact values): hold ∈ {${M.ADV_SENS.hold.join(", ")}}, diversion ∈ {${M.ADV_SENS.diversion.join(", ")}} min, missing flight ∈ {${M.ADV_SENS.missing.join(", ")}} min: ${M.ADV_SENS.hold.length * M.ADV_SENS.diversion.length * M.ADV_SENS.missing.length} weightings, defaults hold ${M.ADV_W.hold}, diversion ${M.ADV_W.diversion}, missing ${M.ADV_W.missing}.`,
  `- **Airport profile**: ${FOCUS} (${M.AIRPORT_PROFILES[FOCUS].name}), profile ${M.PROFILE_VERSION}. \`focusCapScale\` and \`rwyLossScale\` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.`,
  `- **Scope of measures**: "${FOCUS} only" measures are at the focus airport; "all airports" measures are network-wide, including ${FOCUS}.`,
  `- **"Improves"** means the pick lowers the mean disruption score by at least ${Math.round(M.ADV_W.helps * 100)}% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.`,
  `- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With ${N} samples, |ρ| below about ${critical} is indistinguishable from noise.`,
  `- **Hypotheses** were written before the first run in [\`research/hypotheses.json\`](../../../research/hypotheses.json) (hash \`${meta.hypothesesHash}\`).`, "",
  "## Hypotheses", "", ...(CHANGES.length ? ["**The design changed after these hypotheses were written:**", "", ...CHANGES.map(c => `- ${c.date}: ${c.change}`), ""] : []), "| | Statement | Needed | Observed | Result |", "|---|---|---|---|---|",
  ...hypotheses.map(h => `| ${h.id} | ${h.statement} | ≥ ${Math.round(h.atLeast * 100)}% | ${h.observed == null ? "—" : Math.round(h.observed * 100) + "%"} | ${h.result === "supported" ? "Supported" : h.result === "not supported" ? "**Not supported**" : h.result} |`), "",
  "## Results by disruption", "",
  `| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |`, "|---|---|---|---|---|---|---|",
  ...summary.map(s => `| ${s.name} | ${s.defaults.pick} | ${Math.round(s.shares.samePick * 100)}% | ${Math.round(s.shares.improves * 100)}% | ${Math.round(s.shares.beatsPlaybook * 100)}% | ${pct(s.improve.p10)} / ${pct(s.improve.median)} / ${pct(s.improve.p90)} | ${pct(s.playbookImprove.median)} |`), "",
  "Score changes are relative to no response; negative is better, as in the app. \"Worst 10%\" is the 10th percentile of improvement across assumption sets and \"best 10%\" the 90th.", "",
  "## Three separate sources of variation", "",
  "These answer different questions and are not added together.", "",
  `- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of ${K} evaluation seeds. The app reports this with ${M.ADV_EVAL_DEFAULT} seeds by default, and the benchmark with 20.`,
  `- **Model assumptions** (weights at defaults, mean over the ${K} seeds): the spread across the ${N} assumption sets above.`,
  `- **Score weights only** (assumptions at defaults, selection seed ${M.ADV_SELECT_SEED}): how many of the ${summary[0].weightsOnly.total} tested weightings keep the same first choice. This grid is small and does not establish general robustness.`, "",
  "| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |", "|---|---|---|---|",
  ...summary.map(s => `| ${s.name} | ${pct(s.seedVariation.min)} to ${pct(s.seedVariation.max)} (${s.seedVariation.n}) | ${pct(s.improve.p10)} / ${pct(s.improve.p90)} | ${s.weightsOnly.same} of ${s.weightsOnly.total}${s.weightsOnly.alternatives.length ? ` (otherwise ${s.weightsOnly.alternatives.map(a => a.label).join(", ")})` : ""} |`), ""];
for (const s of summary) {
  const strong = s.drivers.filter(d => Math.abs(d.rho) >= critical);
  md.push(`### ${s.name}`, "",
    `- **Picks across samples:** ${s.picks.map(p => `${p.label} (${p.n})`).join(", ")}.`,
    `- **Assumptions that matter most:** ${strong.length ? strong.slice(0, 4).map(d => `\`${d.param}\` (ρ = ${d.rho})`).join(", ") : `none clearly. The largest is \`${s.drivers[0].param}\` (ρ = ${s.drivers[0].rho})`}. Positive ρ means a higher value makes the pick help more.`,
    `- **When the pick changes:** ${s.pickDrivers.length ? `in ${Math.round((1 - s.shares.samePick) * 100)}% of samples; most associated with ${s.pickDrivers.slice(0, 3).map(d => `\`${d.param}\` (ρ = ${d.rho})`).join(", ")}. Positive ρ means a higher value makes a different pick more likely.` : "never in these samples."}`, "",
    `| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |`, "|---|---|---|---|",
    ...s.measures.map(m => m.n ? `| ${m.label}, ${m.unit} (${scopeTxt(m.scope)}; ${m.betterWhen}) | ${f1(m.atDefaults)} | ${f1(m.p10)} / ${f1(m.median)} / ${f1(m.p90)} | ${Math.round(m.worseShare * 100)}% |` : `| ${m.label} | unavailable | unavailable: no samples had a value | — |`),
    "", "Values are the pick's mean change versus no response over the evaluation seeds.", "");
}
md.push("## Assumptions varied", "", "| Assumption | Default | Range | Meaning |", "|---|---|---|---|",
  ...PARAMS.map(p => `| \`${p}\` | ${RANGES[p].default} | ${RANGES[p].low}–${RANGES[p].high} | ${RANGES[p].meaning} |`), "",
  "## Not tested", "", "These are fixed at their model values in every sample, so the study says nothing about them:", "", ...NOT_TESTED.map(t => `- ${t}`), "",
  "## Reproduce", "", "```bash", meta.command, "```", "",
  `- Model ${meta.model.version}; code fingerprint \`${meta.fingerprint.hash}\` over ${meta.fingerprint.files.map(f => `\`${f}\``).join(", ")}. \`npm test\` fails if these change without re-running the study.`,
  `- Sample seed ${SAMPLE_SEED}; selection seed ${M.ADV_SELECT_SEED}; evaluation seeds ${EVAL_SEEDS.join(", ")}. Deterministic: the same command and code give the same numbers.`, "",
  "## Caveats", "",
  "- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.",
  "- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.",
  `- Each assumption set uses ${K} traffic seeds, so seed noise is mixed into each result. Use \`--seeds\` to reduce it.`,
  "- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.", "",
  "Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).", "");
writeFileSync(new URL("README.md", dir), md.join("\n"));
console.log(`\n${hypotheses.filter(h => h.result === "supported").length} of ${hypotheses.length} hypotheses supported; ${N} samples × ${DISRUPTIONS.length} disruptions in ${meta.runtimeSec}s → docs/research/${FOCUS}/`);

/* --focus all: one child process per detailed airport (in parallel), then a cross-airport summary. */
async function runAll() {
  const ids = [...M.DETAILED_IDS], self = fileURLToPath(import.meta.url), width = Math.max(1, Math.min(ids.length, availableParallelism() - 1));
  const t0 = Date.now(), queue = [...ids];
  const one = id => new Promise((ok, bad) => { const c = spawn(process.execPath, [self, "--samples", String(N), "--seeds", String(K), "--focus", id], { stdio: ["ignore", "pipe", "inherit"] });
    c.stdout.on("data", d => process.stdout.write(String(d).split("\n").filter(Boolean).map(l => `[${id}] ${l}`).join("\n") + "\n")); c.on("exit", code => code ? bad(new Error(`${id} failed (${code})`)) : ok()); });
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await one(queue.shift()); }));
  const res = ids.map(id => ({ id, ...JSON.parse(readText(`docs/research/${id}/sensitivity.json`)) }));
  const rows = res.flatMap(r => r.summary.map(s => {
    const mv = k => { const m = s.measures.find(x => x.key === k); return m && m.n ? { p10: m.p10, median: m.median, p90: m.p90, worseShare: m.worseShare } : null; };
    return { airport: r.id, disruption: s.disruption, name: s.name, defaultPick: s.defaults.pick, samePick: s.shares.samePick, improves: s.shares.improves, beatsPlaybook: s.shares.beatsPlaybook,
      alternatives: s.picks.filter(p => p.label !== s.defaults.pick), improve: s.improve, topDriver: s.drivers[0], pickDriver: s.pickDrivers[0] || null,
      airportDepDelay: mv("avgJfkDep"), networkDepDelay: mv("avgNet"), networkDiversions: mv("diverted") };
  }));
  const meta = { model: M.MODEL, profileVersion: M.PROFILE_VERSION, airports: ids, samples: N, seeds: K, evaluationSeeds: EVAL_SEEDS, sampleSeed: SAMPLE_SEED, selectionSeed: M.ADV_SELECT_SEED,
    command: `npm run sensitivity -- --samples ${N} --seeds ${K}`, generated: new Date().toISOString().slice(0, 10), commit: gitCommit(), wallSec: Math.round((Date.now() - t0) / 1000), tested: PARAMS, notTested: NOT_TESTED, scoreWeightGrid: M.ADV_SENS };
  const dir = new URL("../docs/research/", import.meta.url);
  writeFileSync(new URL("airports.json", dir), JSON.stringify({ meta, rows }, null, 1) + "\n");
  const q = v => v == null ? "" : String(v);
  writeFileSync(new URL("airports.csv", dir), ["airport,disruption,default_pick,same_pick_share,improves_share,beats_playbook_share,improve_p10,improve_median,improve_p90,top_driver,top_driver_rho,alternatives,airport_dep_delay_change_median,network_dep_delay_change_median,network_diversions_change_median",
    ...rows.map(r => [r.airport, r.disruption, `"${r.defaultPick}"`, r.samePick, r.improves, r.beatsPlaybook, r.improve.p10, r.improve.median, r.improve.p90, r.topDriver.param, r.topDriver.rho, `"${r.alternatives.map(a => `${a.label} (${a.n})`).join("; ")}"`, q(r.airportDepDelay?.median), q(r.networkDepDelay?.median), q(r.networkDiversions?.median)].join(","))].join("\n") + "\n");
  const P = v => Math.round(v * 100) + "%", D = x => x == null ? "unavailable" : `${f1(x.p10)} / ${f1(x.median)} / ${f1(x.p90)}`;
  const md = ["# AeroFlo assumption sensitivity across detailed airports", "",
    `> Synthetic model output with **placeholder assumption ranges** (not expert-reviewed). It shows where each airport's result depends on an assumption; it says nothing about real-world validity. Generated ${meta.generated} by \`${meta.command}\`, ${M.MODEL.name} ${M.MODEL.version}, airport profiles ${M.PROFILE_VERSION}, commit ${meta.commit}.`, "",
    "## Design", "",
    `- **Varied** (${PARAMS.length}, independently, Latin hypercube, ${N} sets, sample seed ${SAMPLE_SEED}): ${PARAMS.map(p => `\`${p}\` ${RANGES[p].low}–${RANGES[p].high}`).join("; ")}. Ranges and meanings: [\`research/assumptions.json\`](../../research/assumptions.json).`,
    `- **Profile-level**: \`focusCapScale\` (the focus airport's own synthetic rate) and \`rwyLossScale\` (its runway-loss shares) act through each airport's profile; \`capacityScale\` and \`lossScale\` act on every airport.`,
    `- **Held fixed**: ${NOT_TESTED.join("; ")}.`,
    `- **Same at every airport**: the ${N} assumption sets, the selection seed ${M.ADV_SELECT_SEED}, the ${K} evaluation seeds (${EVAL_SEEDS.join(", ")}), the disruption templates and the score-weight grid (hold ∈ {${M.ADV_SENS.hold.join(", ")}}, diversion ∈ {${M.ADV_SENS.diversion.join(", ")}}, missing ∈ {${M.ADV_SENS.missing.join(", ")}}). Airport profiles differ and are not held equal.`,
    "- Seed variation, assumption variation and score-weight variation are reported separately in each airport's report and are not added together.", "",
    "## Results", "",
    "Shares are of the assumption sets. Pick's score change: worst 10% / median / best 10% across assumption sets (negative is better). Measure changes: pick minus no response, 10th pct / median / 90th pct; airport = the focus airport only, network = all airports.", "",
    "| Airport | Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change | Alternatives preferred instead (sets) | Strongest driver (ρ) | Airport: avg dep delay (min) | Network: avg dep delay (min) | Network: diversions |", "|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows.map(r => `| ${r.airport} | ${r.name} | ${r.defaultPick} | ${P(r.samePick)} | ${P(r.improves)} | ${P(r.beatsPlaybook)} | ${pct(r.improve.p10)} / ${pct(r.improve.median)} / ${pct(r.improve.p90)} | ${r.alternatives.length ? r.alternatives.map(a => `${a.label} (${a.n})`).join("; ") : "none"} | \`${r.topDriver.param}\` (${r.topDriver.rho}) | ${D(r.airportDepDelay)} | ${D(r.networkDepDelay)} | ${D(r.networkDiversions)} |`), "",
    `With ${N} samples, |ρ| below about ${r3(1.96 / Math.sqrt(N - 1))} is indistinguishable from noise.`, "",
    "## Per-airport reports", "", ...ids.map(id => `- [${id}](${id}/README.md) ([CSV](${id}/sensitivity.csv), [JSON](${id}/sensitivity.json))`), "",
    "## Reproduce", "", "```bash", meta.command, "```", "", `Runs one process per airport (${width} at a time; ${meta.wallSec}s wall time here). Deterministic. Hypotheses in \`research/hypotheses.json\` are checked in each airport's report; they were written for JFK.`, ""];
  writeFileSync(new URL("README.md", dir), md.join("\n"));
  console.log(`Cross-airport sensitivity → docs/research/README.md, airports.json, airports.csv (${meta.wallSec}s)`);
}
