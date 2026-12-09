/* ---------- Response advisor ----------
   "What should we do about it?" For a scenario stack, every advisory response is simulated silently
   with the same synthetic traffic and random seed as the scenario alone, then the best pairs and start
   times are tried. Differences therefore come only from the response. The top choice is then re-checked
   on extra traffic seeds, and the ranking is re-scored under other plausible weights.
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
const ADV_CHECK_SEEDS = [1, 2, 3, 4, 5, 6]; // other traffic seeds, used only to re-check the top choice
const ADV_SENS = { hold: [1, 1.5, 2.5], diversion: [60, 120, 240], missing: [60, 120, 240] }; // 27 weightings

/* Disruption at the focus airport, in weighted flight-minutes. Compared with `base`, flights that no longer
   operate by the end of the model day are charged too, so stopping traffic never looks like a cure. */
const advFlights = r => (r.depN || 0) + (r.holdN || 0);
const advMissing = (r, base) => base ? Math.max(0, advFlights(base) - advFlights(r)) : 0;
/* The score's parts, so the trade-offs stay visible next to the total. */
function advParts(r, base, w = ADV_W) {
  return {
    depDelay: r.avgJfkDep * (r.depN || 0),         // minutes of departure delay at the focus airport
    originWait: r.groundMin || 0,                   // minutes held on the ground at origin airports (ground delay program)
    holding: w.hold * r.avgJfkHold * (r.holdN || 0), // weighted minutes of airborne holding before landing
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

/* How the top choice did on other traffic seeds. `pairs` = [{ seed, base, r }] (scenario alone vs with the response). */
function advSeedCheck(pairs, on) {
  const pcts = pairs.map(p => advOption('s' + p.seed, on, p.r, p.base).pct), sorted = [...pcts].sort((a, b) => a - b);
  return { seeds: pairs.map(p => p.seed), pcts, n: pcts.length, held: pcts.filter(p => p >= ADV_W.helps).length,
    min: sorted[0], max: sorted[sorted.length - 1], median: sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null };
}

if (typeof module !== 'undefined') module.exports = { advCost, advParts, advCfg, advOption, advRank, advPhase2, advSensitivity, advSeedCheck, ADV_W, ADV_SENS, ADV_SELECT_SEED, ADV_CHECK_SEEDS };

/* ---------- background runner (browser) ---------- */
// Loaded right after engine.js (see scripts/build-zip2d.mjs), so this state exists before the map starts.
const ADV = { cache: new Map(), job: null, pending: new Map(), showHow: false, lastSent: '', first: false };
function advKey(stack) { return FOC + '|' + JSON.stringify(stack.map(s => [s.sid, s.p, s.start, s.dur, s.restore])); }
/* Returns the finished advice for a stack, or its progress; queues the work if needed. */
function advise(stack) {
  if (!stack || !stack.length) return { status: 'none' };
  const key = advKey(stack), hit = ADV.cache.get(key);
  if (hit) return hit;
  if (ADV.job && ADV.job.key === key) return { status: 'running', done: ADV.job.done, total: ADV.job.total };
  ADV.pending.delete(key); ADV.pending.set(key, JSON.parse(JSON.stringify(stack))); // newest request runs first
  while (ADV.pending.size > 3) ADV.pending.delete(ADV.pending.keys().next().value);
  if (!ADV.job) setTimeout(advNextJob, 0);
  return { status: 'running', done: 0, total: 1 + MITS.length + 5 + 2 * ADV_CHECK_SEEDS.length };
}
function advNextJob() {
  if (ADV.job || !ADV.pending.size) return;
  const key = [...ADV.pending.keys()].pop(), stack = ADV.pending.get(key); ADV.pending.delete(key);
  if (ADV.cache.has(key)) return advNextJob();
  const queue = [['base', []], ...MITS.map(m => [m.key, [[m.key, ADV_DEFAULT_AT]]])];
  ADV.job = { key, stack, foc: FOC, runs: {}, seedRuns: {}, queue, phase: 1, done: 0, total: queue.length + 5 + 2 * ADV_CHECK_SEEDS.length };
  setTimeout(advTick, 0);
}
function advTick() {
  const job = ADV.job; if (!job) return;
  if (job.foc !== FOC) { ADV.job = null; advChanged(); return advNextJob(); } // focus airport changed: results would be wrong
  const next = job.queue.shift();
  if (next) {
    const [id, on, seed] = next, r = runHeadless(advCfg(job.stack, on), HORIZON, seed ?? ADV_SELECT_SEED).result;
    if (seed == null) job.runs[id] = { on, r }; else job.seedRuns[id] = { on, r, seed };
    job.done++; advChanged(); setTimeout(advTick, 0); return;
  }
  if (job.phase === 1) { job.phase = 2; job.queue = advPhase2(job.runs); job.total = job.done + job.queue.length + 2 * ADV_CHECK_SEEDS.length; setTimeout(advTick, 0); return; }
  if (job.phase === 2) { // re-check the top choice on other traffic seeds
    job.phase = 3; const best = advRank(job.runs).best;
    job.queue = best ? ADV_CHECK_SEEDS.flatMap(sd => [[`s${sd}:base`, [], sd], [`s${sd}:best`, best.on, sd]]) : [];
    job.total = job.done + job.queue.length; setTimeout(advTick, 0); return;
  }
  const rank = advRank(job.runs);
  const seedCheck = rank.best ? advSeedCheck(ADV_CHECK_SEEDS.map(sd => ({ seed: sd, base: job.seedRuns[`s${sd}:base`].r, r: job.seedRuns[`s${sd}:best`].r })), rank.best.on) : null;
  const res = { status: 'done', key: job.key, stack: job.stack, focus: job.foc, seed: ADV_SELECT_SEED, model: { ...MODEL },
    weights: { hold: ADV_W.hold, diversion: ADV_W.diversion, missing: ADV_W.missing }, ...rank, seedCheck, sensitivity: advSensitivity(job.runs) };
  ADV.cache.set(job.key, res); while (ADV.cache.size > 24) ADV.cache.delete(ADV.cache.keys().next().value);
  ADV.job = null; advChanged(); advNextJob();
}

/* Re-render whatever shows advice, and tell the portal about the live scenario's best response. */
function advChanged() {
  if (S.view === 'alr' || S.view === 'deg') renderAdvPanels();
  if (S.view === 'lab' && typeof renderLabAdv === 'function') renderLabAdv();
  const a = advise(S.applied.stack);
  const msg = { type: 'airspace-zip-advice', status: a.status, focus: FOC,
    best: a.status === 'done' && a.best ? { name: a.best.label, pct: Math.round(a.best.pct * 100) } : null };
  const s = JSON.stringify(msg); if (s !== ADV.lastSent) { ADV.lastSent = s; tellParent(msg); }
}
/* A short, bounded ranking for the AI assistant's context. */
function advForAssistant() {
  const a = advise(S.applied.stack); if (a.status !== 'done') return [];
  return a.list.slice(0, 8).map(o => ({ response: o.label, disruptionChangePct: Math.round(-o.pct * 100), verdict: o.verdict, recommended: o === a.best, tradeoffs: o.trade.slice(0, 3), benefits: o.plus.slice(0, 2),
    support: o === a.best && a.seedCheck ? `improved in ${a.seedCheck.held} of ${a.seedCheck.n} other synthetic traffic seeds; ranked first in ${a.sensitivity.same} of ${a.sensitivity.total} score weightings` : '' }));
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
function advProgressHTML(a) {
  return `<div class="adv-run" role="status"><span>Testing ${MITS.length} responses against this scenario, then re-checking the best one on ${ADV_CHECK_SEEDS.length} more traffic seeds…</span><div class="bar"><i style="width:${Math.round(100 * a.done / Math.max(1, a.total))}%"></i></div></div>`;
}
function advMetrics(o, base) {
  const r = o.r, row = (k, u) => `<span ${defAttr(k)}>${METRIC_DEFS[k][0]} <b class="mono">${metricFmt(k, metricVal(base, k))}${u} → ${metricFmt(k, metricVal(r, k))}${u}</b></span>`;
  return [row('avgJfkDep', ' min'), row('p95JfkDep', ' min'), row('avgJfkHold', ' min'), row('jfkLate', '')].join('');
}
function advOthersHTML(a) {
  const pick = v => a.singles.filter(o => o.verdict === v && o !== a.best);
  const chips = (L, cls) => L.map(o => `<span class="vd ${cls}" title="${esc([...o.plus, ...o.trade].join('; '))}">${esc(o.label)} ${pctTxt(o)}</span>`).join('');
  const helps = pick('helps'), worse = pick('worse'), safer = pick('safer'), none = pick('none');
  return `<div class="adv-others">${helps.length ? `<div><label>Also helps</label>${chips(helps, 'good')}</div>` : ''}${safer.length ? `<div><label>Safer but slower</label>${chips(safer, 'warn')}</div>` : ''}${worse.length ? `<div><label>Makes it worse</label>${chips(worse, 'bad')}</div>` : ''}${none.length ? `<div><label>No effect here</label>${none.map(o => `<span class="vd none">${esc(o.label)}</span>`).join('')}</div>` : ''}</div>`;
}
/* "Held in 6 of 6 traffic seeds" and "First in 25 of 27 weightings": how much to trust the pick. */
function advSupportHTML(a) {
  const sc = a.seedCheck, se = a.sensitivity, out = [];
  if (sc) { // judge both how often it helped and how much, compared with the ranking seed
    const weak = sc.median < a.best.pct * 0.5, cls = sc.held < Math.ceil(sc.n * 0.67) || sc.median < ADV_W.helps ? 'bad' : weak || sc.held < sc.n ? 'warn' : 'good';
    out.push(`<span class="vd ${cls}" title="Re-run with ${sc.n} other synthetic traffic seeds: changes of ${sc.pcts.map(pctOf).join(', ')}.">${cls === 'bad' ? 'Uncertain · ' : weak ? 'Smaller elsewhere · ' : ''}Other seeds: median ${pctOf(sc.median)}, helped in ${sc.held} of ${sc.n}</span>`); }
  if (se) { const cls = se.same === se.total ? 'good' : se.same >= se.total * 0.8 ? 'warn' : 'bad';
    out.push(`<span class="vd ${cls}" title="The score was recomputed with ${se.total} plausible weightings for holding, diversions and flights not operated.">Ranked first in ${se.same} of ${se.total} weightings</span>`); }
  return out.length ? `<div class="adv-support">${out.join('')}</div>` : '';
}
const scenWhen = s => `${esc(SCEN[s.sid]?.name || s.sid)} (${clock(s.start)}–${clock(s.start + s.dur)})`;
/* Everything needed to judge the result: comparison table, score breakdown, seeds, sensitivity, limits. */
function advDetailsHTML(a) {
  const b = a.best, base = a.base, keys = ['avgJfkDep', 'p95JfkDep', 'avgJfkHold', 'p95JfkHold', 'jfkLate', 'thr', 'ops', 'diverted', 'groundH', 'peakRisk'];
  const rows = keys.map(k => { const v0 = metricVal(base, k), v1 = metricVal(b.r, k), d = v1 - v0;
    return `<tr><th scope="row" ${defAttr(k)}>${METRIC_DEFS[k][0]} <span class="muted">(${METRIC_DEFS[k][1]})</span></th><td class="mono">${metricFmt(k, v0)}</td><td class="mono">${metricFmt(k, v1)}</td><td class="mono">${Math.abs(d) < 0.05 ? '0' : (d > 0 ? '+' : '−') + metricFmt(k, Math.abs(d))}</td></tr>`; }).join('');
  const p0 = advParts(base, null), p1 = advParts(b.r, base), partL = { depDelay: 'Departure delay', originWait: 'Waiting at origin airports', holding: `Airborne holding × ${ADV_W.hold}`, diversions: `Diversions × ${ADV_W.diversion} min`, notOperated: `Flights not operated × ${ADV_W.missing} min` };
  const parts = Object.keys(partL).map(k => `<tr><th scope="row">${partL[k]}</th><td class="mono">${f0(p0[k])}</td><td class="mono">${f0(p1[k])}</td></tr>`).join('');
  const sc = a.seedCheck, se = a.sensitivity;
  return `<details class="more adv-details"><summary>Full comparison, score breakdown and limitations</summary>
  <table class="adv-table"><caption>${esc(b.label)} compared with no response, same scenario and traffic (seed ${a.seed}), at ${esc(a.focus)}</caption><tr><th scope="col">Metric</th><th scope="col">No response</th><th scope="col">With response</th><th scope="col">Change</th></tr>${rows}</table>
  <table class="adv-table"><caption>Disruption score (weighted flight-minutes; lower is better)</caption><tr><th scope="col">Part</th><th scope="col">No response</th><th scope="col">With response</th></tr>${parts}<tr><th scope="row"><b>Total</b></th><td class="mono"><b>${f0(advCost(base, null))}</b></td><td class="mono"><b>${f0(b.cost)}</b></td></tr></table>
  ${sc ? `<p><b>Other traffic seeds.</b> Seeds ${sc.seeds.join(', ')}: ${sc.pcts.map(pctOf).join(', ')} disruption (median ${pctOf(sc.median)}). Improved in ${sc.held} of ${sc.n}.</p>` : ''}
  ${se ? `<p><b>Weight sensitivity.</b> Holding weight ${se.grid.hold.join(' / ')}, diversion ${se.grid.diversion.join(' / ')} min, flight not operated ${se.grid.missing.join(' / ')} min: ${esc(b.label)} ranked first in ${se.same} of ${se.total}.${se.alternatives.length ? ' Otherwise: ' + se.alternatives.map(x => `${esc(x.label)} (${x.n})`).join(', ') + '.' : ''}</p>` : ''}
  <p class="muted">${ADV_LIMITS}</p></details>`;
}
const ADV_LIMITS = `Synthetic model ${MODEL.version} (${MODEL.date}). Traffic, schedules and outcomes are generated, not observed, and the model has not been validated against real operations. Responses are simplified capacity effects. This is a research and teaching comparison, not operational advice.`;
const ADV_HOW = `Each response was simulated against the same scenario and synthetic traffic (seed ${ADV_SELECT_SEED}) as the scenario on its own, so the difference comes only from the response. Disruption score = minutes of departure delay at the focus airport + waiting at origin airports + ${ADV_W.hold} × airborne holding + ${ADV_W.diversion} min per diversion + ${ADV_W.missing} min per flight that no longer operates by 14:00. The top choice is then re-run on ${ADV_CHECK_SEEDS.length} other traffic seeds and re-scored under 27 other weightings.`;

/* The card at the top of Impact. In the lab, `lab` switches the buttons to "use this". */
function advCardHTML(a, lab) {
  const head = `<h3>${lab ? 'Recommended for this setup' : 'Recommended response'} <span class="sp"></span>${tag('SIMULATED')}<button class="link" data-adv-how aria-expanded="${ADV.showHow}">${ADV.showHow ? 'Hide method' : 'How is this ranked?'}</button><a class="link" href="/methods#ranking" target="_blank" rel="noopener">Methods</a></h3>`;
  const how = ADV.showHow ? `<div class="note">${ADV_HOW}</div>` : '';
  const intro = !lab && ADV.first && a.status !== 'none' ? `<div class="first-run-note" role="note"><b>Your first experiment.</b><ol>
    <li><b>The problem:</b> severe weather cuts capacity at JFK from 08:30 to 10:30. All traffic is synthetic.</li>
    <li><b>The test:</b> AeroFlo replays the same day with each of the ${MITS.length} responses, then a few combinations and start times, and scores each one against doing nothing.</li>
    <li><b>Read the result:</b> the best response, how each measure changed, whether it still helps on other traffic seeds and score weightings, and the limits.</li>
    <li><b>Then:</b> <i>Replay with this</i> plays it on the map; <i>Open in lab</i> lets you change the severity, timing or response.</li></ol>
    <button class="btn sm" data-adv-first-done>Got it</button></div>` : '';
  if (a.status === 'none') return head + `<div class="empty">${lab ? 'Pick a problem in step 1 and AeroFlo will test every response against it.' : 'No scenario is running, so there is nothing to respond to. Start one in the What-if lab.'}</div>` + how;
  if (a.status === 'running') return head + intro + advProgressHTML(a) + how;
  const b = a.best, live = !lab && b && b.on.every(([k]) => S.applied.mit && S.applied.mit[k] && S.applied.mit[k].on);
  const modeled = `<b>Modeled:</b> ${a.stack.map(scenWhen).join(' + ')} at ${esc(a.focus)}.`;
  if (!b) return head + `<div class="adv-best none"><div class="adv-main"><div class="adv-title">No response clearly helps here</div><div class="adv-sub">${modeled} None of the ${a.tested} tested options cut the disruption score by more than ${Math.round(ADV_W.helps * 100)}% compared with doing nothing. The scenario mostly has to run its course.</div></div></div>${advOthersHTML(a)}<p class="adv-limit">${ADV_LIMITS}</p>` + how;
  const act = lab ? `<button class="btn pri" data-adv-use>Use this</button>`
    : live ? `<span class="vd good">Active in the live sim</span>` : `<button class="btn pri" data-adv-apply>Replay with this</button><button class="btn" data-adv-lab>Open in lab</button>`;
  return head + intro + `<div class="adv-best"><div class="adv-main">
    <div class="adv-title">${esc(b.label)} <span class="vd best" title="Change in the disruption score on the ranking seed (${a.seed}), compared with no response">${pctTxt(b)} disruption score</span></div>
    ${advSupportHTML(a)}
    <div class="adv-sub">${modeled} <b>Chosen</b> because it had the lowest disruption score of ${a.tested} tested options, compared with the same scenario and traffic with no response. Start it ${whenTxt(b)}.</div>
    <div class="adv-sub">${advMetrics(b, a.base)}</div>
    ${b.plus.length ? `<div class="adv-plus"><b>Bonus:</b> ${esc(b.plus.join('; '))}.</div>` : ''}${b.trade.length ? `<div class="adv-trade"><b>Trade-off:</b> ${esc(b.trade.join('; '))}.</div>` : ''}
  </div><div class="adv-act">${act}</div></div>${advOthersHTML(a)}<p class="adv-limit">Synthetic model output (v${MODEL.version}), not operational advice. Assumptions are in the comparison below and on the <a href="/methods" target="_blank" rel="noopener">Methods &amp; limitations</a> page.</p>${advDetailsHTML(a)}${how}`;
}
function renderAdvPanels() {
  const a = advise(S.applied.stack), html = advCardHTML(a, false);
  for (const id of ['alrAdv', 'degAdv']) { const el = document.getElementById(id); if (el) setHTML(el, html); }
}
/* Apply a ranked option: replay the live scenario with it, or load it into the lab. */
function advPick(a, where) {
  if (!a || a.status !== 'done' || !a.best) return;
  const cfg = advCfg(a.stack, a.best.on);
  if (where === 'lab') { S.cfg = cfg; setView('lab'); renderLab(); toast('Loaded into the What-if lab: ' + a.best.label); return; }
  S.cfg = cloneCfg(cfg); newSim(cfg); refreshPanels(true); toast('Replaying with ' + a.best.label);
}
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const t = e.target.closest('[data-adv-how],[data-adv-apply],[data-adv-lab],[data-adv-first-done]'); if (!t) return;
  if (t.hasAttribute('data-adv-first-done')) { ADV.first = false; renderAdvPanels(); return; }
  if (t.hasAttribute('data-adv-how')) { ADV.showHow = !ADV.showHow; renderAdvPanels(); if (typeof renderLabAdv === 'function') renderLabAdv(); return; }
  advPick(advise(S.applied.stack), t.hasAttribute('data-adv-lab') ? 'lab' : 'live');
});
