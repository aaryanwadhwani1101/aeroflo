/* ---------- Airport overview and network impact ----------
   The panel beside the map (#netCard) and the detailed table in Impact (#alrNet).
   Every number is read from the running simulation. "Normal day" is the same airport, traffic seed and minute with no
   scenario, so a difference comes from the scenario and the responses, not from different traffic. */
const OV = { open: innerWidth > 820, want: null };
try { OV.want = localStorage.getItem('aeroflo.overview'); } catch (e) { }
if (OV.want && OV.open) OV.open = OV.want === 'open'; // the remembered choice is for wide screens; on narrow ones it always starts folded

/* ---- the normal day, minute by minute, for every airport. Worked out once per focus airport. ---- */
const NORMAL = { focus: null, rows: null };
const hourOf = A => { let arr = 0, dep = 0; for (const e of A.ev) e.k === 'arr' ? arr++ : dep++; return { arr, dep }; };
const airportNow = (sim, id) => { const A = sim.A[id]; return { ...hourOf(A), q: A.q.length, h: A.h.length, delay: A.delay60, cap: A.arrM * 100 }; };
function normalDay(t) {
  if (NORMAL.focus !== FOC) {
    const sim = new Sim(newCfg(), { seed: SEED }), rows = [];
    const keep = () => { rows[sim.t] = { at: Object.fromEntries(sim.ids.map(id => [id, airportNow(sim, id)])), rip: Object.fromEntries(Object.entries(sim.ripple()).map(([id, r]) => [id, r.sum])), net: netDelay(sim) }; };
    keep(); while (sim.t < HORIZON) { sim.step(); keep(); } // a new simulation is already warmed up, at minute 0
    NORMAL.focus = FOC; NORMAL.rows = rows;
  }
  return NORMAL.rows[clamp(Math.round(t), 0, HORIZON)];
}
const netDelay = sim => sim.gev.length ? sim.gev.reduce((s, e) => s + e.v, 0) / sim.gev.length : 0;

/* ---- downstream effects ----
   Delay carried to another airport by aircraft that were late at the focus airport, beyond what the normal day carries. */
const IMPACT_MIN = 5; // extra delay-minutes at an airport before it is listed
function networkImpact(sim) {
  const day = normalDay(sim.t), list = [];
  for (const [id, r] of Object.entries(sim.ripple())) {
    const extra = r.sum - (day.rip[id] || 0); if (extra < IMPACT_MIN) continue;
    list.push({ id, extra, hop: r.hop, late: r.n, inbound: r.inb, delay: sim.A[id].delay60, normal: day.at[id].delay });
  }
  list.sort((a, b) => b.extra - a.extra);
  return { list, total: list.reduce((s, x) => s + x.extra, 0), net: netDelay(sim), netNormal: day.net };
}
const scenEnd = s => s.start + s.dur + (s.restore || 0);
function impactWhy(sim) { // in words, when nothing is measurable
  const st = S.applied.stack, first = Math.min(...st.map(s => s.start)), last = Math.max(...st.map(scenEnd));
  return sim.t < first ? `The scenario starts at ${clock(first)}. Nothing has reached other airports yet.`
    : sim.t <= last + 60 ? `No measurable effect at other airports so far. Delay spreads only when an aircraft leaves ${FOC} late and cannot catch up at its next stop.`
    : `No measurable effect at other airports now. Either ${FOC} absorbed the problem, or the late aircraft have caught up.`;
}
const min1 = v => `${f1(v)} min`;
/* A difference in words and an arrow, never by color alone. */
function vsNormal(now, normal, unit = '', digits = 0) {
  const d = digits ? Math.round((now - normal) * 10) / 10 : Math.round(now) - Math.round(normal);
  return d === 0 ? 'same as normal' : `${d > 0 ? '▲' : '▼'} ${digits ? f1(Math.abs(d)) : Math.abs(d)}${unit} ${d > 0 ? 'above' : 'below'} normal`;
}

function scenarioLine(sim) {
  const st = S.applied.stack; if (!st.length) return '<p class="ov-scen"><b>No scenario.</b> This is the normal synthetic day.</p>';
  return `<ul class="ov-scen">${st.map(s => { const end = s.start + s.dur, t = sim.t; return `<li><b>${esc(SCEN[s.sid]?.name || s.sid)}</b> <span class="muted">${t < s.start ? `starts ${clock(s.start)}` : t < end ? `active until ${clock(end)}` : t < scenEnd(s) ? `recovering until ${clock(scenEnd(s))}` : `ended ${clock(scenEnd(s))}`}</span></li>`; }).join('')}${onKeys(S.applied).map(m => `<li class="muted">Response: ${esc(m.name)}</li>`).join('')}</ul>`;
}
function impactSummary(sim) {
  if (!S.applied.stack.length) return '';
  const n = networkImpact(sim), top = n.list.slice(0, 3);
  return `<section class="ov-net" aria-label="Network impact"><h3>Network impact ${tag('ESTIMATED')}</h3>
  ${n.list.length ? `<p><b>${n.list.length}</b> other airport${n.list.length === 1 ? ' is' : 's are'} picking up delay from ${FOC}: <b>${f0(n.total)}</b> extra delay-minutes.</p>
  <ul class="ov-top">${top.map(x => `<li><b>${x.id}</b><span>+${f0(x.extra)} delay-min</span><small class="muted">${[x.inbound && `${x.inbound} late aircraft on the way`, x.late && `${x.late} late departure${x.late === 1 ? '' : 's'}`].filter(Boolean).join(', ')}</small></li>`).join('')}</ul>` : `<p>${impactWhy(sim)}</p>`}
  <p class="muted">All airports together: average departure delay ${min1(n.net)}, ${vsNormal(n.net, n.netNormal, ' min', 1)}.</p>
  <button type="button" class="btn sm" data-ov="impact">See every airport in Impact</button></section>`;
}
function renderOverview(sim) {
  if (PREVIEW_MODE) return;
  const el = $('#netCard'), a = AP[S.sel], id = a.id, foc = id === FOC, v = airportNow(sim, id), n = normalDay(sim.t).at[id], A = sim.A[id], st = S.applied.stack.length;
  el.classList.toggle('closed', !OV.open); document.body.classList.toggle('ov-open', OV.open);
  const head = `<button type="button" class="ov-head" data-ov="toggle" aria-expanded="${OV.open}" aria-label="Airport overview: ${esc(a.name)}. ${OV.open ? 'Hide' : 'Show'} details"><b>${id}</b><span class="ov-sum">${OV.open ? 'Airport overview' : `delay ${min1(v.delay)} · queue ${v.q}`}</span><span class="ov-arrow" aria-hidden="true">${OV.open ? '▾' : '▸'}</span></button>`;
  if (!OV.open) { setHTML(el, head); return; }
  const cell = (label, value, unit, sub) => `<div><label>${label}</label><b>${value}</b> <small>${unit}</small><small class="ov-sub">${sub}</small></div>`, cmp = (k, unit, digits) => vsNormal(v[k], n[k], unit, digits);
  const kind = foc ? `<b>Detailed model.</b> Real runway layout; traffic and rates are synthetic.`
    : a.detailed ? `<b>Detailed airport, not in focus.</b> Runways, surface view and scenarios run at the focus airport, ${FOC}. <button type="button" class="btn sm" data-focus="${id}">Make ${id} the focus airport</button>`
    : `<b>Network-only airport.</b> The model gives it one synthetic hourly rate, so queue, holding and delay are available. It has no runways, surface view or scenarios of its own.`;
  setHTML(el, `${head}<div class="ov-body"><h2>${esc(a.name)}</h2><p class="ov-time"><b class="mono">${clock(sim.t)}</b> <span class="muted">model time</span></p>
  ${foc ? scenarioLine(sim) : ''}
  <div class="kv">${cell('Arrivals', v.arr, 'last hour', cmp('arr'))}${cell('Departures', v.dep, 'last hour', cmp('dep'))}${cell('Departure queue', v.q, 'aircraft', cmp('q'))}${cell('Airborne holding', v.h, 'aircraft', cmp('h'))}${cell('Average delay', f1(v.delay), 'min, last hour', cmp('delay', ' min', 1))}${cell('Capacity', f0(v.cap), '% of normal', `${f0(A.aar * A.arrM)} arrivals, ${f0(A.adr * A.depM)} departures an hour`)}</div>
  <p class="ov-note">${tag('ESTIMATED')} Modeled for ${id} only. "Normal" is the same minute with no scenario.</p>
  ${foc ? impactSummary(sim) : st ? `<p class="ov-note">${(x => x ? `Delay from ${FOC}: <b>+${f0(x.extra)}</b> delay-minutes here, beyond the normal day.` : `No measurable delay from ${FOC} here right now.`)(networkImpact(sim).list.find(x => x.id === id))}</p>` : ''}
  ${airportFacilityChips(id)}${wxLine(id)}<p class="ov-note">${kind}</p></div>`);
}
/* Opening or folding the panel keeps the whole country in view if it was in view before. */
function showOverview(open, remember) {
  const fitted = Math.abs(cam.s - usScale()) < 0.01 * cam.s; OV.open = open;
  if (remember && innerWidth > 820) try { localStorage.setItem('aeroflo.overview', open ? 'open' : 'folded'); } catch (e) { }
  renderOverview(S.sim); if (fitted) fitUS();
}
$('#netCard').addEventListener('click', e => {
  const b = e.target.closest('[data-ov]'); if (!b) return;
  if (b.dataset.ov === 'toggle') { showOverview(!OV.open, true); $('#netCard .ov-head').focus(); }
  else { setView('alr'); const d = $('#alrNet details'); if (d) { d.open = true; d.querySelector('summary').focus(); } }
});

/* ---- Impact: every affected airport ---- */
function renderImpactNet(sim) {
  const el = $('#alrNet'); el.hidden = !S.applied.stack.length; if (el.hidden) return;
  const n = networkImpact(sim), P = Object.entries(sectorPressure(sim)).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0.05).slice(0, 4);
  if (!el._built) { el.innerHTML = '<details class="more"><summary></summary><div class="ov-detail" tabindex="0" role="region" aria-label="Airports affected"></div></details>'; el._built = true; }
  setHTML($('summary', el), n.list.length ? `Network impact at ${clock(sim.t)}: ${n.list.length} other airport${n.list.length === 1 ? '' : 's'}, ${f0(n.total)} extra delay-minutes` : `Network impact at ${clock(sim.t)}: no measurable effect at other airports`);
  if (!$('details', el).open) return;
  setHTML($('.ov-detail', el), `<p class="note">${tag('ESTIMATED')} Delay carried to other airports by aircraft that ran late at ${FOC}, beyond the normal synthetic day. It covers the last two hours and late aircraft still in the air. ${FOC}'s own delay is not included.</p>
  ${n.list.length ? `<table class="adv-table cards"><caption class="sr-only">Other airports affected by ${FOC}</caption><thead><tr>${['Airport', 'Extra delay from ' + FOC, 'Late departures', 'Late aircraft on the way', 'Average delay now', 'Compared with normal', 'Steps from ' + FOC].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${n.list.map(x => `<tr><th scope="row">${x.id} <small class="muted">${esc(AP[x.id].name)}</small></th><td data-label="Extra delay from ${FOC}">${f0(x.extra)} min</td><td data-label="Late departures">${x.late}</td><td data-label="Late aircraft on the way">${x.inbound}</td><td data-label="Average delay now">${min1(x.delay)}</td><td data-label="Compared with normal">${vsNormal(x.delay, x.normal, ' min', 1)}</td><td data-label="Steps from ${FOC}">${x.hop}</td></tr>`).join('')}</tbody></table>` : `<p>${impactWhy(sim)}</p>`}
  <p>All airports together: average departure delay ${min1(n.net)}, ${vsNormal(n.net, n.netNormal, ' min', 1)}.</p>
  ${P.length ? `<p class="muted">Busiest control-center areas: ${P.map(([id, p]) => `${id} ${CTR[id].name.replace(' Center', '')} (${f0(p * 100)}%)`).join(', ')}.</p>` : ''}`);
}
