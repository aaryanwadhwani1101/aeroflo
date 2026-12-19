/* ---------- Response advisor ----------
   "What should we do about it?" Three stages, on three separate groups of synthetic traffic seeds:
     1. SELECTION   Every response, a few pairs and start times are screened on one seed (11).
     2. VALIDATION  The best few screened options are compared with no response on seeds 51–58, and one of them
                    (or no response) is chosen there. One lucky traffic day can no longer decide the answer.
     3. EVALUATION  The choice is fixed, then run on untouched seeds (101, 102, …). Only these results are reported
                    as evidence, and they never change which response was chosen.
   If nothing passes validation, the best candidate is still evaluated and labelled exploratory, so "no response"
   is an informed answer. Everything here is output of a synthetic model, not operational guidance.
   Method and rules: /methods#ranking */

const ADV_METHOD = { version: '3.0.0', date: '2026-12-19', name: 'screen, validate, evaluate' }; // 1: one seed; 2: one seed + evaluation seeds
const ADV_W = {
  hold: 1.5,      // a minute of airborne holding counts 1.5x a minute on the ground (fuel, workload, risk)
  diversion: 120, // each diversion counts as two hours of delay for that flight
  missing: 120,   // so does each flight that no longer operates at the focus airport within the model day
  helps: 0.03,    // a score change is "meaningful" only if it is at least 3% of the no-response score…
  helpsMin: 60,   // …and at least 60 weighted flight-minutes (one flight-hour), so tiny baselines cannot make noise look big
  safer: 8,       // a peak-risk drop of 8+ points makes a slower option a "safer" trade-off
};
const ADV_DEFAULT_AT = 10;                 // responses start 10 min after the first problem begins, like the lab default
const ADV_SELECT_SEED = 11;                // traffic seed used to screen responses (the live map uses the same one)
const ADV_VAL_START = 51, ADV_VAL_N = 8;   // validation seeds 51–58: choose between the screened candidates
const ADV_CANDIDATES = 3;                  // how many screened options go on to validation
/* Evaluation seeds: 101, 102, … — never a selection or validation seed, and distinct from the benchmark (1001+)
   and the sensitivity study (2001+). Default 16: across the benchmark's disruptions the pick's per-seed score change
   typically varies by about 20 percentage points (SD), so 16 seeds give roughly ±10 points of precision on the
   mean (1.96 × 20 / √16) while adding about 32 simulated days (≈1 s in a desktop browser). Noisier cases, such
   as a runway closure, stay imprecise at any practical size, so results are always shown with n and counts. */
const ADV_EVAL_START = 101, ADV_EVAL_DEFAULT = 16, ADV_EVAL_OPTIONS = [8, 16, 32];
const ADV_LIMITED_N = 30;                  // below this, results are labelled a limited (preliminary) sample
/* Percentages need a denominator that means something. Below 600 weighted flight-minutes (ten flight-hours over the
   whole model day) the 60-minute "meaningful change" floor is already more than 10% of the baseline, so a percentage
   mostly reflects how small the baseline is. The absolute change is always shown. */
const ADV_SMALL_BASE = 600, ADV_PCT_CAP = 2; // increases above 200% are shown as "over +200%" (exports keep the value)
/* Verdict rules, applied to the evaluation seeds only. Harm is called sooner than benefit, on purpose. */
const ADV_RULES = { minSeeds: 8, improvedShare: 0.75, worsenedShareMax: 0.125, unchangedShare: 0.5 };
const ADV_CLASSES = {
  improved: 'Consistently improved in the tested simulations',
  mixed: 'Mixed results',
  insufficient: 'Insufficient evidence',
  worsened: 'Worsened in the tested simulations',
  none: 'No meaningful improvement over no response',
};
const seedList = (start, n) => Array.from({ length: n }, (_, i) => start + i);
const advValidationSeeds = () => seedList(ADV_VAL_START, ADV_VAL_N);
function advEvalSeeds(n = ADV_EVAL_DEFAULT) {
  const seeds = seedList(ADV_EVAL_START, n);
  advCheckEvalSeeds(seeds); return seeds;
}
/* Final results may only come from seeds that played no part in choosing the response. */
function advCheckEvalSeeds(seeds) {
  if (seeds.includes(ADV_SELECT_SEED)) throw new Error('evaluation seeds must not include the selection seed');
  const val = advValidationSeeds(); if (seeds.some(s => val.includes(s))) throw new Error('evaluation seeds must not include validation seeds');
  if (new Set(seeds).size !== seeds.length) throw new Error('evaluation seeds must be distinct');
}
const ADV_SENS = { hold: [1, 1.5, 2.5], diversion: [60, 120, 240], missing: [60, 120, 240] }; // 27 weightings

/* Disruption at the focus airport, in weighted flight-minutes. Compared with `base`, flights that no longer
   operate by the end of the model day are charged too, so stopping traffic never looks like a cure. */
const advFlights = r => (r.depN || 0) + (r.holdN || 0);
const advMissing = (r, base) => base ? Math.max(0, advFlights(base) - advFlights(r)) : 0;
/* The score's parts, so the trade-offs stay visible next to the total. */
function advParts(r, base, w = ADV_W) {
  return {
    depDelay: (r.avgJfkDep || 0) * (r.depN || 0),  // minutes of departure delay at the focus airport (no departures: 0)
    originWait: r.groundMin || 0,                   // minutes held on the ground at origin airports (ground delay program)
    holding: w.hold * (r.avgJfkHold || 0) * (r.holdN || 0), // weighted minutes of airborne holding before landing
    diversions: w.diversion * (r.diverted || 0),
    notOperated: w.missing * advMissing(r, base),
  };
}
function advCost(r, base, w = ADV_W) { const p = advParts(r, base, w); return p.depDelay + p.originWait + p.holding + p.diversions + p.notOperated; }
function advCfg(stack, on) {
  const c = newCfg(); c.stack = JSON.parse(JSON.stringify(stack)); c.mit = {};
  for (const m of MITS) c.mit[m.key] = { on: false, at: ADV_DEFAULT_AT, dur: 40 };
  for (const [k, at] of on) { c.mit[k].on = true; c.mit[k].at = at; }
  return c;
}
const advLabel = on => on.length ? on.map(([k]) => MITS.find(m => m.key === k).name).join(' + ') : 'No response';

/* ---------- score changes ----------
   Every score change is signed "with response minus no response" in weighted flight-minutes: negative is better. */
const advThreshold = base => Math.max(ADV_W.helps * base, ADV_W.helpsMin); // smallest change that counts as meaningful
const advOutcome = (delta, base) => delta <= -advThreshold(base) ? 'improved' : delta >= advThreshold(base) ? 'worse' : 'unchanged';
/* Whether a percentage of this no-response score can be read: 'ok', 'small' (unreliable) or 'zero' (undefined). */
const advPctStatus = base => !(base > 0) ? 'zero' : base < ADV_SMALL_BASE ? 'small' : 'ok';
const ADV_PCT_WHY = { zero: 'not defined: the no-response score is zero', small: `unreliable: the no-response score is under ${ADV_SMALL_BASE} weighted flight-minutes` };

/* Turn one simulated run into a ranked option compared with the scenario alone, on the same seed. `pct` is the
   share of the no-response score removed (null when that score is zero). */
function advOption(id, on, r, base, w = ADV_W) {
  const bc = advCost(base, null, w), cost = advCost(r, base, w), delta = cost - bc, pct = bc > 0 ? -delta / bc : null, riskD = r.peakRisk - base.peakRisk;
  const oc = advOutcome(delta, bc);
  const verdict = oc === 'improved' ? 'helps' : riskD <= -ADV_W.safer ? 'safer' : oc === 'worse' ? 'worse' : 'none';
  return { id, on, label: advLabel(on), r, cost, base: bc, delta, pct, riskD, verdict };
}

/* Choose among options that all have a score and a no-response score: the lowest score among those that help,
   but a single response is preferred unless a combination is clearly (5+ points of the no-response score) better. */
function advChoose(opts, baseCost) {
  const helping = opts.filter(o => o.helps).sort((a, b) => a.cost - b.cost || a.on.length - b.on.length);
  const single = helping.find(o => o.on.length === 1), combo = helping.find(o => o.on.length > 1);
  return combo && (!single || single.cost - combo.cost >= 0.05 * baseCost) ? combo : single || null;
}

/* Screen the finished selection-seed runs. `runs` maps an id to { on: [[key, at], ...], r: result }. */
function advRank(runs, w = ADV_W) {
  const base = runs.base.r, opts = [];
  for (const [id, run] of Object.entries(runs)) if (id !== 'base') opts.push(advOption(id, run.on, run.r, base, w));
  // A response tried at several start times keeps only its best timing.
  const bestBy = new Map();
  for (const o of opts) { const k = o.on.map(([m]) => m).sort().join('+'); const cur = bestBy.get(k); if (!cur || o.cost < cur.cost) bestBy.set(k, o); }
  const list = [...bestBy.values()].sort((a, b) => a.cost - b.cost), baseCost = advCost(base, null, w);
  const best = advChoose(list.map(o => ({ ...o, helps: o.verdict === 'helps' })), baseCost);
  const singles = list.filter(o => o.on.length === 1);
  return { base, baseCost, best: best && list.find(o => o.id === best.id), list, singles, tested: opts.length };
}

/* Which runs to try after the single responses: pairs of the three best, and earlier/later timing for the best. */
function advPhase2(runs) {
  const base = runs.base.r, next = [];
  const singles = Object.entries(runs).filter(([id, x]) => id !== 'base' && x.on.length === 1)
    .map(([id, x]) => advOption(id, x.on, x.r, base)).filter(o => o.verdict === 'helps').sort((a, b) => a.cost - b.cost);
  const top = singles.slice(0, 3);
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) next.push([`${top[i].on[0][0]}+${top[j].on[0][0]}`, [top[i].on[0], top[j].on[0]]]);
  if (top[0]) { const k = top[0].on[0][0]; next.push([`${k}@0`, [[k, 0]]], [`${k}@25`, [[k, 25]]]); }
  return next;
}
/* The options that go on to validation: the screening choice first, then the best-scoring others, whether or not they
   cleared the screening threshold (a candidate that did not is marked exploratory). Options that changed nothing at
   all on the selection seed are left out. */
function advCandidates(rank) {
  const moved = rank.list.filter(o => Math.abs(o.delta) > 1e-9), rest = moved.filter(o => o !== rank.best);
  return [...(rank.best ? [rank.best] : []), ...rest].slice(0, ADV_CANDIDATES)
    .map(o => ({ id: o.id, on: o.on, label: o.label, passedScreening: o.verdict === 'helps', screening: { delta: o.delta, pct: o.pct, base: o.base } }));
}

/* Individual measures summarized across evaluation seeds. `dir` says which way is better; `tol` is the change
   treated as "unchanged" (0 for counts, 0.1 for minutes, operations per hour and index points). */
/* [key, label, unit, better when, unchanged tolerance, scope]. Scope 'airport' = the focus airport only;
   'network' = all network airports (including the focus airport). The two are always reported apart. */
const EVAL_METRICS = [
  ['avgJfkDep', 'Avg departure delay', 'min', 'lo', 0.1, 'airport'],
  ['p95JfkDep', '95th-percentile departure delay', 'min', 'lo', 0.1, 'airport'],
  ['jfkLate', 'Departures 15+ min late', 'flights', 'lo', 0, 'airport'],
  ['avgJfkHold', 'Avg airborne holding', 'min', 'lo', 0.1, 'airport'],
  ['p95JfkHold', '95th-percentile airborne holding', 'min', 'lo', 0.1, 'airport'],
  ['thr', 'Operations per hour', 'ops/hr', 'hi', 0.1, 'airport'],
  ['ops', 'Flights operated', 'flights', 'hi', 0, 'airport'],
  ['focusDiverted', 'Arrivals diverted away', 'flights', 'lo', 0, 'airport'],
  ['peakRisk', 'Peak risk index', '0–100', 'lo', 0.1, 'airport'],
  ['groundMin', 'Ground delay at origin airports', 'min', 'lo', 0.1, 'network'],
  ['avgNet', 'Avg departure delay, all airports', 'min', 'lo', 0.1, 'network'],
  ['late', 'Departures 15+ min late, all airports', 'flights', 'lo', 0, 'network'],
  ['diverted', 'Diversions, all airports', 'flights', 'lo', 0, 'network'],
  ['impacted', 'Other airports with peak delay over 15 min', 'airports', 'lo', 0, 'network'],
];
const METRIC_SCOPE = { airport: 'Focus airport', network: 'Network-wide (all airports, including the focus airport)' };
const evalVal = (r, k) => { if (!r) return null; const v = k === 'ops' ? (r.depN == null || r.holdN == null ? null : r.depN + r.holdN) : r[k]; return typeof v === 'number' && isFinite(v) ? v : null; };
const median = xs => { if (!xs.length) return null; const v = [...xs].sort((a, b) => a - b), m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const quantile = (xs, q) => { if (!xs.length) return null; const v = [...xs].sort((a, b) => a - b), p = q * (v.length - 1), i = Math.floor(p); return i + 1 < v.length ? v[i] + (p - i) * (v[i + 1] - v[i]) : v[i]; };
/* Distribution-free interval for a median, from order statistics: at least 95% coverage, no bell-curve assumption.
   Fewer than six values cannot reach 95%, so there is no interval (null). */
function medianCI(xs) {
  const n = xs.length; if (n < 6) return null;
  let p = Math.pow(0.5, n), cum = p, k = 0; // k = how many values to drop from each end
  for (let i = 1; i <= n && cum <= 0.025; i++) { k = i; p = p * (n - i + 1) / i; cum += p; }
  const v = [...xs].sort((a, b) => a - b); return [v[k - 1], v[n - k]];
}
/* The middle value with its spread: quartiles, range and the interval above. */
const advSpread = xs => ({ median: median(xs), q1: quantile(xs, 0.25), q3: quantile(xs, 0.75), min: xs.length ? Math.min(...xs) : null, max: xs.length ? Math.max(...xs) : null, ci95: medianCI(xs) });

/* Summarise paired scores: perSeed = [{ seed, baseScore, withScore }]. Differences are taken on each seed first, then
   summarised. The percentage is the median of the per-seed percentage changes, over seeds whose no-response score is
   above zero; `pctStatus` says whether it can be read, from the median no-response score. */
function advScoreSummary(rows) {
  const ok = rows.filter(x => x.delta != null), d = ok.map(x => x.delta), base = median(ok.map(x => x.baseScore)), pcts = ok.filter(x => x.pctChange != null).map(x => x.pctChange);
  const count = o => ok.filter(x => x.outcome === o).length;
  return { n: ok.length, missing: rows.length - ok.length, medianBase: base, medianWith: median(ok.map(x => x.withScore)), change: advSpread(d),
    medianPctChange: median(pcts), pctN: pcts.length, pctStatus: ok.length ? advPctStatus(base) : null,
    improved: count('improved'), worsened: count('worse'), unchanged: count('unchanged'), meaningful: ok.length ? advThreshold(base) : null };
}
/* Apply the written rules to a score summary. Returns the category and the reason in words. */
function advClassify(s) {
  const n = s.n, m = s.change.median, t = s.meaningful, counts = `${s.improved} of ${n} seeds improved, ${s.worsened} got worse and ${s.unchanged} barely changed`;
  const out = (key, why) => ({ key, label: ADV_CLASSES[key], why, counts });
  if (n < ADV_RULES.minSeeds) return out('insufficient', `only ${n} usable seed${n === 1 ? '' : 's'}; at least ${ADV_RULES.minSeeds} are needed`);
  if (m >= t) return out('worsened', `the median score rose by at least the meaningful amount (${Math.round(t)}), and ${counts}`);
  if (m <= -t && s.improved >= ADV_RULES.improvedShare * n && s.worsened <= ADV_RULES.worsenedShareMax * n) return out('improved', `the median score fell by at least the meaningful amount (${Math.round(t)}), and ${counts}`);
  if (m > -t && s.unchanged >= ADV_RULES.unchangedShare * n) return out('none', `the median change is below the meaningful amount (${Math.round(t)}), and ${counts}`);
  return out('mixed', m <= -t ? `the median score fell, but not on enough seeds: ${counts}` : `the seeds disagree: ${counts}`);
}
function advPairRow(p, w = ADV_W) {
  const a = p.base ? advCost(p.base, null, w) : NaN, b = p.base && p.r ? advCost(p.r, p.base, w) : NaN;
  if (!isFinite(a) || !isFinite(b)) return { seed: p.seed, baseScore: isFinite(a) ? a : null, withScore: null, delta: null, pctChange: null, pctStatus: null, outcome: 'unavailable' };
  return { seed: p.seed, baseScore: a, withScore: b, delta: b - a, pctChange: a > 0 ? (b - a) / a : null, pctStatus: advPctStatus(a), outcome: advOutcome(b - a, a) };
}

/* Evaluate a chosen response on evaluation seeds. `pairs` = [{ seed, base, r }]: the scenario with no response
   and with the response, on the same seed. Returns the score summary and one summary per measure; nothing is
   averaged away, and a measure that cannot be calculated is reported as unavailable, never as zero. */
const ADV_EVAL_METHOD = 'Per seed, the response is compared with no response on the same traffic. Reported: the median of the paired changes, its spread, and how many seeds improved, worsened or were unchanged. The percentage is the median of the per-seed percentage changes.';
function advEvaluate(pairs, on) {
  const seeds = pairs.map(p => p.seed); advCheckEvalSeeds(seeds);
  const perSeed = pairs.map(p => advPairRow(p)), score = advScoreSummary(perSeed);
  const metrics = EVAL_METRICS.map(([key, label, unit, dir, tol, scope]) => {
    const rows = pairs.map(p => ({ seed: p.seed, base: evalVal(p.base, key), with: evalVal(p.r, key) }));
    const ok = rows.filter(x => x.base != null && x.with != null), missing = rows.length - ok.length;
    const m = { key, label, unit, dir, tol, scope, perSeed: rows, n: ok.length, missing };
    if (!ok.length) return { ...m, unavailable: `could not be calculated on any of the ${rows.length} seeds` };
    const deltas = ok.map(x => x.with - x.base), better = d => dir === 'lo' ? d < -tol : d > tol, worse = d => dir === 'lo' ? d > tol : d < -tol;
    return { ...m, medianBase: median(ok.map(x => x.base)), medianWith: median(ok.map(x => x.with)), ...advSpread(deltas), improved: deltas.filter(better).length, worsened: deltas.filter(worse).length,
      unchanged: deltas.filter(d => !better(d) && !worse(d)).length, note: missing ? `missing in ${missing} seed${missing === 1 ? '' : 's'}` : '' };
  });
  return { on, seeds, n: score.n, selectionSeed: ADV_SELECT_SEED, validationSeeds: advValidationSeeds(), limited: score.n < ADV_LIMITED_N, perSeed, score, classification: advClassify(score), metrics, tradeoffs: advTradeoffs(metrics), method: ADV_EVAL_METHOD };
}
/* Measures the response made worse on most seeds (with a worse median), so an improved score cannot hide them. */
function advTradeoffs(metrics) {
  return metrics.filter(m => !m.unavailable && m.worsened > m.n / 2 && (m.dir === 'lo' ? m.median > m.tol : m.median < -m.tol))
    .map(m => ({ key: m.key, label: m.label, unit: m.unit, scope: m.scope, median: m.median, worsened: m.worsened, n: m.n }));
}

/* ---------- the three-stage plan (pure) ----------
   A generator: it yields the next simulated day it needs, { phase, on, seed, total }, and is sent that run's result.
   The browser runs one day per tick, the benchmark and the study run it in a loop, so all three use the same steps. */
function* advPlan(n = ADV_EVAL_DEFAULT, { evaluate = true } = {}) {
  const nEval = evaluate ? n : 0, guess = 1 + MITS.length + 5;
  let total = guess + ADV_VAL_N * (1 + ADV_CANDIDATES) + 2 * nEval;
  // 1. selection: one seed, every response, then pairs and start times of the best
  const runs = {};
  const go = function* (list) { for (const [id, on] of list) runs[id] = { on, r: yield { phase: 1, on, seed: ADV_SELECT_SEED, total } }; };
  yield* go([['base', []], ...MITS.map(m => [m.key, [[m.key, ADV_DEFAULT_AT]]])]);
  const second = advPhase2(runs); total += second.length - 5; yield* go(second);
  const rank = advRank(runs), candidates = advCandidates(rank); total += ADV_VAL_N * (candidates.length - ADV_CANDIDATES) - (candidates.length ? 0 : ADV_VAL_N + 2 * nEval);
  // 2. validation: choose between the candidates, or no response
  const valPairs = candidates.map(() => []), valSeeds = candidates.length ? advValidationSeeds() : [];
  for (const seed of valSeeds) {
    const base = yield { phase: 2, on: [], seed, total };
    for (let i = 0; i < candidates.length; i++) valPairs[i].push({ seed, base, r: yield { phase: 2, on: candidates[i].on, seed, total } });
  }
  const v = advValidate(candidates, valPairs);
  // 3. evaluation: the choice is fixed now; these seeds have not been used for anything yet
  const target = v.chosen || v.leading, seeds = target && evaluate ? advEvalSeeds(n) : [], pairs = [];
  for (const seed of seeds) pairs.push({ seed, base: yield { phase: 3, on: [], seed, total }, r: yield { phase: 3, on: target.on, seed, total } });
  const evaluation = pairs.length ? advEvaluate(pairs, target.on) : null;
  const { best, ...screening } = rank;
  return { ...screening, screened: best, candidates: v.candidates, chosen: v.chosen, candidate: target, evaluation, decision: advDecide(v, evaluation, rank), sensitivity: advSensitivity(candidates, valPairs, v.chosen), runs };
}
/* Validation: summarise every candidate on the validation seeds and choose by the median paired score change. */
function advValidate(candidates, valPairs, w = ADV_W) {
  const list = candidates.map((c, i) => { const perSeed = valPairs[i].map(p => advPairRow(p, w)), score = advScoreSummary(perSeed), classification = advClassify(score);
    // To be chosen: a meaningful median reduction, on more seeds than it made worse.
    const passed = score.n > 0 && score.change.median <= -score.meaningful && score.improved > score.worsened;
    return { ...c, validation: { seeds: perSeed.map(x => x.seed), perSeed, score, classification, passed } }; });
  const medBase = list.length ? list[0].validation.score.medianBase : 0;
  const pickable = list.map(c => ({ c, on: c.on, helps: c.validation.passed, cost: medBase + c.validation.score.change.median }));
  const chosen = advChoose(pickable, medBase), leading = [...pickable].sort((a, b) => a.cost - b.cost)[0];
  const mark = c => ({ ...c, exploratory: !c.passedScreening || !c.validation.passed });
  return { candidates: list.map(mark), chosen: chosen ? mark(chosen.c) : null, leading: leading ? mark(leading.c) : null };
}
/* What the app says in the end. The evaluation decides how the choice is described, never which response was chosen.
   recommend: 'response' (chosen, and consistently improved), 'unclear' (chosen, mixed or too little evidence) or 'none'. */
function advDecide(v, evaluation, rank) {
  const c = v.chosen || v.leading, pctS = `${Math.round(ADV_W.helps * 100)}% and ${ADV_W.helpsMin} weighted flight-minutes`;
  if (!c) return { recommend: 'none', response: 'No response', why: `None of the ${rank.tested} tested options changed the disruption score on selection seed ${ADV_SELECT_SEED}, so there was nothing to validate.` };
  const k = evaluation ? evaluation.classification : null, ev = k ? `On the evaluation seeds: ${k.label.toLowerCase()} (${k.counts}).` : '';
  const screen = c.passedScreening ? `It cleared the screening threshold (${pctS}) on selection seed ${ADV_SELECT_SEED}` : `It did not clear the screening threshold (${pctS}) on selection seed ${ADV_SELECT_SEED}`;
  if (!v.chosen) return { recommend: 'none', response: 'No response', exploratory: true, why: `${screen}${c.passedScreening ? ', but' : ', and'} no candidate reliably lowered the score on the ${ADV_VAL_N} validation seeds, so no response is preferred. ${c.label} was the closest, so it was evaluated as an exploratory candidate. ${ev}`.trim(),
    support: k && ['improved'].includes(k.key) ? 'contradicts' : k ? 'supports' : null };
  const base = `${screen}${c.passedScreening ? ' and' : ', but it'} lowered the score on the ${ADV_VAL_N} validation seeds.`;
  if (!k) return { recommend: 'unclear', response: c.label, exploratory: c.exploratory, why: base };
  if (k.key === 'improved') return { recommend: 'response', response: c.label, exploratory: c.exploratory, why: `${base} ${ev}`, support: 'supports' };
  if (k.key === 'mixed' || k.key === 'insufficient') return { recommend: 'unclear', response: c.label, exploratory: c.exploratory, why: `${base} ${ev} So it is not a clear recommendation.`, support: 'unclear' };
  return { recommend: 'none', response: 'No response', exploratory: c.exploratory, why: `${base} ${ev} So the app declines to recommend it.`, support: 'contradicts' };
}
/* Re-score the same validation runs under 27 plausible weightings: would a different candidate (or none) be chosen? */
function advSensitivity(candidates, valPairs, chosen) {
  const refLabel = chosen ? chosen.label : 'No response', other = {};
  let same = 0, total = 0;
  for (const hold of ADV_SENS.hold) for (const diversion of ADV_SENS.diversion) for (const missing of ADV_SENS.missing) {
    const b = candidates.length ? advValidate(candidates, valPairs, { ...ADV_W, hold, diversion, missing }).chosen : null, label = b ? b.label : 'No response';
    total++; if (label === refLabel) same++; else other[label] = (other[label] || 0) + 1;
  }
  return { same, total, alternatives: Object.entries(other).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, n })), grid: ADV_SENS };
}

/* ---------- cross-airport comparison (pure) ----------
   Two different questions, never mixed:
     same  Does one response transfer? The response chosen at one airport is run unchanged at the others.
     own   What would the advisor choose at each airport? The three-stage plan runs separately at each one.
   Each airport keeps its own profile (capacity, runways, flows, neighbours). It is not a like-for-like ranking of
   airports, because the model does not hold those differences fixed. Call with applyAirfield(id) already active. */
const CMP_MODES = { same: 'Same response at every airport', own: 'Response selected at each airport' };
function advTemplateFor(stack, id) {
  const changes = [];
  const out = stack.map(s => {
    const sc = SCEN[s.sid], p = { ...s.p };
    for (const q of sc.params || []) {
      if (SCOPE_ALIAS[p[q.key]]) p[q.key] = SCOPE_ALIAS[p[q.key]]; // older New York names → the focus airport's metro / region
      if (q.type === 'select' && !q.options.includes(p[q.key])) { changes.push(`${sc.name}: ${q.label} ${p[q.key]} is not at ${id}; uses ${q.def}`); p[q.key] = q.def; }
    }
    return { ...s, p };
  });
  return { stack: out, changes };
}
/* What differs between airport profiles, for the comparison table. All values come from the profiles. */
function advProfileFacts(id, stack) {
  const a = AP[id], f = AIRFIELD[id], g = metroOf(id), rw = stack && stack.find(s => s.sid === 'runway');
  return { id, cap: a.cap, runways: Object.keys(f.rwy).length, flows: Object.values(f.cfg).map(c => c.name), defaultFlow: f.cfg[f.defaultFlow].name,
    closure: rw ? { runway: rw.p.r1, lossShare: f.rwy[rw.p.r1] ?? null } : null, metro: g ? g.members.filter(x => x !== id) : [],
    alternates: f.alternates || 'nearest network airports', geometry: f.rule ? 'FAA runway ends; illustrative taxiways' : 'hand-drawn schematic' };
}
/* One airport's row. same: `pairs` = [{ seed, base, r }] for the shared response. own: `plan` = advPlan's result. */
function advCompareSummary(id, { pairs, on, plan, changes, stack }) {
  const row = { airport: id, detailed: !!AIRPORT_PROFILES[id], profile: advProfileFacts(id, stack), templateChanges: changes || [] };
  if (!plan) return { ...row, mode: 'same', response: { label: advLabel(on), on }, evaluation: advEvaluate(pairs, on) };
  const c = plan.candidate;
  return { ...row, mode: 'own', response: c ? { label: c.label, on: c.on, exploratory: c.exploratory } : null, decision: plan.decision, sensitivity: { same: plan.sensitivity.same, total: plan.sensitivity.total },
    selection: c ? { seed: ADV_SELECT_SEED, ...c.screening } : null, validation: c ? { seeds: c.validation.seeds, score: c.validation.score, classification: c.validation.classification, passed: c.validation.passed } : null, evaluation: plan.evaluation };
}

if (typeof module !== 'undefined') module.exports = { advPlan, advEvaluate };

/* ---------- background runner (browser) ---------- */
// Loaded right after engine.js (see scripts/build-zip2d.mjs), so this state exists before the map starts.
const ADV = { cache: new Map(), job: null, pending: new Map(), showHow: false, lastSent: '', first: false, nEval: ADV_EVAL_DEFAULT, said: '', msPerDay: 25 };
/* Everything about a setup that changes a result. Custom scenarios carry their definition, so editing or re-importing
   one under the same id cannot reuse an old result. */
const stackKey = stack => JSON.stringify(stack.map(s => [s.sid, s.p, s.start, s.dur, s.restore || 0, SCEN[s.sid] && SCEN[s.sid].custom ? SCEN[s.sid].staticEvents : 0]));
const versionKey = () => `v${MODEL.version}|p${PROFILE_VERSION}|m${ADV_METHOD.version}`;
// The cache key covers everything that changes the result: airport, setup, evaluation sample size and all versions.
function advKey(stack) { return `${FOC}|n${ADV.nEval}|${versionKey()}|${stackKey(stack)}`; }
/* One simulated day, remembered by airport, versions, setup, response and seed. Changing the number of evaluation seeds
   or comparing airports then re-uses the days already simulated. Same inputs always give the same result. */
const DAYS = new Map();
function advDay(stack, on, seed) {
  const k = `${FOC}|${versionKey()}|${seed}|${JSON.stringify(on)}|${stackKey(stack)}`; let r = DAYS.get(k);
  if (!r) { const t0 = performance.now(); r = runHeadless(advCfg(stack, on), HORIZON, seed).result; ADV.msPerDay += 0.1 * (performance.now() - t0 - ADV.msPerDay); DAYS.set(k, r); if (DAYS.size > 6000) DAYS.delete(DAYS.keys().next().value); }
  return r;
}
const ADV_TICK_MS = 30; // longest stretch of simulation between chances for the page to respond
/* Returns the finished advice for a stack, or its progress; queues the work if needed. */
function advise(stack) {
  if (!stack || !stack.length) return { status: 'none' };
  const key = advKey(stack), hit = ADV.cache.get(key);
  if (hit) return hit;
  if (ADV.job && ADV.job.key === key) return { status: 'running', key, done: ADV.job.done, total: ADV.job.total, phase: ADV.job.phase, n: ADV.job.n };
  ADV.pending.delete(key); ADV.pending.set(key, { stack: JSON.parse(JSON.stringify(stack)), n: ADV.nEval, foc: FOC }); // newest request runs first
  while (ADV.pending.size > 3) ADV.pending.delete(ADV.pending.keys().next().value);
  if (!ADV.job) setTimeout(advNextJob, 0);
  return { status: 'running', key, done: 0, total: advTotal(ADV.nEval), phase: 1, n: ADV.nEval };
}
const advTotal = n => 1 + MITS.length + 5 + ADV_VAL_N * (1 + ADV_CANDIDATES) + 2 * n;
function advNextJob() {
  // A request waiting since before an airport switch would be simulated at the new airport and filed under the old one.
  for (const [key, q] of ADV.pending) if (q.foc !== FOC) ADV.pending.delete(key);
  if (ADV.job || !ADV.pending.size) return;
  const key = [...ADV.pending.keys()].pop(), { stack, n } = ADV.pending.get(key); ADV.pending.delete(key);
  if (ADV.cache.has(key)) return advNextJob();
  const plan = advPlan(n);
  ADV.job = { key, stack, n, foc: FOC, plan, step: plan.next(), phase: 1, done: 0, total: advTotal(n) };
  setTimeout(advTick, 0);
}
/* Stop the running analysis and everything queued. Each one is marked cancelled, so nothing restarts by itself;
   the user can run it again. */
function advCancel() {
  const stop = [...ADV.pending].map(([key, q]) => ({ key, ...q })); if (ADV.job) stop.push(ADV.job);
  if (!stop.length) return;
  ADV.job = null; ADV.pending.clear();
  for (const x of stop) ADV.cache.set(x.key, { status: 'cancelled', key: x.key, stack: x.stack, n: x.n });
  advChanged();
}
function advRetry(key) { ADV.cache.delete(key); advChanged(); }
/* What produced a result: versions, seeds, rules and weights. Kept with every result, export and run record. */
const advDesign = n => ({ model: { name: MODEL.name, version: MODEL.version, date: MODEL.date }, method: { ...ADV_METHOD }, profileVersion: PROFILE_VERSION,
  seeds: { selection: [ADV_SELECT_SEED], validation: advValidationSeeds(), evaluation: advEvalSeeds(n) },
  weights: { hold: ADV_W.hold, diversion: ADV_W.diversion, missing: ADV_W.missing },
  rules: { meaningfulChange: { shareOfBaseline: ADV_W.helps, atLeastWeightedMin: ADV_W.helpsMin }, smallBaselineBelow: ADV_SMALL_BASE, verdict: { ...ADV_RULES }, limitedSampleBelow: ADV_LIMITED_N } });
function advTick() {
  const job = ADV.job; if (!job) return;
  if (job.foc !== FOC) { ADV.job = null; advChanged(); return advNextJob(); } // focus airport changed: results would be wrong
  try {
    const t0 = performance.now();
    while (!job.step.done && performance.now() - t0 < ADV_TICK_MS) { const q = job.step.value; job.phase = q.phase; job.step = job.plan.next(advDay(job.stack, q.on, q.seed)); job.done++; if (!job.step.done) job.total = job.step.value.total; }
    if (!job.step.done) { advChanged(); setTimeout(advTick, 0); return; }
    const { runs, ...plan } = job.step.value;
    ADV.cache.set(job.key, { status: 'done', key: job.key, stack: job.stack, focus: job.foc, seed: ADV_SELECT_SEED, nEval: job.n, ...advDesign(job.n), ...plan });
    while (ADV.cache.size > 24) ADV.cache.delete(ADV.cache.keys().next().value);
    ADV.job = null; advChanged(); advNextJob();
  } catch (err) {
    ADV.job = null; ADV.cache.set(job.key, { status: 'error', key: job.key, stack: job.stack, message: String(err && err.message || err).slice(0, 200) });
    advChanged(); advNextJob();
  }
}

/* ---------- number formats ---------- */
const nf = v => Math.round(Math.abs(v)).toLocaleString('en-US');
/* A signed whole number, such as −2,587. Rounds to 0 without a sign. */
const signedN = v => v == null ? '—' : Math.round(v) === 0 ? '0' : `${v > 0 ? '+' : '−'}${nf(v)}`;
const signed = (v, d = 1) => v == null ? '—' : Math.abs(v) < 0.05 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}`;
const SCORE_UNIT = 'weighted flight-min';
/* A percentage change (+ is more disruption), or a plain reason why there is none. Never a silent zero. */
const pctNum = v => v > ADV_PCT_CAP ? `over +${ADV_PCT_CAP * 100}%` : Math.round(v * 100) === 0 ? '0%' : `${v > 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))}%`;
const pctChange = (v, status) => status === 'zero' || v == null ? 'no % (baseline is 0)' : status === 'small' ? '% not shown (small baseline)' : pctNum(v);
const scorePct = s => pctChange(s.medianPctChange, s.pctStatus);
const countsTxt = s => `${s.improved} of ${s.n} improved, ${s.worsened} worse, ${s.unchanged} unchanged${s.missing ? `, ${s.missing} unavailable` : ''}`;
const rangeTxt = (c, f = signedN) => c ? `${f(c[0])} to ${f(c[1])}` : 'too few seeds';
/* The screening result of one option: absolute change first. */
const pctTxt = o => `${signedN(o.delta)} (${pctChange(o.pct == null ? null : -o.pct, advPctStatus(o.base))})`;
const seedRange = seeds => seeds.length > 2 && seeds[seeds.length - 1] - seeds[0] === seeds.length - 1 ? `${seeds[0]}–${seeds[seeds.length - 1]}` : seeds.join(', ');
const whenTxt = on => on.map(([k, at]) => at === 0 ? 'as soon as the problem starts' : `${at} min after the problem starts`)[0];
const VD_CLASS = { improved: 'best', mixed: 'warn', insufficient: 'warn', worsened: 'bad', none: 'none' };
const DECISION_TITLE = { response: 'Recommended in the model', unclear: 'No clear recommendation', none: 'No response preferred' };
/* A data table that turns into labelled cards on narrow screens (the roles keep it a table for screen readers).
   rows: [{ head, cells: [html], group }]; a group row only has `group`. */
function rtable({ caption, cols, rows, cls = '', label }) {
  const body = rows.map(r => r.group ? `<tr role="row" class="adv-scope"><th role="rowheader" scope="rowgroup" colspan="${cols.length}">${r.group}</th></tr>`
    : `<tr role="row"><th role="rowheader" scope="row"${r.title ? ` title="${esc(r.title)}"` : ''}>${r.head}</th>${r.span ? `<td role="cell" class="span" colspan="${cols.length - 1}">${r.span}</td>` : r.cells.map((c, i) => `<td role="cell" data-label="${esc(cols[i + 1])}"><span>${c}</span></td>`).join('')}</tr>`).join('');
  return `<div class="adv-scroll" tabindex="0" role="region" aria-label="${esc(label)}"><table role="table" class="adv-table cards ${cls}"><caption>${caption}</caption><thead role="rowgroup"><tr role="row">${cols.map(c => `<th role="columnheader" scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${body}</tbody></table></div>`;
}

/* Screen-reader announcements: started, each stage, finished, cancelled or failed. */
function advSay(text) { const el = typeof document !== 'undefined' && document.getElementById('advLive'); if (el && text && text !== ADV.said) { ADV.said = text; el.textContent = text; } }
function advAnnounce(a) {
  if (CMP.job) return; // the comparison announces its own progress
  const s = a.status === 'done' && a.evaluation && a.evaluation.score;
  advSay(a.status === 'running' ? ['', 'Screening responses on the selection seed.', 'Comparing the best candidates on validation seeds.', `Evaluating the choice on ${a.n} untouched seeds.`][a.phase]
    : a.status === 'done' ? (s ? `Analysis finished. ${DECISION_TITLE[a.decision.recommend]}. ${a.candidate.label}: ${a.evaluation.classification.label}. Median change ${signedN(s.change.median)} ${SCORE_UNIT} across ${s.n} evaluation seeds; ${s.improved} of ${s.n} improved.` : 'Analysis finished: no response preferred.')
    : a.status === 'cancelled' ? 'Analysis cancelled.' : a.status === 'error' ? `Analysis failed: ${a.message}` : '');
}
/* Re-render whatever shows advice, and tell the portal about the live scenario's result. */
function advChanged() {
  if (S.view === 'alr' || S.view === 'deg') renderAdvPanels();
  if (S.view === 'lab' && typeof renderLabAdv === 'function') renderLabAdv();
  const a = advise(S.view === 'lab' && S.cfg.stack.length ? S.cfg.stack : S.applied.stack); advAnnounce(a);
  if (a.status === 'done' && ADV.attached !== a.key) { ADV.attached = a.key; expAttachAdvice(); } // experiments saved before this finished
  const live = advise(S.applied.stack), e = live.status === 'done' && live.evaluation;
  const msg = { type: 'airspace-zip-advice', status: live.status, focus: FOC,
    best: e ? { name: live.candidate.label, recommend: live.decision.recommend, verdict: e.classification.key, change: Math.round(e.score.change.median), pct: e.score.pctStatus === 'ok' ? Math.round(e.score.medianPctChange * 100) : null, improved: e.score.improved, n: e.score.n } : null };
  const s = JSON.stringify(msg); if (s !== ADV.lastSent) { ADV.lastSent = s; tellParent(msg); }
}
/* A short, bounded ranking for the AI assistant's context. The evaluation result leads; the selection-seed
   figure is labelled as such, because the same traffic day was used to screen the responses. */
function advForAssistant() {
  const a = advise(S.applied.stack); if (a.status !== 'done') return [];
  const e = a.evaluation, c = a.candidate;
  const list = [...a.list].sort((x, y) => (c && y.id === c.id ? 1 : 0) - (c && x.id === c.id ? 1 : 0));
  return list.slice(0, 8).map(o => { const me = c && o.id === c.id;
    return { response: o.label, selectionSeedChange: Math.round(o.delta), selectionSeedChangePct: advPctStatus(o.base) === 'ok' ? Math.round(-o.pct * 100) : null, verdict: o.verdict, recommended: !!me && a.decision.recommend === 'response',
      tradeoffs: me && e ? e.tradeoffs.slice(0, 3).map(tradeTxt) : [], benefits: [],
      evaluation: me && e ? { seeds: e.n, verdict: e.classification.label, decision: DECISION_TITLE[a.decision.recommend], exploratory: !!c.exploratory, noResponseScore: Math.round(e.score.medianBase), withResponseScore: Math.round(e.score.medianWith), interval95: e.score.change.ci95 && e.score.change.ci95.map(Math.round), medianChange: Math.round(e.score.change.median), medianChangePct: e.score.pctStatus === 'ok' ? Math.round(e.score.medianPctChange * 100) : null,
        improved: e.score.improved, worsened: e.score.worsened, unchanged: e.score.unchanged, limitedSample: e.limited, scoreWeights: weightTxt(a.sensitivity) } : null }; });
}

/* Plain-language definitions, shown as tooltips and in the full comparison. Shared with the lab and exports. */
const METRIC_DEFS = {
  avgJfkDep: ['Avg departure delay', 'min', 'Average minutes a departure from the focus airport left after its scheduled time, 08:00–14:00.'],
  p95JfkDep: ['95th-percentile departure delay', 'min', '95 of every 100 departures from the focus airport left with less delay than this; the worst 5% waited longer.'],
  avgJfkHold: ['Avg airborne holding', 'min', 'Average minutes an arrival to the focus airport circled before it could land.'],
  p95JfkHold: ['95th-percentile airborne holding', 'min', 'The holding time that only the worst 5% of arrivals exceeded.'],
  jfkLate: ['Departures 15+ min late', 'flights', 'Departures from the focus airport that left more than 15 minutes after schedule (the common on-time threshold).'],
  thr: ['Operations per hour', 'per hour', 'Average landings plus takeoffs per hour at the focus airport while the scenario is active, and for an hour after.'],
  diverted: ['Diversions, all airports', 'flights', 'Network-wide: flights sent to an alternate airport anywhere in the network after holding too long.'],
  focusDiverted: ['Arrivals diverted away', 'flights', 'Focus airport: arrivals to the focus airport sent to an alternate after holding too long.'],
  avgNet: ['Avg departure delay, all airports', 'min', 'Network-wide: average departure delay across every network airport, including the focus airport, while the scenario is active and for an hour after.'],
  late: ['Departures 15+ min late, all airports', 'flights', 'Network-wide: departures from any network airport that left more than 15 minutes after schedule.'],
  impacted: ['Other airports with peak delay over 15 min', 'airports', 'Network-wide: how many airports other than the focus airport saw average delay above 15 minutes at some point in the day.'],
  ops: ['Flights operated', 'flights', 'Departures plus arrivals completed at the focus airport during the model day.'],
  groundMin: ['Ground delay at origin airports', 'min', 'Network-wide: total minutes flights bound for the focus airport were held on the ground at their origins by a ground delay program.'],
  peakRisk: ['Peak risk index', '0–100', 'A modeled composite of queues, holding, data quality and communications. A lower value is a change in this synthetic index, not evidence of a real safety improvement.'],
  depN: ['Departures', 'flights', 'Departures completed at the focus airport during the model day.'],
  holdN: ['Arrivals', 'flights', 'Arrivals completed at the focus airport during the model day.'],
  peakQ: ['Peak departure queue', 'aircraft', 'Longest departure queue at the focus airport.'],
  peakH: ['Peak holding', 'aircraft', 'Most aircraft holding for the focus airport at once.'],
  recovery: ['Time to recover', 'min', 'Minutes after the scenario ends until the focus airport queue is at most 6 aircraft and holding at most 2. Unavailable if that does not happen by 14:00.'],
  longHolds: ['Arrivals held over 10 min', 'flights', 'Network-wide: arrivals that held for more than 10 minutes.'],
};
const defAttr = k => `title="${esc(METRIC_DEFS[k][2])}"`;
const tradeTxt = t => `${t.label.charAt(0).toLowerCase() + t.label.slice(1)}: median ${signed(t.median)} ${t.unit}, worse on ${t.worsened} of ${t.n} seeds`;

const advStep = a => a.phase === 3 ? `3 of 3 · Evaluating the choice on ${a.n} untouched seeds…` : a.phase === 2 ? `2 of 3 · Comparing the best candidates on ${ADV_VAL_N} validation seeds…` : `1 of 3 · Screening ${MITS.length} responses on selection seed ${ADV_SELECT_SEED}…`;
const advRunId = a => `${a.key}|${ADV.showHow}|${ADV.first}`;
function advProgressHTML(a) {
  return `<div class="adv-run" data-run="${esc(advRunId(a))}"><span><span class="adv-step">${advStep(a)}</span> <span class="muted adv-count">${a.done} of ${a.total} simulated days</span></span><div class="bar" role="progressbar" aria-label="Analysis progress" aria-valuemin="0" aria-valuemax="${a.total}" aria-valuenow="${a.done}"><i style="width:${Math.round(100 * a.done / Math.max(1, a.total))}%"></i></div><button class="btn sm" data-adv-cancel>Cancel</button></div>`;
}
/* Show a card. While the same analysis is running, only its progress is updated, so the Cancel button stays
   put and can be clicked (re-rendering it on every simulated day would swallow the click). */
function advPaint(el, a, lab) {
  const run = a.status === 'running' && el.querySelector('.adv-run');
  if (run && run.dataset.run === advRunId(a)) {
    run.querySelector('.adv-step').textContent = advStep(a);
    run.querySelector('.adv-count').textContent = `${a.done} of ${a.total} simulated days`;
    const bar = run.querySelector('.bar'); bar.setAttribute('aria-valuemax', a.total); bar.setAttribute('aria-valuenow', a.done);
    bar.firstElementChild.style.width = Math.round(100 * a.done / Math.max(1, a.total)) + '%';
    return;
  }
  setHTML(el, advCardHTML(a, lab));
}
/* The headline: the choice on seeds that played no part in choosing it. Absolute change first, counts in words. */
function advHeadlineHTML(a) {
  const e = a.evaluation, s = e.score, k = e.classification;
  return `<p class="adv-headline"><span class="vd ${VD_CLASS[k.key]}">${k.label}</span> Median change <b>${signedN(s.change.median)} ${SCORE_UNIT}</b> (${scorePct(s)}) ` +
    `across <b>${e.seeds.length} evaluation seeds</b> (n = ${s.n}): <b>${s.improved} of ${s.n} improved</b>, ${s.worsened} worse, ${s.unchanged} unchanged${s.missing ? `, ${s.missing} unavailable` : ''}.` +
    (e.limited ? ` <span class="vd warn" title="Fewer than ${ADV_LIMITED_N} seeds: treat the median and counts as preliminary.">Limited sample · preliminary</span>` : '') + '</p>' +
    `<p class="adv-sub">Disruption score: no response <b>${nf(s.medianBase)}</b>, with the response <b>${nf(s.medianWith)}</b>. These are separate medians, so their difference need not equal the median change. 95% interval for the median change: ${rangeTxt(s.change.ci95)}.</p>` +
    (s.pctStatus !== 'ok' ? `<p class="adv-sub adv-smallbase"><b>Small baseline.</b> ${s.pctStatus === 'zero' ? 'The no-response score is zero, so a percentage is not defined.' : `The no-response score is under ${ADV_SMALL_BASE} ${SCORE_UNIT}, so a percentage would mostly show how small it is.`} Read the absolute change: ${signedN(s.change.median)} is about ${f1(Math.abs(s.change.median) / 60)} weighted flight-hours over the whole model day.</p>` : '');
}
/* The three stages side by side, so the figure that chose the response is never mistaken for the evidence. */
function advStagesHTML(a) {
  const c = a.candidate, v = c.validation.score, s = a.evaluation.score, x = c.screening;
  return rtable({ label: 'Selection, validation and evaluation results', caption: `Three separate groups of seeds for ${esc(c.label)}. Only the evaluation seeds are evidence; the other two were used to choose it.`,
    cols: ['Stage', 'Seeds', 'No-response score', 'Change', '% change', 'Seeds improved / worse / unchanged', 'Used for'], cls: 'adv-stages', rows: [
      { head: 'Evaluation', cells: [`${seedRange(a.evaluation.seeds)} (n = ${s.n})`, nf(s.medianBase), `<b>${signedN(s.change.median)}</b>`, scorePct(s), `${s.improved} / ${s.worsened} / ${s.unchanged}`, 'The reported result'] },
      { head: 'Validation', cells: [`${seedRange(c.validation.seeds)} (n = ${v.n})`, nf(v.medianBase), signedN(v.change.median), scorePct(v), `${v.improved} / ${v.worsened} / ${v.unchanged}`, `Choosing between ${a.candidates.length} candidate${a.candidates.length === 1 ? '' : 's'}`] },
      { head: 'Selection-seed result', cells: [String(a.seed), nf(x.base), signedN(x.delta), pctChange(x.pct == null ? null : -x.pct, advPctStatus(x.base)), 'one seed', `Screening ${a.tested} options; optimistic`] },
    ] });
}
/* Individual measures across evaluation seeds, kept separate from the composite score. */
function advEvalTableHTML(e, focus) {
  const rows = [];
  e.metrics.forEach((m, i) => {
    if (i === 0 || e.metrics[i - 1].scope !== m.scope) rows.push({ group: m.scope === 'airport' ? `At ${esc(focus || FOC)} (focus airport)` : esc(METRIC_SCOPE.network) });
    const head = `${esc(m.label)} <span class="muted">(${m.unit}${m.unavailable ? '' : `; ${m.dir === 'lo' ? 'lower' : 'higher'} is better`})</span>`, title = METRIC_DEFS[m.key] && METRIC_DEFS[m.key][2];
    const v = x => m.unit === 'flights' || m.unit === 'airports' || m.key === 'groundMin' ? nf(x) : f1(x);
    rows.push(m.unavailable ? { head, title, span: `Unavailable: ${esc(m.unavailable)}` }
      : { head, title, cells: [v(m.medianBase), v(m.medianWith), `<b>${signed(m.median)}</b>`, `${signed(m.q1)} to ${signed(m.q3)}`, m.improved, m.worsened, m.unchanged, `${m.n}${m.missing ? ` <span class="muted">(${m.missing} unavailable)</span>` : ''}`] });
  });
  return rtable({ label: 'Measures across evaluation seeds', cls: 'adv-eval', cols: ['Measure', 'No response', 'With response', 'Median change', 'Middle half of seeds', 'Improved', 'Worse', 'Unchanged', 'n'], rows,
    caption: `Individual measures across ${e.seeds.length} evaluation seeds: medians, and the paired change (with the response minus no response, same seed). "Unchanged" means within ${EVAL_METRICS.find(x => x[4] > 0)[4]} for times and rates, exactly equal for counts. The risk index is a synthetic composite; a lower value does not establish a real safety outcome.` });
}
function advOthersHTML(a) {
  const pick = v => a.singles.filter(o => o.verdict === v && !(a.candidate && o.id === a.candidate.id));
  const chips = (L, cls) => L.map(o => `<span class="vd ${cls}">${esc(o.label)} ${pctTxt(o)}</span>`).join('');
  const helps = pick('helps'), worse = pick('worse'), safer = pick('safer'), none = pick('none');
  if (!helps.length && !worse.length && !safer.length && !none.length) return '';
  return `<div class="adv-others"><p class="adv-screen-note">Other options, screened on selection seed ${a.seed} only (change in ${SCORE_UNIT}; one seed is not evidence):</p>${helps.length ? `<div><label>Lowered it</label>${chips(helps, 'good')}</div>` : ''}${safer.length ? `<div><label>Lower risk index, slower</label>${chips(safer, 'warn')}</div>` : ''}${worse.length ? `<div><label>Makes it worse</label>${chips(worse, 'bad')}</div>` : ''}${none.length ? `<div><label>No meaningful effect</label>${none.map(o => `<span class="vd none">${esc(o.label)}</span>`).join('')}</div>` : ''}</div>`;
}
const weightTxt = se => `Same choice in ${se.same} of the ${se.total} tested score-weight combinations`;
/* How many options were screened, and why that is more than the number of responses. */
function optionsTxt(a) {
  const pairs = a.list.filter(o => o.on.length > 1).length, timings = a.tested - MITS.length - pairs, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return `${a.tested} options: each of the ${MITS.length} responses on its own${pairs ? `, ${plural(pairs, 'pair')} of the best ones` : ''}${timings ? `${pairs ? ' and' : ','} ${plural(timings, 'other start time')} for the best one` : ''}`
    + (pairs || timings ? '' : '. Pairs and other start times are only tried when a response helps enough on its own');
}
/* The score explained with this disruption's own numbers (no response, selection seed). */
function advScoreHelpHTML(a) {
  const p = advParts(a.base, null), item = (n, t) => `<li><b>${nf(n)}</b> ${t}</li>`;
  return `<details class="more adv-help"><summary>What do these words and numbers mean?</summary>
  <p><b>Weighted flight-minutes</b> add up delay across all flights at ${esc(a.focus)}. Ten departures that each leave 12 minutes late are 10 × 12 = 120. Some minutes count for more: airborne holding counts ${ADV_W.hold} times, and each diversion, or flight that no longer operates by 14:00, counts as ${ADV_W.diversion} minutes. Lower is better.</p>
  <p>On traffic seed ${a.seed} with no response, this disruption scores <b>${nf(a.baseCost)}</b>:</p>
  <ul>${item(p.depDelay, `departure delay (${nf(a.base.depN)} departures × ${f1(a.base.avgJfkDep || 0)} min average)`)}${item(p.originWait, 'waiting on the ground at other airports')}${item(p.holding, `airborne holding (${nf(a.base.holdN)} arrivals × ${f1(a.base.avgJfkHold || 0)} min average × ${ADV_W.hold})`)}${item(p.diversions, `diversions (${a.base.diverted} × ${ADV_W.diversion})`)}</ul>
  <p class="muted">Averages are rounded here, so multiplying them can be slightly off. Flights that no longer operate are counted only against this no-response run.</p>
  <dl class="adv-terms"><dt>Baseline (no response)</dt><dd>The same disruption and traffic with nobody doing anything. Every response is compared with it.</dd>
  <dt>Seed</dt><dd>A number that generates one synthetic traffic day. The same seed always gives the same day.</dd>
  <dt>Selection and validation</dt><dd>The days used to choose: seed ${a.seed} screens ${optionsTxt(a)}. Seeds ${seedRange(advValidationSeeds())} then pick between the best ${ADV_CANDIDATES}, or no response.</dd>
  <dt>Evaluation</dt><dd>Days that played no part in choosing. They are a fair test, so they are the result to read.</dd>
  <dt>95% interval</dt><dd>A range for the typical change, worked out from how much the evaluation days differ. A wide range, or one that includes 0, means the result is uncertain. It covers traffic luck only, not whether the model is right.</dd>
  <dt>Sensitivity analysis</dt><dd>Changing the model's assumptions to see whether the answer changes. It is done offline, with <a href="/research#sensitivity" target="_blank" rel="noopener">published results</a>.</dd></dl></details>`;
}
const scenWhen = s => `${esc(SCEN[s.sid]?.name || s.sid)} (${clock(s.start)}–${clock(s.start + s.dur)})`;
const nSelect = () => `<label class="adv-n">Evaluation seeds <select data-adv-n aria-label="Number of evaluation seeds">${ADV_EVAL_OPTIONS.map(n => `<option value="${n}"${n === ADV.nEval ? ' selected' : ''}>${n}${n === ADV_EVAL_DEFAULT ? ' (default)' : ''}</option>`).join('')}</select></label>`;
/* Everything needed to judge the result: candidates, per-seed values, the three sources of variation, limits. */
function advDetailsHTML(a) {
  const c = a.candidate, e = a.evaluation, se = a.sensitivity;
  const cand = rtable({ label: 'Candidates compared on validation seeds', cols: ['Candidate', `Selection seed ${a.seed}`, 'Validation: median change', 'Improved / worse / unchanged', 'Result'], caption: `Candidates compared on validation seeds ${seedRange(c.validation.seeds)} (changes in ${SCORE_UNIT}). The choice was made here.`,
    rows: a.candidates.map(x => ({ head: esc(x.label), cells: [`${signedN(x.screening.delta)}${x.passedScreening ? '' : ' <span class="muted">(below the screening threshold)</span>'}`, signedN(x.validation.score.change.median), `${x.validation.score.improved} / ${x.validation.score.worsened} / ${x.validation.score.unchanged}`, a.chosen && x.id === a.chosen.id ? '<b>Chosen</b>' : x.validation.passed ? 'Passed, not chosen' : x.id === c.id ? 'Did not pass; evaluated as exploratory' : 'Did not pass'] })) });
  const seeds = rtable({ label: 'Disruption score per evaluation seed', cols: ['Seed', 'No response', 'With response', 'Change', '% change', 'Result'], caption: `Disruption score per evaluation seed (${SCORE_UNIT}; lower is better)`,
    rows: e.perSeed.map(x => ({ head: String(x.seed), cells: x.delta == null ? ['—', '—', 'unavailable', 'unavailable', 'unavailable'] : [nf(x.baseScore), nf(x.withScore), signedN(x.delta), x.pctStatus === 'ok' ? pctNum(x.pctChange) : x.pctStatus === 'zero' ? 'no % (baseline is 0)' : 'small baseline', x.outcome] })) });
  return `<details class="more adv-details"><summary>Seeds, method and exports</summary>
  <p class="muted">Per-seed values, the candidates that were compared, what was varied, the rules behind the verdict, and downloads.</p>
  <div class="row adv-tools">${nSelect()}<span class="sp"></span><button class="btn sm" data-adv-export="csv">Export evaluation (CSV)</button><button class="btn sm" data-adv-export="json">Export evaluation (JSON)</button></div>
  ${cand}
  <h4>Three kinds of uncertainty, tested separately</h4>
  <ol class="adv-sources">
    <li><b>Traffic seeds</b> (this card): the response is compared with no response on ${e.seeds.length} evaluation seeds (${seedRange(e.seeds)}) that were not used to choose it.</li>
    <li><b>Score weights</b> (this card): ${weightTxt(se).toLowerCase()} (holding × ${se.grid.hold.join(' / ')}; diversion ${se.grid.diversion.join(' / ')} min; flight not operated ${se.grid.missing.join(' / ')} min), re-scored on the validation seeds among the candidates above.${se.alternatives.length ? ' Otherwise: ' + se.alternatives.map(x => `${esc(x.label)} (${x.n})`).join(', ') + '.' : ''} This small grid does not establish general robustness.</li>
    <li><b>Model assumptions</b> (not in this card): capacities, losses, response effects, holding limits and more are varied offline, with illustrative ranges. <a href="/research#sensitivity" target="_blank" rel="noopener">See the study results</a>.</li></ol>
  <h4>How the verdict is decided</h4><p class="muted">${ADV_RULES_TXT}</p>
  ${seeds}
  <p class="muted">${ADV_LIMITS}</p></details>`;
}
const ADV_RULES_TXT = `A change counts as meaningful on a seed if it is at least ${Math.round(ADV_W.helps * 100)}% of the no-response score and at least ${ADV_W.helpsMin} ${SCORE_UNIT}. "${ADV_CLASSES.improved}" needs a meaningful median reduction, at least ${ADV_RULES.improvedShare * 100}% of seeds improved and at most ${ADV_RULES.worsenedShareMax * 100}% worse. "${ADV_CLASSES.worsened}" needs only a meaningful median increase. "${ADV_CLASSES.none}" means the median change is not meaningful and at least half of the seeds barely changed. Fewer than ${ADV_RULES.minSeeds} usable seeds is "${ADV_CLASSES.insufficient}". Everything else is "${ADV_CLASSES.mixed}". These cut-offs are design choices.`;
const ADV_LIMITS = `Synthetic model ${MODEL.version} (${MODEL.date}), advisor method ${ADV_METHOD.version}, airport profiles ${PROFILE_VERSION}. Traffic, schedules and outcomes are generated, not observed, and the model has not been validated against real operations. Responses are simplified capacity effects. This is a research and teaching comparison, not operational advice.`;
const ADV_HOW = `<b>1. Selection.</b> Each response, a few pairs and start times are screened on seed ${ADV_SELECT_SEED} by disruption score = minutes of departure delay at the focus airport + waiting at origin airports + ${ADV_W.hold} × airborne holding + ${ADV_W.diversion} min per diversion + ${ADV_W.missing} min per flight that no longer operates by 14:00. <b>2. Validation.</b> The best ${ADV_CANDIDATES} are compared with no response on seeds ${seedRange(advValidationSeeds())}, and one of them, or no response, is chosen. <b>3. Evaluation.</b> The choice is fixed and run on untouched seeds (default ${ADV_EVAL_DEFAULT}, from ${ADV_EVAL_START}); that is the result shown. ${ADV_RULES_TXT}`;

/* The recommendation card, used in Impact and in the lab (where `lab` switches the buttons to "use this"). */
function advCardHTML(a, lab) {
  const head = `<h3>${lab ? 'Response for this setup' : 'Recommended response'} <span class="sp"></span>${tag('SIMULATED')}<button class="link" data-adv-how aria-expanded="${ADV.showHow}">${ADV.showHow ? 'Hide method' : 'How is this decided?'}</button><a class="link" href="/methods#ranking" target="_blank" rel="noopener">Methods</a></h3>`;
  const how = ADV.showHow ? `<div class="note">${ADV_HOW}</div>` : '';
  const foc = a.focus || FOC;
  const intro = !lab && ADV.first && a.status !== 'none' ? guidedHTML(a) : '';
  if (a.status === 'none') return head + `<div class="empty">${lab ? 'Pick a problem in step 1 and AeroFlo will test every response against it.' : 'No scenario is running, so there is nothing to respond to. Start one in the What-if lab.'}</div>` + how;
  if (a.status === 'running') return head + intro + advProgressHTML(a) + how;
  if (a.status === 'cancelled' || a.status === 'error') return head + `<div class="empty" role="alert">${a.status === 'cancelled' ? 'Analysis cancelled.' : `The analysis failed: ${esc(a.message)}`} <button class="btn sm" data-adv-retry="${esc(a.key)}">Run it again</button></div>` + how;
  const modeled = `<b>Modeled:</b> ${a.stack.map(scenWhen).join(' + ')} at ${esc(a.focus)}.`, d = a.decision, c = a.candidate, cmp = lab ? '' : '<div class="cmp-slot" data-cmp-slot></div>';
  const keep = lab ? '' : `<div class="row adv-keep"><button class="btn" data-exp-save>Save experiment</button><button class="btn" data-exp-share>Copy link</button><span class="muted">Both include the disruption${c ? ` and ${esc(c.label)}` : ''}.</span></div>`;
  if (!c) return head + intro + `<div class="adv-best none"><div class="adv-main"><div class="adv-title">No response preferred</div><div class="adv-sub">${modeled} ${esc(d.why)}</div></div></div>${keep}${advOthersHTML(a)}<p class="adv-sub">Screening tried ${optionsTxt(a)}.</p>${advScoreHelpHTML(a)}${cmp}<p class="adv-limit">${ADV_LIMITS}</p>` + how;
  const live = !lab && c.on.every(([k]) => S.applied.mit && S.applied.mit[k] && S.applied.mit[k].on), pri = d.recommend === 'response' ? ' pri' : '';
  const act = lab ? `<button class="btn${pri}" data-adv-use>${d.recommend === 'response' ? 'Use this' : 'Try it anyway'}</button>`
    : live ? `<span class="vd good">Active in the live sim</span>` : `<button class="btn${pri}" data-adv-apply>Replay with this</button><button class="btn" data-adv-lab>Open in lab</button>`;
  const title = d.recommend === 'response' ? esc(c.label) : d.recommend === 'unclear' ? `No clear recommendation <span class="adv-cand">Candidate: ${esc(c.label)}</span>` : `No response preferred <span class="adv-cand">Closest candidate: ${esc(c.label)}</span>`;
  return head + intro + `<div class="adv-best"><div class="adv-main">
    <div class="adv-title">${title}${c.exploratory ? ` <span class="vd warn" title="It missed the screening threshold or did not pass validation, so treat it as a lead to explore.">Exploratory</span>` : ''}</div>
    ${advHeadlineHTML(a)}
    <div class="adv-trade"><b>Trade-offs:</b> ${a.evaluation.tradeoffs.length ? esc(a.evaluation.tradeoffs.map(tradeTxt).join('; ')) + '.' : 'no measure got worse on most evaluation seeds.'}</div>
    <p class="adv-sub adv-why"><b>Why:</b> ${esc(d.why)}${d.recommend === 'none' && d.support === 'contradicts' && !a.chosen ? ' The evaluation seeds look better than validation did, but switching to it now would mean choosing on the evaluation seeds, so the answer stays as it is.' : ''}</p>
    <div class="adv-sub">${modeled} It starts ${whenTxt(c.on)}. ${weightTxt(a.sensitivity)}. Model assumptions are not varied here (<a href="/research#sensitivity" target="_blank" rel="noopener">study results</a>).</div>
  </div><div class="adv-act">${act}</div></div>${keep}${advStagesHTML(a)}<p class="adv-sub">Screening tried ${optionsTxt(a)}.</p>${advScoreHelpHTML(a)}${cmp}<details class="more"><summary>All measures, airport and network</summary>${advEvalTableHTML(a.evaluation, a.focus)}</details>${advOthersHTML(a)}${advDetailsHTML(a)}<p class="adv-limit">Synthetic model output (v${MODEL.version}), not operational advice and not validated against real operations. See <a href="/methods" target="_blank" rel="noopener">Methods &amp; limitations</a>.</p>${how}`;
}
function renderAdvPanels() {
  const a = advise(S.applied.stack);
  for (const id of ['alrAdv', 'degAdv']) { const el = document.getElementById(id); if (el) { el.dataset.guide = ADV.first || ''; advPaint(el, a, false); const slot = el.querySelector('[data-cmp-slot]'); if (slot && !slot.childElementCount) cmpPaint(slot); } }
}

/* ---------- exports ---------- */
const r2 = v => v == null ? null : Math.round(v * 100) / 100, csvText = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const EVAL_COLS = ['scope', 'seed', 'measure', 'unit', 'better_when', 'no_response', 'with_response', 'change', 'pct_change', 'pct_status', 'outcome'];
/* Per-seed rows of one evaluation: the score, then every measure. Missing values are written as "unavailable". */
function evalRows(e) {
  const u = v => v == null ? 'unavailable' : r2(v), out = [];
  for (const x of e.perSeed) out.push(['score', x.seed, 'disruption_score', SCORE_UNIT, 'lower', u(x.baseScore), u(x.withScore), u(x.delta), x.pctChange == null ? 'unavailable' : Math.round(x.pctChange * 10000) / 100, x.pctStatus || 'unavailable', x.outcome]);
  for (const m of e.metrics) for (const x of m.perSeed) { const d = x.base == null || x.with == null ? null : x.with - x.base, lo = m.dir === 'lo';
    out.push([m.scope, x.seed, m.key, m.unit, lo ? 'lower' : 'higher', u(x.base), u(x.with), u(d), '', '', d == null ? 'unavailable' : (lo ? d < -m.tol : d > m.tol) ? 'improved' : (lo ? d > m.tol : d < -m.tol) ? 'worse' : 'unchanged']); }
  return out;
}
const metricDefs = () => Object.fromEntries(EVAL_METRICS.map(([k, label, unit, dir, tol, scope]) => [k, { label, unit, betterWhen: dir === 'lo' ? 'lower' : 'higher', unchangedWithin: tol, scope, definition: METRIC_DEFS[k][2] }]));
const scenOut = stack => stack.map(s => ({ id: s.sid, name: SCEN[s.sid]?.name || s.sid, params: s.p, startMin: s.start, durationMin: s.dur, recoveryMin: s.restore || 0 }));
const onOut = on => on.map(([k, at]) => ({ key: k, name: MITS.find(m => m.key === k).name, startsMinAfterProblem: at }));
const ADV_DISCLAIMER = 'Synthetic simulation for research and teaching. Not observed data and not operational guidance.';
const PCT_NOTE = `change = with response minus no response, on the same seed; negative is better for the score. pct_change is in percent; pct_status "small" means the no-response score is under ${ADV_SMALL_BASE}, so the percentage is unreliable, and "zero" means it is undefined.`;
/* The evaluation as a file: every seed, the composite score and every measure, with the design that produced it. */
function advExport(kind, a) {
  if (!a || a.status !== 'done' || !a.evaluation) return;
  const e = a.evaluation, c = a.candidate, name = `aeroflo-evaluation-${a.focus}-${stamp()}`;
  if (kind === 'json') {
    const { on, ...ev } = e;
    download(name + '.json', JSON.stringify({ ...advDesign(a.nEval), focusAirport: a.focus, airportProfile: profileSummary(a.focus), assumptions: { ...MODEL.assumptions }, scenarios: scenOut(a.stack), response: { label: c.label, on: onOut(c.on), exploratory: c.exploratory }, decision: a.decision,
      selection: { seed: a.seed, optionsTested: a.tested, options: a.list.map(o => ({ label: o.label, on: onOut(o.on), noResponseScore: r2(o.base), score: r2(o.cost), change: r2(o.delta), verdict: o.verdict })) }, validation: a.candidates, evaluation: ev, scoreWeightSensitivity: a.sensitivity, metricDefinitions: metricDefs(), notes: PCT_NOTE, disclaimer: ADV_DISCLAIMER }, null, 2), 'application/json'); return;
  }
  const rows = evalRows(e).map(r => [a.focus, ...r].map(csvText).join(','));
  download(name + '.csv', `# ${c.label}; decision: ${DECISION_TITLE[a.decision.recommend]}; verdict: ${e.classification.label}; focus airport ${a.focus} (profile ${PROFILE_VERSION}); model ${a.model.version}; advisor method ${ADV_METHOD.version}; selection seed ${a.seed}; validation seeds ${seedRange(c.validation.seeds)}; evaluation seeds ${seedRange(e.seeds)}\n# ${PCT_NOTE} scope: airport = ${a.focus} only, network = all airports. ${ADV_DISCLAIMER}\n${['airport', ...EVAL_COLS].join(',')}\n${rows.join('\n')}\n`, 'text/csv');
}
/* Apply the evaluated candidate: replay the live scenario with it, or load it into the lab. */
function advPick(a, where) {
  if (!a || a.status !== 'done' || !a.candidate) return;
  const cfg = advCfg(a.stack, a.candidate.on);
  if (where === 'lab') { S.cfg = cfg; setView('lab'); renderLab(); toast('Loaded into the What-if lab: ' + a.candidate.label); return; }
  S.cfg = cloneCfg(cfg); newSim(cfg); refreshPanels(true); toast('Replaying with ' + a.candidate.label);
}
const advShown = () => advise(S.view === 'lab' ? S.cfg.stack : S.applied.stack);
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-adv-how],[data-adv-apply],[data-adv-lab],[data-adv-cancel],[data-adv-retry],[data-adv-export]'); if (!t) return;
    if (t.hasAttribute('data-adv-how')) { ADV.showHow = !ADV.showHow; const id = t.closest('[id]')?.id; renderAdvPanels(); if (typeof renderLabAdv === 'function') renderLabAdv(); if (id) document.querySelector(`#${id} [data-adv-how]`)?.focus(); return; }
    if (t.hasAttribute('data-adv-cancel')) { advCancel(); return; }
    if (t.hasAttribute('data-adv-retry')) { advRetry(t.dataset.advRetry); return; }
    if (t.hasAttribute('data-adv-export')) { advExport(t.dataset.advExport, advShown()); return; }
    advPick(advise(S.applied.stack), t.hasAttribute('data-adv-lab') ? 'lab' : 'live');
  });
  document.addEventListener('change', e => {
    const t = e.target.closest('[data-adv-n]'); if (!t) return;
    const n = +t.value; if (ADV_EVAL_OPTIONS.includes(n)) { ADV.nEval = n; if (typeof updateChip === 'function') updateChip(); else advChanged(); } // updateChip also refreshes the share link
  });
}

/* ---------- cross-airport comparison (browser runner) ----------
   Short bursts of simulated days per tick: switch the airfield, run, switch back, so the live map never sees another
   airport. Cached by mode, setup, response, airports, seeds and versions; cancellable. */
const CMP = { open: false, mode: 'same', pick: new Set(DETAILED_IDS), cache: new Map(), job: null, last: {} };
const cmpMode = a => a.candidate ? CMP.mode : 'own'; // without a candidate there is no response to carry over
const cmpKey = (a, ids, mode) => `${a.key}|${mode}|${mode === 'same' ? a.candidate.on.map(x => x.join('@')).join('+') : ''}|${ids.join(',')}`;
const cmpDays = (mode, airports, n) => airports * (mode === 'same' ? 2 * n : advTotal(n));
/* The steps for one airport, as a generator of simulated days (like advPlan). */
function* cmpSteps(mode, on, seeds) {
  if (mode === 'own') return { plan: yield* advPlan(seeds.length) };
  const pairs = []; for (const seed of seeds) pairs.push({ seed, base: yield { on: [], seed }, r: yield { on, seed } });
  return { pairs, on };
}
function cmpStart(a) {
  const ids = DETAILED_IDS.filter(id => CMP.pick.has(id)), mode = cmpMode(a); if (!ids.length || a.status !== 'done') return;
  const key = cmpKey(a, ids, mode); CMP.last[mode] = key;
  if (CMP.cache.has(key) && CMP.cache.get(key).status === 'done') return cmpChanged();
  if (CMP.job) cmpCancel();
  CMP.job = { key, mode, a, ids, seeds: advEvalSeeds(a.nEval), at: 0, steps: null, rows: [], done: 0, total: cmpDays(mode, ids.length, a.nEval) };
  CMP.cache.set(key, { status: 'running', key }); setTimeout(cmpTick, 0); cmpChanged();
}
function cmpTick() {
  const job = CMP.job; if (!job) return;
  const home = FOC, id = job.ids[job.at];
  try {
    applyAirfield(id);
    if (!job.steps) { const t = advTemplateFor(job.a.stack, id); Object.assign(job, { tpl: t, steps: cmpSteps(job.mode, job.mode === 'same' ? job.a.candidate.on : null, job.seeds) }); job.step = job.steps.next(); advSay(`Comparing airports: ${id}, ${job.at + 1} of ${job.ids.length}.`); }
    const t0 = performance.now();
    while (!job.step.done && performance.now() - t0 < ADV_TICK_MS) { const q = job.step.value; job.step = job.steps.next(advDay(job.tpl.stack, q.on, q.seed)); job.done++; }
    if (job.step.done) { job.rows.push(advCompareSummary(id, { ...job.step.value, changes: job.tpl.changes, stack: job.tpl.stack })); job.steps = null; job.at++; job.done = cmpDays(job.mode, job.at, job.seeds.length); }
  } catch (err) { applyAirfield(home); CMP.cache.set(job.key, { status: 'error', key: job.key, message: String(err && err.message || err).slice(0, 200) }); CMP.job = null; advSay('The airport comparison failed.'); cmpChanged(); return; }
  finally { if (FOC !== home) applyAirfield(home); }
  if (job.at >= job.ids.length) {
    CMP.cache.set(job.key, { status: 'done', key: job.key, mode: job.mode, response: job.mode === 'same' ? { label: job.a.candidate.label, on: job.a.candidate.on, chosenAt: job.a.focus } : null, home: job.a.focus, seeds: job.seeds, design: advDesign(job.a.nEval), stack: job.a.stack, rows: job.rows });
    while (CMP.cache.size > 12) CMP.cache.delete(CMP.cache.keys().next().value);
    CMP.job = null; advSay(`Airport comparison finished for ${job.ids.length} airport${job.ids.length === 1 ? '' : 's'}.`); cmpChanged(); return;
  }
  cmpChanged(); setTimeout(cmpTick, 0);
}
function cmpCancel() { const job = CMP.job; if (!job) return; CMP.job = null; CMP.cache.set(job.key, { status: 'cancelled', key: job.key }); advSay('Airport comparison cancelled.'); cmpChanged(); }
function cmpChanged() { if (S.view === 'alr' || S.view === 'deg') document.querySelectorAll('[data-cmp-slot]').forEach(cmpPaint); }
/* The comparison shown for the current setup and mode, if there is one. Results for another airport or setup never match. */
function cmpShown(a) { const k = CMP.last[cmpMode(a)]; return k && k.startsWith(a.key + '|') ? CMP.cache.get(k) : null; }
function cmpPaint(el) {
  const a = advise(S.applied.stack); if (a.status !== 'done') { el.innerHTML = ''; return; }
  const res = cmpShown(a), job = CMP.job && res && CMP.job.key === res.key ? CMP.job : null, bar = el.querySelector('[data-cmp-progress]');
  if (job && bar && bar.dataset.key === job.key) { bar.value = job.done; bar.max = job.total; el.querySelector('[data-cmp-count]').textContent = cmpCount(job); return; }
  const keep = el.contains(document.activeElement) && ['cmpMode', 'cmpPick', 'cmpRun'].map(k => { const v = document.activeElement.dataset[k]; return v == null ? null : `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}${v ? `="${v}"` : ''}]`; }).find(Boolean);
  el.innerHTML = cmpHTML(a, res, job); if (keep) el.querySelector(keep)?.focus(); // keep the keyboard position when the panel redraws
}
const cmpCount = job => `${job.ids[Math.min(job.at, job.ids.length - 1)]} · airport ${Math.min(job.at + 1, job.ids.length)} of ${job.ids.length} · ${job.done} of ${job.total} simulated days`;
function cmpHTML(a, res, job) {
  const mode = cmpMode(a), n = a.nEval, seeds = seedRange(advEvalSeeds(n)), scen = esc(a.stack.map(s => SCEN[s.sid]?.name || s.sid).join(' + '));
  const modes = Object.entries(CMP_MODES).map(([k, l]) => `<label class="cmp-mode"><input type="radio" name="cmpMode" data-cmp-mode="${k}" ${mode === k ? 'checked' : ''} ${k === 'same' && !a.candidate ? 'disabled' : ''}> <span><b>${l}</b><small>${k === 'same' ? 'Does one response transfer to other airports?' : 'What would the advisor choose at each airport?'}</small></span></label>`).join('');
  const what = mode === 'same' ? `Runs <b>${scen}</b> with <b>${esc(a.candidate.label)}</b>, which was selected at <b>${esc(a.focus)}</b> and is not re-chosen elsewhere.` : `Runs <b>${scen}</b> and repeats the whole search at each airport: screening on seed ${ADV_SELECT_SEED}, validation on seeds ${seedRange(advValidationSeeds())}, then evaluation.`;
  const intro = `<p class="adv-sub">${what}</p><ul class="cmp-facts"><li><b>Shared:</b> scenario type, severity and timing, ${mode === 'same' ? 'response and its start time, ' : ''}evaluation seeds ${seeds}, model ${MODEL.version}, score weights.</li><li><b>From each airport's profile:</b> hourly rate, runways, flows, runway-closure losses, neighbours and alternates.</li><li>Different profiles can give different outcomes, and the model does not hold them equal. This is not a ranking of airports.</li></ul>`;
  const boxes = DETAILED_IDS.map(id => `<label class="cmp-pick"><input type="checkbox" data-cmp-pick="${id}" ${CMP.pick.has(id) ? 'checked' : ''}> ${id}</label>`).join('');
  const secs = Math.max(1, Math.round(cmpDays(mode, CMP.pick.size, n) * (ADV.msPerDay + 1) / 1000));
  const controls = `<fieldset class="cmp-modes"><legend>What to compare</legend>${modes}</fieldset>${intro}<div class="cmp-picks" role="group" aria-label="Airports to compare">${boxes}</div><div class="row cmp-go"><button class="btn sm pri" data-cmp-run ${job || !CMP.pick.size ? 'disabled' : ''}>Compare ${CMP.pick.size} airport${CMP.pick.size === 1 ? '' : 's'}</button><span class="muted">about ${secs} s on this device</span></div>`;
  let body = '';
  if (job) body = `<div class="adv-run"><span data-cmp-count>${cmpCount(job)}</span><progress data-cmp-progress data-key="${esc(job.key)}" value="${job.done}" max="${job.total}" aria-label="Comparison progress"></progress><button class="btn sm" data-cmp-cancel>Cancel</button></div>`;
  else if (res && res.status === 'cancelled') body = `<div class="empty" role="alert">Comparison cancelled.</div>`;
  else if (res && res.status === 'error') body = `<div class="empty" role="alert">The comparison failed: ${esc(res.message)}</div>`;
  else if (res && res.status === 'done') body = cmpTableHTML(res);
  return `<details class="more cmp" ${CMP.open ? 'open' : ''} data-cmp-details><summary>Compare across airports</summary>${controls}${body}<p class="adv-sub">See also the <a href="/research" target="_blank" rel="noopener">published benchmark and sensitivity results</a> for all ${DETAILED_IDS.length} detailed airports.</p></details>`;
}
function cmpTableHTML(res) {
  const own = res.mode === 'own', none = '<span class="muted">—</span>';
  const med = (e, k) => { const m = e && e.metrics.find(x => x.key === k); return !e ? none : !m || m.unavailable ? 'unavailable' : signed(m.median); };
  const cols = ['Airport', ...(own ? ['Selected response', `Selection seed ${ADV_SELECT_SEED}`] : []), 'Verdict', 'No-response score', 'With response', 'Median change', '% change', 'Improved / worse / unchanged', 'Trade-offs', 'Airport: dep delay (min)', 'Network: dep delay (min)'];
  const rows = res.rows.map(r => { const e = r.evaluation, s = e && e.score, d = r.decision;
    const sel = !own ? [] : [!r.response ? 'No response (nothing changed the score)' : d.recommend === 'response' ? `<b>${esc(r.response.label)}</b>` : `<b>${d.recommend === 'none' ? 'No response preferred' : 'No clear recommendation'}</b>; ${d.recommend === 'none' ? 'closest' : 'candidate'}: ${esc(r.response.label)}${r.response.exploratory ? ' (exploratory)' : ''}`, r.selection ? signedN(r.selection.delta) : none];
    return { head: r.airport + (r.airport === res.home ? ' <span class="muted">(current)</span>' : ''), cells: [...sel, ...(s ? [`<span class="vd ${VD_CLASS[e.classification.key]}">${e.classification.label}</span>`, nf(s.medianBase), nf(s.medianWith), `<b>${signedN(s.change.median)}</b>`, scorePct(s), `${s.improved} / ${s.worsened} / ${s.unchanged}`, e.tradeoffs.length ? esc(e.tradeoffs.map(t => `${t.label} ${signed(t.median)}`).join('; ')) : 'none on most seeds'] : [none, none, none, none, none, none, none]), med(e, 'avgJfkDep'), med(e, 'avgNet')] }; });
  const small = res.rows.filter(r => r.evaluation && r.evaluation.score.pctStatus !== 'ok').map(r => r.airport);
  const prof = res.rows.map(r => { const p = r.profile; return { head: r.airport, cells: [`${p.cap}/hr`, p.runways, esc(p.defaultFlow), p.closure ? `${esc(p.closure.runway)} (${p.closure.lossShare == null ? 'unavailable' : Math.round(p.closure.lossShare * 100) + '%'})` : '—', p.metro.length ? esc(p.metro.join(', ')) : 'none in network', esc(p.geometry), r.templateChanges.length ? esc(r.templateChanges.join('; ')) : 'none'] }; });
  return rtable({ label: 'Airport comparison results', cls: 'adv-wide', cols, rows, caption: `<b>${CMP_MODES[res.mode]}.</b> ${own ? 'Each airport\'s own choice' : `${esc(res.response.label)}, selected at ${esc(res.response.chosenAt)},`} compared with no response on ${res.seeds.length} evaluation seeds (${seedRange(res.seeds)}). Scores and changes are medians in ${SCORE_UNIT}; negative is better.` }) +
    (small.length ? `<p class="adv-sub adv-smallbase"><b>Small baseline at ${small.join(', ')}.</b> The no-response score there is under ${ADV_SMALL_BASE}, so there was little disruption to reduce and percentages are not shown. Read the absolute change.</p>` : '') +
    `<details class="more"><summary>Profile assumptions that differ</summary>${rtable({ label: 'Profile assumptions that differ', cols: ['Airport', 'Modeled rate', 'Runways', 'Default flow', 'Closed runway (loss share)', 'Metro neighbours', 'Surface geometry', 'Settings changed to fit'], rows: prof, caption: 'Profile assumptions that differ between these airports (all synthetic except runway count, which is FAA data). These differences are not controlled.' })}</details>
    <div class="row cmp-go"><button class="btn sm" data-cmp-export="csv">Download comparison CSV</button><button class="btn sm" data-cmp-export="json">Download JSON</button></div>`;
}
function cmpExport(kind) {
  const a = advise(S.applied.stack), res = a.status === 'done' && cmpShown(a); if (!res || res.status !== 'done') return;
  const name = `aeroflo-airport-comparison-${res.mode}-${res.rows.map(r => r.airport).join('-')}-${stamp()}`;
  const note = `${res.mode === 'same' ? 'The same scenario template, response and seeds at each airport' : 'The same scenario template and seeds at each airport, with the response selected separately at each one'}; each airport keeps its own profile, so differences between airports are not controlled.`;
  if (kind === 'json') { download(name + '.json', JSON.stringify({ ...res.design, mode: res.mode, question: CMP_MODES[res.mode], response: res.response && { ...res.response, on: onOut(res.response.on) }, scenarios: scenOut(res.stack), scopes: METRIC_SCOPE, metricDefinitions: metricDefs(), note, notes: PCT_NOTE, disclaimer: ADV_DISCLAIMER, airports: res.rows.map(r => ({ ...r, profileSummary: profileSummary(r.airport) })) }, null, 2), 'application/json'); return; }
  const out = [];
  for (const r of res.rows) if (r.evaluation) for (const x of evalRows(r.evaluation)) out.push([res.mode, r.airport, r.response.label, res.mode === 'same' ? res.response.chosenAt : r.airport, r.decision ? r.decision.recommend : '', r.evaluation.classification.label, ...x].map(csvText).join(','));
  download(name + '.csv', `# ${CMP_MODES[res.mode]}${res.response ? `: ${res.response.label} (selected at ${res.response.chosenAt})` : ''}; model ${res.design.model.version}; advisor method ${res.design.method.version}; profiles ${res.design.profileVersion}; evaluation seeds ${seedRange(res.seeds)}\n# ${note} ${PCT_NOTE} ${ADV_DISCLAIMER}\n${['mode', 'airport', 'response', 'selected_at', 'decision', 'verdict', ...EVAL_COLS].join(',')}\n${out.join('\n')}\n`, 'text/csv');
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cmp-run],[data-cmp-cancel],[data-cmp-export]'); if (!t) return;
    if (t.hasAttribute('data-cmp-run')) cmpStart(advise(S.applied.stack));
    else if (t.hasAttribute('data-cmp-cancel')) cmpCancel();
    else cmpExport(t.dataset.cmpExport);
  });
  document.addEventListener('change', e => {
    const m = e.target.closest('[data-cmp-mode]'); if (m) { CMP.mode = m.dataset.cmpMode; cmpChanged(); return; }
    const t = e.target.closest('[data-cmp-pick]'); if (!t) return; t.checked ? CMP.pick.add(t.dataset.cmpPick) : CMP.pick.delete(t.dataset.cmpPick); cmpChanged(); });
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('[data-cmp-details]')) CMP.open = e.target.open; }, true);
}
