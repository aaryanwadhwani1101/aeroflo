// The simulation worker, run outside a browser: same file the site ships, with only postMessage replaced.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadModel } from "./model-node.mjs";

execFileSync(process.execPath, [fileURLToPath(new URL("../../scripts/build-zip2d.mjs", import.meta.url))]);
const source = readFileSync(new URL("../../public/zip2d/sim-worker.js", import.meta.url), "utf8").replace(/^if \(typeof module.*$/gm, "");
function startWorker(max) {
  const sent = [], api = Function("document", "postMessage", "onmessage", `${max ? source.replace(/DAYS_MAX = \d+/, `DAYS_MAX = ${max}`) : source}\nreturn { DAYS, JOBS, DAYS_MAX, send: data => onmessage({ data }), foc: () => FOC, inst: id => ({ uid: 1, sid: id, p: Object.fromEntries((SCEN[id].params || []).map(q => [q.key, q.def])), start: SCEN[id].start, dur: SCEN[id].dur, restore: SCEN[id].restore || 0 }) };`)(undefined, m => sent.push(m), null);
  const until = async done => { const t0 = Date.now(); while (!done()) { if (Date.now() - t0 > 60000) throw new Error("the worker did not finish"); await new Promise(r => setTimeout(r, 5)); } };
  return { ...api, sent, until, result: id => sent.find(m => m.id === id && (m.result || m.error)) };
}
const plain = x => JSON.parse(JSON.stringify(x));

test("the worker's analysis is the same as the studies' analysis, number for number", async () => {
  const w = startWorker(), M = loadModel(); M.applyAirfield("LAX");
  w.send({ start: { id: 1, kind: "advice", airports: ["LAX"], stack: [w.inst("weather")], n: 16, defs: {} } });
  await w.until(() => w.result(1));
  const { runs, ...plan } = M.plan([M.inst("weather")], { n: 16 });
  assert.deepEqual(plain(w.result(1).result), plain(plan));
});
test("asking again reuses the simulated days and gives the same answer", async () => {
  const w = startWorker(), task = { kind: "advice", airports: ["JFK"], stack: [w.inst("runway")], n: 8, defs: {} };
  w.send({ start: { id: 1, ...task } }); await w.until(() => w.result(1)); const days = w.DAYS.size;
  w.send({ start: { id: 2, ...task } }); await w.until(() => w.result(2));
  assert.equal(w.DAYS.size, days); assert.deepEqual(plain(w.result(2).result), plain(w.result(1).result));
});
test("a cancelled job stops and never reports, an analysis goes before a comparison, and the home airport is restored", async () => {
  const w = startWorker(), stack = [w.inst("weather")];
  w.send({ start: { id: 1, kind: "compare", airports: ["LGA", "ORD", "DFW"], mode: "own", on: null, stack, n: 8, defs: {} } });
  await w.until(() => w.DAYS.size > 3);
  w.send({ start: { id: 2, kind: "advice", airports: ["LAX"], stack, n: 8, defs: {} } });
  await w.until(() => w.result(2)); assert.equal(w.result(1), undefined);
  w.send({ cancel: 1 }); const days = w.DAYS.size, messages = w.sent.length; await new Promise(r => setTimeout(r, 200));
  assert.equal(w.JOBS.list.length, 0); assert.equal(w.DAYS.size, days); assert.equal(w.sent.length, messages); assert.equal(w.foc(), "JFK");
});
test("remembered days are limited, and the limit does not change results", async () => {
  const small = startWorker(20), full = startWorker(), task = { id: 1, kind: "advice", airports: ["JFK"], stack: [full.inst("feed")], n: 8, defs: {} };
  for (const w of [small, full]) { w.send({ start: task }); await w.until(() => w.result(1)); }
  assert.ok(small.DAYS.size <= 20); assert.ok(full.DAYS_MAX <= 5000);
  assert.deepEqual(plain(small.result(1).result), plain(full.result(1).result));
});
test("a failed job reports an error and the next one still runs", async () => {
  const w = startWorker();
  w.send({ start: { id: 1, kind: "advice", airports: ["XXX"], stack: [w.inst("weather")], n: 8, defs: {} } });
  w.send({ start: { id: 2, kind: "advice", airports: ["JFK"], stack: [w.inst("feed")], n: 8, defs: {} } });
  await w.until(() => w.result(2)); assert.match(w.result(1).error, /XXX/); assert.ok(w.result(2).result);
});
test("the built simulator page contains a script that parses", async () => {
  const { Script } = await import("node:vm"), page = readFileSync(new URL("../../public/zip2d/airspace.html", import.meta.url), "utf8");
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length); for (const text of scripts) new Script(text);
});
