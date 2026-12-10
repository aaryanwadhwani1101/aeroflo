/* ---------- Run records, exports and setup links ----------
   A saved run is only useful for research if someone else can rebuild it. Each record carries the
   model version, traffic seed, focus airport, time window, every scenario (with its full definition
   when it is custom or AI-proposed), every response with its timing, the scoring objective and the
   baseline it was compared with. `reproducible` is false, with reasons, whenever something is missing. */

const RECORD_SCHEMA = 'aeroflo.run-record/1';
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
function recMetrics(r) {
  const keep = ['avgJfkDep', 'p95JfkDep', 'avgJfkHold', 'p95JfkHold', 'jfkLate', 'late', 'thr', 'depN', 'holdN', 'diverted', 'groundMin', 'longHolds', 'peakQ', 'peakH', 'avgNet', 'impacted', 'recovery', 'peakRisk'];
  const o = {}; for (const k of keep) o[k] = r[k] == null ? null : Math.round(r[k] * 100) / 100; return o;
}
/* The full record for a saved run. `base` is the normal-day run it is compared with. */
function runRecord(run, base) {
  const cfg = run.cfg, missing = [];
  if (run.seed == null) missing.push('traffic seed not recorded');
  if (!run.model) missing.push('model version not recorded');
  const scenarios = cfg.stack.map(recScenario);
  for (const s of scenarios) if (s.missingDefinition) missing.push(`definition of scenario "${s.id}" is not available`);
  if (run.model && run.model.version !== MODEL.version) missing.push(`saved with model ${run.model.version}; this app runs ${MODEL.version}`);
  const parts = r => { const p = advParts(r, base.result); return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Math.round(v)])); };
  return {
    schema: RECORD_SCHEMA, model: run.model || null, savedAt: run.savedAt || null,
    reproducible: missing.length === 0, missing,
    disclaimer: 'Synthetic simulation for research and teaching. Not observed data and not operational guidance.',
    run: { id: run.id, name: run.name },
    focusAirport: run.focus || FOC, seed: run.seed ?? null,
    window: { modelDay: '08:00–14:00', horizonMin: HORIZON, warmupMin: MODEL.warmupMin, note: 'Metrics cover 08:00–14:00; the warm-up that fills the network is excluded.' },
    traffic: { kind: 'synthetic', aircraft: MODEL.aircraft, focusShare: MODEL.focusShare, note: 'Generated from the seed; no real schedules or flights.' },
    assumptions: { ...MODEL.assumptions }, // the app always runs the defaults; listed so a sensitivity study can vary them
    scenarios, responses: recResponses(cfg),
    objective: { ...OBJECTIVE, weights: { hold: ADV_W.hold, diversion: ADV_W.diversion, missing: ADV_W.missing }, comparedWith: 'normal-day baseline (no scenario, same seed)' },
    baseline: { name: base.name, seed: base.seed ?? null, metrics: recMetrics(base.result), score: parts(base.result) },
    metrics: recMetrics(run.result), score: parts(run.result),
    config: cloneCfg(cfg),
  };
}

/* CSV in long format: one row per run and metric, with the setup columns repeated so each row stands alone. */
const csvCell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function recordsCSV(recs) {
  const head = ['run_id', 'run_name', 'model_version', 'seed', 'focus_airport', 'reproducible', 'scenarios', 'responses', 'metric', 'value', 'baseline_value', 'unit', 'definition'];
  const units = { avgJfkDep: 'min', p95JfkDep: 'min', avgJfkHold: 'min', p95JfkHold: 'min', thr: 'ops/hr', groundMin: 'min', recovery: 'min', avgNet: 'min', peakRisk: 'index 0-100' };
  const rows = [head.join(',')];
  for (const r of recs) {
    const sc = r.scenarios.map(s => `${s.name} ${s.startClock}+${s.durationMin}m`).join(' + ') || 'none';
    const rs = r.responses.filter(x => x.on).map(x => `${x.name} @+${x.startsMinAfterProblem}m`).join(' + ') || 'none';
    for (const [k, v] of Object.entries(r.metrics)) rows.push([r.run.id, r.run.name, r.model && r.model.version, r.seed, r.focusAirport, r.reproducible, sc, rs, k, v, r.baseline.metrics[k], units[k] || 'count', (METRIC_DEFS[k] || [])[2] || ''].map(csvCell).join(','));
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
  return b64u(JSON.stringify({ s: cfg.stack.map(x => [x.sid, x.p, x.start, x.dur, x.restore || 0]), m }));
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
    for (const q of s.params || []) { const v = p[q.key]; if (v == null) continue;
      if (q.type === 'select') { if (!q.options.includes(v)) return null; } else if (typeof v !== 'number' || v < q.min || v > q.max) return null;
      inst.p[q.key] = v; }
    c.stack.push(inst);
  }
  for (const e of d.m || []) {
    if (!Array.isArray(e)) return null; const [k, at, dur] = e;
    if (!c.mit[k] || !intIn(at, 0, 300) || !intIn(dur, 5, 240)) return null;
    c.mit[k] = { on: true, at, dur };
  }
  return c;
}
