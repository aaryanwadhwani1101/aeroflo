/* ---------- Scenario library: presets and the Quick scenario panel ----------
   A preset is only a ready-made setup of the scenarios in data.js, with a question to explore. It goes through the same
   lab, simulation and advisor as any other setup, so there is one scenario system. */
const PRESETS = [
  { id: 'storm', name: 'Morning thunderstorm', stack: [['weather', { type: 'Thunderstorms', sev: 0.7 }, 30, 90]],
    shows: 'How delay builds while a storm cuts capacity, and how long it takes to clear after the storm ends.', then: 'Change the severity and see whether the advisor still makes the same choice.' },
  { id: 'long', name: 'Long, mild slowdown', stack: [['weather', { type: 'Low visibility / fog', sev: 0.4 }, 30, 240]],
    shows: 'Whether a smaller loss that lasts four hours costs more than a short, severe one.', then: 'Save it, then compare it with the morning thunderstorm.' },
  { id: 'double', name: 'Storm and a closed runway', stack: [['weather', { type: 'Thunderstorms', sev: 0.7 }, 30, 90], ['runway', {}, 60, 120]],
    shows: 'Whether two problems together cost more than each one alone.', then: 'Remove one of the two in the lab, save again and compare.' },
  { id: 'small', name: 'A small problem', stack: [['surface', { sev: 0.2 }, 60, 30]],
    shows: 'Whether doing nothing can be the best response when there is little delay to remove.', then: 'Notice that AeroFlo leaves out percentages when the baseline is small.' },
];
const presetStack = p => p.stack.map(([sid, over, start, dur]) => { const i = mkInst(sid, { start, dur }); Object.assign(i.p, over); return i; });
const paramList = inst => [['When', `${clock(inst.start)} to ${clock(inst.start + inst.dur)} (${dur(inst.dur)})`], ...(inst.restore ? [['Recovery', dur(inst.restore)]] : []),
  ...(SCEN[inst.sid].params || []).map(q => [q.label, q.type === 'select' ? inst.p[q.key] : `${Math.round(inst.p[q.key] * 100)}%`])];
const setupHTML = stack => stack.map(i => `${stack.length > 1 ? `<h4>${esc(SCEN[i.sid].name)}</h4>` : ''}<dl class="lib-set">${paramList(i).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`).join('');
const worksAt = s => otherRwy(s) ? '' : `<p class="lib-at">Works at all ${DETAILED_IDS.length} detailed airports${s.id === 'runway' ? `, with each one's own runways` : s.id === 'surface' ? `, with each one's own taxiways` : ''}.</p>`;

/* ---- the panel on the map ---- */
const QUICK = { pick: null };
function quickChoice() {
  const [kind, id] = (QUICK.pick || '').split(':');
  if (kind === 'p') { const p = PRESETS.find(x => x.id === id); return p && { name: p.name, text: `<b>What it shows.</b> ${p.shows} <b>Then try:</b> ${p.then}`, stack: presetStack(p), preset: p.id }; }
  const s = kind === 's' && SCEN[id]; return s ? { name: s.name, text: `${esc(s.blurb || '')}${otherRwy(s)}`, stack: [mkInst(id)] } : null;
}
function renderQuick() {
  const el = $('#netR'), run = S.applied.stack, c = quickChoice(), opt = (v, name) => `<label class="q-opt"><input type="radio" name="quick" value="${v}"${QUICK.pick === v ? ' checked' : ''}><span>${esc(name)}</span></label>`;
  const add = c && run.length && c.stack.every(x => !run.some(r => r.sid === x.sid)) && run.length + c.stack.length <= 8;
  setHTML(el, `${popHead('Quick scenario', 'netR')}
  ${run.length ? `<div class="q-run"><p>Running at ${FOC}: <b>${esc(run.map(s => SCEN[s.sid]?.name || s.sid).join(' + '))}</b></p><div class="row"><button type="button" class="btn sm" data-quick-do="lab">Open in What-if lab</button><button type="button" class="btn sm" data-quick-do="clear">Clear scenario</button></div></div>` : ''}
  <fieldset><legend>Start with an experiment</legend>${PRESETS.map(p => opt('p:' + p.id, p.name)).join('')}</fieldset>
  <fieldset><legend>Or pick one problem</legend>${Object.values(SCEN).map(s => opt('s:' + s.id, s.name)).join('')}</fieldset>
  <div class="q-pick" aria-live="polite">${c ? `<h3>${esc(c.name)}</h3><p>${c.text}</p>${setupHTML(c.stack)}
  <div class="row q-act"><button type="button" class="btn pri" data-quick-do="load">Load at ${FOC}</button>${add ? '<button type="button" class="btn" data-quick-do="add">Add to what is running</button>' : ''}<button type="button" class="btn" data-quick-do="edit">Customize first</button></div>
  ${run.length ? `<p class="muted">Loading replaces the scenario that is running.</p>` : ''}` : `<p class="muted">Pick one to see its settings. Everything is simulated, with made-up traffic.</p>`}</div>`);
}
function quickDo(what) {
  const c = quickChoice(), cfg = newCfg(); cfg.mit = defMit();
  if (what === 'clear') { S.cfg = cfg; newSim(cfg); toast('Scenario cleared. Back to the normal synthetic day.'); renderQuick(); refreshPanels(true); return; }
  if (what === 'lab') { S.cfg = { ...cloneCfg(S.applied), mit: { ...defMit(), ...cloneCfg(S.applied).mit } }; netPop(null); setView('lab'); return; }
  if (!c) return;
  cfg.stack = what === 'add' ? [...cloneCfg(S.applied).stack, ...c.stack] : c.stack; if (what === 'add') cfg.mit = { ...cfg.mit, ...cloneCfg(S.applied).mit };
  cfg._preset = what === 'add' ? null : c.preset || null; S.cfg = cfg;
  netPop(null);
  if (what === 'edit') { setView('lab'); return; }
  newSim(cfg); refreshPanels(true); $('#nbScen').focus();
  toast(`${what === 'add' ? 'Added' : 'Loaded'} at ${FOC}: ${c.name}. It starts at ${clock(Math.min(...c.stack.map(s => s.start)))}.`);
}
$('#netR').addEventListener('change', e => { if (e.target.name !== 'quick') return; QUICK.pick = e.target.value; renderQuick(); $(`#netR input[value="${CSS.escape(QUICK.pick)}"]`)?.focus(); $('#netR .q-pick').scrollIntoView({ block: 'nearest' }); });
$('#netR').addEventListener('click', e => { const b = e.target.closest('[data-quick-do]'); if (b) quickDo(b.dataset.quickDo); });

/* ---- the same presets in the lab ---- */
const presetsHTML = () => `<details class="more lib-presets"${S.cfg.stack.length ? '' : ' open'}><summary>Start with a ready-made experiment</summary><div class="list">${PRESETS.map(p => `<div class="card"><h4>${p.name}</h4><p class="muted">${p.shows}</p><button class="btn sm" data-preset="${p.id}" aria-label="Use ${p.name}">Use this</button></div>`).join('')}</div></details>`;
const presetNote = () => { const p = PRESETS.find(x => x.id === S.cfg._preset); return p && S.cfg.stack.length ? `<p class="note lib-note"><b>${p.name}.</b> ${p.shows} <b>Then try:</b> ${p.then}</p>` : ''; };
function usePreset(id) { const p = PRESETS.find(x => x.id === id); if (!p) return; S.cfg.stack = presetStack(p); S.cfg.mit = defMit(); S.cfg._preset = id; renderLab(); toast(`${p.name} is ready. Change anything in step 2, then run it.`); }
