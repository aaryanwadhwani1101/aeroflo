/* ---------- Importing experiments ----------
   Reads the files AeroFlo exports (run records, one or a list) and the text from the lab's Copy setup button.
   A file can come from anyone, so every value is checked, nothing is applied before the preview is confirmed, and the
   results in the file are never trusted: each experiment is run again here and compared with what the file says. */
const IMPORT_MAX_MB = 10;
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), shortTxt = (v, n = 120) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);

/* One built-in scenario with its settings, checked against what the scenario allows at the current focus airport.
   Links and files share this. `say` collects what was filled in; a link passes none and is refused instead. */
function checkInst(sid, p, start, dur, restore, say) {
  const s = typeof sid === 'string' && Object.hasOwn(SCEN, sid) ? SCEN[sid] : null; if (!s || s.custom) return { error: `"${shortTxt(sid, 40)}" is not a scenario in this version` };
  if (!intIn(start, 0, 340)) return { error: `${s.name}: the start must be a whole number of minutes from 0 to 340` };
  if (!intIn(dur, 5, 300)) return { error: `${s.name}: the duration must be a whole number of minutes from 5 to 300` };
  if (!intIn(restore, 0, 240)) return { error: `${s.name}: the recovery time must be a whole number of minutes from 0 to 240` };
  if (!isObj(p)) { if (!say) return { error: `${s.name}: no settings` }; p = {}; }
  const inst = mkInst(sid, { start, dur, restore });
  for (const q of s.params || []) {
    const v = SCOPE_ALIAS[p[q.key]] || p[q.key]; // older files use "NY metro" / "Northeast"
    if (v == null) { if (say) say.push(`${s.name}: ${q.label.toLowerCase()} is missing, so the default (${q.type === 'select' ? inst.p[q.key] : `${Math.round(inst.p[q.key] * 100)}%`}) is used.`); continue; }
    if (q.type === 'select' ? !q.options.includes(v) : typeof v !== 'number' || !(v >= q.min && v <= q.max)) return { error: `${s.name}: "${shortTxt(v, 40)}" is not a valid ${q.label.toLowerCase()} at ${FOC}` };
    inst.p[q.key] = v;
  }
  return { inst };
}
/* The effects of a custom problem. Returns a clean copy, or null when anything is not understood. */
function checkEvents(list) {
  if (!Array.isArray(list) || !list.length || list.length > 60) return null;
  const out = [], share = v => typeof v === 'number' && v >= 0.05 && v <= 1;
  for (const e of list) {
    if (!isObj(e)) return null; const o = { k: e.k };
    if (e.k === 'src') { if (!FACILITIES.some(f => f.id === e.fac) || !SRCS.includes(e.src) || !['lost', 'degraded'].includes(e.st)) return null; Object.assign(o, { fac: e.fac, src: e.src, st: e.st }); }
    else if (e.k === 'wx') { if (!AP[e.ap] || !Object.hasOwn(WX_LOSS, e.type) || !share(e.sev)) return null; Object.assign(o, { ap: e.ap, type: e.type, sev: e.sev }); }
    else if (e.k === 'rwy') { if (!AIRFIELD[e.ap] || !Object.hasOwn(AIRFIELD[e.ap].rwy, e.rwy)) return null; Object.assign(o, { ap: e.ap, rwy: e.rwy }); }
    else if (e.k === 'cap') { if (!AP[e.ap] || !share(e.m)) return null; Object.assign(o, { ap: e.ap, m: e.m }); }
    else if (e.k === 'taxi') { if (typeof e.id !== 'string' || !DETAILED_IDS.some(id => AIRFIELD[id].twys.some(t => t.id === e.id))) return null; o.id = e.id; }
    else return null;
    for (const k of ['at', 'len']) if (e[k] != null) { if (!intIn(e[k], 0, 360)) return null; o[k] = e[k]; }
    out.push(o);
  }
  return out;
}
/* Run something as if another airport were in focus, then put everything back. The map is never drawn in between. */
function atAirport(id, fn) { const here = FOC, base = S.base; try { if (id !== FOC) applyAirfield(id); return fn(); } finally { if (FOC !== here) applyAirfield(here); S.base = base; } }

/* ---- reading a file ---- */
function readImport(text) {
  if (text.length > IMPORT_MAX_MB * 1048576) return { error: `This file is larger than ${IMPORT_MAX_MB} MB. AeroFlo exports are smaller.` };
  let d; try { d = JSON.parse(text); } catch (e) { return { error: 'This is not a complete JSON file. Choose a .json file exported by AeroFlo. CSV exports cannot be imported, because they leave out some settings.' }; }
  const list = Array.isArray(d) ? d : [d];
  if (!list.length) return { error: 'This file is empty.' };
  if (list.every(x => isObj(x) && Array.isArray(x.staticEvents))) return { error: 'This file holds custom problems, not experiments. Use "Import / export custom problems" in the What-if lab.' };
  if (list.length > EXP_MAX) return { error: `This file has ${list.length} experiments. AeroFlo keeps at most ${EXP_MAX}.` };
  return { items: list.map(readRecord) };
}
function readRecord(r, i) {
  const item = { name: `Experiment ${i + 1}`, focus: null, cfg: null, warn: [], error: '', was: null, defs: {} }, stop = msg => { item.error = msg; return item; };
  if (!isObj(r)) return stop('This entry is not an experiment.');
  const copied = Array.isArray(r.stack) && !r.schema; // the lab's Copy setup text: a setup only
  if (!copied && !/^aeroflo\.run-record\/\d+$/.test(r.schema || '')) return stop(r.schema ? `"${shortTxt(r.schema, 60)}" is a file type this version does not know.` : 'This is not an AeroFlo experiment: it has no "schema" field.');
  if (!copied && +r.schema.split('/')[1] > +RECORD_SCHEMA.split('/')[1]) return stop('This file was made by a newer version of AeroFlo. Refresh the page and try again.');
  item.name = shortTxt(isObj(r.run) ? r.run.name : '') || (copied ? 'Copied setup' : item.name);
  const focus = copied ? FOC : r.focusAirport;
  if (!focus) return stop('The focus airport is missing.');
  if (!Object.hasOwn(AIRFIELD, focus)) return stop(`${shortTxt(focus, 20)} has no detailed model here. Detailed airports: ${DETAILED_IDS.join(', ')}.`);
  item.focus = focus; if (copied) item.warn.push(`A copied setup does not name an airport, so ${FOC} is used.`);
  item.seed = r.seed ?? null; item.model = isObj(r.model) && r.model.version ? shortTxt(r.model.version, 20) : null; item.profile = isObj(r.airportProfile) && r.airportProfile.profileVersion ? shortTxt(r.airportProfile.profileVersion, 20) : null;
  if (!copied) {
    if (item.seed == null) item.warn.push(`The traffic seed is missing. This app uses seed ${SEED}.`); else if (item.seed !== SEED) item.warn.push(`It was run on traffic seed ${shortTxt(item.seed, 20)}. This app always shows seed ${SEED}, so the result will differ.`);
    if (!item.model) item.warn.push(`The model version is missing. This app runs ${MODEL.version}.`); else if (item.model !== MODEL.version) item.warn.push(`It was made with model ${item.model}. This app runs ${MODEL.version}, so the result can differ.`);
    if (item.profile && item.profile !== PROFILE_VERSION) item.warn.push(`It used airport profiles ${item.profile}. This app has ${PROFILE_VERSION}, so the result can differ.`);
  }
  const scen = copied ? r.stack.map(s => isObj(s) ? { id: s.sid, startMin: s.start, durationMin: s.dur, recoveryMin: s.restore, params: s.p } : s) : r.scenarios;
  if (!Array.isArray(scen)) return stop('The list of scenarios is missing.');
  if (scen.length > 8) return stop('It has more than 8 scenarios at once, which the lab does not support.');
  const resp = copied ? MITS.filter(m => isObj(r.mit) && isObj(r.mit[m.key]) && r.mit[m.key].on).map(m => ({ key: m.key, on: true, startsMinAfterProblem: r.mit[m.key].at, durationMin: r.mit[m.key].dur })) : r.responses;
  if (resp == null) item.warn.push('It does not list responses, so none are switched on.'); else if (!Array.isArray(resp)) return stop('The list of responses cannot be read.');
  const cfg = newCfg(); cfg.mit = defMit();
  return atAirport(focus, () => { // runway and taxiway names depend on the airport
    for (const s of scen) {
      if (!isObj(s)) return stop('One of its scenarios cannot be read.');
      const restore = s.recoveryMin ?? 0;
      if (isObj(s.definition)) { // a custom or AI-proposed problem travels with its definition
        const ev = checkEvents(s.definition.staticEvents), name = shortTxt(s.name) || 'Custom scenario';
        if (!ev || !intIn(s.startMin, 0, 340) || !intIn(s.durationMin, 1, 360) || !intIn(restore, 0, 240)) return stop(`The custom problem "${name}" has settings this version does not understand.`);
        const sid = /^[a-z0-9_]{1,40}$/i.test(s.id || '') && !(SCEN[s.id] && !SCEN[s.id].custom) ? s.id : customId();
        item.defs[sid] = { name, cat: isObj(s.aiProposal) ? 'AI proposal' : 'Custom', blurb: shortTxt(s.definition.blurb, 400), start: s.startMin, dur: s.durationMin, restore, staticEvents: ev, ...(isObj(s.aiProposal) && JSON.stringify(s.aiProposal).length < 6000 ? { ai: { ...s.aiProposal } } : {}) };
        cfg.stack.push({ uid: S.uid++, sid, p: {}, start: s.startMin, dur: s.durationMin, restore }); continue;
      }
      const c = checkInst(s.id, s.params, s.startMin, s.durationMin, restore, item.warn); if (c.error) return stop(`${c.error}.`); cfg.stack.push(c.inst);
    }
    for (const x of resp || []) {
      if (!isObj(x) || !x.on) continue; const m = MITS.find(y => y.key === x.key);
      if (!m) return stop(`"${shortTxt(x.name || x.key, 60)}" is not a response in this version.`);
      const at = x.startsMinAfterProblem ?? 10, dur = x.durationMin ?? 40;
      if (!intIn(at, 0, 300) || !intIn(dur, 5, 240)) return stop(`${m.name}: its timing is outside the allowed range.`);
      if (x.startsMinAfterProblem == null) item.warn.push(`${m.name}: the start is missing, so 10 minutes after the problem is used.`);
      cfg.mit[m.key] = { on: true, at, dur };
    }
    if (!copied && isObj(r.metrics) && isObj(r.score)) item.was = { metrics: r.metrics, score: r.score };
    const ev = isObj(r.evaluationDesign) && isObj(r.evaluationDesign.seeds) && r.evaluationDesign.seeds.evaluation, n = Array.isArray(ev) ? ev.length : 0; item.nEval = ADV_EVAL_OPTIONS.includes(n) ? n : ADV_EVAL_DEFAULT;
    item.cfg = cfg; return item;
  });
}

/* ---- saving it ---- */
function customFor(sid, d) { // reuse the same custom problem, or add it under a free id
  const cur = SCEN[sid]; if (cur && JSON.stringify(cur.staticEvents) === JSON.stringify(d.staticEvents)) return sid;
  if (cur) sid = customId(); reg({ id: sid, params: [], custom: true, ...JSON.parse(JSON.stringify(d)) }); return sid;
}
/* Runs the setup here and saves it as a new experiment. `imported.same`: true or false, or null with nothing to compare. */
function importRun(item) {
  return atAirport(item.focus, () => {
    setBaseline(); const cfg = cloneCfg(item.cfg); for (const s of cfg.stack) if (item.defs[s.sid]) s.sid = customFor(s.sid, item.defs[s.sid]);
    const run = addRun(item.name, cfg, false); if (!run) return null; run.nEval = item.nEval;
    const now = runRecord(run), flat = o => Object.entries(o || {}).flatMap(([k, v]) => isObj(v) ? flat(v).map(([a, b]) => [k + '.' + a, b]) : [[k, v]]), old = item.was && Object.fromEntries(flat(item.was));
    const both = old ? flat({ metrics: now.metrics, score: now.score }).filter(([k]) => old[k] !== undefined) : []; // only numbers the file really has
    run.imported = { seed: item.seed, model: item.model, same: both.length ? both.every(([k, v]) => old[k] === v) : null };
    return run;
  });
}
const importedTxt = r => !r.imported ? '' : r.imported.same === true ? 'Imported. Running it here gave exactly the numbers in the file.' : r.imported.same === false ? 'Imported. Running it here gave different numbers from the file, so the values shown are the new ones.' : 'Imported as a setup. The file had no results to compare with.';

/* ---- the dialog ---- */
const IMPORTER = { items: [] };
function openImport() {
  IMPORTER.items = [];
  openModal('Import an experiment', `<div class="box"><div class="row sb"><h2>Import an experiment</h2><button class="btn sm" data-close="1">Close</button></div>
  <p class="note">Choose a JSON file exported by AeroFlo. You see what is in it before anything is added. Your saved experiments stay as they are.</p>
  <label class="imp-file">JSON file <input type="file" id="impFile" accept=".json,application/json"></label>
  <details class="more"><summary>Or paste the text</summary><textarea id="impText" aria-label="Experiment JSON"></textarea><button class="btn sm" id="impRead">Read this text</button></details>
  <div id="impOut" aria-live="polite"></div></div>`);
}
function importPreview(text) {
  const out = $('#impOut'), r = readImport(text); IMPORTER.items = r.items || [];
  if (r.error) { out.innerHTML = `<p class="exp-compat no" role="alert"><b>This file can't be imported.</b> ${esc(r.error)}</p>`; return; }
  const good = r.items.filter(x => !x.error), room = EXP_MAX - S.runs.length;
  out.innerHTML = `<h3>Preview: ${r.items.length} experiment${r.items.length === 1 ? '' : 's'}</h3><ul class="exp-list">${r.items.map(x => `<li class="card imp-item"><h4>${esc(x.name)}</h4>${x.error ? `<p class="exp-compat no"><b>Can't be imported.</b> ${esc(x.error)}</p>` : `
  <dl class="exp-facts"><div><dt>Airport</dt><dd>${esc(x.focus)} <small>${esc(AIRPORT_PROFILES[x.focus].name)}</small></dd></div><div><dt>Traffic seed</dt><dd>${x.seed == null ? 'not given' : esc(x.seed)}</dd></div><div><dt>Model</dt><dd>${x.model ? esc(x.model) : 'not given'}</dd></div>
  <div><dt>Responses</dt><dd>${esc(MITS.filter(m => x.cfg.mit[m.key].on).map(m => `${m.name}, ${x.cfg.mit[m.key].at} min after the problem${m.extra ? `, for ${x.cfg.mit[m.key].dur} min` : ''}`).join('; ') || 'none')}</dd></div></dl>
  ${x.cfg.stack.length ? x.cfg.stack.map(i => x.defs[i.sid] ? `<h5>${esc(x.defs[i.sid].name)}</h5><p class="muted">${esc(x.defs[i.sid].cat)} problem with ${x.defs[i.sid].staticEvents.length} effect${x.defs[i.sid].staticEvents.length === 1 ? '' : 's'}, ${clock(i.start)} to ${clock(i.start + i.dur)}.</p>` : `<h5>${esc(SCEN[i.sid].name)}</h5>${atAirport(x.focus, () => setupHTML([i]))}`).join('') : '<p class="muted">Normal day, no scenario.</p>'}
  ${x.warn.length ? `<ul class="exp-compat care">${x.warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}`}</li>`).join('')}</ul>
  ${good.length > room ? `<p class="exp-compat no">You have room for ${room} more. Delete or export some saved experiments first.</p>` : good.length ? `<div class="row exp-act"><button class="btn pri" id="impGo">Import ${good.length === 1 ? 'this experiment' : `${good.length} experiments`}</button>${good.length === 1 ? '<button class="btn" id="impOpen">Import and open in lab</button>' : ''}<button class="btn" data-close="1">Cancel</button></div>` : ''}`;
}
function importGo(open) {
  const runs = IMPORTER.items.filter(x => !x.error).map(importRun).filter(Boolean); IMPORTER.items = []; if (!runs.length) return;
  expStore(); closeModal(); const off = runs.filter(r => r.imported.same === false).length;
  if (open) openExperiment(runs[0].id, 'lab'); else { EXP.filter = 'all'; if (S.view === 'exp') renderExp(); else setView('exp'); }
  toast(`Imported ${runs.length} experiment${runs.length === 1 ? '' : 's'}. ${off ? `${off} gave different numbers here than in the file; see the card.` : runs.some(r => r.imported.same) ? 'The numbers match the file.' : ''}${EXP.error ? ' This browser is not storing data, so they last only for this visit.' : ''}`);
}
$('#modal').addEventListener('change', async e => { if (e.target.id !== 'impFile' || !e.target.files[0]) return; const f = e.target.files[0]; if (f.size > IMPORT_MAX_MB * 1048576) { importPreview(' '.repeat(IMPORT_MAX_MB * 1048576 + 1)); return; } try { importPreview(await f.text()); } catch (err) { importPreview(''); } });
$('#modal').addEventListener('click', e => { if (e.target.id === 'impRead') importPreview($('#impText').value); else if (e.target.id === 'impGo' || e.target.id === 'impOpen') importGo(e.target.id === 'impOpen'); });
document.addEventListener('click', e => { if (e.target.closest('[data-import]')) openImport(); });
