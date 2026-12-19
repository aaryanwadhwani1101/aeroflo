/* ---------- Saved experiments ----------
   An experiment is one saved run with everything needed to read it later, at any airport: the setup, the traffic seed,
   the versions, its own normal day, the same disruption without responses, and the advisor's result if there was one.
   They are kept in this browser (localStorage), so they survive airport switches and page refreshes.
     S.base  the normal day at the current focus airport (the "expected" values on the live screens)
     S.runs  every saved experiment, oldest first */
const EXP_KEY = 'aeroflo.experiments', EXP_MAX = 60, EXP_STEP = 3; // EXP_STEP: the saved chart line keeps every third minute
const EXP = { pick: new Set(), filter: 'all', rename: null, unread: [], error: '', note: null, chart: 'q' };

function setBaseline() {
  const b = runHeadless(newCfg(), HORIZON, SEED);
  S.base = { id: 0, name: 'Baseline (no scenario)', color: RUN_COLORS[0], cfg: newCfg(), result: b.result, series: b.series, ...runMeta() };
}
/* What a run record needs besides the setup: seed, versions, airport and time saved. */
const runMeta = () => ({ seed: SEED, model: { ...MODEL }, focus: FOC, profileVersion: PROFILE_VERSION, methodVersion: ADV_METHOD.version, savedAt: new Date().toISOString() });
const expId = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const thin = series => series.filter((s, i) => i % EXP_STEP === 0 || i === series.length - 1).map(s => ({ t: s.t, q: s.q, h: s.h, thr: s.thr, net: Math.round(s.net * 100) / 100, risk: Math.round(s.risk * 10) / 10 }));
const scenName = (run, sid) => (SCEN[sid] || (run && run.defs && run.defs[sid]) || { name: sid }).name;
const onKeys = cfg => MITS.filter(m => cfg.mit && cfg.mit[m.key] && cfg.mit[m.key].on);
const sameVersion = r => r.model.version === MODEL.version && r.profileVersion === PROFILE_VERSION && r.seed === SEED;
/* The runs the lab compares: this airport's, made by this version, on this seed. */
const labRuns = () => [S.base, ...S.runs.filter(r => r.focus === FOC && sameVersion(r))];

/* ---------- storage ---------- */
function expCheck(r) {
  const obj = x => x && typeof x === 'object', num = v => typeof v === 'number' && isFinite(v);
  return obj(r) && typeof r.id === 'string' && typeof r.name === 'string' && typeof r.focus === 'string' && obj(r.model) && typeof r.model.version === 'string' && obj(r.result) && obj(r.baseline)
    && Array.isArray(r.series) && obj(r.cfg) && Array.isArray(r.cfg.stack) && r.cfg.stack.every(s => obj(s) && typeof s.sid === 'string' && num(s.start) && num(s.dur) && obj(s.p)) && obj(r.cfg.mit || {});
}
/* Entries this version cannot read are left in storage untouched and counted, never thrown away. */
function expLoad() {
  let list = []; EXP.unread = [];
  try { const d = JSON.parse(localStorage.getItem(EXP_KEY) || 'null'); list = d && Array.isArray(d.items) ? d.items : []; } catch (e) { EXP.error = 'read'; }
  S.runs = list.filter(r => expCheck(r) || (EXP.unread.push(r), false)).map((r, i) => ({ ...r, color: RUN_COLORS[1 + i % (RUN_COLORS.length - 1)] }));
  EXP.pick = new Set([...EXP.pick].filter(id => S.runs.some(r => r.id === id)));
}
function expStore() {
  try { localStorage.setItem(EXP_KEY, JSON.stringify({ v: 1, items: [...S.runs.map(({ color, ...r }) => r), ...EXP.unread] })); EXP.error = ''; }
  catch (e) { EXP.error = 'write'; } // storage blocked or full: the experiments stay for this visit, and the page says so
  expCount();
}
const expCount = () => tellParent({ type: 'airspace-zip-experiments', count: S.runs.length });
addEventListener('storage', e => { if (e.key === EXP_KEY) { expLoad(); expCount(); expChanged(); } }); // saved or deleted in another tab
function expChanged() { if (S.view === 'exp') renderExp(); if (S.view === 'lab') renderCompare(); }

/* ---------- saving ---------- */
function autoName(cfg) {
  const on = onKeys(cfg).map(m => m.name), base = `${FOC} · ${cfg.stack.length ? cfg.stack.map(s => SCEN[s.sid].name).join(' + ') : 'Normal day'}${on.length ? ' with ' + on.join(' + ') : ''}`;
  let name = base, n = 2; while (S.runs.some(r => r.name === name)) name = `${base} (${n++})`; return name;
}
/* Run a setup at the current airport and save it. Returns the experiment, or null when the list is full. */
function addRun(name, cfg, store = true) {
  if (S.runs.length >= EXP_MAX) { toast(`You have ${EXP_MAX} saved experiments, which is the limit. Delete or export some first.`); return null; }
  const c = cloneCfg(cfg), r = runHeadless(c, HORIZON, SEED), on = onKeys(c).length > 0;
  // With responses on, also run the same scenario without them, so the run can show what the responses changed.
  const noResponse = on && c.stack.length ? runHeadless({ ...cloneCfg(c), mit: {} }, HORIZON, SEED).result : null;
  const defs = {}; for (const s of c.stack) { const d = SCEN[s.sid]; if (d && d.custom) defs[s.sid] = JSON.parse(JSON.stringify({ name: d.name, cat: d.cat, blurb: d.blurb || '', start: d.start, dur: d.dur, restore: d.restore, staticEvents: d.staticEvents || [], ai: d.ai })); }
  const run = { id: expId(), name: (name || autoName(c)).slice(0, 120), color: RUN_COLORS[1 + S.runs.length % (RUN_COLORS.length - 1)], cfg: c, defs, nEval: ADV.nEval, result: r.result, series: thin(r.series), noResponse, baseline: S.base.result, advice: null, ...runMeta() };
  run.advice = expAdvice(run); S.runs.push(run); if (store) expStore(); return run;
}
const savedMsg = run => EXP.error ? `Saved "${run.name}" for this visit only. This browser is not letting AeroFlo store data, so export it to keep it.` : `Saved "${run.name}". Find it under Saved experiments.`;
function saveExperiment(name, cfg) { const run = addRun(name, cfg); if (run) toast(savedMsg(run)); return run; }
/* The advisor's finished result for an experiment's disruption, if it is in memory for that airport and version. */
function expAdvice(run) {
  if (!run.cfg.stack.length || run.focus !== FOC || !sameVersion(run)) return null;
  const a = ADV.cache.get(advKey(run.cfg.stack)); return a && a.status === 'done' ? recAdvice(a) : null;
}
/* An analysis that finishes after saving is added to the experiments it belongs to. */
function expAttachAdvice() {
  let changed = false; for (const r of S.runs) if (!r.advice) { r.advice = expAdvice(r); changed = changed || !!r.advice; }
  if (changed) { expStore(); if (S.view === 'exp') renderExp(); }
}

/* ---------- reopening ---------- */
/* The same definition the advisor uses, so one setup has one score everywhere: with responses, flights that no longer
   operate are charged against the same disruption without them. */
const runScore = r => advCost(r.result, r.noResponse);
/* Load an experiment's airport and exact setup, then re-run it to check that it still gives the saved numbers. */
function openExperiment(id, view) {
  const r = S.runs.find(x => x.id === id); if (!r) return;
  if (!AIRFIELD[r.focus]) { toast(`This experiment is for ${r.focus}, which has no detailed model in this version, so it cannot be reopened. You can still export it.`); return; }
  if (r.focus !== FOC) setFocus(r.focus, true);
  const c = newCfg(); c.mit = { ...defMit(), ...JSON.parse(JSON.stringify(r.cfg.mit || {})) }; const gone = [];
  for (const s of r.cfg.stack) {
    const d = r.defs && r.defs[s.sid], sid = d ? customFor(s.sid, d) : s.sid;
    if (!SCEN[sid]) { gone.push(sid); continue; }
    c.stack.push(mkInst(sid, { p: { ...s.p }, start: s.start, dur: s.dur, restore: s.restore || 0 }));
  }
  if (gone.length) { toast(`This experiment uses a scenario that this version does not have (${gone.join(', ')}), so it was not reopened.`); return; }
  ADV.nEval = ADV_EVAL_OPTIONS.includes(r.nEval) ? r.nEval : ADV_EVAL_DEFAULT;
  const score = cfg => runHeadless(cloneCfg(cfg), HORIZON, SEED).result, now = advCost(score(c), r.noResponse ? score({ ...c, mit: {} }) : null), was = runScore(r);
  EXP.note = { id: r.id, name: r.name, same: Math.abs(now - was) < 0.5, now, was, version: r.model.version, old: !sameVersion(r) };
  S.cfg = c; newSim(c); setView(view || 'lab'); refreshPanels(true);
  toast(`Reopened "${r.name}" at ${r.focus}`);
}
function expNoteHTML() {
  const n = EXP.note; if (!n) return '';
  return `<div class="exp-note${n.same ? '' : ' warn'}" role="note"><span><b>Reopened: ${esc(n.name)}</b> at ${FOC}. ${n.same ? `Running it again gives the saved disruption score (${nf(n.was)}).`
    : `Running it again gives a score of ${nf(n.now)}, not the saved ${nf(n.was)}.`}${n.old ? ` It was saved with model ${esc(n.version)}; this app runs ${MODEL.version}.` : ''}</span><button class="btn sm" data-exp-note-close>Dismiss</button></div>`;
}

/* ---------- links ---------- */
/* A link that rebuilds a setup in a fresh session, or null when it cannot (custom and AI-proposed scenarios). */
function setupLink(cfg, focus, n) {
  const setup = encodeSetup(cfg, n); if (!setup) return null;
  return `${location.origin}/portal?mode=simulation&view=us&scenario=${cfg.stack.map(s => s.sid).join(',')}&focus=${focus}&tab=lab&setup=${setup}&model=${MODEL.version}`;
}
const NO_LINK = 'Custom and AI-proposed scenarios cannot go in a link. Save the experiment and export it as JSON instead.';
function copyText(text, done) {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(done), () => {
    openModal('Copy this link', `<div class="box"><div class="row sb"><h2>Copy this link</h2><button class="btn sm" data-close="1">Close</button></div><p class="note">This browser did not allow copying. Select the link and copy it yourself.</p><textarea id="copyText" readonly aria-label="Link">${esc(text)}</textarea></div>`);
    $('#copyText').select(); });
}
function copySetup(cfg, focus, n) {
  if (!cfg.stack.length) { toast('Add a disruption first. A normal day has nothing to share.'); return; }
  const link = setupLink(cfg, focus, n); if (link) copyText(link, `Link copied. It opens this exact setup at ${focus}.`); else toast(NO_LINK);
}

/* ---------- comparing ----------
   What a comparison of these experiments can and cannot show. 'no' hides the numbers: software differences would be
   mistaken for effects. 'care' shows them with the reason they are not like for like. */
function expCompat(list) {
  const diff = f => [...new Set(list.map(f))], why = [], no = [];
  const models = diff(r => r.model.version), profs = diff(r => r.profileVersion), seeds = diff(r => r.seed), air = diff(r => r.focus), scen = diff(r => JSON.stringify(r.cfg.stack.map(s => [s.sid, s.p, s.start, s.dur, s.restore || 0])));
  if (models.length > 1) no.push(`different model versions (${models.join(', ')})`);
  if (profs.length > 1) no.push(`different airport profile versions (${profs.join(', ')})`);
  if (seeds.length > 1) no.push(`different traffic seeds (${seeds.join(', ')})`);
  if (no.length) return { level: 'no', text: `These cannot be compared directly: ${no.join('; ')}. A difference could come from that instead of the setup. Reopen the older ones in this version and save them again.` };
  if (air.length > 1) why.push(`They are at different airports (${air.join(', ')}). Each has its own synthetic rate, runways and traffic, so do not subtract one from the other. Read each one against its own normal day. This is not a ranking of airports`);
  if (scen.length > 1) why.push('The disruptions differ in type, severity or timing, so a difference shows how hard each one is, not which response is better');
  return why.length ? { level: 'care', text: 'Not a like-for-like comparison. ' + why.join('. ') + '.' }
    : { level: 'ok', text: 'Same airport, disruption, traffic seed and versions, so any difference comes from the responses. It is still one synthetic traffic day.' };
}
const respTxt = cfg => { const on = onKeys(cfg); return on.length ? on.map(m => `${m.name} (+${cfg.mit[m.key].at} min)`).join(' + ') : 'No response'; };
const stackTxt = r => r.cfg.stack.length ? r.cfg.stack.map(s => `${scenName(r, s.sid)} ${clock(s.start)}–${clock(s.start + s.dur)}`).join(' + ') : 'Normal day, no disruption';
const paramTxt = r => r.cfg.stack.map(s => Object.entries(s.p).filter(([, v]) => v !== 'None').map(([k, v]) => { const q = SCEN[s.sid] && (SCEN[s.sid].params || []).find(x => x.key === k); return `${q ? q.label.toLowerCase() : k} ${typeof v === 'number' ? +v.toFixed(2) : v}`; }).join(', ')).filter(Boolean).join('; ');
function expCompareHTML(list) {
  if (list.length < 2) return `<div class="empty">Tick two or more experiments above to compare them here.</div>`;
  const c = expCompat(list), box = `<div class="exp-compat ${c.level}" role="note"><b>${{ ok: 'Directly comparable.', care: 'Compare with care.', no: 'Not comparable.' }[c.level]}</b> ${esc(c.text)}</div>`;
  if (c.level === 'no') return box;
  const two = list.length === 2 && new Set(list.map(r => r.focus)).size === 1, cell = (v, b, fmt, dir) => { if (v == null) return 'unavailable'; const d = b == null ? null : v - b; return `${fmt(v)}${d == null || !dir || Math.abs(d) < 0.05 ? '' : ` <span class="${(dir === 'lo' ? d > 0 : d < 0) ? 'up' : 'down'}">${signed(d)} vs normal day</span>`}`; };
  const row = (head, get, fmt, dir) => { const v = list.map(get); return { head, cells: [...v.map(([x, b]) => cell(x, b, fmt, dir)), ...(two ? [v[0][0] == null || v[1][0] == null ? '—' : `<b>${signed(v[1][0] - v[0][0])}</b>`] : [])] }; };
  const text = (head, f) => ({ head, cells: [...list.map(r => esc(f(r))), ...(two ? ['—'] : [])] });
  const rows = [text('Airport', r => r.focus), text('Disruption', stackTxt), text('Response', r => respTxt(r.cfg)),
    row(`Disruption score <span class="muted">(${SCORE_UNIT})</span>`, r => [runScore(r), advCost(r.baseline, null)], nf, 'lo'),
    { head: 'Score change from the responses', cells: [...list.map(r => { if (!r.noResponse) return 'no response used'; const p = expPair(r); return `<b>${signedN(p.delta)}</b> (${pctChange(p.pctChange, p.pctStatus)})`; }), ...(two ? ['—'] : [])] },
    ...METRICS.map(([k, l, fmt, dir]) => row(l, r => [r.result[k], k === 'recovery' ? null : r.baseline[k]], fmt, dir))];
  return box + rtable({ label: 'Comparison of saved experiments', cls: 'adv-wide', cols: ['Measure', ...list.map(r => r.name), ...(two ? ['Second minus first'] : [])], rows, caption: `Traffic seed ${list[0].seed}, model ${esc(list[0].model.version)}. Colored changes are against each airport's own normal day; + means more. "All airports" measures include the focus airport.` })
    + `<div class="row sb exp-chart-h"><h4>Over the day</h4><select id="expM" aria-label="Chart measure">${CHART_MEASURES('Focus-airport').map(([k, l]) => `<option value="${k}"${EXP.chart === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="chart-box"><canvas id="expChart" role="img" aria-label="Line chart of the chosen measure over the model day for ${list.length} experiments: ${esc(list.map(r => r.name).join('; '))}. Totals are in the table above."></canvas></div>${chartKey(list)}`;
}
/* Score with and without the responses. Same seed, and the same rule as the advisor. */
const expPair = r => advPairRow({ seed: r.seed, base: r.noResponse, r: r.result });

/* ---------- the view ---------- */
function expCardHTML(r) {
  const on = EXP.pick.has(r.id), p = r.noResponse && expPair(r), e = r.advice && r.advice.evaluation, id = esc(r.id), nm = esc(r.name);
  const title = EXP.rename === r.id ? `<form class="row exp-rename" data-exp-rename-form="${id}"><input id="expName" maxlength="120" value="${nm}" aria-label="New name"><button class="btn sm pri">Save name</button><button type="button" class="btn sm" data-exp-rename-cancel>Cancel</button></form>` : `<h3 class="exp-name">${nm}</h3>`;
  return `<li class="card exp-card${on ? ' on' : ''}" data-exp="${id}"><div class="row exp-top"><label class="exp-pick"><input type="checkbox" data-exp-pick="${id}" ${on ? 'checked' : ''} aria-label="Compare ${nm}"> Compare</label><span class="tag SIMULATED exp-air">${esc(r.focus)}</span>${sameVersion(r) ? '' : `<span class="vd warn">Saved with model ${esc(r.model.version)}</span>`}<span class="sp"></span><span class="muted exp-date">${esc(new Date(r.savedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }))}</span></div>
    ${title}${r.imported ? `<p class="muted exp-imp">${importedTxt(r)}</p>` : ''}
    <dl class="exp-facts"><div><dt>Disruption</dt><dd>${esc(stackTxt(r))}${paramTxt(r) ? `<small>${esc(paramTxt(r))}</small>` : ''}</dd></div><div><dt>Response</dt><dd>${esc(respTxt(r.cfg))}</dd></div>
    <div><dt>Disruption score</dt><dd>${nf(runScore(r))} <small>normal day ${nf(advCost(r.baseline, null))}; traffic seed ${r.seed}</small></dd></div>
    ${p ? `<div><dt>What the response changed</dt><dd>${signedN(p.delta)} <small>${pctChange(p.pctChange, p.pctStatus)}, on this one seed</small></dd></div>` : ''}
    ${e ? `<div><dt>Advisor for this disruption</dt><dd>${esc(DECISION_TITLE[r.advice.decision.recommend])}: ${esc(r.advice.response.label)} <small>${esc(e.verdict)}; median ${signedN(e.medianChange)}, ${e.improved} of ${e.n} evaluation seeds improved</small></dd></div>` : ''}</dl>
    <div class="row exp-act"><button class="btn sm pri" data-exp-open="${id}">Open in lab</button><button class="btn sm" data-exp-play="${id}">Play on map</button><button class="btn sm" data-exp-rename="${id}" aria-label="Rename ${nm}">Rename</button><button class="btn sm" data-exp-link="${id}" aria-label="Copy link to ${nm}">Copy link</button><button class="btn sm" data-run-export="${id}" aria-label="Export run record for ${nm} as JSON">Export</button><button class="btn sm dng" data-exp-del="${id}" aria-label="Delete ${nm}">Delete</button></div></li>`;
}
function renderExp() {
  const typing = EXP.rename && $('#expName'), typed = typing && { text: typing.value, from: typing.selectionStart, to: typing.selectionEnd }; // an analysis can finish, and redraw this list, while a name is being typed
  const el = $('#expMain'); if (!el) return; const airports = [...new Set(S.runs.map(r => r.focus))];
  if (EXP.filter !== 'all' && !airports.includes(EXP.filter)) EXP.filter = 'all';
  const shown = [...S.runs].reverse().filter(r => EXP.filter === 'all' || r.focus === EXP.filter), picked = S.runs.filter(r => EXP.pick.has(r.id));
  const warn = EXP.error ? `<p class="exp-compat no" role="alert">This browser is not letting AeroFlo ${EXP.error === 'read' ? 'read' : 'store'} saved experiments, so they last only until you close or refresh this page. Export the ones you want to keep.</p>` : EXP.unread.length ? `<p class="exp-compat care" role="note">${EXP.unread.length} saved item${EXP.unread.length === 1 ? '' : 's'} could not be read by this version. Nothing was deleted.</p>` : '';
  const head = `<h2>Saved experiments</h2><p class="muted exp-lead">Runs you saved, from any airport. They are stored only in this browser, so export them to back them up or move them.</p>${warn}`;
  if (!S.runs.length) { setHTML(el, `${head}<div class="exp-empty"><p>Nothing saved yet. Set up a disruption in the What-if lab and choose <b>Save experiment</b>, or save a tested response from Impact.</p><div class="row" style="justify-content:center"><button class="btn pri" data-exp-go="lab">Open the What-if lab</button><button class="btn" data-import>Import an experiment</button></div></div>`); return; }
  setHTML(el, `${head}<div class="row exp-tools"><label>Airport <select data-exp-filter aria-label="Show experiments at"><option value="all">All (${S.runs.length})</option>${airports.map(id => `<option value="${esc(id)}"${EXP.filter === id ? ' selected' : ''}>${esc(id)} (${S.runs.filter(r => r.focus === id).length})</option>`).join('')}</select></label><span class="sp"></span><button class="btn sm" data-import>Import…</button><button class="btn sm" data-export="json">Export all (JSON)</button><button class="btn sm" data-export="csv">Export all (CSV)</button><button class="btn sm dng" data-exp-clear>Delete all…</button></div>
  <ul class="exp-list">${shown.map(expCardHTML).join('')}</ul><h3 id="expCmpH" tabindex="-1">Compare${picked.length ? ` (${picked.length} ticked)` : ''}</h3>${expCompareHTML(picked)}`);
  if (EXP.rename) { const i = $('#expName'); if (i && i !== typing) { i.focus(); if (typed) { i.value = typed.text; i.setSelectionRange(typed.from, typed.to); } else i.select(); } }
  if (picked.length > 1) drawRunChart($('#expChart'), picked, EXP.chart);
}
const expFocus = (attr, id) => $$(`[${attr}]`).find(b => b.getAttribute(attr) === id)?.focus();
function confirmDelete(ids, title, text) {
  openModal(title, `<div class="box"><h2>${esc(title)}</h2><p class="note">${esc(text)} This cannot be undone.</p><div class="row exp-act"><button class="btn" data-close="1">Keep</button><button class="btn dng" id="expDelete">Delete</button></div></div>`);
  $('#expDelete').onclick = () => { S.runs = S.runs.filter(r => !ids.includes(r.id)); for (const id of ids) EXP.pick.delete(id); expStore(); closeModal(); if (S.view === 'exp') renderExp(); else renderLab(); toast(ids.length === 1 ? 'Experiment deleted' : `${ids.length} experiments deleted`); };
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-exp-open],[data-exp-play],[data-exp-rename],[data-exp-rename-cancel],[data-exp-link],[data-exp-del],[data-exp-clear],[data-exp-go],[data-exp-note-close],[data-exp-save],[data-exp-share]'); if (!t) return;
  const d = t.dataset, run = S.runs.find(r => r.id === (d.expLink || d.expDel));
  if (d.expOpen) openExperiment(d.expOpen, 'lab');
  else if (d.expPlay) openExperiment(d.expPlay, 'net');
  else if (d.expRename) { EXP.rename = d.expRename; renderExp(); }
  else if (t.hasAttribute('data-exp-rename-cancel')) { const id = EXP.rename; EXP.rename = null; renderExp(); expFocus('data-exp-rename', id); }
  else if (d.expLink) { if (run) copySetup(run.cfg, run.focus, run.nEval); }
  else if (d.expDel) { if (run) confirmDelete([run.id], 'Delete this experiment?', `"${run.name}" will be removed from this browser.`); }
  else if (t.hasAttribute('data-exp-clear')) confirmDelete(S.runs.map(r => r.id), `Delete all ${S.runs.length} saved experiments?`, 'Every saved experiment, at every airport, will be removed from this browser. Export them first if you may need them.');
  else if (d.expGo) setView(d.expGo);
  else if (t.hasAttribute('data-exp-note-close')) { EXP.note = null; renderLab(); }
  else { const a = advise(S.applied.stack); if (a.status !== 'done') return; const cfg = advCfg(a.stack, a.candidate ? a.candidate.on : []); // Impact: the disruption with the response that was tested
    if (t.hasAttribute('data-exp-save')) saveExperiment('', cfg); else copySetup(cfg, FOC); }
});
document.addEventListener('submit', e => { const id = e.target.dataset.expRenameForm; if (!id) return; e.preventDefault();
  const r = S.runs.find(x => x.id === id), v = $('#expName').value.trim(); if (r && v) { r.name = v.slice(0, 120); expStore(); toast('Renamed'); } EXP.rename = null; renderExp(); expFocus('data-exp-rename', id); });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.expPick) { t.checked ? EXP.pick.add(t.dataset.expPick) : EXP.pick.delete(t.dataset.expPick); renderExp(); expFocus('data-exp-pick', t.dataset.expPick); }
  else if (t.hasAttribute('data-exp-filter')) { EXP.filter = t.value; renderExp(); $('[data-exp-filter]').focus(); }
  else if (t.id === 'expM') { EXP.chart = t.value; renderExp(); $('#expM').focus(); }
});
$('#expMain').addEventListener('click', e => { const b = e.target.closest('[data-export],[data-run-export]'); if (b) b.dataset.runExport ? exportRuns('json', b.dataset.runExport) : exportRuns(b.dataset.export); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && EXP.rename && e.target.id === 'expName') { const id = EXP.rename; EXP.rename = null; renderExp(); expFocus('data-exp-rename', id); } });
