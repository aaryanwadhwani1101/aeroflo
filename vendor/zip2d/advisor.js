/* ---------- Response advisor ----------
   "What should we do about it?" For a scenario stack, every advisory response is simulated silently
   with the same synthetic traffic and random seed as the scenario alone, then the best pairs and start
   times are tried. Differences therefore come only from the response, and every recommendation is
   backed by a simulated comparison rather than a rule of thumb. Model output, not operational guidance. */

const ADV_W = {
  hold: 1.5,     // a minute of airborne holding counts 1.5x a minute on the ground (fuel, workload, risk)
  diversion: 120, // each diversion counts as two hours of delay for that flight
  missing: 120,   // so does each flight that no longer operates at the focus airport within the model day
  helps: 0.03,   // under 3% change is "no real effect"
  safer: 8,      // a peak-risk drop of 8+ points makes a slower option a "safer" trade-off
};
const ADV_DEFAULT_AT = 10; // responses start 10 min after the first problem begins, like the lab default

/* Disruption at the focus airport, in weighted flight-minutes. Compared with `base`, flights that no longer
   operate by the end of the model day are charged too, so stopping traffic never looks like a cure. */
const advFlights = r => (r.depN || 0) + (r.holdN || 0);
const advMissing = (r, base) => base ? Math.max(0, advFlights(base) - advFlights(r)) : 0;
function advCost(r, base) {
  return r.avgJfkDep * (r.depN || 0) + (r.groundMin || 0) + ADV_W.hold * r.avgJfkHold * (r.holdN || 0)
    + ADV_W.diversion * (r.diverted || 0) + ADV_W.missing * advMissing(r, base);
}
function advCfg(stack, on) {
  const c = newCfg(); c.stack = JSON.parse(JSON.stringify(stack)); c.mit = {};
  for (const m of MITS) c.mit[m.key] = { on: false, at: ADV_DEFAULT_AT, dur: 40 };
  for (const [k, at] of on) { c.mit[k].on = true; c.mit[k].at = at; }
  return c;
}
const advLabel = on => on.map(([k]) => MITS.find(m => m.key === k).name).join(' + ');

/* Turn one simulated run into a ranked option compared with the scenario alone. */
function advOption(id, on, r, base) {
  const bc = Math.max(1, advCost(base)), cost = advCost(r, base), pct = (bc - cost) / bc, riskD = r.peakRisk - base.peakRisk;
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
function advRank(runs) {
  const base = runs.base.r, opts = [];
  for (const [id, run] of Object.entries(runs)) if (id !== 'base') opts.push(advOption(id, run.on, run.r, base));
  // A response tried at several start times keeps only its best timing.
  const bestBy = new Map();
  for (const o of opts) { const k = o.on.map(([m]) => m).sort().join('+'); const cur = bestBy.get(k); if (!cur || o.cost < cur.cost) bestBy.set(k, o); }
  const list = [...bestBy.values()].sort((a, b) => a.cost - b.cost);
  const helping = list.filter(o => o.verdict === 'helps');
  // Prefer a single response unless a combination is clearly (5+ points) better.
  const single = helping.find(o => o.on.length === 1), combo = helping.find(o => o.on.length > 1);
  const best = combo && (!single || combo.pct - single.pct >= 0.05) ? combo : single || null;
  const singles = list.filter(o => o.on.length === 1);
  return { base, baseCost: advCost(base), best, list, singles };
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

if (typeof module !== 'undefined') module.exports = { advCost, advCfg, advOption, advRank, advPhase2, ADV_W };

/* ---------- background runner (browser) ---------- */
// Loaded right after engine.js (see scripts/build-zip2d.mjs), so this state exists before the map starts.
const ADV = { cache: new Map(), job: null, pending: new Map(), showHow: false, lastSent: '' };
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
  return { status: 'running', done: 0, total: 1 + MITS.length + 5 };
}
function advNextJob() {
  if (ADV.job || !ADV.pending.size) return;
  const key = [...ADV.pending.keys()].pop(), stack = ADV.pending.get(key); ADV.pending.delete(key);
  if (ADV.cache.has(key)) return advNextJob();
  const queue = [['base', []], ...MITS.map(m => [m.key, [[m.key, ADV_DEFAULT_AT]]])];
  ADV.job = { key, stack, foc: FOC, runs: {}, queue, phase: 1, done: 0, total: queue.length + 5 };
  setTimeout(advTick, 0);
}
function advTick() {
  const job = ADV.job; if (!job) return;
  if (job.foc !== FOC) { ADV.job = null; advChanged(); return advNextJob(); } // focus airport changed: results would be wrong
  const next = job.queue.shift();
  if (next) {
    const [id, on] = next;
    job.runs[id] = { on, r: runHeadless(advCfg(job.stack, on), HORIZON, SEED).result };
    job.done++; advChanged(); setTimeout(advTick, 0); return;
  }
  if (job.phase === 1) { job.phase = 2; job.queue = advPhase2(job.runs); job.total = job.done + job.queue.length; setTimeout(advTick, 0); return; }
  const res = { status: 'done', key: job.key, stack: job.stack, ...advRank(job.runs) };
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
  return a.list.slice(0, 8).map(o => ({ response: o.label, disruptionChangePct: Math.round(-o.pct * 100), verdict: o.verdict, recommended: o === a.best, tradeoffs: o.trade.slice(0, 3), benefits: o.plus.slice(0, 2) }));
}

const pctTxt = o => `${o.pct > 0 ? '−' : '+'}${Math.abs(Math.round(o.pct * 100))}%`;
const whenTxt = o => o.on.map(([k, at]) => at === 0 ? 'as soon as the problem starts' : `${at} min after the problem starts`)[0];
function advProgressHTML(a) {
  return `<div class="adv-run"><span>Testing ${MITS.length} responses against this scenario…</span><div class="bar"><i style="width:${Math.round(100 * a.done / Math.max(1, a.total))}%"></i></div></div>`;
}
function advMetrics(o, base) {
  const r = o.r, row = (l, a, b, u) => `<span>${l} <b class="mono">${a}${u} → ${b}${u}</b></span>`;
  return [row(`Avg ${FOC} departure delay`, f1(base.avgJfkDep), f1(r.avgJfkDep), ' min'), row('Avg airborne holding', f1(base.avgJfkHold), f1(r.avgJfkHold), ' min'), row('Flights 15+ min late', base.late, r.late, '')].join('');
}
function advOthersHTML(a) {
  const pick = v => a.singles.filter(o => o.verdict === v && o !== a.best);
  const chips = (L, cls) => L.map(o => `<span class="vd ${cls}" title="${esc([...o.plus, ...o.trade].join('; '))}">${esc(o.label)} ${pctTxt(o)}</span>`).join('');
  const helps = pick('helps'), worse = pick('worse'), safer = pick('safer'), none = pick('none');
  return `<div class="adv-others">${helps.length ? `<div><label>Also helps</label>${chips(helps, 'good')}</div>` : ''}${safer.length ? `<div><label>Safer but slower</label>${chips(safer, 'warn')}</div>` : ''}${worse.length ? `<div><label>Makes it worse</label>${chips(worse, 'bad')}</div>` : ''}${none.length ? `<div><label>No effect here</label>${none.map(o => `<span class="vd none">${esc(o.label)}</span>`).join('')}</div>` : ''}</div>`;
}
const ADV_HOW = `Each response was simulated with the same synthetic traffic and random seed as the scenario on its own, so the difference comes only from the response. Disruption = minutes of departure delay at the focus airport + waiting at origin airports + 1.5 × airborne holding + 2 hours per diversion or per flight that no longer operates by 14:00. Model output for research and training, not operational guidance.`;

/* The card at the top of Impact. In the lab, `lab` switches the buttons to "use this". */
function advCardHTML(a, lab) {
  const head = `<h3>${lab ? 'Recommended for this setup' : 'Recommended response'} <span class="sp"></span>${tag('SIMULATED')}<button class="link" data-adv-how>${ADV.showHow ? 'Hide method' : 'How is this ranked?'}</button></h3>`;
  const how = ADV.showHow ? `<div class="note">${ADV_HOW}</div>` : '';
  if (a.status === 'none') return head + `<div class="empty">${lab ? 'Pick a problem in step 1 and AeroFlo will test every response against it.' : 'No scenario is running, so there is nothing to respond to. Start one in the What-if lab.'}</div>` + how;
  if (a.status === 'running') return head + advProgressHTML(a) + how;
  const b = a.best, live = !lab && b && b.on.every(([k]) => S.applied.mit && S.applied.mit[k] && S.applied.mit[k].on);
  if (!b) return head + `<div class="adv-best none"><div class="adv-main"><div class="adv-title">No response clearly helps here</div><div class="adv-sub">None of the ${MITS.length} responses cut disruption at ${FOC} by more than ${Math.round(ADV_W.helps * 100)}% in the model. The scenario mostly has to run its course.</div></div></div>${advOthersHTML(a)}` + how;
  const act = lab ? `<button class="btn pri" data-adv-use>Use this</button>`
    : live ? `<span class="vd good">Active in the live sim</span>` : `<button class="btn pri" data-adv-apply>Replay with this</button><button class="btn" data-adv-lab>Open in lab</button>`;
  return head + `<div class="adv-best"><div class="adv-main">
    <div class="adv-title">${esc(b.label)} <span class="vd best">${pctTxt(b)} disruption</span></div>
    <div class="adv-sub">Start it ${whenTxt(b)}. ${advMetrics(b, a.base)}</div>
    ${b.plus.length ? `<div class="adv-plus"><b>Bonus:</b> ${esc(b.plus.join('; '))}.</div>` : ''}${b.trade.length ? `<div class="adv-trade"><b>Trade-off:</b> ${esc(b.trade.join('; '))}.</div>` : ''}
  </div><div class="adv-act">${act}</div></div>${advOthersHTML(a)}${how}`;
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
  const t = e.target.closest('[data-adv-how],[data-adv-apply],[data-adv-lab]'); if (!t) return;
  if (t.hasAttribute('data-adv-how')) { ADV.showHow = !ADV.showHow; renderAdvPanels(); if (typeof renderLabAdv === 'function') renderLabAdv(); return; }
  advPick(advise(S.applied.stack), t.hasAttribute('data-adv-lab') ? 'lab' : 'live');
});
