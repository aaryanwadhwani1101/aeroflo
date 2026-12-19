'use strict';
/* ============================================================
   AIRSPACE — UI core: state, loop, map + airport surface renderers, timeline
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const HORIZON = 360, SEED = 11, VIEWS = ['net', 'sfc', 'lab', 'exp', 'deg', 'alr'];
const PREVIEW_MODE = new URLSearchParams(location.search).get('preview') === '1';
if (PREVIEW_MODE) document.body.classList.add('preview-mode');
/* Inside the AeroFlo portal the sidebar owns navigation and status, so the
   simulator hides its own top bar and reports state changes to the parent. */
const EMBEDDED = new URLSearchParams(location.search).get('embed') === '1' && parent !== window;
if (EMBEDDED) document.body.classList.add('embedded');
const tellParent = msg => { if (EMBEDDED) parent.postMessage(msg, location.origin); };
const RUN_COLORS = ['#8a96a8', '#5aa9ff', '#ff8a3d', '#3ddc97', '#b18cff', '#f5b942', '#ff4d5e', '#2dd4bf', '#e879f9', '#a3e635'];

const S = {
  view: 'net', sim: null, cfg: newCfg(), applied: newCfg(), speed: 10 / 60, playing: true, acc: 0, sel: FOC,
  wxAmt: 0.6, layers: { jfk: 1, sectors: 1, wx: 1, cloud: 1, wind: 1, storm: 1, xw: 1, routes: 0, aircraft: 1, rings: 1, labels: 1 },
  base: null, runs: [], uid: 1, cmp: 'q', aiProposalRequests: new Set(),
  alerts: [], alertByKey: {}, alertSeq: 1, alertVer: 0, alertSel: null, incIdx: 0, lastIncAt: {},
  tasks: [], taskKeys: {}, taskVer: 0, restored: {}, decisions: [], selTaxi: null,
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const f0 = v => Math.round(v), f1 = v => (Math.round(v * 10) / 10).toFixed(1);
const clock = t => { const m = ((480 + Math.floor(t)) % 1440 + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const dur = m => m < 60 ? Math.round(m) + 'm' : Math.floor(m / 60) + 'h ' + String(Math.round(m % 60)).padStart(2, '0') + 'm';
const tag = c => `<span class="tag ${c}" title="${{ PUBLIC: 'Public / reference data', SYNTHETIC: 'Synthetic: generated for this model', ESTIMATED: 'Estimated: derived by the model', SIMULATED: 'Simulated: produced by a scenario' }[c]}">${c}</span>`;
function setHTML(el, html) { if (el._h !== html) { el._h = html; el.innerHTML = html; } }
const sevOf = (v, a, b, c) => v >= c ? 'crit' : v >= b ? 'warn' : v >= a ? 'watch' : 'ok';
const cloneCfg = c => JSON.parse(JSON.stringify(c, (k, v) => k.startsWith('_') ? undefined : v));

/* ---------- sim lifecycle ---------- */
let sendSnapshot = () => {}; // set in live-bridge.js: tells the portal (flight list, AI assistant) what is on screen now
function playBtn() { const b = $('#bPlay'); b.textContent = S.playing ? '❚❚' : '▶'; b.setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }
function newSim(cfg) {
  S.applied = cloneCfg(cfg); S.sim = new Sim(S.applied, { seed: SEED });
  S.alerts = []; S.alertByKey = {}; S.alertVer++; S.incIdx = 0; S.lastIncAt = {}; S.tasks = []; S.taskKeys = {}; S.taskVer++; S.restored = {}; S.decisions = []; S.alertSel = null;
  S.act = {}; S.seenSrc = {}; // outages seen in the last run, or at the last airport, must not create tasks in this one
  S.acc = 0; S.playing = true; playBtn(); updateChip(); sendSnapshot();
}
function seek(t) {
  t = clamp(Math.round(t), 0, HORIZON - 1);
  S.alerts = []; S.alertByKey = {}; S.incIdx = 0; S.lastIncAt = {}; S.tasks = []; S.taskKeys = {}; S.restored = {}; S.act = {}; S.seenSrc = {}; S.alertVer++; S.taskVer++;
  S.sim = new Sim(S.applied, { seed: SEED });
  S.quietAlerts = true;
  try { while (S.sim.t < t) { S.sim.step(); onMinute(); } } finally { S.quietAlerts = false; }
  S.acc = 0;
}
function updateChip() {
  if (cmpDropStale() && typeof toast === 'function') toast('The airport comparison was stopped, because the scenario changed.');
  const st = S.applied.stack, el = $('#scenChip');
  el.className = 'chip' + (st.length ? ' on' : '');
  el.innerHTML = st.length ? `Scenario: <b>${esc(st.map(s => SCEN[s.sid]?.name || s.sid).join(' + '))}</b>` : 'Baseline · no scenario';
  tellParent({ type: 'airspace-zip-scenario', names: st.map(s => SCEN[s.sid]?.name || s.sid), ids: st.some(s => !SCEN[s.sid] || SCEN[s.sid].custom) ? [] : st.map(s => s.sid), focus: FOC, // a link cannot carry a custom scenario, so it never offers part of one
    setup: typeof encodeSetup === 'function' ? encodeSetup(S.applied) : null, model: MODEL.version });
  const badge = $('#nbScenN'); if (badge) { badge.hidden = !st.length; badge.textContent = st.length ? `${st.length} running` : ''; }
  el.title = st.length ? 'Click to clear the scenario and return to normal operations' : '';
  el.style.cursor = st.length ? 'pointer' : '';
  if (typeof advChanged === 'function') advChanged(); // start ranking responses for the new scenario
}
/* Back to the beginning: no scenarios or advisory responses, clock at minute 0.
   Saved experiments are kept. */
function resetToStart() {
  const c = newCfg(); S.cfg = c; S.pick = null; EXP.note = null; ADV.first = 0; newSim(c);
  if (typeof refreshPanels === 'function') refreshPanels(true);
  if (S.view === 'lab' && typeof renderLab === 'function') renderLab();
  if (typeof toast === 'function') toast('Reset to the start. No scenarios running.');
}
$('#scenChip').addEventListener('click', () => { if (S.applied.stack.length) resetToStart(); });

/* ---------- main loop ---------- */
let last = performance.now(), lastPanel = 0, lastDraw = -1e9;
/* In these views the map is only a dim background, so it is redrawn once a second instead of on every frame. Drawing it
   at full speed there used most of the browser's time and made the panels feel slow. */
const MAP_BEHIND = ['lab', 'deg', 'alr', 'exp'], MAP_BEHIND_MS = 1000;
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  const sim = S.sim;
  if (S.playing && sim.t < HORIZON) {
    S.acc += dt * S.speed; let n = 0;
    while (S.acc >= 1 && sim.t < HORIZON && n++ < 40) { S.acc -= 1; sim.step(); onMinute(); }
    if (S.sim.t >= HORIZON) { seek(0); if (typeof toast === 'function') toast('Run complete. Restarting from the start.'); }
  }
  zoomStep(); if (!MAP_BEHIND.includes(S.view) || now - lastDraw > MAP_BEHIND_MS) { lastDraw = now; draw(); }
  if (now - lastPanel > 250) { lastPanel = now; refreshPanels(); drawTimeline(); }
  requestAnimationFrame(frame);
}

/* ---------- map camera ---------- */
const CV = $('#cv'), ctx = CV.getContext('2d');
let W = 0, H = 0, DPR = 1;
const cam = { x: 23.2, y: 13, s: 18, ox: 0 };
function resize() {
  // Narrow screens: the surface view has one bottom sheet, so its second panel moves inside the first.
  const L = $('#sfcL'), R = $('#sfcR'); if (L && R) { const inside = R.parentElement === L; if (innerWidth <= 820 && !inside) L.append(R); else if (innerWidth > 820 && inside) L.after(R); }
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  CV.width = W * DPR; CV.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  lastDraw = -1e9; // resizing clears the canvas
  const tl = $('#tlc'); const r = tl.parentElement.getBoundingClientRect(); tl.width = Math.max(10, r.width) * DPR; tl.height = Math.max(10, r.height) * DPR;
}
function freeArea() { // area not covered by side panels
  if (PREVIEW_MODE) return { cx: W / 2, cy: H / 2, w: W, h: H };
  // Narrow screens: the surface panel is a bottom sheet, so draw the airport above it.
  if (S.view === 'sfc' && W <= 820) {
    const top = EMBEDDED ? 16 : 58, bottom = Math.round(H * 0.42) + 100;
    return { cx: W / 2, cy: top + (H - top - bottom) / 2, w: W, h: Math.max(60, H - top - bottom) };
  }
  // The network map keeps the full width unless the airport overview is open beside it.
  const sidePanels = S.view === 'sfc';
  const l = sidePanels ? (W > 1100 ? 334 : Math.min(286, W * 0.62)) : S.view === 'net' && OV.open && W > 820 ? 316 : 0;
  const r = sidePanels && W > 820 ? (W > 1100 ? 368 : 306) : 0;
  return { cx: l + (W - l - r) / 2, cy: 58 + (H - 58 - 96) / 2, w: W - l - r, h: H - 154 };
}
const usScale = () => { const a = freeArea(); return Math.max(0.5, Math.min(a.w / 47.5, a.h / 27.5)); };
function fitUS() { if (typeof ZM !== 'undefined') ZM.s = null; cam.x = 23.2; cam.y = 13.4; cam.s = usScale(); }
/* The focus airport and the area around it (in New York this also covers the metro neighbours). */
function focusMetro() { if (typeof ZM !== 'undefined') ZM.s = null; const a = freeArea(); cam.x = AP[FOC].x; cam.y = AP[FOC].y; cam.s = Math.min(a.w / 7.5, a.h / 6.5); }
function focusAp(id) { if (typeof ZM !== 'undefined') ZM.s = null; const a = freeArea(); cam.x = AP[id].x; cam.y = AP[id].y; cam.s = Math.max(cam.s, 40); }
const w2s = (x, y) => { const a = freeArea(); return [(x - cam.x) * cam.s + a.cx, (y - cam.y) * cam.s + a.cy]; };
const s2w = (px, py) => { const a = freeArea(); return [(px - a.cx) / cam.s + cam.x, (py - a.cy) / cam.s + cam.y]; };
function traceBaseLand(g = ctx) {
  g.beginPath();
  // Draw each contiguous state polygon. Michigan's disconnected peninsulas
  // and islands are restored as separate polygons by michigan.js.
  // This shared path drives land fill, borders, weather and sector clipping.
  for (const [, polygons] of US_STATES) for (const polygon of polygons) for (const ring of polygon) {
    ring.forEach(([lon, lat], i) => { const [x, y] = w2s(lon2x(lon), lat2y(lat)); i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.closePath();
  }
}
let dragging = null, moved = 0;
CV.addEventListener('pointerdown', e => { ZM.s = null; dragging = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; moved = 0; CV.setPointerCapture(e.pointerId); CV.classList.add('drag'); });
CV.addEventListener('pointermove', e => { if (!dragging || S.view === 'sfc') return; const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); cam.x = dragging.cx - dx / cam.s; cam.y = dragging.cy - dy / cam.s; });
CV.addEventListener('pointerup', e => {
  CV.classList.remove('drag'); const was = dragging; dragging = null; if (!was || moved > 5) return;
  if (S.view === 'net') {
    let ph = null, pd = 14; for (const h of LASTHIT) { const d = Math.hypot(h.x - e.clientX, h.y - e.clientY); if (d < pd) { pd = d; ph = h; } }
    if (ph) {
      S.pick = S.pick === ph.f ? null : ph.f;
      parent.postMessage({ type: 'airspace-zip-selected', id: S.pick ? `zip2d-${S.pick.id}` : null }, location.origin);
      return;
    }
    S.pick = null;
    parent.postMessage({ type: 'airspace-zip-selected', id: null }, location.origin);
    let best = null, bd = 18; for (const a of AIRPORTS) { const [x, y] = w2s(a.x, a.y); const d = Math.hypot(x - e.clientX, y - e.clientY); if (d < bd) { bd = d; best = a.id; } }
    S.sel = best || FOC; if (best) showOverview(true); else netPop(null); // empty map: back to the focus airport
    refreshPanels(true);
  }
});
/* smooth zoom: wheel / double-click / buttons / keys set a target; the loop eases toward it, keeping the point under the cursor fixed */
const ZM = { s: null, px: 0, py: 0, wx: 0, wy: 0 };
function zoomBy(f, px, py) {
  const a = freeArea(); if (px == null) { px = a.cx; py = a.cy; }
  [ZM.wx, ZM.wy] = s2w(px, py); ZM.px = px; ZM.py = py; ZM.s = clamp((ZM.s ?? cam.s) * f, 8, 600);
}
function zoomStep() {
  if (ZM.s == null) return; const a = freeArea(); cam.s += (ZM.s - cam.s) * 0.3;
  if (Math.abs(ZM.s - cam.s) < ZM.s * 0.003) { cam.s = ZM.s; ZM.s = null; }
  cam.x = ZM.wx - (ZM.px - a.cx) / cam.s; cam.y = ZM.wy - (ZM.py - a.cy) / cam.s;
}
CV.addEventListener('wheel', e => { if (S.view === 'sfc') return; e.preventDefault(); zoomBy(clamp(Math.exp(-e.deltaY * 0.0042), 0.45, 2.2), e.clientX, e.clientY); }, { passive: false });
CV.addEventListener('dblclick', e => { if (S.view === 'net') zoomBy(e.shiftKey ? 0.4 : 2.4, e.clientX, e.clientY); });
addEventListener('keydown', e => { if (S.view !== 'net' || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === '+' || e.key === '=') zoomBy(1.8); else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.8); else if (e.key === '0') { ZM.s = null; fitUS(); } });

/* ---------- aircraft helpers ---------- */
// airports emphasised on the map: the focus airport's metro group (New York: JFK, LGA, EWR; elsewhere the focus alone)
const NYAP = { has: id => metroMembers(FOC).includes(id) };
const PLANE = new Path2D('M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z'); // generic top-down airliner silhouette (Material Icons, Apache 2.0)
function drawPlane(x, y, ang, sz, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); const k = sz / 24; ctx.scale(k, k); ctx.translate(-12, -12);
  ctx.fillStyle = fill; ctx.fill(PLANE); ctx.lineWidth = 1.3 / k; ctx.strokeStyle = 'rgba(5,8,14,.85)'; ctx.stroke(PLANE); ctx.restore();
}
let MOUSE = null, LASTHIT = [];
CV.addEventListener('pointermove', e => { MOUSE = { x: e.clientX, y: e.clientY }; });
CV.addEventListener('pointerleave', () => { MOUSE = null; });
function acPos(f, tt) {
  if (f.st === 'enroute') { const A = AP[f.from || f.o], B = AP[f.d], p = clamp((tt - f.dep) / f.dur, 0, 1); return [A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p, Math.atan2(B.y - A.y, B.x - A.x), 0]; }
  if (f.st === 'hold') { const B = AP[f.d]; return [B.x, B.y, 0, 1]; }
  return null;
}
function sectorPressure(sim) {
  const P = {};
  for (const c of CENTERS) P[c.id] = 0;
  for (const a of AIRPORTS) { const A = sim.A[a.id]; P[a.ctr] = Math.max(P[a.ctr], clamp((A.delay60 - 4) / 28, 0, 1), clamp((1 - A.arrM) * 1.1, 0, 1)); }
  for (const k in sim.fx.src) { const fid = k.split('|')[0]; if (CTR[fid]) P[fid] = Math.max(P[fid], sim.fx.src[k].st === 'lost' ? 0.9 : 0.45); }
  return P;
}
const sectorColor = p => p < 0.04 ? 'rgba(90,169,255,0.028)' : `rgba(${f0(245 + 10 * p)},${f0(185 - 108 * p)},${f0(66 + 28 * p)},${(0.07 + 0.25 * p).toFixed(3)})`;

/* ---------- network map ---------- */
const SEC = { cv: document.createElement('canvas'), key: '' }; SEC.cv.width = 118; SEC.cv.height = 52; SEC.x = SEC.cv.getContext('2d');
/* Everything that hardly changes between frames (land, sector shading, borders, clouds and rain) is painted once on its
   own canvas and then copied. It is repainted when the camera moves, or when the weather picture refreshes. */
const GROUND = { cv: document.createElement('canvas'), key: '' }; GROUND.x = GROUND.cv.getContext('2d');
function drawGround(sim, tt) {
  const L = S.layers, a = freeArea(), haze = L.wx || L.cloud ? wxNetImage(tt) : null, cam3 = [cam.x, cam.y, cam.s, a.cx, a.cy, W, H, DPR].join();
  const key = [cam3, FOC, haze ? WXN.at : Math.floor(performance.now() / WX_REFRESH_MS), L.sectors, L.wx, L.cloud, S.wxAmt].join('|');
  if (GROUND.key === key) return GROUND.cv;
  const moving = GROUND.cam !== cam3, g = GROUND.x; GROUND.key = key; GROUND.cam = cam3;
  if (GROUND.cv.width !== CV.width || GROUND.cv.height !== CV.height) { GROUND.cv.width = CV.width; GROUND.cv.height = CV.height; }
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = 1; g.fillStyle = PREVIEW_MODE ? '#08121c' : '#05070b'; g.fillRect(0, 0, W, H);
  traceBaseLand(g); g.fillStyle = PREVIEW_MODE ? '#101d2a' : '#090d14'; g.fill('evenodd');
  const [x0, y0] = w2s(0, 0), [x1, y1] = w2s(lon2x(-66), lat2y(24)), image = cv => g.drawImage(cv, x0, y0, x1 - x0, y1 - y0);
  g.save(); traceBaseLand(g); g.clip('evenodd'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = moving ? 'low' : 'high'; // finer smoothing once the map stands still
  if (L.sectors) {
    const P = sectorPressure(sim), k = Object.values(P).map(v => v.toFixed(2)).join();
    if (SEC.key !== k) { SEC.key = k; SEC.x.clearRect(0, 0, 118, 52); for (const c of SECTOR_CELLS.cells) { SEC.x.fillStyle = sectorColor(P[c.c]); SEC.x.fillRect(c.gx, 51 - c.gy, 1, 1); } }
    image(SEC.cv);
  }
  if (haze) { g.globalAlpha = S.wxAmt; if (L.cloud) image(WXN.cc); if (L.wx) image(WXN.cv); }
  g.restore();
  if (L.sectors) {
    g.strokeStyle = `rgba(138,150,168,${cam.s > 36 ? 0.07 : 0.16})`; g.lineWidth = 0.7; g.beginPath();
    for (const e of SECTOR_CELLS.edges) { const [ax, ay] = w2s(e[0], e[1]), [bx, by] = w2s(e[2], e[3]); g.moveTo(ax, ay); g.lineTo(bx, by); }
    g.stroke();
  }
  traceBaseLand(g); g.strokeStyle = PREVIEW_MODE ? '#435d73' : '#2a3446'; g.lineWidth = PREVIEW_MODE ? 1.35 : 1.2; g.stroke();
  return GROUND.cv;
}
function drawNet() {
  const sim = S.sim, tt = sim.t + Math.min(0.999, S.acc), fx = sim.fx, L = S.layers;
  ctx.drawImage(drawGround(sim, tt), 0, 0, W, H);
  if (L.wind) wxDrawWind(tt);
  if (L.wx) wxDrawFront(tt);
  // weather disks
  for (const id in fx.wx) { const w = fx.wx[id], a = AP[id], [x, y] = w2s(a.x, a.y), r = (0.5 + 1.1 * w.sev) * cam.s; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(177,140,255,${0.32 * w.f})`); g.addColorStop(1, 'rgba(177,140,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  // routes (aggregated by pair)
  const flows = {}, air = [];
  for (const f of sim.tails) if (f.st === 'enroute') { air.push(f); const k = (f.from || f.o) + '|' + f.d, o = flows[k] || (flows[k] = { n: 0, dl: 0, a: f.from || f.o, b: f.d }); o.n++; o.dl += Math.max(0, f.dep - f.sched); }
  const HIT = []; // aircraft screen positions, for hover
  if (L.routes) {
    ctx.lineCap = 'round';
    for (const k in flows) { const o = flows[k], A = AP[o.a], B = AP[o.b], d = o.dl / o.n, jfk = o.a === FOC || o.b === FOC; if (L.jfk && !(NYAP.has(o.a) || NYAP.has(o.b))) continue; const [x1, y1] = w2s(A.x, A.y), [x2, y2] = w2s(B.x, B.y); ctx.strokeStyle = d > 30 ? `rgba(255,77,94,${0.25 + 0.05 * o.n})` : d > 12 ? `rgba(245,185,66,${0.2 + 0.05 * o.n})` : jfk ? `rgba(90,169,255,${0.1 + 0.05 * o.n})` : `rgba(138,150,168,${0.04 + 0.03 * o.n})`; ctx.lineWidth = Math.min(3, 0.5 + 0.35 * o.n); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  }
  // ripple arcs & rings
  if (L.rings) {
    const rp = sim.ripple(), edges = {};
    for (const e of sim.A[FOC].rip) { edges[e.d] = (edges[e.d] || 0) + e.v; }
    for (const d in edges) { const A = AP[FOC], B = AP[d], [x1, y1] = w2s(A.x, A.y), [x2, y2] = w2s(B.x, B.y), mx = (x1 + x2) / 2 - (y2 - y1) * 0.12, my = (y1 + y2) / 2 + (x2 - x1) * 0.12; const k = clamp(edges[d] / 120, 0.1, 1); ctx.strokeStyle = `rgba(255,138,61,${0.25 + 0.5 * k})`; ctx.lineWidth = 1 + 2.5 * k; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -tt * 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke(); ctx.setLineDash([]); }
    for (const id in rp) { const a = AP[id], [x, y] = w2s(a.x, a.y), k = clamp(rp[id].sum / 250, 0.12, 1), ph = (((tt * 0.12 + a.lon) % 1) + 1) % 1; ctx.strokeStyle = `rgba(255,138,61,${0.55 * (1 - ph)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, (8 + 26 * k) * (0.5 + ph), 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,138,61,${0.12 + 0.25 * k})`; ctx.beginPath(); ctx.arc(x, y, 6 + 16 * k, 0, 7); ctx.fill(); }
  }
  // facility outage rings
  for (const a of AIRPORTS) {
    let worst = 0; for (const f of [a.id + '_TWR', a.tracon, FOC + '_GND'].filter(Boolean)) { if (f === FOC + '_GND' && a.id !== FOC) continue; for (const s of SRCS) { const r = fx.src[f + '|' + s]; if (r) worst = Math.max(worst, r.st === 'lost' ? 2 : 1); } }
    if (worst) { const [x, y] = w2s(a.x, a.y); ctx.strokeStyle = worst === 2 ? 'rgba(255,77,94,.9)' : 'rgba(245,185,66,.9)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  // aircraft
  if (L.aircraft) {
    const rr = clamp(cam.s / 14, 1, 1.7);
    for (const f of air) {
      const p = acPos(f, tt); if (!p) continue; const [x, y] = w2s(p[0], p[1]); if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue;
      const late = f.dep - f.sched > 20, jfk = f.d === FOC || (f.from || f.o) === FOC;
      if (L.jfk && !(NYAP.has(f.d) || NYAP.has(f.from || f.o))) continue;
      drawPlane(x, y, p[2], 11 * rr, f.div ? '#b18cff' : late ? '#f5b942' : '#e6eefb'); HIT.push({ f, x, y, p });
      if (tt - f.flag < 12 && f.flag) { ctx.strokeStyle = '#ff4d5e'; ctx.setLineDash([2, 2]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    // holding aircraft orbit their destination (plane icons following the circle)
    for (const id of sim.ids) { const hs = sim.A[id].h; hs.forEach((f, i) => { if (L.jfk && !NYAP.has(id) && !NYAP.has(f.from || f.o)) return; const a = AP[id], [cx, cy] = w2s(a.x, a.y), ang = tt * 0.25 + i * 0.9, r = 16 + (i % 3) * 4; drawPlane(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, ang + Math.PI / 2, 8, tt - f.hold0 > 20 ? '#ff4d5e' : '#f5b942'); }); }
  }
  if (L.storm) wxDrawCells(tt);
  drawAirports(sim, tt);
  drawHover(flows, HIT, tt);
}

/* ---------- airports and their labels ----------
   Labels are placed in order of importance: the focus airport, the selected one, its metro neighbours, airports in
   trouble, then the rest. Each takes the first free side of its dot. A label with no free side is left out, and appears
   when the map is zoomed in. */
const LABEL_SIDES = [[1, 0], [-1, 0], [0, -1], [0, 1]];
const hits2 = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
function labelRank(a, bad) {
  if (a.id === FOC) return 100; if (a.id === S.sel) return 90; if (NYAP.has(a.id)) return 80;
  return (bad > 0.2 ? 60 : a.detailed ? 50 : a.cap >= 70 ? 40 : 10) + a.cap / 1000;
}
/* What the scenario is doing at the focus airport, in a few words, for the line under its name. */
function focusEffects(fx) {
  const out = [], w = fx.wx[FOC], src = Object.keys(fx.src).filter(k => [FOC + '_TWR', FOC + '_GND'].includes(k.split('|')[0])).map(k => SRC_LABEL[k.split('|')[1]]);
  if (w && w.f > 0.1) out.push(w.type); for (const r in fx.rwy[FOC] || {}) out.push(`Runway ${r} closed`);
  if (src.length) out.push(`${src[0]} ${src.length > 1 ? 'and more ' : ''}out`); if (fx.cap[FOC] != null) out.push('Reduced capacity'); if (fx.taxi.size) out.push('Taxiway blocked');
  return out.length > 2 ? [...out.slice(0, 2), `+${out.length - 2} more`] : out;
}
function drawAirports(sim, tt) {
  const L = S.layers, taken = [], stations = [], list = [];
  for (const a of AIRPORTS) {
    const A = sim.A[a.id], [x, y] = w2s(a.x, a.y); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
    const bad = Math.max(1 - A.arrM, clamp(A.delay60 / 40, 0, 1));
    list.push({ a, x, y, bad, rank: labelRank(a, bad), r: a.id === FOC ? 7 : NYAP.has(a.id) ? 5.5 : 2.4 + a.cap / 45 });
  }
  list.sort((p, q) => q.rank - p.rank);
  // Weather station symbols need room: one that would cover a more important one is left out until you zoom in.
  if (L.xw) for (const p of list) p.station = wxShowStation(p.a, tt) && !stations.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 44) && !!stations.push(p);
  for (const p of [...list].reverse()) { // the most important are drawn last, on top
    const { a, x, y, r } = p; ctx.fillStyle = p.bad > 0.5 ? '#ff4d5e' : p.bad > 0.2 ? '#f5b942' : '#3ddc97'; ctx.globalAlpha = a.id === FOC ? 1 : 0.85; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    if (p.station) wxStation(a, x, y, r, tt);
    const R = p.R = p.station ? wxStationR(a, r) : r;
    if (a.id === FOC) { ctx.strokeStyle = '#5aa9ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R + 4, 0, 7); ctx.stroke(); }
    if (a.id === S.sel && a.id !== FOC) { ctx.strokeStyle = '#eef2f7'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(x, y, R + 5, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    taken.push({ id: a.id, box: p.station ? [x - R - 20, y - R - 10, x + R, y + R + 15] : [x - r, y - r, x + r, y + r] });
  }
  if (!L.labels) return;
  // Kept on the function so a test can check that labels never overlap or leave the map.
  const boxes = drawAirports.boxes = []; let effects = null; ctx.save(); ctx.lineJoin = 'round'; ctx.textBaseline = 'alphabetic';
  for (const p of list) {
    const { a, x, y } = p, foc = a.id === FOC, main = p.rank >= 80;
    if (!main && p.rank < 40 && cam.s < 16) continue; // small airports only once there is room
    // Metro neighbours too close to separate at this zoom are named next to the focus airport.
    const near = foc ? list.filter(q => q !== p && NYAP.has(q.a.id) && Math.hypot(q.x - x, q.y - y) < 30) : []; for (const q of near) q.named = true;
    if (p.named) continue;
    const size = foc ? 12.5 : main ? 11.5 : 10.5; ctx.font = `${main ? 600 : 500} ${size}px Geist,sans-serif`;
    const extra = near.length ? '  ' + near.map(q => q.a.id).join(' ') : '', w0 = ctx.measureText(a.id).width, w = w0 + (extra ? ctx.measureText(extra).width : 0), pad = foc ? 5 : 1, gap = p.R + (foc || a.id === S.sel ? 9 : 5);
    let spot = null;
    for (const [sx, sy] of LABEL_SIDES) {
      const cx = x + sx * (gap + w / 2 + pad) , cy = y + sy * (gap + size / 2 + pad + (p.station && sy > 0 ? 12 : 0)), box = [cx - w / 2 - pad, cy - size / 2 - pad, cx + w / 2 + pad, cy + size / 2 + pad];
      const inside = box[0] >= 4 && box[1] >= 4 && box[2] <= W - 4 && box[3] <= H - 4; if (!inside && x >= 0 && x <= W && y >= 0 && y <= H) continue;
      const free = !boxes.some(b => hits2(b, box)) && !taken.some(t => t.id !== a.id && !near.some(q => q.a.id === t.id) && hits2(t.box, box));
      if (free || (foc && !spot)) { spot = box; if (free) break; }
    }
    if (!spot) continue; boxes.push(spot);
    const tx = spot[0] + pad, ty = spot[3] - pad - size * 0.14; ctx.textAlign = 'left';
    if (foc) { ctx.fillStyle = 'rgba(14,42,78,.94)'; ctx.strokeStyle = '#5aa9ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(spot[0], spot[1], spot[2] - spot[0], spot[3] - spot[1], 5); ctx.fill(); ctx.stroke();
      // What the scenario does here goes on the far side of the label from the marker. Its space is kept before other labels are placed.
      const font = ctx.font, up = spot[3] <= y, F = focusEffects(sim.fx); ctx.font = '600 10px Geist,sans-serif';
      effects = F.map((t, i) => { const w = ctx.measureText(t).width, ex = Math.max(4, Math.min(spot[0] + 1, W - 4 - w)), ey = up ? spot[1] - 6 - (F.length - 1 - i) * 13 : spot[3] + 12 + i * 13; boxes.push([ex, ey - 10, ex + w, ey + 2]); return [t, ex, ey]; });
      ctx.font = font; }
    else { ctx.strokeStyle = 'rgba(5,8,14,.85)'; ctx.lineWidth = 3; ctx.strokeText(a.id, tx, ty); }
    ctx.fillStyle = main ? '#eef2f7' : 'rgba(214,222,235,.85)'; ctx.fillText(a.id, tx, ty); if (extra) { ctx.fillStyle = '#a9c8ee'; ctx.fillText(extra, tx + w0, ty); }
  }
  if (effects) { ctx.font = '600 10px Geist,sans-serif'; ctx.textAlign = 'left'; for (const [t, ex, ey] of effects) { ctx.strokeStyle = 'rgba(5,8,14,.9)'; ctx.lineWidth = 3; ctx.strokeText(t, ex, ey); ctx.fillStyle = '#d9c8ff'; ctx.fillText(t, ex, ey); } }
  // control-center names, only where nothing else is written
  if (L.sectors && cam.s > 14) { ctx.fillStyle = 'rgba(138,150,168,.5)'; ctx.font = '500 10px Geist Mono,monospace'; ctx.textAlign = 'center'; for (const c of CENTERS) { const [x, y] = w2s(c.x, c.y), box = [x - 12, y - 10, x + 12, y + 3]; if (!boxes.some(b => hits2(b, box)) && !taken.some(t => hits2(t.box, box))) ctx.fillText(c.id, x, y); } }
  ctx.restore();
}

/* ---------- hover: a flight's route appears only when you point at the flight (or its line) ---------- */
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)); }
function drawHover(flows, hits, tt) {
  LASTHIT = hits;
  if (S.view !== 'net') return;
  const pk = S.pick ? hits.find(h => h.f === S.pick) : null; if (S.pick && !pk) S.pick = null;
  let hov = null, bd = 14;
  if (MOUSE && !dragging) for (const h of hits) { const d = Math.hypot(h.x - MOUSE.x, h.y - MOUSE.y); if (d < bd) { bd = d; hov = h; } }
  if (!dragging) CV.style.cursor = hov ? 'pointer' : 'grab';
  ctx.save(); ctx.lineCap = 'round';
  const card = (h, lines, ax, ay) => { ctx.font = '500 11.5px Geist,sans-serif'; const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 20, ht = lines.length * 16 + 12; let tx = ax + 18, ty = ay + 14; if (tx + w > W - 10) tx = ax - w - 18; if (ty + ht > H - 10) ty = ay - ht - 14;
    ctx.fillStyle = 'rgba(9,13,20,.94)'; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(tx, ty, w, ht, 9); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left'; lines.forEach((l, i) => { ctx.fillStyle = i === 0 ? '#fff' : '#a9b6cc'; ctx.font = (i === 0 ? '600 ' : '500 ') + '11.5px Geist,sans-serif'; ctx.fillText(l, tx + 10, ty + 18 + i * 16); }); };
  if (pk) { // route line only for the plane you clicked
    const f = pk.f, a = AP[f.from || f.o], b = AP[f.d], [x1, y1] = w2s(a.x, a.y), [x2, y2] = w2s(b.x, b.y);
    ctx.strokeStyle = 'rgba(235,242,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(pk.x, pk.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(235,242,255,.5)'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(pk.x, pk.y); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(pk.x, pk.y, 13, 0, 7); ctx.stroke();
    card(pk, [`${f.cs}${f.div ? '  DIVERTED' : ''}`, `${a.id} → ${b.id}`, `Departure delay ${f0(Math.max(0, f.dep - f.sched))} min`, `ETA ${clock(f.dep + f.dur)}`], pk.x, pk.y);
  } else if (hov) card(hov, [hov.f.cs, 'Click to show route'], hov.x, hov.y);
  ctx.restore();
}

/* ---------- airport surface (schematic, not to scale) ---------- */
function surfaceCong(sim) {
  const A = sim.A[FOC], q = A.q.length, tin = sim.tails.filter(f => f.o === FOC && f.st === 'taxiin').length, out = {};
  for (const t of TWYS) { let c = clamp((q * t.wd + tin * t.wa * 1.6) / 11, 0, 1); if (sim.fx.taxi.has(t.id)) c = Math.max(c, 0.95); out[t.id] = c; }
  return out;
}
const congCol = c => c > 0.75 ? '#ff4d5e' : c > 0.5 ? '#ff8a3d' : c > 0.28 ? '#f5b942' : '#3ddc97';
function drawSurface() {
  const sim = S.sim, J = sim.jfk, A = sim.A[FOC], tt = sim.t, a = freeArea(), sc = Math.min(a.w / 960, a.h / 640) * 0.96;
  ctx.save(); ctx.translate(a.cx - 500 * sc, a.cy - 335 * sc); ctx.scale(sc, sc);
  // land + bay hints
  ctx.fillStyle = '#0a0e15'; ctx.strokeStyle = '#232c3b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(40, 90, 900, 540, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(90,169,255,.05)'; ctx.beginPath(); ctx.ellipse(220, 560, 190, 55, -0.1, 0, 7); ctx.fill(); ctx.ellipse(800, 160, 130, 40, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(138,150,168,.55)'; ctx.font = '500 11px Geist Mono,monospace'; ctx.textAlign = 'left'; ctx.fillText(AIRFIELD[FOC].rule ? 'RUNWAYS FROM FAA DATA, NORTH UP · TAXIWAYS AND RAMPS ILLUSTRATIVE · SYNTHETIC TRAFFIC' : 'SCHEMATIC — NOT TO SCALE · SYNTHETIC TRAFFIC', 58, 116);
  const cong = surfaceCong(sim);
  // taxiways
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const t of TWYS) {
    const c = cong[t.id]; ctx.strokeStyle = congCol(c); ctx.globalAlpha = 0.18 + 0.35 * c; ctx.lineWidth = 12; ctx.beginPath(); t.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3a475f'; ctx.lineWidth = 3; ctx.beginPath(); t.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.fillStyle = '#8a96a8'; ctx.font = '500 10px Geist Mono,monospace'; const p = t.pts[0]; ctx.fillText(t.s, p[0] - 14, p[1] - 8);
  }
  // runways
  for (const r in RW_GEO) {
    const g = RW_GEO[r], closed = J.closedTrue.has(r), known = J.closedKnown.has(r);
    const used = [...J.dep, ...J.arr].some(e => END2PHYS[e] === r);
    ctx.lineWidth = 15; ctx.strokeStyle = closed ? '#4a1f27' : '#1b2331'; ctx.beginPath(); ctx.moveTo(...g.a); ctx.lineTo(...g.b); ctx.stroke();
    ctx.lineWidth = 2; ctx.setLineDash([10, 9]); ctx.strokeStyle = closed ? '#ff4d5e' : used ? '#cdd6e4' : '#566177'; ctx.beginPath(); ctx.moveTo(...g.a); ctx.lineTo(...g.b); ctx.stroke(); ctx.setLineDash([]);
    const dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    ctx.font = '600 11px Geist Mono,monospace'; ctx.textAlign = 'center';
    g.n.forEach((n, i) => { const p = i ? g.b : g.a, sg = i ? 1 : -1; const isDep = J.dep.includes(n), isArr = J.arr.includes(n); ctx.fillStyle = isDep ? '#f5b942' : isArr ? '#5aa9ff' : '#6c788d'; ctx.fillText(n, p[0] + ux * sg * 20, p[1] + uy * sg * 20 + 4); });
    if (closed) { const mx = (g.a[0] + g.b[0]) / 2, my = (g.a[1] + g.b[1]) / 2; ctx.fillStyle = '#ff4d5e'; ctx.font = '700 11px Geist Mono,monospace'; ctx.fillText(known ? 'CLOSED' : 'CLOSED (not yet in feed)', mx, my - 14); ctx.strokeStyle = '#ff4d5e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx - 9, my - 9); ctx.lineTo(mx + 9, my + 9); ctx.moveTo(mx + 9, my - 9); ctx.lineTo(mx - 9, my + 9); ctx.stroke(); }
  }
  // terminals
  for (const [n, x, y] of TERMS) { ctx.fillStyle = '#161d29'; ctx.strokeStyle = '#2c374b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, 32, 24, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a96a8'; ctx.font = '500 9.5px Geist Mono,monospace'; ctx.textAlign = 'center'; ctx.fillText(n, x + 16, y + 15); }
  // departure queues behind each active departure threshold
  const q = A.q, depR = J.dep.length ? J.dep : [], per = depR.length ? Math.ceil(q.length / depR.length) : 0;
  depR.forEach((e, ri) => {
    const phys = END2PHYS[e], g = RW_GEO[phys], first = g.n[0] === e, T = first ? g.a : g.b, dir = first ? 1 : -1;
    const dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1], L = Math.hypot(dx, dy), ux = dx / L * dir, uy = dy / L * dir, nx = -uy, ny = ux;
    const list = q.filter((_, i) => i % depR.length === ri);
    list.slice(0, 22).forEach((f, i) => { const d = 26 + i * 13; const x = T[0] - ux * d + nx * 24, y = T[1] - uy * d + ny * 24; ctx.fillStyle = tt - f.qEnter > 25 ? '#ff4d5e' : tt - f.qEnter > 10 ? '#f5b942' : '#d7e3f7'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); });
    if (list.length > 22) { ctx.fillStyle = '#f5b942'; ctx.font = '600 10px Geist Mono,monospace'; ctx.textAlign = 'left'; ctx.fillText('+' + (list.length - 22), T[0] - ux * 26 * 12 + nx * 24 + 8, T[1] - uy * 26 * 12 + ny * 24); }
    ctx.fillStyle = 'rgba(245,185,66,.9)'; ctx.font = '600 10px Geist Mono,monospace'; ctx.textAlign = 'center'; ctx.fillText(`DEP ${e} · ${list.length}`, T[0] + nx * 44 - ux * 4, T[1] + ny * 44 - uy * 4);
  });
  // arrival streams on final
  const inb = sim.tails.filter(f => f.d === FOC && f.st === 'enroute').sort((x, y) => (x.dep + x.dur) - (y.dep + y.dur));
  J.arr.forEach((e, ri) => {
    const phys = END2PHYS[e], g = RW_GEO[phys], first = g.n[0] === e, T = first ? g.a : g.b, dir = first ? 1 : -1;
    const dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1], L = Math.hypot(dx, dy), ux = dx / L * dir, uy = dy / L * dir;
    ctx.strokeStyle = 'rgba(90,169,255,.25)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(T[0] - ux * 200, T[1] - uy * 200); ctx.stroke(); ctx.setLineDash([]);
    inb.filter((_, i) => i % J.arr.length === ri).slice(0, 5).forEach((f, i) => { const eta = f.dep + f.dur - tt; if (eta > 25) return; const d = 20 + clamp(eta, 0, 25) * 7; ctx.fillStyle = '#5aa9ff'; ctx.beginPath(); ctx.arc(T[0] - ux * d, T[1] - uy * d, 3.6, 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(90,169,255,.9)'; ctx.font = '600 10px Geist Mono,monospace'; ctx.textAlign = 'center'; ctx.fillText('ARR ' + e, T[0] - ux * 215, T[1] - uy * 215);
  });
  // holding stack
  const hold = A.h; ctx.strokeStyle = 'rgba(245,185,66,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(130, 170, 54, 24, 0, 0, 7); ctx.stroke();
  hold.slice(0, 16).forEach((f, i) => { const ang = tt * 0.3 + i * 0.7; ctx.fillStyle = tt - f.hold0 > 20 ? '#ff4d5e' : '#f5b942'; ctx.beginPath(); ctx.arc(130 + Math.cos(ang) * (54 - (i % 2) * 8), 170 + Math.sin(ang) * (24 - (i % 2) * 5), 3, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#f5b942'; ctx.font = '600 11px Geist Mono,monospace'; ctx.textAlign = 'center'; ctx.fillText(`HOLDING ×${hold.length}`, 130, 212);
  // taxi-in aircraft near terminals
  sim.tails.filter(f => f.o === FOC && f.st === 'taxiin').slice(0, 14).forEach((f, i) => { const p = clamp(1 - (f.tin - tt) / 10, 0, 1); ctx.fillStyle = '#9fe8c8'; ctx.beginPath(); ctx.arc(470 + 120 * p + (i % 3) * 6, 380 + 20 * p + (i % 4) * 5, 2.8, 0, 7); ctx.fill(); });
  ctx.restore();
}

function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = PREVIEW_MODE ? '#08121c' : '#05070b'; ctx.fillRect(0, 0, W, H);
  if (S.view === 'sfc') drawSurface(); else drawNet();
  if (S.view === 'lab' || S.view === 'deg' || S.view === 'alr') { ctx.fillStyle = 'rgba(5,7,11,.72)'; ctx.fillRect(0, 0, W, H); }
}

/* ---------- timeline ---------- */
const TL = $('#tlc'), tctx = TL.getContext('2d');
function drawTimeline() {
  const w = TL.width / DPR, h = TL.height / DPR; tctx.setTransform(DPR, 0, 0, DPR, 0, 0); tctx.clearRect(0, 0, w, h);
  const sim = S.sim, padB = 14, X = t => t / HORIZON * w, base = S.base;
  tctx.font = '10px Geist Mono,monospace'; tctx.fillStyle = '#5b667a'; tctx.textAlign = 'left';
  for (let t = 0; t <= HORIZON; t += 60) { const x = X(t); tctx.fillStyle = 'rgba(255,255,255,.05)'; tctx.fillRect(x, 0, 1, h - padB); tctx.fillStyle = '#5b667a'; if (w > 420 || t % 120 === 0) tctx.fillText(clock(t), Math.min(x + 3, w - 30), h - 3); }
  S.applied.stack.forEach((s, i) => { tctx.fillStyle = 'rgba(177,140,255,.16)'; tctx.fillRect(X(s.start), 0, X(s.dur) , h - padB); tctx.fillStyle = 'rgba(177,140,255,.8)'; tctx.fillRect(X(s.start), 0, X(s.dur), 2); tctx.fillStyle = '#c9b2ff'; tctx.fillText((SCEN[s.sid]?.name || s.sid).slice(0, 26), X(s.start) + 4, 12 + i * 11); });
  const b0 = S.applied.stack.length ? Math.min(...S.applied.stack.map(s => s.start)) : 0;
  for (const m of MITS) { const c = S.applied.mit[m.key]; if (c && c.on) { const x = X(b0 + (c.at || 0)); tctx.fillStyle = '#3ddc97'; tctx.fillRect(x, 0, 1.5, h - padB); } }
  const line = (ser, col, wd) => { if (!ser || !ser.length) return; const mx = Math.max(10, ...(base ? base.series.map(s => s.net) : [0]), ...ser.map(s => s.net)); tctx.strokeStyle = col; tctx.lineWidth = wd; tctx.beginPath(); ser.forEach((s, i) => { const x = X(s.t), y = (h - padB - 3) - s.net / mx * (h - padB - 8); i ? tctx.lineTo(x, y) : tctx.moveTo(x, y); }); tctx.stroke(); };
  if (base) line(base.series, 'rgba(138,150,168,.5)', 1);
  line(sim.series, '#5aa9ff', 1.6);
  const px = X(Math.max(0, sim.t)); tctx.fillStyle = '#eef2f7'; tctx.fillRect(px - 0.5, 0, 1.5, h - padB);
  setHTML($('#clock'), `${clock(sim.t)}<span class="dur">  +${dur(Math.max(0, sim.t))}</span>`);
  const sc = $('#tScrub'); if (document.activeElement !== sc || S.playing) sc.value = Math.max(0, sim.t); sc.setAttribute('aria-valuetext', clock(sim.t));
  setHTML($('#tlLegend'), `<div><i style="background:#5aa9ff" class="sev"></i> network avg delay <b class="mono" style="color:var(--text)">${f1(sim.series.length ? sim.series[sim.series.length - 1].net : 0)}m</b></div><div><i class="sev" style="background:#8a96a8"></i> baseline</div><div><i class="sev" style="background:#b18cff"></i> scenario window</div>`);
}
let scrub = false, scrubT = 0;
TL.addEventListener('pointerdown', e => { scrub = true; TL.setPointerCapture(e.pointerId); const r = TL.getBoundingClientRect(); scrubT = (e.clientX - r.left) / r.width * HORIZON; });
TL.addEventListener('pointermove', e => { if (!scrub) return; const r = TL.getBoundingClientRect(); scrubT = clamp((e.clientX - r.left) / r.width * HORIZON, 0, HORIZON); });
TL.addEventListener('pointerup', () => { if (!scrub) return; scrub = false; seek(scrubT); });
$('#bPlay').onclick = () => { if (S.sim.t >= HORIZON) seek(0); S.playing = !S.playing; playBtn(); };
$('#tScrub').max = HORIZON - 1;
$('#tScrub').onchange = e => { const t = +e.target.value; e.target.blur(); seek(t); }; // phones: the slider replaces the timeline chart
$('#bRestart').onclick = () => { seek(0); S.playing = true; playBtn(); };
$('#spd').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.speed = +b.dataset.s / 60; $$('#spd button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };

/* ---------- navigation ---------- */
function setView(v) {
  S.view = v; lastDraw = -1e9; $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.view === v)); $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $('#zoomc').style.display = v === 'net' ? 'flex' : 'none'; if (v === 'net' && cam.s < 8.5) fitUS(); CV.style.cursor = v === 'sfc' ? 'default' : 'grab'; refreshPanels(true);
  try { history.replaceState(null, '', '#' + v); } catch (e) { }
  tellParent({ type: 'airspace-zip-view-changed', view: v });
}
$('#zoomc').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === 'fit') { ZM.s = null; fitUS(); } else zoomBy(b.dataset.z === 'in' ? 2 : 0.5); };
$('#nav').onclick = e => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); };
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.includes(v)) setView(v); });
// If the map was fitted while its frame was still collapsed (common on phones), the zoom is
// unusable; fit the U.S. again once the frame has a real size.
addEventListener('resize', () => { resize(); if (!PREVIEW_MODE && S.view === 'net' && !(cam.s >= 2)) fitUS(); });
addEventListener('keydown', e => { if (e.key === 'Escape') S.pick = null; });
