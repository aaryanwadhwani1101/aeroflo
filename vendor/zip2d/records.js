/* ---------- Run records, exports and setup links ----------
   A saved run is only useful for research if someone else can rebuild it. Each record carries the
   model version, traffic seed, focus airport, time window, every scenario (with its full definition
   when it is custom or AI-proposed), every response with its timing, the scoring objective and the
   baseline it was compared with. `reproducible` is false, with reasons, whenever something is missing. */

const RECORD_SCHEMA = 'aeroflo.run-record/2'; // 2: airport profile, and metrics split into airport and network scopes
const OBJECTIVE = {
  name: 'Disruption score (weighted flight-minutes at the focus airport; lower is better)',
  formula: 'departure delay minutes + origin-airport ground-delay minutes + hold × airborne holding minutes + diversion × diversions + missing × flights not operated',
  units: 'minutes',
  assumptions: [
    'Airborne holding costs more than ground waiting (fuel, workload, risk), so it is weighted by `hold`.',
    'A diversion or a flight that no longer operates by 14:00 is charged as a fixed delay (`diversion`, `missing`).',
    'Flights not operated are counted against the comparison run, so stopping traffic cannot look like a cure.',
    'The weights are design choices, not calibrated costs. The sensitivity check varies them.',
  ],
};
const recClock = m => m == null ? null : clock(m);
const MIT_FIELDS = m => ({ key: m.key, name: m.name });

/* Turn one stack entry into a self-contained description. */
function recScenario(inst) {
  const s = SCEN[inst.sid], out = { id: inst.sid, name: s ? s.name : inst.sid, category: s ? s.cat : null,
    startMin: inst.start, startClock: recClock(inst.start), durationMin: inst.dur, recoveryMin: inst.restore || 0, params: { ...(inst.p || {}) } };
  if (!s) out.missingDefinition = true;
  else if (s.custom) {
    out.custom = true; out.definition = { staticEvents: JSON.parse(JSON.stringify(s.staticEvents || [])), blurb: s.blurb || '' };
    if (s.ai) out.aiProposal = { ...s.ai };
  }
  return out;
}
function recResponses(cfg) {
  const first = cfg.stack.length ? Math.min(...cfg.stack.map(x => x.start)) : null;
  return MITS.map(m => { const c = (cfg.mit || {})[m.key] || { on: false }; return { ...MIT_FIELDS(m), on: !!c.on,
    startsMinAfterProblem: c.on ? c.at : null, startClock: c.on && first != null ? recClock(first + c.at) : null, durationMin: c.on && m.extra ? c.dur : null }; });
}
/* Metrics in two scopes that are never mixed: the focus airport only, and the whole network (all airports,
   including the focus airport). A value that could not be calculated is null, never zero. */
const REC_SCOPES = {
  airport: ['avgJfkDep', 'p95JfkDep', 'avgJfkHold', 'p95JfkHold', 'jfkLate', 'thr', 'depN', 'holdN', 'focusDiverted', 'peakQ', 'peakH', 'recovery', 'peakRisk'],
  network: ['avgNet', 'late', 'diverted', 'impacted', 'longHolds', 'groundMin'],
};
function recMetrics(r) {
  const v = k => typeof r[k] === 'number' && isFinite(r[k]) ? Math.round(r[k] * 100) / 100 : null;
  return Object.fromEntries(Object.entries(REC_SCOPES).map(([sc, keys]) => [sc, Object.fromEntries(keys.map(k => [k, v(k)]))]));
}
/* The full record for a saved run. `base` is the normal-day run it is compared with. */
function runRecord(run, base) {
  const cfg = run.cfg, missing = [];
  if (run.seed == null) missing.push('traffic seed not recorded');
  if (!run.model) missing.push('model version not recorded');
  const scenarios = cfg.stack.map(recScenario);
  for (const s of scenarios) if (s.missingDefinition) missing.push(`definition of scenario "${s.id}" is not available`);
  if (run.model && run.model.version !== MODEL.version) missing.push(`saved with model ${run.model.version}; this app runs ${MODEL.version}`);
  const focus = run.focus || null;
  if (!focus) missing.push('focus airport not recorded');
  else if (!AIRPORT_PROFILES[focus]) missing.push(`focus airport ${focus} has no detailed airport profile in this app`);
  if (run.profileVersion == null) missing.push('airport profile version not recorded');
  else if (run.profileVersion !== PROFILE_VERSION) missing.push(`saved with airport profiles ${run.profileVersion}; this app has ${PROFILE_VERSION}`);
  const parts = r => { const p = advParts(r, base.result); return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Math.round(v)])); };
  return {
    schema: RECORD_SCHEMA, model: run.model || null, savedAt: run.savedAt || null,
    reproducible: missing.length === 0, missing,
    disclaimer: 'Synthetic simulation for research and teaching. Not observed data and not operational guidance.',
    run: { id: run.id, name: run.name },
    focusAirport: focus, seed: run.seed ?? null,
    airportProfile: focus ? profileSummary(focus) : null,
    metricScopes: { airport: `${focus || 'focus airport'} only`, network: 'all network airports, including the focus airport' },
    window: { modelDay: '08:00–14:00', horizonMin: HORIZON, warmupMin: MODEL.warmupMin, note: 'Metrics cover 08:00–14:00; the warm-up that fills the network is excluded.' },
    traffic: { kind: 'synthetic', aircraft: MODEL.aircraft, focusShare: MODEL.focusShare, note: 'Generated from the seed; no real schedules or flights.' },
    assumptions: { ...MODEL.assumptions }, // the app always runs the defaults; listed so a sensitivity study can vary them
    scenarios, responses: recResponses(cfg),
    objective: { ...OBJECTIVE, weights: { hold: ADV_W.hold, diversion: ADV_W.diversion, missing: ADV_W.missing }, comparedWith: 'normal-day baseline (no scenario, same seed)' },
    baseline: { name: base.name, seed: base.seed ?? null, metrics: recMetrics(base.result), score: parts(base.result) },
    metrics: recMetrics(run.result), score: parts(run.result),
    evaluationDesign: { selectionSeed: ADV_SELECT_SEED, evaluationSeeds: advEvalSeeds(ADV.nEval), limitedSampleBelow: ADV_LIMITED_N,
      method: 'The response is chosen on the selection seed and evaluated against no response on the separate evaluation seeds; reported as the median change and counts of seeds improved, worse and unchanged.' },
    recommendation: recRecommendation(cfg),
    config: cloneCfg(cfg),
  };
}

/* The advisor's result for this run's scenarios, if it has been computed (never started just for an export). */
function recRecommendation(cfg) {
  if (!cfg.stack.length) return null;
  const a = ADV.cache.get(advKey(cfg.stack));
  if (!a || a.status !== 'done') return { status: 'not computed', note: 'Open Impact or the lab with this setup to compute it, then export again.' };
  if (!a.best) return { status: 'done', response: null, note: 'No tested response cut the disruption score by 3% or more on the selection seed.' };
  const e = a.evaluation;
  return { status: 'done', response: a.best.label, startsMinAfterProblem: a.best.on.map(([k, at]) => ({ key: k, at })),
    evaluation: { seeds: e.seeds, n: e.n, limitedSample: e.limited, medianScoreChange: -e.score.median, improved: e.score.improved, worsened: e.score.worsened, unchanged: e.score.unchanged,
      metrics: e.metrics.map(m => m.unavailable ? { key: m.key, scope: m.scope, unavailable: m.unavailable } : { key: m.key, scope: m.scope, unit: m.unit, betterWhen: m.dir === 'lo' ? 'lower' : 'higher', medianChange: m.median, improved: m.improved, worsened: m.worsened, unchanged: m.unchanged, n: m.n }) },
    selectionSeedResult: { seed: a.seed, scoreChange: -a.best.pct, note: 'The seed used to choose the response; optimistic.' },
    scoreWeights: `first in ${a.sensitivity.same} of the ${a.sensitivity.total} tested score-weight combinations` };
}

/* CSV in long format: one row per run and metric, with the setup columns repeated so each row stands alone. */
const csvCell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function recordsCSV(recs) {
  const head = ['run_id', 'run_name', 'model_version', 'profile_version', 'seed', 'focus_airport', 'reproducible', 'scenarios', 'responses', 'scope', 'metric', 'value', 'baseline_value', 'unit', 'definition'];
  const units = { avgJfkDep: 'min', p95JfkDep: 'min', avgJfkHold: 'min', p95JfkHold: 'min', thr: 'ops/hr', groundMin: 'min', recovery: 'min', avgNet: 'min', peakRisk: 'index 0-100', impacted: 'airports' };
  const rows = [head.join(',')];
  for (const r of recs) {
    const sc = r.scenarios.map(s => `${s.name} ${s.startClock}+${s.durationMin}m`).join(' + ') || 'none';
    const rs = r.responses.filter(x => x.on).map(x => `${x.name} @+${x.startsMinAfterProblem}m`).join(' + ') || 'none';
    for (const sc2 of Object.keys(r.metrics)) for (const [k, v] of Object.entries(r.metrics[sc2])) rows.push([r.run.id, r.run.name, r.model && r.model.version, r.airportProfile && r.airportProfile.profileVersion, r.seed, r.focusAirport, r.reproducible, sc, rs, sc2, k, v ?? 'unavailable', r.baseline.metrics[sc2][k] ?? 'unavailable', units[k] || 'count', (METRIC_DEFS[k] || [])[2] || ''].map(csvCell).join(','));
  }
  return rows.join('\n') + '\n';
}
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
function exportRuns(kind, id) {
  const base = S.runs[0], runs = S.runs.filter(r => r.id !== 0 && (id == null || r.id === id));
  if (!runs.length) { toast('Save a run first'); return; }
  const recs = runs.map(r => runRecord(r, base));
  if (kind === 'csv') download(`aeroflo-runs-${FOC}-${stamp()}.csv`, recordsCSV(recs), 'text/csv');
  else download(`aeroflo-run${id != null ? '-' + id : 's'}-${FOC}-${stamp()}.json`, JSON.stringify(id != null ? recs[0] : recs, null, 2), 'application/json');
  toast(`Exported ${recs.length} run${recs.length === 1 ? '' : 's'} as ${kind.toUpperCase()}`);
}

/* ---------- setup links ----------
   ?setup= carries the exact built-in setup (scenario parameters, timing, responses) and ?model= the version.
   Custom and AI-proposed scenarios are not put in links; export the run record instead. */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function encodeSetup(cfg) {
  if (!cfg.stack.length || cfg.stack.some(s => !SCEN[s.sid] || SCEN[s.sid].custom)) return null;
  const m = MITS.filter(x => cfg.mit[x.key] && cfg.mit[x.key].on).map(x => [x.key, cfg.mit[x.key].at, cfg.mit[x.key].dur]);
  const out = { s: cfg.stack.map(x => [x.sid, x.p, x.start, x.dur, x.restore || 0]), m };
  if (ADV.nEval !== ADV_EVAL_DEFAULT) out.e = ADV.nEval; // evaluation sample size, when not the default
  return b64u(JSON.stringify(out));
}
const intIn = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
/* Validate everything: the string comes from a URL. Returns a config or null. */
function decodeSetup(str) {
  if (typeof str !== 'string' || str.length > 2000) return null;
  let d; try { d = JSON.parse(unb64u(str)); } catch (e) { return null; }
  if (!d || !Array.isArray(d.s) || !d.s.length || d.s.length > 6 || !Array.isArray(d.m || [])) return null;
  const c = newCfg(); c.mit = defMit();
  for (const e of d.s) {
    if (!Array.isArray(e)) return null; const [sid, p, start, dur, restore] = e, s = SCEN[sid];
    if (!s || s.custom || !intIn(start, 0, 340) || !intIn(dur, 5, 300) || !intIn(restore, 0, 240) || typeof p !== 'object' || !p) return null;
    const inst = mkInst(sid, { start, dur, restore });
    for (const q of s.params || []) { const v = SCOPE_ALIAS[p[q.key]] || p[q.key]; if (v == null) continue; // older links use "NY metro" / "Northeast"
      if (q.type === 'select') { if (!q.options.includes(v)) return null; } else if (typeof v !== 'number' || v < q.min || v > q.max) return null;
      inst.p[q.key] = v; }
    c.stack.push(inst);
  }
  for (const e of d.m || []) {
    if (!Array.isArray(e)) return null; const [k, at, dur] = e;
    if (!c.mit[k] || !intIn(at, 0, 300) || !intIn(dur, 5, 240)) return null;
    c.mit[k] = { on: true, at, dur };
  }
  if (d.e != null) { if (!ADV_EVAL_OPTIONS.includes(d.e)) return null; c._nEval = d.e; }
  return c;
}
