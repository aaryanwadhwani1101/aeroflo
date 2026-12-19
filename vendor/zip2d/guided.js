/* ---------- Guided experiment ----------
   Seven short steps from an empty model to a saved result. Steps 1 and 2 are a dialog; the rest sit at the top of the
   Impact card, next to the real result they talk about. ADV.first is the current step, or 0 when there is no guide. */
const GUIDED_STEPS = 7, GUIDED = { focus: null, sid: 'weather', from: null };
const GUIDED_PROBLEMS = ['weather', 'runway', 'comms_tower', 'feed', 'power', 'surface'];
const guidedWhere = n => `<span class="muted">Step ${n} of ${GUIDED_STEPS}</span>`;

function openGuided(focus) { GUIDED.focus = AIRFIELD[focus] ? focus : FOC; GUIDED.sid = 'weather'; guidedAirport(); }
function guidedAirport() {
  openModal('Guided experiment', `<div class="box guided">${guidedWhere(1)}<h2 tabindex="-1">Choose an airport</h2>
    <p>AeroFlo asks one question: when something goes wrong at an airport, does responding reduce delay? You will start a problem, see what the model tries, and check the result on new traffic. It takes about a minute.</p><p class="note">All flights are made up. These eight airports have real runway layouts, but their traffic and hourly rates are synthetic.</p>
    <div class="guided-grid" role="radiogroup" aria-label="Airport">${DETAILED_IDS.map(id => `<label><input type="radio" name="gAirport" value="${id}" ${id === GUIDED.focus ? 'checked' : ''}> <b>${id}</b> <small>${esc(AP[id].name)}</small></label>`).join('')}</div>
    <div class="row guided-act"><button class="btn" data-close="1">Exit guide</button><span class="sp"></span><button class="btn pri" data-guided="problem">Next: choose a problem</button></div></div>`);
  $('#modal h2').focus();
}
function guidedProblem() {
  openModal('Guided experiment', `<div class="box guided">${guidedWhere(2)}<h2 tabindex="-1">Choose a problem at ${GUIDED.focus}</h2>
    <p class="note">It starts with the default severity and timing. You can change both later in the What-if lab.</p>
    <div class="guided-grid" role="radiogroup" aria-label="Problem">${GUIDED_PROBLEMS.filter(id => SCEN[id]).map(id => `<label><input type="radio" name="gProblem" value="${id}" ${id === GUIDED.sid ? 'checked' : ''}> <b>${esc(SCEN[id].name)}</b></label>`).join('')}</div>
    <div class="row guided-act"><button class="btn" data-close="1">Exit guide</button><span class="sp"></span><button class="btn" data-guided="airport">Back</button><button class="btn pri" data-guided="start">Run it</button></div></div>`);
  $('#modal h2').focus();
}
function guidedStart() {
  closeModal(); if (GUIDED.focus !== FOC) setFocus(GUIDED.focus, true);
  const c = newCfg(); c.stack = [mkInst(GUIDED.sid)]; S.cfg = c;
  GUIDED.from = { normal: advCost(S.base.result, null), problem: advCost(runHeadless(cloneCfg(c), HORIZON, SEED).result, null) };
  ADV.first = 3; newSim(c); setView('alr'); refreshPanels(true); guidedGo(3);
}
/* Focus moves to the step's heading, so keyboard and screen-reader users follow along. */
function guidedGo(n) {
  ADV.first = n; if (n === 6) CMP.open = true; renderAdvPanels();
  const h = document.querySelector('#alrAdv .guided h4'); if (h) h.focus();
}
const GUIDED_READ = {
  improved: 'That is a consistent improvement in this model.',
  mixed: 'The days disagree, so this is not a dependable improvement.',
  worsened: 'It made things worse on unseen days. That is a real finding, and AeroFlo does not hide it.',
  none: 'The response made no meaningful difference.',
  insufficient: 'There is not enough evidence to say.' };
function guidedText(n, a) {
  const f = GUIDED.from, wait = '<p>AeroFlo is still testing. This takes a few seconds.</p>', c = a.candidate, e = a.evaluation, done = a.status === 'done';
  if (n === 3) { const add = f.problem - f.normal; return ['Understand the baseline', `<p>On a normal synthetic day, ${esc(FOC)} scores <b>${nf(f.normal)}</b> weighted flight-minutes of delay. With this problem and no response, it scores <b>${nf(f.problem)}</b>. That is the baseline a response has to beat.</p>${f.problem < ADV_SMALL_BASE ? `<p>This is a small baseline, so there is little delay to remove here. Don't expect a big improvement.</p>` : add < ADV_W.helpsMin ? '<p>The problem adds very little delay at this airport.</p>' : ''}`]; }
  if (n === 4) return ['Review the response', !done ? wait : `<p>AeroFlo tried ${optionsTxt(a)}. It then compared the best few on ${ADV_VAL_N} more days.</p><p><b>${a.decision.recommend === 'response' ? `It recommends ${esc(c.label)}.` : a.decision.recommend === 'unclear' ? `It has no clear recommendation. The candidate is ${esc(c.label)}.` : 'It prefers no response.'}</b> ${a.decision.recommend === 'response' ? '' : 'That is a normal outcome: doing something is not always better.'}</p>`];
  if (n === 5) return ['Check the evaluation', !done ? wait : !e ? '<p>No response came close enough to test, so there is no evaluation here.</p>' : `<p>On <b>${e.score.n}</b> traffic days that played no part in the choice, ${esc(c.label)} improved <b>${e.score.improved}</b>, worsened ${e.score.worsened} and left ${e.score.unchanged} about the same. The middle change was <b>${signedN(e.score.change.median)}</b>; a minus means less delay.</p><p>${GUIDED_READ[e.classification.key] || ''}</p>`];
  if (n === 6) return ['Compare airports', !done ? wait : '<p>Open <b>Compare across airports</b> below, choose a few and press Compare. It is not a ranking: each airport keeps its own synthetic traffic and rates.</p><p>You can skip this step.</p>'];
  return ['Save or share', '<p><b>Save experiment</b> keeps this in your browser, even if you switch airports. <b>Copy link</b> gives someone else the same setup.</p><p>This is a result about the model. In a <a href="/research#validation" target="_blank" rel="noopener">check against real departures</a>, its delays did not match, so it is not a forecast.</p><p>Next, open the What-if lab to change severity, timing and responses.</p>'];
}
function guidedHTML(a) {
  const n = ADV.first, [title, body] = guidedText(n, a), next = ['Next: the response', 'Next: the evaluation', 'Next: other airports', 'Next: save or share'][n - 3];
  const extra = n === 7 && a.status === 'done' ? '<button class="btn" data-exp-save>Save experiment</button><button class="btn" data-exp-share>Copy link</button>' : '';
  return `<div class="first-run-note guided" role="group" aria-label="Guided experiment">${guidedWhere(n)}<h4 tabindex="-1">${title}</h4><div>${body}</div>
    <div class="row guided-act"><button class="btn sm" data-guided="exit">${n === GUIDED_STEPS ? 'Finish' : 'Exit guide'}</button><span class="sp"></span>${extra}${n > 3 ? `<button class="btn sm" data-guided="${n - 1}">Back</button>` : ''}${next ? `<button class="btn sm pri" data-guided="${n + 1}">${next}</button>` : ''}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-guided]'); if (!t) return; const to = t.dataset.guided, picked = $('#modal input:checked');
  if (picked && picked.name === 'gAirport') GUIDED.focus = picked.value; else if (picked && picked.name === 'gProblem') GUIDED.sid = picked.value;
  if (to === 'problem') guidedProblem(); else if (to === 'airport') guidedAirport(); else if (to === 'start') guidedStart();
  else if (to === 'exit') { ADV.first = 0; renderAdvPanels(); } else guidedGo(+to);
});
