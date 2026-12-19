/* Long-session test: repeats one realistic session in a real browser and measures whether AeroFlo stays responsive.

     npm run build && npm run soak                      15 minutes against dist/
     npm run soak -- --minutes 2 --out soak.json        shorter run, saves the numbers
     npm run soak -- --dir some/other/build             measure another build, for a before/after comparison
     npm run soak -- --slow 4                           slow the browser's processor down 4×, like a weak laptop

   One cycle: severe weather at JFK → compare eight airports → switch to LAX while that runs → a runway closure →
   every view → 60× and 300× playback → save and reopen an experiment. The weather lasts a different time in each
   cycle, so caches cannot hide the cost. After each cycle garbage is collected and memory is read.
   --slow applies to the page only, not to the simulation worker, so compare calculation times without it.
   Timings depend on the computer and on headless Chromium's software drawing: compare runs on the same machine only. */
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "@playwright/test";

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const dir = arg("dir", "dist"), minutes = Number(arg("minutes", "15")), out = arg("out", ""), port = Number(arg("port", "5190")), slow = Number(arg("slow", "1"));

// A tiny static server with the same fallback as the live site, so no dev tools run during the measurement.
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  if (path.startsWith("/api/") || path.startsWith("/_vercel/")) { res.writeHead(404, { "Content-Type": "application/json" }); res.end("{}"); return; }
  for (const file of [join(dir, path), join(dir, "index.html")]) {
    try { const body = await readFile(file); res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }); res.end(body); return; } catch { /* try the fallback */ }
  }
  res.writeHead(404).end();
});
await new Promise(done => server.listen(port, "127.0.0.1", done));

const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = []; page.on("pageerror", e => errors.push(String(e))); page.on("console", m => { if (m.type() === "error" && !/404|Failed to load/.test(m.text())) errors.push(m.text()); });
const cdp = await page.context().newCDPSession(page); await cdp.send("Performance.enable"); if (slow > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
page.setDefaultTimeout(12000);
await page.goto(`http://127.0.0.1:${port}/portal?mode=simulation&view=us&focus=JFK&tab=net`);
const map = page.frameLocator("iframe.zip2d-frame, iframe").first();
await map.locator("#clock").waitFor(); await page.waitForTimeout(1500);
const frame = page.frames().find(f => f !== page.mainFrame());
const sim = code => frame.evaluate(x => (0, eval)(x), code);

// Probe inside the map: every frame's duration, blocking tasks, and how long real clicks take to show a result.
await frame.evaluate(() => {
  const P = window.__probe = { frames: [], long: [], events: [], draw: 0, draws: 0 }; let last = performance.now();
  const tick = now => { P.frames.push(now - last); last = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  const real = window.draw; window.draw = () => { const t = performance.now(); real(); P.draw += performance.now() - t; P.draws++; };
  new PerformanceObserver(list => { for (const e of list.getEntries()) P.long.push(e.duration); }).observe({ entryTypes: ["longtask"] });
  new PerformanceObserver(list => { for (const e of list.getEntries()) if (/^(click|pointerup|keyup)$/.test(e.name)) P.events.push(e.duration); }).observe({ type: "event", durationThreshold: 16 });
});
/* Memory of the simulation worker (a second JavaScript heap), after collecting its garbage. 0 in builds without one. */
let workerSession = null, sent = 0; const replies = new Map();
cdp.on("Target.attachedToTarget", e => { if (e.targetInfo.type === "worker") workerSession = e.sessionId; });
cdp.on("Target.receivedMessageFromTarget", e => { const m = JSON.parse(e.message); replies.get(m.id)?.(m.result); replies.delete(m.id); });
await cdp.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: false });
const askWorker = method => new Promise(done => { const id = ++sent; replies.set(id, done); setTimeout(() => done(null), 5000); cdp.send("Target.sendMessageToTarget", { sessionId: workerSession, message: JSON.stringify({ id, method, params: {} }) }).catch(() => done(null)); });
async function workerHeapMB() { if (!workerSession) return 0; await askWorker("HeapProfiler.collectGarbage"); const m = await askWorker("Runtime.getHeapUsage"); return m ? +(m.usedSize / 1048576).toFixed(1) : null; }
const daysKept = async () => { const w = page.workers()[0]; return (await sim("DAYS.size")) + (w ? await w.evaluate(() => (0, eval)("DAYS.size")) : 0); };
const pct = (xs, q) => { if (!xs.length) return 0; const v = [...xs].sort((a, b) => a - b); return Math.round(v[Math.min(v.length - 1, Math.floor(q * v.length))]); };
const drain = () => frame.evaluate(() => { const P = window.__probe, o = { frames: P.frames.splice(0), long: P.long.splice(0), events: P.events.splice(0), draw: P.draw, draws: P.draws }; P.draw = P.draws = 0; return o; });
const busy = async () => (await cdp.send("Performance.getMetrics")).metrics.find(x => x.name === "TaskDuration").value * 1000; // main-thread time used so far
const PHASES = ["playback", "comparing", "views", "fast"], phases = Object.fromEntries(PHASES.map(k => [k, { frames: [], long: [], events: [], ms: 0, busy: 0, draw: 0, draws: 0 }]));
let mark = Date.now(), busyMark = 0;
async function startPhase() { await drain(); mark = Date.now(); busyMark = await busy(); }
async function endPhase(name) { const d = await drain(), p = phases[name]; if (p) { for (const k of ["frames", "long", "events"]) for (const x of d[k]) p[k].push(x); p.ms += Date.now() - mark; p.draw += d.draw; p.draws += d.draws; p.busy += await busy() - busyMark; } mark = Date.now(); busyMark = await busy(); }

const airport = id => page.locator(".focus-switch button", { hasText: id }).click();
const view = name => page.locator("nav button", { hasText: name }).first().click();
const add = async (id, dur) => {
  await view("What-if lab"); await map.locator("#v-lab .card, #v-lab [data-add], #v-lab [data-n]").first().waitFor(); // the lab is drawn when it is first opened
  const pick = map.locator(`[data-add="${id}"]`); if (await pick.count()) await pick.first().click();
  if (dur) { const f = map.locator('[data-n="dur"]').first(); await f.fill(String(dur)); await f.blur(); }
  await map.locator("#bApply").click();
};
const until = async (code, ms = 120000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await sim(code)) return Date.now() - t0; await page.waitForTimeout(60); } throw new Error(`timed out: ${code}`); };

const start = Date.now(), cycles = []; let n = 0;
while (Date.now() - start < minutes * 60000 || n < 2) {
  n++; const c = { cycle: n, min: +((Date.now() - start) / 60000).toFixed(1) };
  await airport("JFK"); await add("weather", 60 + (n * 7) % 170);
  c.adviceMs = await until("advise(S.applied.stack).status === 'done'");
  await view("Impact"); await startPhase(); await page.waitForTimeout(2000); await endPhase("playback");
  if (n === 1) await map.locator("#alrAdv [data-cmp-details] > summary").click();
  await map.locator("#alrAdv [data-cmp-run]").click();
  if (n % 2) c.compareMs = await until("!CMP.job"); else await page.waitForTimeout(1500); // odd cycles finish; even ones are interrupted
  for (const v of ["Network map", "Impact"]) { await view(v); await page.waitForTimeout(250); }
  await endPhase("comparing");
  await airport("LAX"); await add("runway");
  await until("advise(S.applied.stack).status === 'done'"); await startPhase();
  for (const v of ["Network map", "Surface", "Impact", "What-if lab", "Saved experiments", "Network map"]) { await view(v); await page.waitForTimeout(450); }
  await endPhase("views");
  for (const s of [60, 300, 10]) { await map.locator(`#spd [data-s="${s}"]`).click(); await page.waitForTimeout(s === 10 ? 200 : 1800); }
  await endPhase("fast");
  await view("What-if lab"); await map.locator("#bRun").click(); await until("!document.querySelector('#bRun').disabled");
  await view("Saved experiments"); await map.locator("[data-exp-open]").first().click(); await page.waitForTimeout(300);
  if (await sim("S.runs.length >= 20")) await sim("S.runs = S.runs.slice(-5), expStore(), 1"); // a person would tidy up too
  await drain(); await cdp.send("HeapProfiler.collectGarbage");
  const m = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
  Object.assign(c, { heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners, workerMB: await workerHeapMB(), days: await daysKept(), advice: await sim("ADV.cache.size"), compare: await sim("CMP.cache.size"), scenarios: await sim("Object.keys(SCEN).length"), saved: await sim("S.runs.length") });
  cycles.push(c); console.log(JSON.stringify(c));
}
const summary = Object.fromEntries(PHASES.map(k => { const p = phases[k]; return [k, { fps: +(1000 * p.frames.length / Math.max(1, p.frames.reduce((a, b) => a + b, 0))).toFixed(1), frameP50: pct(p.frames, .5), frameP95: pct(p.frames, .95), frameP99: pct(p.frames, .99), frameMax: pct(p.frames, 1),
  mainThreadBusy: +(p.busy / p.ms).toFixed(2), mapDrawMs: +(p.draw / Math.max(1, p.draws)).toFixed(1), mapDrawsPerSec: Math.round(p.draws / (p.ms / 1000)), longTasksPerMin: Math.round(p.long.length / (p.ms / 60000)), blockedShare: +(p.long.reduce((a, b) => a + b, 0) / p.ms).toFixed(3), longMax: pct(p.long, 1), inputP50: pct(p.events, .5), inputP95: pct(p.events, .95), inputMax: pct(p.events, 1), inputs: p.events.length }]; }));
const fin = cycles.filter(c => c.compareMs), avg = xs => xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null, third = Math.max(1, Math.floor(cycles.length / 3));
const report = { dir, slow, minutes: +((Date.now() - start) / 60000).toFixed(1), cycles: cycles.length, phases: summary, adviceMs: { first: avg(cycles.slice(0, third).map(c => c.adviceMs)), last: avg(cycles.slice(-third).map(c => c.adviceMs)) },
  compareMs: { first: avg(fin.slice(0, Math.ceil(fin.length / 3)).map(c => c.compareMs)), last: avg(fin.slice(-Math.ceil(fin.length / 3)).map(c => c.compareMs)) },
  heapMB: { first: cycles[0].heapMB, last: cycles.at(-1).heapMB, max: Math.max(...cycles.map(c => c.heapMB)) }, workerMB: { first: cycles[0].workerMB, last: cycles.at(-1).workerMB }, nodes: { first: cycles[0].nodes, last: cycles.at(-1).nodes }, listeners: { first: cycles[0].listeners, last: cycles.at(-1).listeners }, errors };
console.log(JSON.stringify(report, null, 1)); if (out) await writeFile(out, JSON.stringify({ report, cycles }, null, 1));
await browser.close(); server.close();
