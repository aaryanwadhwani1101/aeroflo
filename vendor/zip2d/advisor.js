/* ---------- Response advisor ----------
   "What should we do about it?" For a scenario stack, every advisory response is simulated silently
   with the same synthetic traffic and random seed as the scenario alone, then the best pairs and start
   times are tried, all on one SELECTION seed. Differences therefore come only from the response. The chosen
   response is then EVALUATED on separate traffic seeds that played no part in choosing it; that evaluation,
   not the selection-seed figure, is the headline result. The ranking is also re-scored under a small grid
   of score weights. Model-assumption uncertainty is studied offline (npm run sensitivity).
   Everything here is output of a synthetic model, not operational guidance. Method: /methods#ranking */

const ADV_W = {
  hold: 1.5,      // a minute of airborne holding counts 1.5x a minute on the ground (fuel, workload, risk)
  diversion: 120, // each diversion counts as two hours of delay for that flight
  missing: 120,   // so does each flight that no longer operates at the focus airport within the model day
  helps: 0.03,    // under 3% change is "no real effect"
  safer: 8,       // a peak-risk drop of 8+ points makes a slower option a "safer" trade-off
};
const ADV_DEFAULT_AT = 10;                 // responses start 10 min after the first problem begins, like the lab default
const ADV_SELECT_SEED = 11;                // traffic seed used to rank responses (the live map uses the same one)
/* Evaluation seeds: 101, 102, … — never the selection seed, and distinct from the benchmark (1001+) and the
   sensitivity study (2001+). Default 16: across the benchmark's disruptions the pick's per-seed score change
   typically varies by about 20 percentage points (SD), so 16 seeds give roughly ±10 points of precision on the
   mean (1.96 × 20 / √16) while adding about 32 simulated days (≈1 s in a desktop browser). Noisier cases, such
   as a runway closure, stay imprecise at any practical size, so results are always shown with n and counts. */
const ADV_EVAL_START = 101, ADV_EVAL_DEFAULT = 16, ADV_EVAL_OPTIONS = [8, 16, 32];
const ADV_LIMITED_N = 30;                  // below this, results are labelled a limited (preliminary) sample
function advEvalSeeds(n = ADV_EVAL_DEFAULT) {
  const seeds = Array.from({ length: n }, (_, i) => ADV_EVAL_START + i);
  if (seeds.includes(ADV_SELECT_SEED)) throw new Error('evaluation seeds must not include the selection seed');
  return seeds;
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
const advLabel = on => on.map(([k]) => MITS.find(m => m.key === k).name).join(' + ');

/* Turn one simulated run into a ranked option compared with the scenario alone. */
function advOption(id, on, r, base, w = ADV_W) {
  const bc = Math.max(1, advCost(base, null, w)), cost = advCost(r, base, w), pct = (bc - cost) / bc, riskD = r.peakRisk - base.peakRisk;
  const verdict = pct >= ADV_W.helps ? 'helps' : riskD <= -ADV_W.safer ? 'safer' : pct <= -ADV_W.helps ? 'worse' : 'none';
  const trade = [], plus = [];
  if (r.diverted > base.diverted) trade.push(`${r.diverted - base.diverted} flight${r.diverted - base.diverted === 1 ? '' : 's'} divert to alternate airports`);
  const miss = advMissing(r, base); if (miss >= 3) trade.push(`${miss} fewer ${FOC} flights operate by 14:00`);
  if (r.groundMin - base.groundMin >= 60) trade.push(`about ${Math.round((r.groundMin - base.groundMin) / 60)} flight-hours of waiting moves to the ground at origin airports`);
  if (r.avgJfkDep - base.avgJfkDep >= 1) trade.push(`departures from ${FOC} wait ${f1(r.avgJfkDep - base.avgJfkDep)} min longer on average`);
  if (riskD >= 5) trade.push(`the modeled risk index rises ${Math.round(riskD)} points`);
  if (riskD <= -5) plus.push(`the modeled risk index falls ${Math.round(-riskD)} points`);
  return { id, on, label: advLabel(on), r, cost, pct, riskD, verdict, trade, plus };
}

/* Rank the finished runs. `runs` maps an id to { on: [[key, at], ...], r: result }. */
function advRank(runs, w = ADV_W) {
  const base = runs.base.r, opts = [];
  for (const [id, run] of Object.entries(runs)) if (id !== 'base') opts.push(advOption(id, run.on, run.r, base, w));
  // A response tried at several start times keeps only its best timing.
  const bestBy = new Map();
  for (const o of opts) { const k = o.on.map(([m]) => m).sort().join('+'); const cur = bestBy.get(k); if (!cur || o.cost < cur.cost) bestBy.set(k, o); }
  const list = [...bestBy.values()].sort((a, b) => a.cost - b.cost);
  const helping = list.filter(o => o.verdict === 'helps');
  // Prefer a single response unless a combination is clearly (5+ points) better.
  const single = helping.find(o => o.on.length === 1), combo = helping.find(o => o.on.length > 1);
  const best = combo && (!single || combo.pct - single.pct >= 0.05) ? combo : single || null;
  const singles = list.filter(o => o.on.length === 1);
  return { base, baseCost: advCost(base, null, w), best, list, singles, tested: opts.length };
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

/* Re-score the same runs under 27 plausible weightings: does the first choice change? */
function advSensitivity(runs) {
  const ref = advRank(runs).best, refLabel = ref ? ref.label : null, other = {};
  let same = 0, total = 0;
  for (const hold of ADV_SENS.hold) for (const diversion of ADV_SENS.diversion) for (const missing of ADV_SENS.missing) {
    const b = advRank(runs, { ...ADV_W, hold, diversion, missing }).best, label = b ? b.label : null;
    total++; if (label === refLabel) same++; else { const k = label || 'No response'; other[k] = (other[k] || 0) + 1; }
  }
  return { same, total, alternatives: Object.entries(other).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, n })), grid: ADV_SENS };
}

/* Individual measures summarized across evaluation seeds. `dir` says which way is better; `tol` is the change
   treated as "unchanged" (0 for counts, 0.1 for minutes, operations per hour and index points). */
const EVAL_METRICS = [
  ['avgJfkDep', 'Avg departure delay', 'min', 'lo', 0.1],
  ['p95JfkDep', '95th-percentile departure delay', 'min', 'lo', 0.1],
  ['jfkLate', 'Departures 15+ min late', 'flights', 'lo', 0],
  ['avgJfkHold', 'Avg airborne holding', 'min', 'lo', 0.1],
  ['p95JfkHold', '95th-percentile airborne holding', 'min', 'lo', 0.1],
  ['thr', 'Operations per hour', 'ops/hr', 'hi', 0.1],
  ['ops', 'Flights operated', 'flights', 'hi', 0],
  ['diverted', 'Diversions', 'flights', 'lo', 0],
  ['peakRisk', 'Peak risk index', '0–100', 'lo', 0.1],
];
const evalVal = (r, k) => { const v = k === 'ops' ? (r.depN == null || r.holdN == null ? null : r.depN + r.holdN) : r[k]; return typeof v === 'number' && isFinite(v) ? v : null; };
const median = xs => { if (!xs.length) return null; const v = [...xs].sort((a, b) => a - b), m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };

/* Evaluate a chosen response on evaluation seeds. `pairs` = [{ seed, base, r }]: the scenario with no response
   and with the response, on the same seed. Returns the score summary and one summary per measure; nothing is
   averaged away, and a measure that cannot be calculated is reported as unavailable, never as zero. */
function advEvaluate(pairs, on) {
  const seeds = pairs.map(p => p.seed);
  if (seeds.includes(ADV_SELECT_SEED)) throw new Error('evaluation seeds must not include the selection seed');
  const perSeed = pairs.map(p => { const o = advOption('s' + p.seed, on, p.r, p.base); return { seed: p.seed, baseScore: advCost(p.base, null), withScore: o.cost, pct: o.pct }; });
  const pcts = perSeed.map(x => x.pct);
  const score = { median: median(pcts), improved: pcts.filter(v => v >= ADV_W.helps).length, worsened: pcts.filter(v => v <= -ADV_W.helps).length,
    unchanged: pcts.filter(v => Math.abs(v) < ADV_W.helps).length, min: Math.min(...pcts), max: Math.max(...pcts), n: pcts.length };
  const metrics = EVAL_METRICS.map(([key, label, unit, dir, tol]) => {
    const rows = pairs.map(p => ({ seed: p.seed, base: evalVal(p.base, key), with: evalVal(p.r, key) }));
    const ok = rows.filter(x => x.base != null && x.with != null), missing = rows.length - ok.length;
    const m = { key, label, unit, dir, tol, perSeed: rows, n: ok.length, missing };
    if (!ok.length) return { ...m, unavailable: `not calculated for any of the ${rows.length} seeds (no flights of this kind in the model day)` };
    const deltas = ok.map(x => x.with - x.base), better = d => dir === 'lo' ? d < -tol : d > tol, worse = d => dir === 'lo' ? d > tol : d < -tol;
    return { ...m, median: median(deltas), improved: deltas.filter(better).length, worsened: deltas.filter(worse).length,
      unchanged: deltas.filter(d => !better(d) && !worse(d)).length, note: missing ? `missing in ${missing} seed${missing === 1 ? '' : 's'}` : '' };
  });
  return { seeds, n: seeds.length, selectionSeed: ADV_SELECT_SEED, limited: seeds.length < ADV_LIMITED_N, perSeed, score, metrics,
    method: 'Per seed, the response is compared with no response on the same traffic. Reported: the median change across seeds and how many seeds improved, worsened or were unchanged.' };
}

if (typeof module !== 'undefined') module.exports = { advCost, advParts, advCfg, advOption, advRank, advPhase2, advSensitivity, advEvaluate, advEvalSeeds, EVAL_METRICS, ADV_W, ADV_SENS, ADV_SELECT_SEED, ADV_EVAL_DEFAULT, ADV_EVAL_OPTIONS, ADV_EVAL_START, ADV_LIMITED_N };

/* ---------- background runner (browser) ---------- */
// Loaded right after engine.js (see scripts/build-zip2d.mjs), so this state exists before the map starts.
const ADV = { cache: new Map(), job: null, pending: new Map(), showHow: false, lastSent: '', first: false, nEval: ADV_EVAL_DEFAULT, said: '' };
// The cache key covers everything that changes the result: airport, setup, evaluation sample size and model version.
function advKey(stack) { return `${FOC}|n${ADV.nEval}|v${MODEL.version}|` + JSON.stringify(stack.map(s => [s.sid, s.p, s.start, s.dur, s.restore])); }
const advTotal = n => 1 + MITS.length + 5 + 2 * n;
/* Returns the finished advice for a stack, or its progress; queues the work if needed. */
function advise(stack) {
  if (!stack || !stack.length) return { status: 'none' };
  const key = advKey(stack), hit = ADV.cache.get(key);
  if (hit) return hit;
  if (ADV.job && ADV.job.key === key) return { status: 'running', key, done: ADV.job.done, total: ADV.job.total, phase: ADV.job.phase, n: ADV.job.n };
  ADV.pending.delete(key); ADV.pending.set(key, { stack: JSON.parse(JSON.stringify(stack)), n: ADV.nEval }); // newest request runs first
  while (ADV.pending.size > 3) ADV.pending.delete(ADV.pending.keys().next().value);
  if (!ADV.job) setTimeout(advNextJob, 0);
  return { status: 'running', key, done: 0, total: advTotal(ADV.nEval), phase: 1, n: ADV.nEval };
}
function advNextJob() {
  if (ADV.job || !ADV.pending.size) return;
  const key = [...ADV.pending.keys()].pop(), { stack, n } = ADV.pending.get(key); ADV.pending.delete(key);
  if (ADV.cache.has(key)) return advNextJob();
  const queue = [['base', []], ...MITS.map(m => [m.key, [[m.key, ADV_DEFAULT_AT]]])];
  ADV.job = { key, stack, n, foc: FOC, runs: {}, seedRuns: {}, queue, phase: 1, done: 0, total: advTotal(n) };
  setTimeout(advTick, 0);
}
/* Stop the running analysis (the user can run it again); queued requests are dropped too. */
function advCancel() {
  const job = ADV.job; if (!job) return;
  ADV.job = null; ADV.pending.clear();
  ADV.cache.set(job.key, { status: 'cancelled', key: job.key, stack: job.stack, n: job.n });
  advChanged();
}
function advRetry(key) { ADV.cache.delete(key); advChanged(); }
function advTick() {
  const job = ADV.job; if (!job) return;
  if (job.foc !== FOC) { ADV.job = null; advChanged(); return advNextJob(); } // focus airport changed: results would be wrong
  try {
    const next = job.queue.shift();
    if (next) {
      const [id, on, seed] = next, r = runHeadless(advCfg(job.stack, on), HORIZON, seed ?? ADV_SELECT_SEED).result;
      if (seed == null) job.runs[id] = { on, r }; else job.seedRuns[id] = { on, r, seed };
      job.done++; advChanged(); setTimeout(advTick, 0); return;
    }
    if (job.phase === 1) { job.phase = 2; job.queue = advPhase2(job.runs); job.total = job.done + job.queue.length + 2 * job.n; setTimeout(advTick, 0); return; }
    if (job.phase === 2) { // evaluate the chosen response on seeds that played no part in choosing it
      job.phase = 3; const best = advRank(job.runs).best;
      job.queue = best ? advEvalSeeds(job.n).flatMap(sd => [[`s${sd}:base`, [], sd], [`s${sd}:best`, best.on, sd]]) : [];
      job.total = job.done + job.queue.length; advChanged(); setTimeout(advTick, 0); return;
    }
    const rank = advRank(job.runs);
    const evaluation = rank.best ? advEvaluate(advEvalSeeds(job.n).map(sd => ({ seed: sd, base: job.seedRuns[`s${sd}:base`].r, r: job.seedRuns[`s${sd}:best`].r })), rank.best.on) : null;
    const res = { status: 'done', key: job.key, stack: job.stack, focus: job.foc, seed: ADV_SELECT_SEED, model: { name: MODEL.name, version: MODEL.version, date: MODEL.date },
      weights: { hold: ADV_W.hold, diversion: ADV_W.diversion, missing: ADV_W.missing }, ...rank, evaluation, sensitivity: advSensitivity(job.runs) };
    ADV.cache.set(job.key, res); while (ADV.cache.size > 24) ADV.cache.delete(ADV.cache.keys().next().value);
    ADV.job = null; advChanged(); advNextJob();
  } catch (err) {
    ADV.job = null; ADV.cache.set(job.key, { status: 'error', key: job.key, stack: job.stack, message: String(err && err.message || err).slice(0, 200) });
    advChanged(); advNextJob();
  }
}

/* Screen-reader announcements for the analysis: started, evaluating, finished, cancelled or failed. */
function advAnnounce(a) {
  const el = typeof document !== 'undefined' && document.getElementById('advLive'); if (!el) return;
  const e = a.status === 'done' && a.evaluation, b = a.status === 'done' && a.best;
  const text = a.status === 'running' ? (a.phase === 3 ? `Evaluating the selected response on ${a.n} traffic seeds.` : 'Testing responses against this scenario.')
    : a.status === 'done' ? (b ? `Recommendation ready: ${b.label}. Median ${pctOf(e.score.median)} disruption score across ${e.n} evaluation seeds; ${e.score.improved} of ${e.n} improved.` : 'Analysis finished: no response clearly helps.')
    : a.status === 'cancelled' ? 'Analysis cancelled.' : a.status === 'error' ? `Analysis failed: ${a.message}` : '';
  if (text && text !== ADV.said) { ADV.said = text; el.textContent = text; }
}
/* Re-render whatever shows advice, and tell the portal about the live scenario's best response. */
function advChanged() {
  if (S.view === 'alr' || S.view === 'deg') renderAdvPanels();
  if (S.view === 'lab' && typeof renderLabAdv === 'function') renderLabAdv();
  const a = advise(S.view === 'lab' && S.cfg.stack.length ? S.cfg.stack : S.applied.stack); advAnnounce(a);
  const live = advise(S.applied.stack), e = live.status === 'done' && live.evaluation;
  const msg = { type: 'airspace-zip-advice', status: live.status, focus: FOC,
    best: live.status === 'done' && live.best ? { name: live.best.label, median: Math.round(e.score.median * 100), improved: e.score.improved, n: e.n, selectionPct: Math.round(live.best.pct * 100) } : null };
  const s = JSON.stringify(msg); if (s !== ADV.lastSent) { ADV.lastSent = s; tellParent(msg); }
}
/* A short, bounded ranking for the AI assistant's context. The evaluation result leads; the selection-seed
   figure is labelled as such, because the same traffic day was used to choose the response. */
function advForAssistant() {
  const a = advise(S.applied.stack); if (a.status !== 'done') return [];
  const e = a.evaluation;
  return a.list.slice(0, 8).map(o => ({ response: o.label, selectionSeedChangePct: Math.round(-o.pct * 100), verdict: o.verdict, recommended: o === a.best, tradeoffs: o.trade.slice(0, 3), benefits: o.plus.slice(0, 2),
    evaluation: o === a.best && e ? { seeds: e.n, medianChangePct: Math.round(-e.score.median * 100), improved: e.score.improved, worsened: e.score.worsened, unchanged: e.score.unchanged, limitedSample: e.limited,
      scoreWeights: `first in ${a.sensitivity.same} of the ${a.sensitivity.total} tested score-weight combinations` } : null }));
}

const pctTxt = o => `${o.pct > 0 ? '−' : '+'}${Math.abs(Math.round(o.pct * 100))}%`;
const pctOf = p => `${p > 0 ? '−' : '+'}${Math.abs(Math.round(p * 100))}%`;
const whenTxt = o => o.on.map(([k, at]) => at === 0 ? 'as soon as the problem starts' : `${at} min after the problem starts`)[0];
/* Plain-language definitions, shown as tooltips and in the full comparison. Shared with the lab. */
const METRIC_DEFS = {
  avgJfkDep: ['Avg departure delay', 'min', 'Average minutes a departure from the focus airport left after its scheduled time, 08:00–14:00.'],
  p95JfkDep: ['95th-percentile departure delay', 'min', '95 of every 100 departures from the focus airport left with less delay than this; the worst 5% waited longer.'],
  avgJfkHold: ['Avg airborne holding', 'min', 'Average minutes an arrival to the focus airport circled before it could land.'],
  p95JfkHold: ['95th-percentile airborne holding', 'min', 'The holding time that only the worst 5% of arrivals exceeded.'],
  jfkLate: ['Departures 15+ min late', 'flights', 'Departures from the focus airport that left more than 15 minutes after schedule (the common on-time threshold).'],
  thr: ['Operations per hour', 'per hour', 'Average landings plus takeoffs per hour at the focus airport while the scenario is active, and for an hour after.'],
  diverted: ['Diversions', 'flights', 'Flights sent to an alternate airport anywhere in the network after holding too long.'],
  ops: ['Flights operated', 'flights', 'Departures plus arrivals completed at the focus airport during the model day.'],
  groundH: ['Waiting at origin airports', 'flight-hours', 'Delay assigned on the ground at other airports by a ground delay program.'],
  peakRisk: ['Peak risk index', '0–100', 'A modeled composite of queues, holding, data quality and communications. Not an operational safety rating.'],
};
const metricVal = (r, k) => k === 'ops' ? advFlights(r) : k === 'groundH' ? (r.groundMin || 0) / 60 : r[k];
const metricFmt = (k, v) => v == null ? '—' : ['avgJfkDep', 'p95JfkDep', 'avgJfkHold', 'p95JfkHold', 'thr', 'groundH'].includes(k) ? f1(v) : f0(v);
const defAttr = k => `title="${esc(METRIC_DEFS[k][2])}"`;
const seedRange = seeds => seeds.length > 2 && seeds[seeds.length - 1] - seeds[0] === seeds.length - 1 ? `${seeds[0]}–${seeds[seeds.length - 1]}` : seeds.join(', ');
const signed = (v, d = 1) => v == null ? '—' : Math.abs(v) < 0.05 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}`;

const advStep = a => a.phase === 3 ? `Evaluating the selected response on ${a.n} separate traffic seeds…` : `Testing ${MITS.length} responses on selection seed ${ADV_SELECT_SEED}…`;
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
/* The headline: how the chosen response did on the evaluation seeds. Counts are in words, not just colour. */
function advHeadlineHTML(a) {
  const e = a.evaluation, s = e.score, clear = s.median >= ADV_W.helps && s.improved >= Math.ceil(e.n * 2 / 3);
  return `<p class="adv-headline">${clear ? '' : '<b>Mixed result.</b> '}<span class="vd ${clear ? 'best' : s.median >= ADV_W.helps ? 'warn' : 'bad'}">Median ${pctOf(s.median)} disruption score</span> ` +
    `across <b>${e.n} evaluation seeds</b> (n = ${e.n}): <b>${s.improved} of ${e.n} improved</b>, ${s.worsened} worse, ${s.unchanged} unchanged.` +
    (e.limited ? ` <span class="vd warn" title="Fewer than ${ADV_LIMITED_N} seeds: treat the median and counts as preliminary.">Limited sample · preliminary</span>` : '') + '</p>' +
    `<p class="adv-sub adv-selection"><b>Selection-seed result:</b> ${pctTxt(a.best)} on seed ${a.seed}. That is the traffic day used to choose this response from ${a.tested} options, so it is optimistic. The evaluation seeds (${seedRange(e.seeds)}) are different synthetic traffic days that estimate how it performs elsewhere.</p>`;
}
/* Individual measures across evaluation seeds, kept separate from the composite score. */
function advEvalTableHTML(e) {
  const rows = e.metrics.map(m => m.unavailable
    ? `<tr><th scope="row">${esc(m.label)} <span class="muted">(${m.unit})</span></th><td colspan="6">Unavailable: ${esc(m.unavailable)}</td></tr>`
    : `<tr><th scope="row" ${METRIC_DEFS[m.key] ? defAttr(m.key) : ''}>${esc(m.label)} <span class="muted">(${m.unit})</span></th><td>${m.dir === 'lo' ? 'Lower' : 'Higher'}</td><td class="mono">${signed(m.median)}</td><td class="mono">${m.improved}</td><td class="mono">${m.worsened}</td><td class="mono">${m.unchanged}</td><td class="mono">${m.n}${m.note ? ` <span class="muted">(${esc(m.note)})</span>` : ''}</td></tr>`).join('');
  return `<div class="adv-scroll" tabindex="0" role="region" aria-label="Measures across evaluation seeds"><table class="adv-table adv-eval"><caption>Individual measures across ${e.n} evaluation seeds: with the response minus no response, same seed. "Unchanged" means within ${EVAL_METRICS.find(x => x[4] > 0)[4]} for times and rates, exactly equal for counts.</caption>
    <thead><tr><th scope="col">Measure</th><th scope="col">Better when</th><th scope="col">Median change</th><th scope="col">Improved</th><th scope="col">Worse</th><th scope="col">Unchanged</th><th scope="col">n</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function advOthersHTML(a) {
  const pick = v => a.singles.filter(o => o.verdict === v && o !== a.best);
  const chips = (L, cls) => L.map(o => `<span class="vd ${cls}" title="${esc([...o.plus, ...o.trade].join('; '))}">${esc(o.label)} ${pctTxt(o)}</span>`).join('');
  const helps = pick('helps'), worse = pick('worse'), safer = pick('safer'), none = pick('none');
  if (!helps.length && !worse.length && !safer.length && !none.length) return '';
  return `<div class="adv-others"><p class="adv-screen-note">Other options, screened on selection seed ${a.seed} only (not evaluated on other seeds):</p>${helps.length ? `<div><label>Also helps</label>${chips(helps, 'good')}</div>` : ''}${safer.length ? `<div><label>Safer but slower</label>${chips(safer, 'warn')}</div>` : ''}${worse.length ? `<div><label>Makes it worse</label>${chips(worse, 'bad')}</div>` : ''}${none.length ? `<div><label>No effect here</label>${none.map(o => `<span class="vd none">${esc(o.label)}</span>`).join('')}</div>` : ''}</div>`;
}
const weightTxt = se => `First in ${se.same} of the ${se.total} tested score-weight combinations`;
const scenWhen = s => `${esc(SCEN[s.sid]?.name || s.sid)} (${clock(s.start)}–${clock(s.start + s.dur)})`;
const nSelect = () => `<label class="adv-n">Evaluation seeds <select data-adv-n aria-label="Number of evaluation seeds">${ADV_EVAL_OPTIONS.map(n => `<option value="${n}"${n === ADV.nEval ? ' selected' : ''}>${n}${n === ADV_EVAL_DEFAULT ? ' (default)' : ''}</option>`).join('')}</select></label>`;
/* Everything needed to judge the result: per-seed values, selection-seed detail, the three sources of variation, limits. */
function advDetailsHTML(a) {
  const b = a.best, base = a.base, e = a.evaluation, se = a.sensitivity, keys = ['avgJfkDep', 'p95JfkDep', 'avgJfkHold', 'p95JfkHold', 'jfkLate', 'thr', 'ops', 'diverted', 'groundH', 'peakRisk'];
  const sel = keys.map(k => { const v0 = metricVal(base, k), v1 = metricVal(b.r, k), d = v0 == null || v1 == null ? null : v1 - v0;
    return `<tr><th scope="row" ${defAttr(k)}>${METRIC_DEFS[k][0]} <span class="muted">(${METRIC_DEFS[k][1]})</span></th><td class="mono">${metricFmt(k, v0)}</td><td class="mono">${metricFmt(k, v1)}</td><td class="mono">${d == null ? '—' : Math.abs(d) < 0.05 ? '0' : (d > 0 ? '+' : '−') + metricFmt(k, Math.abs(d))}</td></tr>`; }).join('');
  const p0 = advParts(base, null), p1 = advParts(b.r, base), partL = { depDelay: 'Departure delay', originWait: 'Waiting at origin airports', holding: `Airborne holding × ${ADV_W.hold}`, diversions: `Diversions × ${ADV_W.diversion} min`, notOperated: `Flights not operated × ${ADV_W.missing} min` };
  const parts = Object.keys(partL).map(k => `<tr><th scope="row">${partL[k]}</th><td class="mono">${f0(p0[k])}</td><td class="mono">${f0(p1[k])}</td></tr>`).join('');
  const seedRows = e.perSeed.map(x => `<tr><th scope="row">${x.seed}</th><td class="mono">${f0(x.baseScore)}</td><td class="mono">${f0(x.withScore)}</td><td class="mono">${pctOf(x.pct)}</td></tr>`).join('');
  return `<details class="more adv-details"><summary>Per-seed values, selection-seed detail, method and limitations</summary>
  <div class="row adv-tools">${nSelect()}<span class="sp"></span><button class="btn sm" data-adv-export="csv">Export evaluation (CSV)</button><button class="btn sm" data-adv-export="json">Export evaluation (JSON)</button></div>
  <h4>What varies, and where it is tested</h4>
  <ol class="adv-sources">
    <li><b>Traffic seeds</b> (this card): the response is compared with no response on ${e.n} evaluation seeds (${seedRange(e.seeds)}), separate from selection seed ${a.seed}. Summary: median change and counts of seeds improved, worse and unchanged.</li>
    <li><b>Score weights</b> (this card): ${weightTxt(se).toLowerCase()} (holding × ${se.grid.hold.join(' / ')}; diversion ${se.grid.diversion.join(' / ')} min; flight not operated ${se.grid.missing.join(' / ')} min), re-scored on the selection seed.${se.alternatives.length ? ' Otherwise first: ' + se.alternatives.map(x => `${esc(x.label)} (${x.n})`).join(', ') + '.' : ''} This grid does not establish general robustness.</li>
    <li><b>Model assumptions</b> (not in this card): capacity losses, response effects, holding limits, warm-up and ground delay program settings are varied offline by <code>npm run sensitivity</code>, using placeholder ranges. See <a href="/methods#sensitivity" target="_blank" rel="noopener">Methods</a>.</li></ol>
  <div class="adv-scroll" tabindex="0" role="region" aria-label="Disruption score per evaluation seed"><table class="adv-table"><caption>Disruption score per evaluation seed (weighted flight-minutes; lower is better)</caption><thead><tr><th scope="col">Seed</th><th scope="col">No response</th><th scope="col">With response</th><th scope="col">Change</th></tr></thead><tbody>${seedRows}</tbody></table></div>
  <table class="adv-table"><caption>Selection seed ${a.seed} only: ${esc(b.label)} compared with no response at ${esc(a.focus)}. Used to choose the response, so optimistic.</caption><thead><tr><th scope="col">Metric</th><th scope="col">No response</th><th scope="col">With response</th><th scope="col">Change</th></tr></thead><tbody>${sel}</tbody></table>
  <table class="adv-table"><caption>Disruption score parts on selection seed ${a.seed} (weighted flight-minutes; lower is better)</caption><thead><tr><th scope="col">Part</th><th scope="col">No response</th><th scope="col">With response</th></tr></thead><tbody>${parts}<tr><th scope="row"><b>Total</b></th><td class="mono"><b>${f0(advCost(base, null))}</b></td><td class="mono"><b>${f0(b.cost)}</b></td></tr></tbody></table>
  <p class="muted">${ADV_LIMITS}</p></details>`;
}
const ADV_LIMITS = `Synthetic model ${MODEL.version} (${MODEL.date}). Traffic, schedules and outcomes are generated, not observed, and the model has not been validated against real operations. Responses are simplified capacity effects. This is a research and teaching comparison, not operational advice.`;
const ADV_HOW = `Selection: each response, a few pairs and start times are simulated on selection seed ${ADV_SELECT_SEED} and ranked by disruption score = minutes of departure delay at the focus airport + waiting at origin airports + ${ADV_W.hold} × airborne holding + ${ADV_W.diversion} min per diversion + ${ADV_W.missing} min per flight that no longer operates by 14:00. Evaluation: the chosen response is then compared with no response on separate evaluation seeds (default ${ADV_EVAL_DEFAULT}, starting at ${ADV_EVAL_START}); the headline is the median change and the count of seeds that improved. Score weights: re-scored under ${ADV_SENS.hold.length * ADV_SENS.diversion.length * ADV_SENS.missing.length} tested combinations.`;

/* The recommendation card, used in Impact and in the lab (where `lab` switches the buttons to "use this"). */
function advCardHTML(a, lab) {
  const head = `<h3>${lab ? 'Recommended for this setup' : 'Recommended response'} <span class="sp"></span>${tag('SIMULATED')}<button class="link" data-adv-how aria-expanded="${ADV.showHow}">${ADV.showHow ? 'Hide method' : 'How is this ranked?'}</button><a class="link" href="/methods#ranking" target="_blank" rel="noopener">Methods</a></h3>`;
  const how = ADV.showHow ? `<div class="note">${ADV_HOW}</div>` : '';
  const intro = !lab && ADV.first && a.status !== 'none' ? `<div class="first-run-note" role="note"><b>Your first experiment.</b><ol>
    <li><b>The problem:</b> severe weather cuts capacity at JFK from 08:30 to 10:30. All traffic is synthetic.</li>
    <li><b>The test:</b> AeroFlo tries each of the ${MITS.length} responses, plus a few combinations and start times, on one traffic day (the selection seed) and picks the one with the lowest disruption score.</li>
    <li><b>The check:</b> the pick is then compared with doing nothing on ${ADV.nEval} different traffic days (evaluation seeds). That median, and how many days improved, is the main result.</li>
    <li><b>Then:</b> <i>Replay with this</i> plays it on the map; <i>Open in lab</i> lets you change the severity, timing or response.</li></ol>
    <button class="btn sm" data-adv-first-done>Got it</button></div>` : '';
  if (a.status === 'none') return head + `<div class="empty">${lab ? 'Pick a problem in step 1 and AeroFlo will test every response against it.' : 'No scenario is running, so there is nothing to respond to. Start one in the What-if lab.'}</div>` + how;
  if (a.status === 'running') return head + intro + advProgressHTML(a) + how;
  if (a.status === 'cancelled' || a.status === 'error') return head + `<div class="empty" role="alert">${a.status === 'cancelled' ? 'Analysis cancelled.' : `The analysis failed: ${esc(a.message)}`} <button class="btn sm" data-adv-retry="${esc(a.key)}">Run it again</button></div>` + how;
  const b = a.best, live = !lab && b && b.on.every(([k]) => S.applied.mit && S.applied.mit[k] && S.applied.mit[k].on);
  const modeled = `<b>Modeled:</b> ${a.stack.map(scenWhen).join(' + ')} at ${esc(a.focus)}.`;
  if (!b) return head + `<div class="adv-best none"><div class="adv-main"><div class="adv-title">No response clearly helps here</div><div class="adv-sub">${modeled} None of the ${a.tested} tested options cut the disruption score by more than ${Math.round(ADV_W.helps * 100)}% on selection seed ${a.seed}, so nothing was evaluated further. The scenario mostly has to run its course.</div></div></div>${advOthersHTML(a)}<p class="adv-limit">${ADV_LIMITS}</p>` + how;
  const act = lab ? `<button class="btn pri" data-adv-use>Use this</button>`
    : live ? `<span class="vd good">Active in the live sim</span>` : `<button class="btn pri" data-adv-apply>Replay with this</button><button class="btn" data-adv-lab>Open in lab</button>`;
  return head + intro + `<div class="adv-best"><div class="adv-main">
    <div class="adv-title">${esc(b.label)}</div>
    ${advHeadlineHTML(a)}
    <div class="adv-sub">${modeled} Start it ${whenTxt(b)}. ${weightTxt(a.sensitivity)}. Model-assumption ranges are not varied here.</div>
    ${b.plus.length ? `<div class="adv-plus"><b>Bonus (selection seed):</b> ${esc(b.plus.join('; '))}.</div>` : ''}${b.trade.length ? `<div class="adv-trade"><b>Trade-off (selection seed):</b> ${esc(b.trade.join('; '))}.</div>` : ''}
  </div><div class="adv-act">${act}</div></div>${advEvalTableHTML(a.evaluation)}${advOthersHTML(a)}<p class="adv-limit">Synthetic model output (v${MODEL.version}), not operational advice and not validated against real operations. See <a href="/methods" target="_blank" rel="noopener">Methods &amp; limitations</a>.</p>${advDetailsHTML(a)}${how}`;
}
function renderAdvPanels() {
  const a = advise(S.applied.stack);
  for (const id of ['alrAdv', 'degAdv']) { const el = document.getElementById(id); if (el) advPaint(el, a, false); }
}
/* The evaluation as a file: every seed, the composite score and every measure, with the design that produced it. */
function advExport(kind, a) {
  if (!a || a.status !== 'done' || !a.best) return;
  const e = a.evaluation, name = `aeroflo-evaluation-${a.focus}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`;
  const design = { model: a.model, focusAirport: a.focus, scenarios: a.stack.map(s => ({ id: s.sid, name: SCEN[s.sid]?.name || s.sid, params: s.p, startMin: s.start, durationMin: s.dur, recoveryMin: s.restore || 0 })),
    response: { label: a.best.label, on: a.best.on.map(([k, at]) => ({ key: k, startsMinAfterProblem: at })) }, selectionSeed: a.seed, evaluationSeeds: e.seeds, method: e.method,
    scoreWeights: a.weights, limitedSample: e.limited, disclaimer: 'Synthetic simulation for research and teaching. Not observed data and not operational guidance.' };
  if (kind === 'json') { download(name + '.json', JSON.stringify({ ...design, selectionSeedResult: { scoreChange: -a.best.pct }, evaluation: { score: e.score, perSeed: e.perSeed, metrics: e.metrics }, scoreWeightSensitivity: a.sensitivity }, null, 2), 'application/json'); return; }
  const rows = [['seed', 'measure', 'unit', 'better_when', 'no_response', 'with_response', 'change', 'outcome'].join(',')];
  const outcome = (d, dir, tol) => d == null ? 'unavailable' : (dir === 'lo' ? d < -tol : d > tol) ? 'improved' : (dir === 'lo' ? d > tol : d < -tol) ? 'worse' : 'unchanged';
  for (const x of e.perSeed) rows.push([x.seed, 'disruption_score', 'weighted min', 'lower', f1(x.baseScore), f1(x.withScore), f1(x.withScore - x.baseScore), x.pct >= ADV_W.helps ? 'improved' : x.pct <= -ADV_W.helps ? 'worse' : 'unchanged'].join(','));
  for (const m of e.metrics) for (const x of m.perSeed) { const d = x.base == null || x.with == null ? null : x.with - x.base;
    rows.push([x.seed, m.key, `"${m.unit}"`, m.dir === 'lo' ? 'lower' : 'higher', x.base ?? '', x.with ?? '', d == null ? '' : Math.round(d * 100) / 100, outcome(d, m.dir, m.tol)].join(',')); }
  download(name + '.csv', `# ${a.best.label}; ${a.focus}; model ${a.model.version}; selection seed ${a.seed}; evaluation seeds ${seedRange(e.seeds)}\n` + rows.join('\n') + '\n', 'text/csv');
}
/* Apply a ranked option: replay the live scenario with it, or load it into the lab. */
function advPick(a, where) {
  if (!a || a.status !== 'done' || !a.best) return;
  const cfg = advCfg(a.stack, a.best.on);
  if (where === 'lab') { S.cfg = cfg; setView('lab'); renderLab(); toast('Loaded into the What-if lab: ' + a.best.label); return; }
  S.cfg = cloneCfg(cfg); newSim(cfg); refreshPanels(true); toast('Replaying with ' + a.best.label);
}
const advShown = () => advise(S.view === 'lab' ? S.cfg.stack : S.applied.stack);
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-adv-how],[data-adv-apply],[data-adv-lab],[data-adv-first-done],[data-adv-cancel],[data-adv-retry],[data-adv-export]'); if (!t) return;
    if (t.hasAttribute('data-adv-first-done')) { ADV.first = false; renderAdvPanels(); return; }
    if (t.hasAttribute('data-adv-how')) { ADV.showHow = !ADV.showHow; renderAdvPanels(); if (typeof renderLabAdv === 'function') renderLabAdv(); return; }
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
