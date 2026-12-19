import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

// Long sessions: switching, cancelling and replaying must never leave old results, extra work or a stuck screen behind.
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");
const sim = <T,>(page: Page, code: string) => mapFrame(page).locator("body").evaluate((_, c) => (0, eval)(c) as never, code) as Promise<T>;
const ANALYSIS = { timeout: 45_000 };
const done = (page: Page) => expect.poll(() => sim(page, "advise(S.applied.stack).status"), ANALYSIS).toBe("done");
const airport = (page: Page, id: string) => page.locator(".focus-switch button", { hasText: id }).click();
async function open(page: Page, query: string) {
  await page.goto(`/portal?mode=simulation&view=us&${query}`);
  await expect.poll(() => sim(page, "typeof S !== 'undefined' && !!S.base").catch(() => false)).toBe(true);
}

test("switching airports during a comparison stops it and leaves nothing from the old airport", async ({ page }) => {
  test.setTimeout(90_000);
  await open(page, "focus=JFK&scenario=weather&tab=alr"); await done(page);
  await sim(page, "(CMP.mode = 'own', cmpStart(advise(S.applied.stack)), 1)");
  expect(await sim(page, "!!CMP.job")).toBe(true);
  await airport(page, "LAX");
  await expect(mapFrame(page).locator("#toasts")).toContainText("comparison was stopped");
  expect(await sim(page, "[FOC, !!CMP.job, S.applied.stack.length, SIMW.calls.size]")).toEqual(["LAX", false, 0, 0]);
  await expect(page.locator(".sidebar-status strong")).toHaveText("Baseline, no scenario");
  await expect(page.locator(".advice-link")).toHaveCount(0);
  await expect(page).toHaveURL(/focus=LAX/); await expect(page).not.toHaveURL(/scenario=/);
  await expect.poll(() => page.workers()[0].evaluate(() => (0, eval)("JOBS.list.length"))).toBe(0);
});

test("a late result from the previous airport is ignored", async ({ page }) => {
  await open(page, "focus=LAX&scenario=weather&tab=net"); await done(page);
  const link = page.locator(".advice-link"); await expect(link).not.toContainText("Testing"); const before = await link.innerText();
  await sim(page, `(tellParent({ type: 'airspace-zip-advice', focus: 'JFK', status: 'done', best: { name: 'OLD JFK RESULT', recommend: 'response', change: -9999, improved: 16, n: 16 } }),
    tellParent({ type: 'airspace-zip-scenario', focus: 'JFK', names: ['OLD JFK SCENARIO'], ids: ['runway'] }), 1)`);
  await page.waitForTimeout(400);
  expect(await link.innerText()).toBe(before);
  await expect(page.locator(".portal")).not.toContainText("OLD JFK");
});

test("the analysis still works, with the same numbers, when the browser cannot start the worker", async ({ page, browser }) => {
  const key = "JSON.stringify(advise(S.applied.stack))";
  await open(page, "focus=ORD&scenario=runway&tab=net"); await done(page);
  const other = await browser.newPage(); await other.route("**/sim-worker.js*", route => route.abort());
  await open(other, "focus=ORD&scenario=runway&tab=net"); await done(other);
  expect(other.workers()).toHaveLength(0);
  expect(await sim(other, key)).toBe(await sim(page, key));
  await other.close();
});

test("a long comparison can be cancelled and run again, and the page answers while it runs", async ({ page }) => {
  test.setTimeout(90_000);
  await open(page, "focus=JFK&scenario=weather&tab=alr"); await done(page);
  const card = mapFrame(page).locator("#alrAdv");
  await sim(page, "(CMP.mode = 'own', 1)"); await card.locator("[data-cmp-details] > summary").click(); await card.locator("[data-cmp-run]").click();
  await card.locator("[data-cmp-cancel]").click();
  await expect(card.locator("[data-cmp-run]")).toBeEnabled();
  expect(await sim(page, "[!!CMP.job, SIMW.calls.size]")).toEqual([false, 0]);
  await card.locator("[data-cmp-run]").click();
  await page.locator("nav button", { hasText: "Network map" }).click(); // leaving the panel does not stop it
  await expect.poll(() => sim(page, "!CMP.job"), ANALYSIS).toBe(true);
  expect(await sim(page, "[...CMP.cache.values()].at(-1).rows.length")).toBe(8);
});

test("repeating an identical analysis starts no new work", async ({ page }) => {
  await open(page, "focus=JFK&scenario=weather&tab=net"); await done(page);
  const started = await sim(page, "SIMW.next");
  await sim(page, "(() => { for (let i = 0; i < 5; i++) { newSim(S.applied); setView('alr'); setView('net'); } return 1; })()");
  await page.waitForTimeout(500);
  expect(await sim(page, "SIMW.next")).toBe(started);
});

test("many view switches at high speed leave one animation loop, and the hidden map is barely drawn", async ({ page }) => {
  await open(page, "focus=JFK&scenario=weather&tab=net");
  await sim(page, `(() => { window.__n = { frames: 0, loops: 0, draws: 0 }; const raf = window.requestAnimationFrame; window.requestAnimationFrame = f => { if (f === frame) __n.loops++; return raf(f); };
    const d = draw; window.draw = () => { __n.draws++; d(); }; const tick = () => { __n.frames++; raf(tick); }; raf(tick); return 1; })()`);
  await mapFrame(page).locator('#spd [data-s="300"]').click();
  for (let i = 0; i < 4; i++) for (const name of ["Surface", "Impact", "What-if lab", "Saved experiments", "Network map"]) await page.locator("nav button", { hasText: name }).first().click();
  const count = async (ms: number) => { const a = await sim<Record<string, number>>(page, "({ ...__n })"); await page.waitForTimeout(ms); const b = await sim<Record<string, number>>(page, "({ ...__n })"); return { frames: b.frames - a.frames, loops: b.loops - a.loops, draws: b.draws - a.draws }; };
  const open1 = await count(1500);
  expect(Math.abs(open1.loops - open1.frames)).toBeLessThanOrEqual(2); // a second loop would double this
  expect(open1.draws).toBeGreaterThan(3);
  await page.locator("nav button", { hasText: "Impact" }).click(); await page.waitForTimeout(200);
  expect((await count(2000)).draws).toBeLessThanOrEqual(3);
  expect(await sim(page, "S.sim.t <= HORIZON")).toBe(true);
});

test("tasks and alerts from one airport's outage never appear at the next", async ({ page }) => {
  await open(page, "focus=JFK&scenario=comms_tower&tab=net");
  await sim(page, "(S.playing = false, seek(60), 1)");
  expect(await sim(page, "Object.keys(S.seenSrc).length")).toBeGreaterThan(0);
  await airport(page, "LAX"); await expect.poll(() => sim(page, "FOC")).toBe("LAX");
  await sim(page, "(seek(120), 1)");
  expect(await sim(page, "S.tasks.filter(t => /Verify/.test(t.text)).length")).toBe(0);
  expect(await sim(page, "Object.keys(S.seenSrc).length")).toBe(0);
});

test("the assistant never gets one airport's results under another's name, and its answers keep their label", async ({ page }) => {
  const sent: { context: Record<string, unknown> }[] = [];
  await page.route("**/api/status", route => route.fulfill({ json: { server: "ok", ai: { configured: true, state: "unverified", provider: "Groq" } } }));
  await page.route("**/api/assistant", route => { sent.push(route.request().postDataJSON()); return route.fulfill({ json: { kind: "answer", answer: "The result is mixed.", evidence: [], assumptions: [], proposal: null, unsourcedNumbers: [], measuredResult: "JFK, Severe weather. Median change −94 weighted flight-min, 95% interval −487 to +1,254.", source: "s", sourceTimestamp: null, label: "l" } }); });
  await open(page, "focus=JFK&scenario=weather&tab=net"); await done(page);
  await page.getByRole("button", { name: "AI assistant" }).click();
  await expect(page.locator(".advice-link")).not.toContainText("Testing"); await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /Explain the results/ }).click();
  await expect(page.locator(".measured-result")).toContainText("−487 to +1,254");
  await expect(page.locator(".unsourced-note")).toHaveCount(0);
  await expect(page.locator(".assistant-response-foot")).toContainText("JFK · Severe weather");
  expect(sent[0].context).toMatchObject({ focusAirport: "JFK", analysisStatus: "done" }); expect((sent[0].context.responseRanking as unknown[]).length).toBeGreaterThan(0);
  await airport(page, "LAX");
  await page.getByLabel("Ask the AeroFlo assistant").fill("And now?"); await page.keyboard.press("Enter"); // straight after the switch
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1].context).toMatchObject({ focusAirport: "LAX", responseRanking: [], activeScenario: [] });
  await expect(page.locator(".assistant-response-foot").first()).toContainText("JFK · Severe weather");
});

for (const [width, height] of [[1440, 900], [390, 844]]) test(`airport labels never overlap or run off the map at ${width} px, and the focus airport is always named`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await open(page, "focus=JFK&scenario=weather&tab=net"); await sim(page, "(S.playing = false, seek(90), 1)");
  const bad = await sim<string[]>(page, `(() => { const bad = []; for (const id of DETAILED_IDS) { if (FOC !== id) setFocus(id, true); for (const zoom of [1, 2, 4, 8, 14]) { cam.x = AP[id].x; cam.y = AP[id].y; cam.s = usScale() * zoom; drawNet();
    const b = drawAirports.boxes; if (!b.length) bad.push(id + ' ' + zoom + ' no labels'); if (b[0] && (b[0][0] < 0 || b[0][2] > W)) bad.push(id + ' ' + zoom + ' off the map'); if (ctx.getLineDash().length || ctx.globalAlpha !== 1) bad.push(id + ' drawing state leaked'); b.forEach((p, i) => b.slice(i + 1).forEach(q => { if (hits2(p, q)) bad.push(id + ' ×' + zoom); })); } fitUS(); drawNet(); const f = drawAirports.boxes[0]; if (!f || f[0] < 0 || f[2] > W) bad.push(id + ' whole map: name off the map'); } return bad; })()`);
  expect(bad).toEqual([]);
});

test("the research page reports the check against real data exactly, failures included", async ({ page }) => {
  const data = JSON.parse(readFileSync("docs/validation/results.json", "utf8")) as { results: Record<string, { marks: { result: string }[] }> };
  const marks = Object.values(data.results).flatMap(r => r.marks), n = (r: string) => marks.filter(m => m.result === r).length;
  await page.goto("/research#validation"); const section = page.locator("#validation");
  await expect(section).toContainText(`Of ${marks.length} checks`); await expect(section).toContainText(`${n("pass")} passed, ${n("fail")} failed and ${n("not enough data")} had too few days`);
  await expect(section.locator(".verdict-tag", { hasText: "Fail" })).toHaveCount(n("fail"));
  await page.getByText("Traffic seed", { exact: true }).click(); await expect(page.getByText("The same seed always gives the same day")).toBeVisible();
  await page.goto("/about"); await expect(page.locator("#found")).toContainText(`${n("pass")} of ${marks.length} tests passed, ${n("fail")} failed`);
});

test("a name being typed survives the list changing underneath it", async ({ page }) => {
  await open(page, "focus=JFK&tab=exp"); const map = mapFrame(page), add = (name: string) => sim(page, `(() => { const c = newCfg(); c.stack = [mkInst('weather')]; addRun('${name}', c); renderExp(); return 1; })()`);
  await add("one"); await map.getByRole("button", { name: "Rename one" }).click();
  await map.getByRole("textbox", { name: "New name" }).fill("my name"); await add("two"); // as when an analysis finishes
  await map.getByRole("button", { name: "Save name" }).click();
  await expect(map.locator(".exp-name").last()).toHaveText("my name");
});

test("a shared link opens the same setup for someone with a fresh browser", async ({ page, browser }) => {
  await open(page, "focus=ORD&tab=net");
  const setup = "JSON.stringify([FOC, S.applied.stack.map(s => [s.sid, s.p, s.start, s.dur]), onKeys(S.applied).map(m => [m.k ?? m.key, S.applied.mit[m.k ?? m.key]])])";
  // Airport, scenario, severity, timing and one response, all different from the defaults.
  const link = await sim<string>(page, "(() => { const c = newCfg(), d = SCEN.weather, i = mkInst('weather', { start: 75, dur: 95 }); for (const q of d.params) if (typeof q.def === 'number') i.p[q.key] = q.min; c.stack = [i]; c.mit.gdp = { on: true, at: 20, dur: 50 }; newSim(c); return String(setupLink(c, FOC, 16)); })()");
  const context = await browser.newContext(), other = await context.newPage();
  await other.goto(link);
  await expect.poll(() => sim(other, "S.applied.stack.length").catch(() => 0)).toBe(1);
  expect(await sim(other, setup)).toBe(await sim(page, setup)); expect(await sim(other, "FOC")).toBe("ORD");
  await context.close();
});
