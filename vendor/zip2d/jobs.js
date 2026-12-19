/* ---------- Simulation jobs ----------
   The two long calculations, the three-stage analysis and the airport comparison, run as jobs. This file is used twice:
     in the worker  (public/zip2d/sim-worker.js) a second thread, so the map and the buttons never wait for a simulation
     on the page    only if the browser cannot start the worker: the same steps, in short bursts between frames
   Both run the same engine files, so they give the same numbers. One job simulates at a time, and an analysis goes
   before a comparison because the page is waiting for it. */

/* Everything about a setup that changes a result. Custom scenarios carry their definition, so editing or re-importing
   one under the same id cannot reuse an old result. */
const stackKey = stack => JSON.stringify(stack.map(s => [s.sid, s.p, s.start, s.dur, s.restore || 0, SCEN[s.sid] && SCEN[s.sid].custom ? SCEN[s.sid].staticEvents : 0]));
const versionKey = () => `v${MODEL.version}|p${PROFILE_VERSION}|m${ADV_METHOD.version}`;

/* One simulated day, remembered by airport, versions, setup, response and seed. Changing the number of evaluation seeds
   or comparing airports then re-uses the days already simulated. Same inputs always give the same result.
   The oldest days are forgotten first, so a long session cannot fill the memory. */
const DAYS = new Map(), DAYS_MAX = 3000, DAY_MIN = 360;
function advDay(stack, on, seed) {
  const k = `${FOC}|${versionKey()}|${seed}|${JSON.stringify(on)}|${stackKey(stack)}`; let r = DAYS.get(k);
  if (!r) {
    const t0 = performance.now(); r = runHeadless(advCfg(stack, on), DAY_MIN, seed).result;
    JOBS.msPerDay += 0.1 * (performance.now() - t0 - JOBS.msPerDay);
    DAYS.set(k, r); if (DAYS.size > DAYS_MAX) DAYS.delete(DAYS.keys().next().value);
  }
  return r;
}
const advTotal = n => 1 + MITS.length + 5 + ADV_VAL_N * (1 + ADV_CANDIDATES) + 2 * n; // simulated days in one analysis, before the exact plan is known
const cmpDays = (mode, airports, n) => airports * (mode === 'same' ? 2 * n : advTotal(n));

const JOBS = { list: [], awake: false, sliceMs: 50, reportMs: 100, msPerDay: 25 };
/* task: { id, kind: 'advice' | 'compare', airports, stack, n, mode, on, defs }. `post` receives progress, then one
   { result } or { error }. */
function jobStart(task, post) {
  for (const [sid, d] of Object.entries(task.defs || {})) if (!SCEN[sid] || JSON.stringify(SCEN[sid].staticEvents) !== JSON.stringify(d.staticEvents)) reg({ id: sid, params: [], custom: true, ...d });
  JOBS.list.push({ ...task, post, at: 0, done: 0, rows: [], steps: null, told: 0 }); jobWake();
}
function jobCancel(id) { JOBS.list = JOBS.list.filter(j => j.id !== id); }
function jobWake() { if (!JOBS.awake && JOBS.list.length) { JOBS.awake = true; setTimeout(jobTick, 0); } }

function* pairSteps(on, seeds) { const pairs = []; for (const seed of seeds) pairs.push({ seed, base: yield { on: [], seed }, r: yield { on, seed } }); return { pairs, on }; }
/* Get ready for the next airport: its own runways and rates, and the setup translated to it. */
function jobOpen(job) {
  const id = job.airports[job.at]; applyAirfield(id);
  job.tpl = job.kind === 'compare' ? advTemplateFor(job.stack, id) : { stack: job.stack, changes: [] };
  job.steps = job.mode === 'same' ? pairSteps(job.on, advEvalSeeds(job.n)) : advPlan(job.n);
  job.step = job.steps.next();
}
/* One airport is finished. Returns the job's result once all of them are. */
function jobClose(job) {
  const out = job.step.value; job.steps = null;
  if (job.kind === 'advice') { const { runs, ...plan } = out; return plan; }
  job.rows.push(advCompareSummary(job.airports[job.at], { ...(job.mode === 'same' ? out : { plan: out }), changes: job.tpl.changes, stack: job.tpl.stack }));
  job.at++; job.done = cmpDays(job.mode, job.at, job.n);
  return job.at >= job.airports.length ? job.rows : null;
}
function jobTick() {
  JOBS.awake = false;
  const job = JOBS.list.find(j => j.kind === 'advice') || JOBS.list[0]; if (!job) return;
  const home = FOC, t0 = performance.now(), say = msg => job.post({ id: job.id, v: versionKey(), ms: JOBS.msPerDay, ...msg });
  let result = null, error = null;
  try {
    while (!result && performance.now() - t0 < JOBS.sliceMs) {
      if (!job.steps) jobOpen(job); else applyAirfield(job.airports[job.at]);
      while (!job.step.done && performance.now() - t0 < JOBS.sliceMs) { const q = job.step.value; job.phase = q.phase; job.step = job.steps.next(advDay(job.tpl.stack, q.on, q.seed)); job.done++; }
      if (job.step.done) result = jobClose(job);
    }
  } catch (err) { error = String(err && err.message || err).slice(0, 200); }
  finally { if (FOC !== home) applyAirfield(home); } // on the page, the live map must never see another airport
  if (result || error) { jobCancel(job.id); say(result ? { result } : { error }); }
  else if (t0 - job.told > JOBS.reportMs) { job.told = t0; say({ at: job.at, done: job.done, phase: job.phase, total: job.kind === 'advice' ? job.step.value.total : cmpDays(job.mode, job.airports.length, job.n) }); }
  jobWake();
}

if (typeof document === 'undefined' && typeof postMessage === 'function') {
  /* ---- in the worker ---- */
  onmessage = e => { if (e.data.start) jobStart(e.data.start, msg => postMessage(msg)); else if (e.data.cancel) jobCancel(e.data.cancel); };
}

/* ---- on the page ----
   simRun starts a job and calls `on` with each report; simCancel stops it, and any late report is ignored. */
const SIMW = { worker: null, broken: false, next: 1, calls: new Map() };
function simWorker() {
  if (SIMW.worker || SIMW.broken) return SIMW.worker;
  try {
    const w = SIMW.worker = new Worker(SIM_WORKER_URL);
    w.onmessage = e => { if (e.data.v !== versionKey()) simFallback(); else simReport(e.data); }; // an old cached worker must not answer for a newer model
    w.onerror = e => { e.preventDefault(); simFallback(); };
  } catch (err) { SIMW.broken = true; }
  return SIMW.worker;
}
/* The worker did not load or crashed: run what is unfinished on the page instead, so nothing is left hanging. */
function simFallback() {
  if (SIMW.broken) return; SIMW.broken = true; if (SIMW.worker) SIMW.worker.terminate(); SIMW.worker = null; JOBS.sliceMs = 16;
  for (const { task } of SIMW.calls.values()) jobStart(task, simReport);
}
function simReport(msg) {
  const call = SIMW.calls.get(msg.id); if (!call) return; // cancelled, or from an earlier airport or scenario
  if (msg.result || msg.error) SIMW.calls.delete(msg.id);
  JOBS.msPerDay = msg.ms; call.on(msg);
}
function simRun(task, on) {
  const defs = {}; for (const s of task.stack) { const d = SCEN[s.sid]; if (d && d.custom) defs[s.sid] = { name: d.name, cat: d.cat, start: d.start, dur: d.dur, restore: d.restore, staticEvents: d.staticEvents || [] }; }
  const t = JSON.parse(JSON.stringify({ ...task, defs, id: SIMW.next++ })); SIMW.calls.set(t.id, { task: t, on });
  const w = simWorker(); if (w) w.postMessage({ start: t }); else jobStart(t, simReport);
  return t.id;
}
function simCancel(id) { SIMW.calls.delete(id); if (SIMW.worker) SIMW.worker.postMessage({ cancel: id }); else jobCancel(id); }
