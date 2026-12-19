import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

// Saved experiments, airports, links and the numbers shown beside a recommendation.
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");
const sim = <T,>(page: Page, code: string) => mapFrame(page).locator("body").evaluate((_, c) => (0, eval)(c) as never, code) as Promise<T>;
const ready = (page: Page) => expect.poll(() => sim(page, "typeof S !== 'undefined' && !!S.base").catch(() => false)).toBe(true);
const focus = (page: Page, id: string) => page.locator(`.focus-switch button`, { hasText: id }).click();
const save = async (page: Page, name: string) => {
  const map = mapFrame(page);
  await map.locator("#runName").fill(name);
  await map.locator("#bRun").click();
  await expect(map.locator("#toasts")).toContainText(`Saved "${name}"`);
};
const AIRPORTS = ["JFK", "LGA", "EWR", "LAX", "ORD", "DFW", "IAH", "DTW"];

test.describe("saved experiments", () => {
  test("survive airport switches and a refresh, and reopen with their exact settings", async ({ page }) => {
    test.setTimeout(180_000); // about 16 s on a laptop and several times that on shared CI runners
    await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=JFK&tab=lab");
    await ready(page);
    const map = mapFrame(page);
    await map.locator('#v-lab input[data-n="dur"]').first().fill("95");
    await save(page, "JFK storm 95");
    const jfkScore = await sim<number>(page, "Math.round(runScore(S.runs[0]))");

    await focus(page, "LAX");
    await expect.poll(() => sim(page, "FOC")).toBe("LAX");
    expect(await sim(page, "S.runs.length")).toBe(1);
    await page.getByRole("button", { name: "What-if lab" }).click();
    await sim(page, "(S.cfg = newCfg(), S.cfg.stack = [mkInst('runway')], S.cfg.mit.gdp = { on: true, at: 20, dur: 60 }, renderLab(), 1)");
    await save(page, "LAX runway");

    await focus(page, "JFK");
    await expect.poll(() => sim(page, "FOC")).toBe("JFK");
    expect(await sim(page, "S.runs.map(r => r.focus + ':' + r.name)")).toEqual(["JFK:JFK storm 95", "LAX:LAX runway"]);

    await page.reload();
    await ready(page);
    await page.getByRole("button", { name: /Saved experiments/ }).click();
    await expect(map.locator(".exp-card")).toHaveCount(2);

    await map.locator(".exp-card", { hasText: "LAX runway" }).getByRole("button", { name: "Open in lab" }).click();
    await expect(map.locator(".exp-note")).toContainText("Running it again gives the saved disruption score");
    expect(await sim(page, "[FOC, S.cfg.stack.map(s => s.sid).join(), S.cfg.mit.gdp.on, S.cfg.mit.gdp.at, S.cfg.mit.gdp.dur]")).toEqual(["LAX", "runway", true, 20, 60]);
    await expect(page.locator(".focus-switch button[aria-checked=true]")).toHaveText(/LAX/);

    await page.getByRole("button", { name: /Saved experiments/ }).click();
    await map.locator(".exp-card", { hasText: "JFK storm 95" }).getByRole("button", { name: "Open in lab" }).click();
    await expect(map.locator(".exp-note")).toContainText("gives the saved disruption score");
    expect(await sim(page, "[FOC, S.cfg.stack[0].sid, S.cfg.stack[0].dur, onKeys(S.cfg).length]")).toEqual(["JFK", "weather", 95, 0]);
    expect(await sim(page, "Math.round(runScore(S.runs[0]))")).toBe(jfkScore);
  });

  test("can be renamed, deleted on purpose only, and cleared only after confirming", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=EWR&tab=lab");
    await ready(page);
    const map = mapFrame(page);
    await save(page, "one"); await save(page, "two");
    await page.getByRole("button", { name: /Saved experiments/ }).click();
    await map.getByRole("button", { name: "Rename one" }).click();
    await map.getByRole("textbox", { name: "New name" }).fill("first <b>try</b>");
    await map.getByRole("button", { name: "Save name" }).click();
    await expect(map.locator(".exp-name").last()).toHaveText("first <b>try</b>");
    await expect(map.getByRole("button", { name: "Rename first <b>try</b>" })).toBeFocused();

    await map.getByRole("button", { name: "Delete two" }).click();
    await map.getByRole("button", { name: "Keep" }).click();
    await expect(map.locator(".exp-card")).toHaveCount(2);
    await map.getByRole("button", { name: "Delete two" }).click();
    await map.locator("#expDelete").click();
    await expect(map.locator(".exp-card")).toHaveCount(1);
    await map.getByRole("button", { name: "Delete all…" }).click();
    await expect(map.locator("#modal")).toContainText("cannot be undone");
    await map.locator("body").press("Escape");
    await expect(map.locator(".exp-card")).toHaveCount(1);
    await map.getByRole("button", { name: "Delete all…" }).click();
    await map.locator("#expDelete").click();
    await expect(map.locator(".exp-empty")).toBeVisible();
    await page.reload(); await ready(page);
    expect(await sim(page, "S.runs.length")).toBe(0);
  });

  test("comparison says what can and cannot be compared", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&focus=JFK&tab=exp");
    await ready(page);
    const map = mapFrame(page);
    await sim(page, `(() => { const go = (id, mit) => { if (FOC !== id) setFocus(id, true); const c = newCfg(); c.stack = [mkInst('weather')]; if (mit) c.mit[mit] = { on: true, at: 10, dur: 40 }; addRun(id + (mit || ' none'), c); };
      go('JFK'); go('JFK', 'gdp'); go('LAX'); S.runs.push({ ...S.runs[0], id: 'old', name: 'old model', model: { ...S.runs[0].model, version: '1.9.0' } }); renderExp(); return 1; })()`);
    const tick = (name: string) => map.getByRole("checkbox", { name: `Compare ${name}`, exact: true }).click();
    await tick("JFK none"); await tick("JFKgdp");
    await expect(map.locator(".exp-compat")).toContainText("Directly comparable");
    await expect(map.getByRole("columnheader", { name: "Second minus first" })).toBeVisible();
    await tick("JFKgdp"); await tick("LAX none");
    await expect(map.locator(".exp-compat")).toContainText("different airports (JFK, LAX)");
    await expect(map.getByRole("columnheader", { name: "Second minus first" })).toHaveCount(0);
    await tick("LAX none"); await tick("old model");
    await expect(map.locator(".exp-compat")).toContainText("different model versions");
    await expect(map.locator("#expChart")).toHaveCount(0);
  });

  test("exports keep each airport's own normal day, seed and versions, and use no keys", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&focus=JFK&tab=exp");
    await ready(page);
    const map = mapFrame(page);
    await sim(page, `(() => { for (const id of ['JFK', 'DTW']) { if (FOC !== id) setFocus(id, true); const c = newCfg(); c.stack = [mkInst('weather')]; c.mit.gdp = { on: true, at: 10, dur: 40 }; addRun(id, c); } setFocus('ORD', true); renderExp(); return 1; })()`);
    const [json] = await Promise.all([page.waitForEvent("download"), map.getByRole("button", { name: "Export all (JSON)" }).click()]);
    expect(json.suggestedFilename()).toMatch(/^aeroflo-experiments-JFK-DTW-/);
    const text = readFileSync((await json.path())!, "utf8"), doc = JSON.parse(text);
    const runs = (doc.runs ?? doc) as Record<string, unknown>[];
    expect(runs).toHaveLength(2);
    expect(text).not.toMatch(/gsk_|api[_-]?key/i);
    const saved = await sim<number[]>(page, "S.runs.map(r => r.baseline.depN)");
    expect(saved[0]).not.toBe(saved[1]);
    const [csv] = await Promise.all([page.waitForEvent("download"), map.getByRole("button", { name: "Export all (CSV)" }).click()]);
    const lines = readFileSync((await csv.path())!, "utf8").trim().split("\n");
    expect(new Set(lines.slice(1).map(l => l.split(",")[5]))).toEqual(new Set(["JFK", "DTW"])); // one row per measure, each with its airport
  });

  test("a custom scenario can be reopened after it is deleted, and never gets a partial link", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&focus=IAH&tab=lab");
    await ready(page);
    const map = mapFrame(page);
    const id = await sim<string>(page, `(() => { const id = customId(); reg({ id, params: [], custom: true, name: 'My storm', cat: 'Custom', blurb: '', start: 30, dur: 60, restore: 20, staticEvents: [{ k: 'rate', ap: 'IAH', m: .5 }] });
      const c = newCfg(); c.stack = [mkInst('weather'), mkInst(id)]; saveExperiment('mixed', c); S.cfg = c; newSim(c); updateChip(); delete SCEN[id]; return id; })()`);
    expect(id).toMatch(/^custom_/);
    await expect(page.locator(".link-none")).toContainText("can't go in a link");
    await page.getByRole("button", { name: /Saved experiments/ }).click();
    await map.getByRole("button", { name: "Copy link to mixed" }).click();
    await expect(map.locator("#toasts")).toContainText("cannot go in a link");
    await map.getByRole("button", { name: "Open in lab" }).click();
    await expect(map.locator(".exp-note")).toContainText("gives the saved disruption score");
  });

  test("storage that is blocked is reported, and unreadable items are kept", async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem("aeroflo.experiments", JSON.stringify({ v: 9, items: [{ id: "future", shape: "unknown" }] })); });
    await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=JFK&tab=exp");
    await ready(page);
    const map = mapFrame(page);
    await sim(page, "(saveExperiment('kept', S.cfg.stack.length ? S.cfg : (() => { const c = newCfg(); c.stack = [mkInst('weather')]; return c; })()), renderExp(), 1)");
    await expect(map.locator("#expMain")).toContainText("could not be read by this version. Nothing was deleted");
    expect(await sim(page, "JSON.parse(localStorage.getItem('aeroflo.experiments')).items.map(x => x.id).includes('future')")).toBe(true);
    await sim(page, "(Storage.prototype.setItem = () => { throw new Error('full') }, saveExperiment('lost', S.runs[0].cfg), renderExp(), 1)");
    await expect(map.locator("#toasts")).toContainText("for this visit only");
    await expect(map.locator("#expMain [role=alert]")).toContainText("Export the ones you want to keep");
  });
});

test("an experiment shows the same score and percentage as the advisor and the export", async ({ page }) => {
  await page.goto("/portal?mode=simulation&view=us&focus=JFK&tab=exp");
  await ready(page);
  const r = await sim<Record<string, number>>(page, `(() => { const c = newCfg(); c.stack = [mkInst('weather')]; addRun('plain', c); const g = newCfg(); g.stack = [mkInst('weather')]; g.mit.gdp = { on: true, at: 10, dur: 40 }; addRun('gdp', g);
    const [p, w] = S.runs, rec = runRecord(w).changes.vsSameScenarioWithoutResponses.score;
    return { plain: runScore(p), withGdp: runScore(w), pair: expPair(w).baseScore, pairWith: expPair(w).withScore, recBase: rec.baseline, recRun: rec.run }; })()`);
  expect(r.plain).toBeCloseTo(r.pair, 6); expect(r.withGdp).toBeCloseTo(r.pairWith, 6);
  expect(r.recBase).toBeCloseTo(r.plain, 1); expect(r.recRun).toBeCloseTo(r.withGdp, 1);
  expect(Math.round(r.plain)).toBe(4875); // the no-response score published for this case in Impact
});

test.describe("links and airports", () => {
  for (const id of AIRPORTS) test(`a link made at ${id} reopens the same setup at ${id}`, async ({ page, context }) => {
    await page.goto(`/portal?mode=simulation&view=us&focus=${id}&tab=lab`);
    await ready(page);
    const link = await sim<string>(page, `(() => { const c = newCfg(), s = mkInst('weather', { start: 45, dur: 110 }); c.stack = [s]; c.mit.gdp = { on: true, at: 25, dur: 75 }; window.__score = Math.round(runHeadless(cloneCfg(c), HORIZON, SEED).result.avgJfkDep * 1000); return setupLink(c, FOC, 32); })()`);
    const score = await sim<number>(page, "window.__score");
    const fresh = await context.newPage();
    await fresh.goto(link); await ready(fresh);
    await expect.poll(() => sim(fresh, "[FOC, S.applied.stack.map(s => [s.sid, s.start, s.dur].join()).join(), S.applied.mit.gdp.on, S.applied.mit.gdp.at, S.applied.mit.gdp.dur, ADV.nEval]")).toEqual([id, "weather,45,110", true, 25, 75, 32]);
    expect(await sim(fresh, "Math.round(runHeadless(cloneCfg(S.applied), HORIZON, SEED).result.avgJfkDep * 1000)")).toBe(score);
    await expect(fresh.locator(".link-notice")).toHaveCount(0);
  });

  test("a link for a network-only airport says so and does not run at JFK", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&focus=SFO&scenario=weather");
    await ready(page);
    await expect(page.locator(".link-notice")).toContainText("SFO, which is a network-only airport");
    await page.waitForTimeout(500);
    expect(await sim(page, "S.applied.stack.length")).toBe(0);
    await page.getByRole("button", { name: "Dismiss notice about this link" }).click();
    await expect(page.locator(".link-notice")).toHaveCount(0);
  });

  test("another model version, unknown scenarios and unreadable settings stay explained", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&focus=JFK&scenario=weather,nosuch&model=1.0.0");
    await expect(page.locator(".link-notice")).toContainText("no scenario called nosuch");
    await expect(page.locator(".link-notice")).toContainText("made with model 1.0.0");
    await page.goto("/portal?mode=simulation&view=us&focus=JFK&scenario=weather&setup=garbage");
    await expect(page.locator(".link-notice")).toContainText("loaded with default severity");
  });

  test("a blocked clipboard shows the link to copy by hand", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) } }));
    await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=JFK");
    await ready(page);
    await page.getByRole("button", { name: "Copy scenario link" }).click();
    await expect(page.locator(".link-manual input")).toHaveValue(/focus=JFK/);
  });

  test("number fields stay inside the limits that links and the model accept", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=JFK&tab=lab");
    await ready(page);
    const field = mapFrame(page).locator('#v-lab input[data-n="dur"]').first();
    await field.fill("0"); await field.blur();
    expect(await sim<number>(page, "S.cfg.stack[0].dur")).toBeGreaterThanOrEqual(5);
    expect(await sim(page, "!!decodeSetup(encodeSetup(S.cfg))")).toBe(true);
  });
});

test("the number of screened options is explained and adds up at every airport", async ({ page }) => {
  await page.goto("/portal?mode=simulation&view=us&focus=JFK&tab=lab");
  await ready(page);
  const rows = await sim<{ id: string; tested: number; text: string; parts: number; base: number }[]>(page, `${JSON.stringify(AIRPORTS)}.map(id => { if (FOC !== id) setFocus(id, true); const stack = [mkInst('weather')], plan = advPlan(8); let q = plan.next(); while (!q.done) q = plan.next(advDay(stack, q.value.on, q.value.seed)); const a = q.value, p = advParts(a.base, null); return { id, tested: a.tested, text: optionsTxt(a), parts: Math.round(p.depDelay + p.originWait + p.holding + p.diversions), base: Math.round(a.baseCost) }; })`);
  expect(rows.map(r => r.id)).toEqual(AIRPORTS);
  for (const r of rows) {
    const numbers = r.text.match(/^(\d+) options: each of the 7 responses on its own(?:, (\d+) pairs? of the best ones)?(?:(?: and|,) (\d+) other start times? for the best one)?/)!;
    expect(numbers, r.text).not.toBeNull();
    expect(7 + Number(numbers[2] ?? 0) + Number(numbers[3] ?? 0)).toBe(r.tested);
    expect(Math.abs(r.parts - r.base), r.id).toBeLessThanOrEqual(2);
  }
});

test("an analysis waiting when the airport changes is dropped, never filed under the wrong airport", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/portal?mode=simulation&view=us&focus=JFK&tab=net");
  await ready(page);
  // One analysis running and one waiting at JFK, then a switch to LAX, where a new one is asked for.
  expect(await sim(page, `(() => { const at = dur => [mkInst("weather", { dur })]; advise(at(120)); advNextJob(); advise(at(95)); const waiting = ADV.pending.size; setFocus("LAX", true); advise(at(60)); return [!!ADV.job, waiting]; })()`)).toEqual([true, 1]);
  await expect.poll(() => sim(page, "!ADV.job && !ADV.pending.size && ADV.cache.size > 0"), { timeout: 90_000 }).toBe(true);
  expect(await sim(page, "[...ADV.cache].map(([key, a]) => key.slice(0, 3) + ':' + a.focus)")).toEqual(["LAX:LAX"]);
});
