#!/usr/bin/env node
// Assumption-sensitivity study. The benchmark varies only the traffic seed; this varies the model's own
// uncertain assumptions (research/assumptions.json) and asks, for each disruption:
//   - does the advisor still choose the same response (or none)?
//   - does its choice still beat doing nothing, and the rule-based playbook?
//   - which assumptions drive the result?
// It also checks the pre-registered hypotheses in research/hypotheses.json.
//
//   npm run sensitivity                          # 24 assumption samples, 4 traffic seeds each, all 8 detailed airports
//   npm run sensitivity -- --samples 64 --seeds 6 --focus EWR
//
// Writes docs/research/<airport>/README.md, sensitivity.json and sensitivity.csv. With --focus all (the default)
// each airport runs in its own process and docs/research/README.md, airports.json and airports.csv compare them.
// The assumption ranges are illustrative, not reviewed by aviation experts; see research/README.md.
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadModel } from "../vendor/zip2d/model-node.mjs";
import { DISRUPTIONS, PLAYBOOK, csvCell, eachAirport, fingerprint, gitCommit, playbookLabel, signed } from "./study.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const N = Math.max(4, Math.min(500, Number(arg("samples", 24)) || 24));
const K = Math.max(1, Math.min(20, Number(arg("seeds", 4)) || 4));
const FOCUS = String(arg("focus", "all")).toUpperCase();
const SAMPLE_SEED = 2026;                                            // fixes which assumption sets are drawn
const EVAL_SEEDS = Array.from({ length: K }, (_, i) => 2001 + i);    // traffic seeds, never used to choose (11, 51–58), in the app (101+) or in the benchmark (1001+)

const readText = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const hashOf = text => createHash("sha256").update(text).digest("hex").slice(0, 16);
const rangesText = readText("research/assumptions.json"), hypText = readText("research/hypotheses.json");
const RANGES = JSON.parse(rangesText).parameters, NOT_TESTED = JSON.parse(rangesText).notTested || [], CHANGES = JSON.parse(rangesText).designChanges || [], HYP = JSON.parse(hypText).hypotheses;
const PARAMS = Object.keys(RANGES);

const M = loadModel(), VAL_SEEDS = M.advValidationSeeds();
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
const R = v => v == null ? null : Math.round(v); // scores and score changes: whole weighted flight-minutes
const S = v => signed(v); // score change, as the app shows it: negative is better
const P = v => Math.round(v * 100) + "%";
const f1 = v => v == null ? "—" : (Math.round(v * 10) / 10).toFixed(1).replace(/^-0\.0$/, "0.0");

// Individual measures whose change (pick minus no response) is tracked across assumption sets.
const MEASURES = M.EVAL_METRICS.map(([key, label, unit, dir, , scope]) => ({ key, label, unit, dir, scope }));
const scopeTxt = sc => sc === "airport" ? `${FOCUS} only` : "all airports";
const measure = (r, k) => k === "ops" ? (r.depN == null || r.holdN == null ? null : r.depN + r.holdN) : (typeof r[k] === "number" && Number.isFinite(r[k]) ? r[k] : null);
const mean = xs => { const v = xs.filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

// One assumption set and one disruption: the advisor chooses as it does in the app (screening on seed 11, then
// validation seeds), then the mean score of no response, the playbook and the choice is taken across the study's
// own seeds, plus the choice's mean change in each measure. Percentages are null when the baseline score is zero.
function evaluate(sid, assume) {
  const scen = M.SCEN[sid], stack = [M.inst(sid)], run = M.runner(stack, assume), plan = M.plan(stack, { evaluate: false, assume, run }), best = plan.chosen;
  const pb = PLAYBOOK[scen.cat] || [], pick = best ? best.on : [];
  let base = 0, play = 0, aero = 0; const perSeed = [], deltas = Object.fromEntries(MEASURES.map(m => [m.key, []]));
  for (const seed of EVAL_SEEDS) {
    const b = run([], seed), a = run(pick, seed), cb = M.advCost(b, b), ca = M.advCost(a, b);
    base += cb / K; play += M.advCost(run(pb, seed), b) / K; aero += ca / K; perSeed.push(ca - cb);
    for (const m of MEASURES) { const x = measure(b, m.key), y = measure(a, m.key); deltas[m.key].push(x == null || y == null ? null : y - x); }
  }
  // Name a choice by its set of responses, so "A + B" and "B + A" (different timings of the same pair) count as one.
  const name = best ? best.on.map(([k]) => M.MITS.find(m => m.key === k).name).sort().join(" + ") : "No response";
  return { pick: name, base, change: aero - base, pct: base > 0 ? (aero - base) / base : null, pctStatus: M.advPctStatus(base), playChange: play - base, outcome: M.advOutcome(aero - base, base),
    lowers3pct: base > 0 && (base - aero) / base >= 0.03, beatsPlaybook: aero <= play + 1e-9, perSeed, measures: Object.fromEntries(MEASURES.map(m => [m.key, mean(deltas[m.key])])), weights: plan.sensitivity };
}

if (FOCUS === "ALL") { await runAll(); process.exit(0); }
const t0 = Date.now(), rows = [], summary = [];
for (const sid of DISRUPTIONS) {
  const scen = M.SCEN[sid], ref = evaluate(sid, {}); // defaults, for reference and pick stability
  const res = samples.map(a => evaluate(sid, a));
  res.forEach((r, i) => rows.push({ disruption: sid, sample: i + 1, ...samples[i], pick: r.pick, samePick: r.pick === ref.pick, noResponseScore: R(r.base), scoreChange: R(r.change), scorePctChange: r.pct == null ? null : r3(100 * r.pct), scorePctStatus: r.pctStatus, outcome: r.outcome, playbookChange: R(r.playChange), beatsPlaybook: r.beatsPlaybook,
    ...Object.fromEntries(MEASURES.map(m => [`change_${m.key}`, r3(r.measures[m.key])])) }));
  // Score weights only: default assumptions, the advisor's validation runs, the app's grid of weightings.
  const w = ref.weights;
  // Which assumptions go with the pick changing: rank correlation with a "different pick" indicator.
  const changed = res.map(r => r.pick === ref.pick ? 0 : 1);
  const pickDrivers = changed.some(Boolean) ? PARAMS.map(p => ({ param: p, rho: r3(spearman(samples.map(s => s[p]), changed)) })).sort((a, b) => Math.abs(b.rho) - Math.abs(a.rho)) : [];
  const measures = MEASURES.map(m => { const v = res.map(r => r.measures[m.key]).filter(x => x != null), at = ref.measures[m.key];
    return { key: m.key, label: m.label, unit: m.unit, scope: m.scope, betterWhen: m.dir === "lo" ? "lower" : "higher", atDefaults: r3(at), n: v.length, p10: r3(quantile(v, 0.1)), median: r3(quantile(v, 0.5)), p90: r3(quantile(v, 0.9)),
      worseShare: v.length ? r3(v.filter(x => m.dir === "lo" ? x > 0.1 : x < -0.1).length / v.length) : null }; });
  const picks = {}; for (const r of res) picks[r.pick] = (picks[r.pick] || 0) + 1;
  const imp = res.map(r => -r.change), share = f => r3(res.filter(f).length / N), spread = v => ({ p10: R(quantile(v, 0.1)), median: R(quantile(v, 0.5)), p90: R(quantile(v, 0.9)) }); // imp: reduction, so a positive correlation means "helps more"
  const drivers = PARAMS.map(p => ({ param: p, rho: r3(spearman(samples.map(s => s[p]), imp)) })).sort((a, b) => Math.abs(b.rho) - Math.abs(a.rho));
  summary.push({
    disruption: sid, name: scen.name, playbook: playbookLabel(M, scen.cat),
    defaults: { pick: ref.pick, noResponseScore: R(ref.base), change: R(ref.change), pct: r3(ref.pct), pctStatus: ref.pctStatus, outcome: ref.outcome, playbookChange: R(ref.playChange) },
    shares: { samePick: share(r => r.pick === ref.pick), improved: share(r => r.outcome === "improved"), worse: share(r => r.outcome === "worse"), unchanged: share(r => r.outcome === "unchanged"), lowers3pct: share(r => r.lowers3pct), beatsPlaybook: share(r => r.beatsPlaybook), noResponse: share(r => r.pick === "No response"), smallBaseline: share(r => r.pctStatus !== "ok") },
    noResponseScore: spread(res.map(r => r.base)), change: spread(res.map(r => r.change)), playbookChange: spread(res.map(r => r.playChange)),
    picks: Object.entries(picks).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, n })), drivers, pickDrivers, measures,
    seedVariation: { seeds: EVAL_SEEDS, n: K, change: ref.perSeed.map(R), min: R(Math.min(...ref.perSeed)), max: R(Math.max(...ref.perSeed)) },
    weightsOnly: { seeds: VAL_SEEDS, grid: w.grid, total: w.total, same: w.same, alternatives: w.alternatives },
  });
  process.stdout.write(`${sid.padEnd(15)} default choice: ${ref.pick}; same choice in ${picks[ref.pick] || 0}/${N}\n`);
}

// Hypotheses: a share of samples must reach the stated threshold.
// "improves" keeps the definition the hypotheses were registered with: a drop of at least 3%, with no absolute minimum.
const SHARE = { improves: "lowers3pct", beatsPlaybook: "beatsPlaybook", pickStable: "samePick" };
const hypotheses = HYP.map(h => { const s = summary.find(x => x.disruption === h.disruption), share = s ? s.shares[SHARE[h.test]] : null;
  return { ...h, observed: share, result: share == null ? "not evaluated" : share >= h.atLeast ? "supported" : "not supported" }; });

const critical = r3(1.96 / Math.sqrt(N - 1)); // rough two-sided 5% threshold for a rank correlation with N samples
const meta = {
  model: { name: M.MODEL.name, version: M.MODEL.version, date: M.MODEL.date }, advisorMethod: M.ADV_METHOD, focusAirport: FOCUS, airportProfile: M.profileSummary(FOCUS), scoreWeightGrid: M.ADV_SENS, generated: new Date().toISOString().slice(0, 10), commit: gitCommit(), node: process.version,
  samples: N, sampleSeed: SAMPLE_SEED, sampling: "Latin hypercube over research/assumptions.json ranges", evaluationSeeds: EVAL_SEEDS, selectionSeed: M.ADV_SELECT_SEED, validationSeeds: VAL_SEEDS, meaningfulChange: { shareOfBaseline: M.ADV_W.helps, atLeastWeightedMin: M.ADV_W.helpsMin }, smallBaselineBelow: M.ADV_SMALL_BASE,
  assumptionsHash: hashOf(rangesText), hypothesesHash: hashOf(hypText), rangesStatus: JSON.parse(rangesText).status, correlationThreshold: critical,
  percentUnits: "rows[].scorePctChange and every CSV percentage are in percent (-36 = -36%). medianPctChange and pctChange elsewhere in the JSON are fractions (-0.36 = -36%).",
  runtimeSec: Math.round((Date.now() - t0) / 1000), command: `npm run sensitivity -- --samples ${N} --seeds ${K} --focus ${FOCUS}`, heldFixed: "Everything not listed under tested: the airport profile's structure, scenario settings (lab defaults), traffic volume and the response definitions.",
  fingerprint: fingerprint(["scripts/sensitivity.mjs", "research/assumptions.json", "research/hypotheses.json"]),
  tested: PARAMS, notTested: NOT_TESTED,
};
const dir = new URL(`../docs/research/${FOCUS}/`, import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("sensitivity.json", dir), JSON.stringify({ meta, hypotheses, summary, samples, rows }, null, 1) + "\n");
const cols = ["disruption", "sample", ...PARAMS, "pick", "samePick", "noResponseScore", "scoreChange", "scorePctChange", "scorePctStatus", "outcome", "playbookChange", "beatsPlaybook", ...MEASURES.map(m => `change_${m.key}`)];
writeFileSync(new URL("sensitivity.csv", dir), [cols.join(","), ...rows.map(r => cols.map(c => csvCell(r[c] ?? "unavailable")).join(","))].join("\n") + "\n");

const md = [`# AeroFlo assumption sensitivity: ${FOCUS}`, "",
  `> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated ${meta.generated} by \`npm run sensitivity\` with ${meta.model.name} ${meta.model.version}, commit ${meta.commit}.`, "",
  "## Design", "",
  `- **What varies:** ${PARAMS.length} model assumptions (listed below), drawn by Latin hypercube sampling: ${N} assumption sets, sample seed ${SAMPLE_SEED}. Ranges are in [\`research/assumptions.json\`](../../../research/assumptions.json) (hash \`${meta.assumptionsHash}\`).`,
  `- **For each disruption and assumption set:** the advisor chooses exactly as the app does (screening on seed ${M.ADV_SELECT_SEED}, then a response or none on validation seeds ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}). No response, the rule-based playbook and the choice are then scored on ${K} other traffic seeds (${EVAL_SEEDS.join(", ")}), and the mean scores are compared.`,
  `- **Score weights grid** (exact values): hold ∈ {${M.ADV_SENS.hold.join(", ")}}, diversion ∈ {${M.ADV_SENS.diversion.join(", ")}} min, missing flight ∈ {${M.ADV_SENS.missing.join(", ")}} min: ${M.ADV_SENS.hold.length * M.ADV_SENS.diversion.length * M.ADV_SENS.missing.length} weightings, defaults hold ${M.ADV_W.hold}, diversion ${M.ADV_W.diversion}, missing ${M.ADV_W.missing}.`,
  `- **Airport profile**: ${FOCUS} (${M.AIRPORT_PROFILES[FOCUS].name}), profile ${M.PROFILE_VERSION}. \`focusCapScale\` and \`rwyLossScale\` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.`,
  `- **Scope of measures**: "${FOCUS} only" measures are at the focus airport; "all airports" measures are network-wide, including ${FOCUS}.`,
  `- **"Improved" and "worse"** mean the choice changes the mean disruption score by at least ${Math.round(M.ADV_W.helps * 100)}% of the no-response score and at least ${M.ADV_W.helpsMin} weighted flight-minutes. Choosing no response always counts as unchanged. **"Beats playbook"** means its mean score is no worse than the playbook's.`,
  `- **Score changes** are in weighted flight-minutes (choice minus no response; negative is better), because many no-response scores are small: below ${M.ADV_SMALL_BASE}, a percentage mostly shows how small the baseline is. Percentages are kept in the data files with a status flag, and are missing where the baseline is zero.`,
  `- **Drivers** are Spearman rank correlations between each assumption and how much the choice lowers the score. With ${N} samples, |ρ| below about ${critical} is indistinguishable from noise.`,
  `- **Hypotheses** were written before the first run in [\`research/hypotheses.json\`](../../../research/hypotheses.json) (hash \`${meta.hypothesesHash}\`).`, "",
  "## Hypotheses", "", ...(CHANGES.length ? ["**The design changed after these hypotheses were written:**", "", ...CHANGES.map(c => `- ${c.date}: ${c.change}`), ""] : []), "| | Statement | Needed | Observed | Result |", "|---|---|---|---|---|",
  ...hypotheses.map(h => `| ${h.id} | ${h.statement} | ≥ ${Math.round(h.atLeast * 100)}% | ${h.observed == null ? "—" : Math.round(h.observed * 100) + "%"} | ${h.result === "supported" ? "Supported" : h.result === "not supported" ? "**Not supported**" : h.result} |`), "",
  "## Results by disruption", "",
  "| Disruption | Choice at defaults | No-response score | Same choice | Improved / unchanged / worse | Beats playbook | Choice's score change (best 10% / median / worst 10%) | Playbook's (median) |", "|---|---|---|---|---|---|---|---|",
  ...summary.map(s => `| ${s.name} | ${s.defaults.pick} | ${s.defaults.noResponseScore} | ${P(s.shares.samePick)} | ${P(s.shares.improved)} / ${P(s.shares.unchanged)} / ${P(s.shares.worse)} | ${P(s.shares.beatsPlaybook)} | ${S(s.change.p10)} / ${S(s.change.median)} / ${S(s.change.p90)} | ${S(s.playbookChange.median)} |`), "",
  "Shares are of the assumption sets. The 10% columns are the 10th and 90th percentiles across assumption sets. The no-response score is at the default assumptions.", "",
  "## Three separate sources of variation", "",
  "These answer different questions and are not added together.", "",
  `- **Traffic seed** (assumptions and weights at defaults): the choice's score change on each of the study's ${K} seeds. The app reports this with ${M.ADV_EVAL_DEFAULT} seeds by default, and the benchmark with 20.`,
  `- **Model assumptions** (weights at defaults, mean over the ${K} seeds): the spread across the ${N} assumption sets above.`,
  `- **Score weights only** (assumptions at defaults, validation seeds): how many of the ${summary[0].weightsOnly.total} tested weightings keep the same choice. This grid is small. It does not establish general robustness, and agreement across weights says nothing about whether the simulation is realistic.`, "",
  "| Disruption | Seed variation: score change, best to worst seed (n) | Assumption variation: best 10% / worst 10% | Weights only: same choice |", "|---|---|---|---|",
  ...summary.map(s => `| ${s.name} | ${S(s.seedVariation.min)} to ${S(s.seedVariation.max)} (${s.seedVariation.n}) | ${S(s.change.p10)} / ${S(s.change.p90)} | ${s.weightsOnly.same} of ${s.weightsOnly.total}${s.weightsOnly.alternatives.length ? ` (otherwise ${s.weightsOnly.alternatives.map(a => a.label).join(", ")})` : ""} |`), ""];
for (const s of summary) {
  const strong = s.drivers.filter(d => Math.abs(d.rho) >= critical);
  md.push(`### ${s.name}`, "",
    `- **Choices across samples:** ${s.picks.map(p => `${p.label} (${p.n})`).join(", ")}.`,
    `- **Assumptions that matter most:** ${strong.length ? strong.slice(0, 4).map(d => `\`${d.param}\` (ρ = ${d.rho})`).join(", ") : `none clearly. The largest is \`${s.drivers[0].param}\` (ρ = ${s.drivers[0].rho})`}. Positive ρ means a higher value makes the choice help more.`,
    `- **When the choice changes:** ${s.pickDrivers.length ? `in ${Math.round((1 - s.shares.samePick) * 100)}% of samples; most associated with ${s.pickDrivers.slice(0, 3).map(d => `\`${d.param}\` (ρ = ${d.rho})`).join(", ")}. Positive ρ means a higher value makes a different choice more likely.` : "never in these samples."}`, "",
    `| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |`, "|---|---|---|---|",
    ...s.measures.map(m => m.n ? `| ${m.label}, ${m.unit} (${scopeTxt(m.scope)}; ${m.betterWhen}) | ${f1(m.atDefaults)} | ${f1(m.p10)} / ${f1(m.median)} / ${f1(m.p90)} | ${Math.round(m.worseShare * 100)}% |` : `| ${m.label} | unavailable | unavailable: no samples had a value | — |`),
    "", "Values are the choice's mean change versus no response over the study's seeds.", "");
}
md.push("## Assumptions varied", "", "The ranges are illustrative and **not expert-reviewed**. The last column says why each was used, not that it is right.", "", "| Assumption | Default | Range | Meaning | Why this range |", "|---|---|---|---|---|",
  ...PARAMS.map(p => `| \`${p}\` | ${RANGES[p].default} | ${RANGES[p].low}–${RANGES[p].high} | ${RANGES[p].meaning} | ${RANGES[p].why} |`), "",
  "## Not tested", "", "These are fixed at their model values in every sample, so the study says nothing about them:", "", ...NOT_TESTED.map(t => `- ${t}`), "",
  "## Reproduce", "", "```bash", meta.command, "```", "",
  `- Model ${meta.model.version}; code fingerprint \`${meta.fingerprint.hash}\` over ${meta.fingerprint.files.map(f => `\`${f}\``).join(", ")}. \`npm test\` fails if these change without re-running the study.`,
  `- Sample seed ${SAMPLE_SEED}; selection seed ${M.ADV_SELECT_SEED}; validation seeds ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}; study seeds ${EVAL_SEEDS.join(", ")}. Deterministic: the same command and code give the same numbers.`, "",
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
  const ids = [...M.DETAILED_IDS], t0 = Date.now();
  const width = await eachAirport(fileURLToPath(import.meta.url), ids, ["--samples", String(N), "--seeds", String(K)]);
  const res = ids.map(id => ({ id, ...JSON.parse(readText(`docs/research/${id}/sensitivity.json`)) }));
  const rows = res.flatMap(r => r.summary.map(s => {
    const mv = k => { const m = s.measures.find(x => x.key === k); return m && m.n ? { p10: m.p10, median: m.median, p90: m.p90, worseShare: m.worseShare } : null; };
    return { airport: r.id, disruption: s.disruption, name: s.name, defaultPick: s.defaults.pick, defaults: s.defaults, shares: s.shares, noResponseScore: s.noResponseScore, change: s.change, playbookChange: s.playbookChange,
      alternatives: s.picks.filter(p => p.label !== s.defaults.pick), topDriver: s.drivers[0], pickDriver: s.pickDrivers[0] || null, seedVariation: s.seedVariation, weightsOnly: { same: s.weightsOnly.same, total: s.weightsOnly.total, alternatives: s.weightsOnly.alternatives },
      measures: Object.fromEntries(MEASURES.map(m => [m.key, mv(m.key)])) };
  }));
  const meta = { model: M.MODEL, advisorMethod: M.ADV_METHOD, profileVersion: M.PROFILE_VERSION, airports: ids, samples: N, seeds: K, evaluationSeeds: EVAL_SEEDS, sampleSeed: SAMPLE_SEED, selectionSeed: M.ADV_SELECT_SEED, validationSeeds: VAL_SEEDS, smallBaselineBelow: M.ADV_SMALL_BASE, correlationThreshold: r3(1.96 / Math.sqrt(N - 1)), fingerprint: fingerprint(["scripts/sensitivity.mjs", "research/assumptions.json", "research/hypotheses.json"]),
    command: `npm run sensitivity -- --samples ${N} --seeds ${K}`, generated: new Date().toISOString().slice(0, 10), commit: gitCommit(), wallSec: Math.round((Date.now() - t0) / 1000), tested: PARAMS, notTested: NOT_TESTED, scoreWeightGrid: M.ADV_SENS, rangesStatus: JSON.parse(rangesText).status, ranges: RANGES, measures: MEASURES, hypotheses: Object.fromEntries(res.map(r => [r.id, r.hypotheses.map(({ id, observed, result }) => ({ id, observed, result }))])), hypothesisText: HYP.map(({ id, statement, atLeast }) => ({ id, statement, atLeast })) };
  const dir = new URL("../docs/research/", import.meta.url);
  writeFileSync(new URL("airports.json", dir), JSON.stringify({ meta, rows }, null, 1) + "\n");
  const csv = [["airport", r => r.airport], ["disruption", r => r.disruption], ["default_choice", r => r.defaultPick], ["default_no_response_score", r => r.defaults.noResponseScore], ["default_score_change", r => r.defaults.change], ["same_choice_share", r => r.shares.samePick], ["improved_share", r => r.shares.improved], ["unchanged_share", r => r.shares.unchanged], ["worse_share", r => r.shares.worse], ["beats_playbook_share", r => r.shares.beatsPlaybook], ["small_baseline_share", r => r.shares.smallBaseline],
    ["score_change_p10", r => r.change.p10], ["score_change_median", r => r.change.median], ["score_change_p90", r => r.change.p90], ["playbook_change_median", r => r.playbookChange.median], ["top_driver", r => r.topDriver.param], ["top_driver_rho", r => r.topDriver.rho], ["alternatives", r => r.alternatives.map(a => `${a.label} (${a.n})`).join("; ")], ["weight_grid_same", r => r.weightsOnly.same], ["weight_grid_total", r => r.weightsOnly.total],
    ...MEASURES.map(m => [`${m.scope}_${m.key}_change_median`, r => r.measures[m.key]?.median])];
  writeFileSync(new URL("airports.csv", dir), [csv.map(c => c[0]).join(","), ...rows.map(r => csv.map(([, f]) => csvCell(f(r) ?? "unavailable")).join(","))].join("\n") + "\n");
  const D = x => x == null ? "unavailable" : `${f1(x.p10)} / ${f1(x.median)} / ${f1(x.p90)}`;
  const md = ["# AeroFlo assumption sensitivity across detailed airports", "",
    `> Synthetic model output with **placeholder assumption ranges** (not expert-reviewed). It shows where each airport's result depends on an assumption; it says nothing about real-world validity. Generated ${meta.generated} by \`${meta.command}\`, ${M.MODEL.name} ${M.MODEL.version}, airport profiles ${M.PROFILE_VERSION}, commit ${meta.commit}.`, "",
    "## Design", "",
    `- **Varied** (${PARAMS.length}, independently, Latin hypercube, ${N} sets, sample seed ${SAMPLE_SEED}): ${PARAMS.map(p => `\`${p}\` ${RANGES[p].low}–${RANGES[p].high}`).join("; ")}. Meanings and the reason for each range: [\`research/assumptions.json\`](../../research/assumptions.json).`,
    `- **Profile-level**: \`focusCapScale\` (the focus airport's own synthetic rate) and \`rwyLossScale\` (its runway-loss shares) act through each airport's profile; \`capacityScale\` and \`lossScale\` act on every airport.`,
    `- **Held fixed**: ${NOT_TESTED.join("; ")}.`,
    `- **Same at every airport**: the ${N} assumption sets, the selection seed ${M.ADV_SELECT_SEED}, validation seeds ${VAL_SEEDS[0]}–${VAL_SEEDS[VAL_SEEDS.length - 1]}, the study's ${K} seeds (${EVAL_SEEDS.join(", ")}), the disruption templates and the score-weight grid (hold ∈ {${M.ADV_SENS.hold.join(", ")}}, diversion ∈ {${M.ADV_SENS.diversion.join(", ")}}, missing ∈ {${M.ADV_SENS.missing.join(", ")}}). Airport profiles differ and are not held equal.`,
    "- Seed variation, assumption variation and score-weight variation are reported separately in each airport's report and are not added together.", "",
    "## Results", "",
    "Shares are of the assumption sets. Score change: best 10% / median / worst 10% across assumption sets, in weighted flight-minutes (negative is better). Measure changes: choice minus no response, 10th pct / median / 90th pct; airport = the focus airport only, network = all airports.", "",
    "| Airport | Disruption | Choice at defaults | Same choice | Improved / unchanged / worse | Beats playbook | Score change | Alternatives chosen instead (sets) | Strongest driver (ρ) | Airport: avg dep delay (min) | Network: avg dep delay (min) | Network: diversions |", "|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows.map(r => `| ${r.airport} | ${r.name} | ${r.defaultPick} | ${P(r.shares.samePick)} | ${P(r.shares.improved)} / ${P(r.shares.unchanged)} / ${P(r.shares.worse)} | ${P(r.shares.beatsPlaybook)} | ${S(r.change.p10)} / ${S(r.change.median)} / ${S(r.change.p90)} | ${r.alternatives.length ? r.alternatives.map(a => `${a.label} (${a.n})`).join("; ") : "none"} | \`${r.topDriver.param}\` (${r.topDriver.rho}) | ${D(r.measures.avgJfkDep)} | ${D(r.measures.avgNet)} | ${D(r.measures.diverted)} |`), "",
    `With ${N} samples, |ρ| below about ${r3(1.96 / Math.sqrt(N - 1))} is indistinguishable from noise.`, "",
    "## Per-airport reports", "", ...ids.map(id => `- [${id}](${id}/README.md) ([CSV](${id}/sensitivity.csv), [JSON](${id}/sensitivity.json))`), "",
    "## Reproduce", "", "```bash", meta.command, "```", "", `Runs one process per airport (${width} at a time; ${meta.wallSec}s wall time here). Deterministic. Hypotheses in \`research/hypotheses.json\` are checked in each airport's report; they were written for JFK.`, ""];
  writeFileSync(new URL("README.md", dir), md.join("\n"));
  console.log(`Cross-airport sensitivity → docs/research/README.md, airports.json, airports.csv (${meta.wallSec}s)`);
}
