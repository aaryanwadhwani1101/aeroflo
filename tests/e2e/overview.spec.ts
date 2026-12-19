import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

// The airport overview, network impact, quick scenarios and importing.
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");
const sim = <T,>(page: Page, code: string) => mapFrame(page).locator("body").evaluate((_, c) => (0, eval)(c) as never, code) as Promise<T>;
const ready = (page: Page) => expect.poll(() => sim(page, "typeof S !== 'undefined' && !!S.base").catch(() => false)).toBe(true);
const open = async (page: Page, query: string) => { await page.goto(`/portal?mode=simulation&view=us&${query}`); await ready(page); if (/scenario=/.test(query)) await expect.poll(() => sim(page, "S.applied.stack.length")).toBeGreaterThan(0); };
const at = (page: Page, minute: number) => sim(page, `(S.playing = false, seek(${minute}), refreshPanels(true), 1)`);
const AIRPORTS = ["JFK", "LGA", "EWR", "LAX", "ORD", "DFW", "IAH", "DTW"];

test.describe("airport overview", () => {
  test("shows the simulation's own numbers and follows the airport, the time and the scenario", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, "focus=JFK&tab=net");
    const card = mapFrame(page).locator("#netCard"), cell = (label: string) => card.locator(`.kv > div:has(label:text-is("${label}"))`);
    await at(page, 100);
    await expect(card).toContainText("John F. Kennedy Intl"); await expect(card).toContainText("09:40"); await expect(card).toContainText("No scenario.");
    // With no scenario, nothing can differ from the normal day.
    for (const label of ["Arrivals", "Departures", "Departure queue", "Airborne holding", "Average delay"]) await expect(cell(label)).toContainText("same as normal");
    await expect(card.locator(".ov-net")).toHaveCount(0);

    await sim(page, "(S.cfg = newCfg(), S.cfg.stack = [mkInst('weather')], newSim(S.cfg), 1)"); await at(page, 200);
    await expect(card).toContainText("11:20"); await expect(card).toContainText("Severe weather ended 10:30");
    const now = await sim<{ q: number; arr: number; delay: string }>(page, "({ q: S.sim.A.JFK.q.length, arr: S.sim.A.JFK.ev.filter(e => e.k === 'arr').length, delay: f1(S.sim.A.JFK.delay60) })");
    await expect(cell("Departure queue").locator("b")).toHaveText(String(now.q)); await expect(cell("Arrivals").locator("b")).toHaveText(String(now.arr)); await expect(cell("Average delay").locator("b")).toHaveText(now.delay);
    await expect(cell("Average delay")).toContainText("above normal");

    for (const id of AIRPORTS) {
      await sim(page, `(setFocus('${id}'), 1)`); await expect(card.locator(".ov-head b")).toHaveText(id);
      await expect(card).toContainText(await sim<string>(page, `AP['${id}'].name`));
      await expect(card).toContainText("Detailed model.");
    }
  });

  test("a network-only airport says what the model does not have", async ({ page }) => {
    await open(page, "focus=JFK&tab=net");
    const card = mapFrame(page).locator("#netCard");
    await sim(page, "(S.sel = 'DEN', refreshPanels(true), 1)");
    await expect(card).toContainText("Network-only airport."); await expect(card).toContainText("no runways, surface view or scenarios of its own");
    await expect(card.locator("[data-focus]")).toHaveCount(0);
    await sim(page, "(S.sel = 'LAX', refreshPanels(true), 1)");
    await card.getByRole("button", { name: "Make LAX the focus airport" }).click();
    await expect.poll(() => sim(page, "FOC")).toBe("LAX");
  });

  test("network impact is measured against the normal day, and says so when there is none", async ({ page }) => {
    await open(page, "focus=JFK&scenario=weather&tab=net");
    const map = mapFrame(page), box = map.locator(".ov-net");
    await at(page, 200);
    // The same sums, worked out here from two separate simulations.
    const own = await sim<{ n: number; total: number }>(page, `(() => { const run = c => { const s = new Sim(c, { seed: SEED }); while (s.t < 200) s.step(); return s.ripple(); }, a = run(cloneCfg(S.applied)), b = run(newCfg()), d = Object.keys(a).map(k => a[k].sum - (b[k] ? b[k].sum : 0)).filter(x => x >= 5); return { n: d.length, total: Math.round(d.reduce((x, y) => x + y, 0)) }; })()`);
    expect(own.n).toBeGreaterThan(3);
    await expect(box).toContainText(`${own.n} other airports are picking up delay from JFK: ${own.total} extra delay-minutes`);
    await box.getByRole("button", { name: "See every airport in Impact" }).click();
    await expect(map.locator("#alrNet tbody tr")).toHaveCount(own.n);
    await expect(map.locator("#alrNet")).toContainText("JFK's own delay is not included");

    await page.goto("/portal?mode=simulation&view=us&focus=LAX&scenario=weather&tab=net"); await ready(page); await expect.poll(() => sim(page, "FOC + S.applied.stack.length")).toBe("LAX1");
    await at(page, 10); await expect(box).toContainText("The scenario starts at 08:30. Nothing has reached other airports yet.");
    await at(page, 200); await expect(box).toContainText("No measurable effect at other airports");
  });

  test("folds away with the keyboard, remembers it, and gives the space back to the map", async ({ page }) => {
    await open(page, "focus=JFK&tab=net");
    const map = mapFrame(page), head = map.locator(".ov-head");
    await expect(head).toHaveAttribute("aria-expanded", "true");
    const before = await sim<number>(page, "cam.s");
    await head.focus(); await page.keyboard.press("Enter");
    await expect(head).toHaveAttribute("aria-expanded", "false"); await expect(head).toBeFocused(); await expect(map.locator(".ov-body")).toHaveCount(0);
    expect(await sim<number>(page, "cam.s")).toBeGreaterThanOrEqual(before);
    await page.reload(); await ready(page); await expect(head).toHaveAttribute("aria-expanded", "false");
  });

  test("starts folded on a phone and opens as a card", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); await open(page, "focus=ORD&tab=net");
    const map = mapFrame(page), head = map.locator(".ov-head");
    await expect(head).toHaveAttribute("aria-expanded", "false"); await head.click();
    await expect(map.locator("#netCard")).toContainText("O'Hare");
    const fits = await sim<boolean>(page, "(() => { const r = document.querySelector('#netCard').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= document.querySelector('#tl').getBoundingClientRect().top; })()");
    expect(fits).toBe(true);
  });
});

test.describe("quick scenario", () => {
  test("every problem and preset shows its settings, loads, and opens in the lab", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, "focus=JFK&tab=net");
    const map = mapFrame(page), panel = map.locator("#netR"), choices = await sim<[string, string[]][]>(page, "[...PRESETS.map(p => ['p:' + p.id, p.stack.map(s => s[0])]), ...Object.keys(SCEN).map(id => ['s:' + id, [id]])]");
    expect(choices.filter(c => c[0].startsWith("s:")).length).toBe(7);
    for (const [value, ids] of choices) {
      if (!await panel.isVisible()) await map.getByRole("button", { name: /^Quick scenario/ }).click();
      await panel.locator(`input[value="${value}"]`).check();
      await expect(panel.locator(".lib-set")).toHaveCount(ids.length); await expect(panel.locator(".lib-set").first()).toContainText("When");
      const load = panel.getByRole("button", { name: "Load at JFK" }); await expect(load).toBeInViewport({ ratio: 1 }); await load.click();
      await expect(panel).toBeHidden(); expect(await sim(page, "S.applied.stack.map(s => s.sid)")).toEqual(ids);
    }
    await map.getByRole("button", { name: /^Quick scenario/ }).click(); await panel.locator('input[value="s:weather"]').check();
    await panel.getByRole("button", { name: "Add to what is running" }).click();
    expect(await sim(page, "S.applied.stack.map(s => s.sid)")).toEqual(["surface", "weather"]);
    await map.getByRole("button", { name: /^Quick scenario/ }).click(); await panel.getByRole("button", { name: "Open in What-if lab" }).click();
    expect(await sim(page, "[S.view, S.cfg.stack.map(s => s.sid).join()]")).toEqual(["lab", "surface,weather"]);
    await sim(page, "(setView('net'), 1)"); await map.getByRole("button", { name: /^Quick scenario/ }).click(); await panel.getByRole("button", { name: "Clear scenario" }).click();
    expect(await sim(page, "S.applied.stack.length")).toBe(0);
  });

  test("a preset can be changed before it runs and works at all eight airports", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, "focus=JFK&tab=net"); const map = mapFrame(page);
    await map.getByRole("button", { name: /^Quick scenario/ }).click(); await map.locator('#netR input[value="p:double"]').check(); await map.getByRole("button", { name: "Customize first" }).click();
    await expect(map.locator(".lib-note")).toContainText("two problems together"); expect(await sim(page, "S.applied.stack.length")).toBe(0); // nothing ran yet
    for (const id of AIRPORTS) expect(await sim(page, `(setFocus('${id}'), PRESETS.map(p => { const c = newCfg(); c.stack = presetStack(p); const s = new Sim(c, { seed: SEED }); while (s.t < HORIZON) s.step(); return s.t; }))`)).toEqual([360, 360, 360, 360]);
  });
});

test.describe("importing experiments", () => {
  const exportAll = async (page: Page) => { await sim(page, "(setView('exp'), 1)"); const [d] = await Promise.all([page.waitForEvent("download"), mapFrame(page).getByRole("button", { name: "Export all (JSON)" }).click()]); return readFileSync(await d.path(), "utf8"); };
  const choose = async (page: Page, text: string) => { const map = mapFrame(page); await sim(page, "(setView('exp'), 1)"); await map.locator("[data-import]:visible").first().click(); await map.locator("#impFile").setInputFiles({ name: "aeroflo.json", mimeType: "application/json", buffer: Buffer.from(text) }); };

  test("export, then import in a fresh browser, gives exactly the same results at every airport", async ({ page, browser }) => {
    test.setTimeout(180_000);
    await open(page, "focus=JFK&tab=lab");
    for (const id of AIRPORTS) await sim(page, `(setFocus('${id}'), (() => { const c = newCfg(); c.mit = defMit(); c.mit.gdp = { on: true, at: 25, dur: 70 }; c.stack = [mkInst('weather', { start: 45, dur: 110, restore: 15 }), mkInst('runway', { start: 60 })]; c.stack[0].p.sev = 0.55; return !!addRun('Storm ${id}', c); })())`);
    await sim(page, `(() => { regCustom({ id: 'custom_test', name: 'My <b>own</b> problem', blurb: 'Half capacity', start: 40, dur: 80, restore: 10, staticEvents: [{ k: 'cap', ap: 'DTW', m: 0.5 }] }); const c = newCfg(); c.mit = defMit(); c.stack = [mkInst('custom_test')]; return !!addRun('Custom', c); })()`);
    const want = await sim<object[]>(page, "S.runs.map(r => { const x = runRecord(r); return [x.run.name, x.focusAirport, x.metrics, x.score, x.responses, x.scenarios.map(s => [s.name, s.startMin, s.durationMin, s.recoveryMin, s.params])]; })");
    expect(want.length).toBe(9);
    const file = await exportAll(page);

    const fresh = await (await browser.newContext()).newPage(); await open(fresh, "focus=LAX&tab=exp"); const map = mapFrame(fresh);
    await sim(fresh, "(addRun('Already here', (() => { const c = newCfg(); c.mit = defMit(); c.stack = [mkInst('feed')]; return c; })()), 1)");
    await choose(fresh, file);
    await expect(map.locator("#impOut")).toContainText("Preview: 9 experiments"); expect(await sim(fresh, "S.runs.length")).toBe(1); // nothing is added before the button
    await expect(map.locator("#impOut")).toContainText("My <b>own</b> problem"); await expect(map.locator("#impOut b b, #impOut h5 b")).toHaveCount(0); // shown as text, not markup
    await map.locator("#impGo").click(); await expect.poll(() => sim(fresh, "S.runs.length")).toBe(10);
    const got = "S.runs.filter(r => r.imported).map(r => { const x = runRecord(r); return [x.run.name, x.focusAirport, x.metrics, x.score, x.responses, x.scenarios.map(s => [s.name, s.startMin, s.durationMin, s.recoveryMin, s.params])]; })";
    const key = (x: unknown) => JSON.stringify((x as string[][]).slice().sort((a, b) => a[0].localeCompare(b[0])));
    expect(key(await sim(fresh, got))).toBe(key(want));
    expect(await sim(fresh, "[FOC, S.runs.some(r => r.name === 'Already here'), S.runs.filter(r => r.imported).every(r => r.imported.same === true)]")).toEqual(["LAX", true, true]);
    await fresh.reload(); await ready(fresh); expect(await sim(fresh, "S.runs.length")).toBe(10);
    await sim(fresh, "(openExperiment(S.runs.find(r => r.name === 'Storm DTW').id, 'lab'), 1)"); await expect.poll(() => sim(fresh, "FOC + S.cfg.stack[0].p.sev + S.cfg.mit.gdp.at")).toBe("DTW0.5525");
    await fresh.context().close();
  });

  test("explains files it cannot use, and what it filled in", async ({ page }) => {
    await open(page, "focus=JFK&tab=lab"); const map = mapFrame(page), out = map.locator("#impOut");
    await sim(page, "(addRun('One', (() => { const c = newCfg(); c.mit = defMit(); c.stack = [mkInst('weather')]; return c; })()), 1)");
    const good = JSON.parse(await exportAll(page)), rec = Array.isArray(good) ? good[0] : good, change = (f: (r: typeof rec) => void) => { const r = structuredClone(rec); f(r); return JSON.stringify(r); };
    const bad: [string, RegExp][] = [
      ["{ not json", /not a complete JSON file/], ["[]", /empty/], ['{"a":1}', /no "schema" field/], ["[7]", /not an experiment/],
      [change(r => { r.schema = "aeroflo.run-record/99"; }), /newer version/], [change(r => { r.schema = "other/1"; }), /does not know/],
      [change(r => { delete r.focusAirport; }), /focus airport is missing/], [change(r => { r.focusAirport = "DEN"; }), /no detailed model/], [change(r => { r.focusAirport = "constructor"; }), /no detailed model/],
      [change(r => { delete r.scenarios; }), /list of scenarios is missing/], [change(r => { r.scenarios[0].id = "toString"; }), /not a scenario/], [change(r => { r.scenarios[0].params.sev = 9; }), /not a valid severity/],
      [change(r => { r.scenarios[0].startMin = -5; }), /start must be/], [change(r => { r.scenarios[0].durationMin = "60"; }), /duration must be/], [change(r => { r.responses[0].key = "nope"; r.responses[0].on = true; }), /not a response/],
      [change(r => { r.scenarios[0].definition = { staticEvents: [{ k: "cap", ap: "JFK", m: 50 }] }; }), /does not understand/],
    ];
    for (const [text, reason] of bad) { await choose(page, text); await expect(out).toContainText(reason); await expect(map.locator("#impGo")).toHaveCount(0); await page.keyboard.press("Escape"); await sim(page, "(closeModal(), 1)"); }
    await choose(page, change(r => { r.seed = 12; r.model.version = "1.0.0"; delete r.responses; delete r.scenarios[0].params.sev; r.run.name = "<img src=x onerror=alert(1)>"; }));
    for (const reason of [/traffic seed 12/, /made with model 1\.0\.0/, /does not list responses/, /severity is missing, so the default \(70%\)/]) await expect(out).toContainText(reason);
    await expect(out.locator("img")).toHaveCount(0); await map.locator("#impGo").click();
    await expect.poll(() => sim(page, "S.runs.length")).toBe(2); expect(await sim(page, "S.runs.some(r => r.name === 'One')")).toBe(true);
  });

  test("results that do not match the file are reported, not hidden", async ({ page }) => {
    await open(page, "focus=JFK&tab=lab"); const map = mapFrame(page);
    await sim(page, "(addRun('One', (() => { const c = newCfg(); c.mit = defMit(); c.stack = [mkInst('weather')]; return c; })()), 1)");
    const text = await exportAll(page), list = JSON.parse(text), rec = Array.isArray(list) ? list[0] : list, empty = structuredClone(rec), part = Object.values(rec.metrics)[0] as Record<string, number>, k = Object.keys(part).find(x => typeof part[x] === "number")!; part[k] += 1; rec.run.name = "Changed"; empty.metrics = {}; empty.score = {};
    await choose(page, JSON.stringify(rec)); await map.locator("#impGo").click();
    await expect(map.locator("#expMain")).toContainText("different numbers from the file");
    // A file without any results has nothing to agree with, so it must not be called a match.
    await choose(page, JSON.stringify(empty)); await map.locator("#impGo").click();
    await expect.poll(() => sim(page, "S.runs.filter(r => r.imported).map(r => r.imported.same)")).toEqual(expect.arrayContaining([false, null]));
  });
});

test("no view shows an unfinished placeholder or a broken number", async ({ page }) => {
  test.setTimeout(120_000);
  await open(page, "focus=JFK&scenario=weather,runway&tab=net");
  for (const id of ["JFK", "LAX"]) {
    await sim(page, `(setFocus('${id}'), S.cfg = newCfg(), S.cfg.stack = [mkInst('weather')], newSim(S.cfg), 1)`); await at(page, 150);
    for (const view of ["net", "sfc", "lab", "deg", "alr", "exp"]) {
      await sim(page, `(setView('${view}'), document.querySelectorAll('details').forEach(d => d.open = true), refreshPanels(true), 1)`);
      const bad = await sim<string[]>(page, "(() => { const all = [document.body.innerText, ...[...document.querySelectorAll('[aria-label],[title],[placeholder]')].flatMap(e => ['aria-label', 'title', 'placeholder'].map(a => e.getAttribute(a) || ''))].join('\\n'); return all.match(/.{0,30}(\\$\\{|\\bundefined\\b|\\bNaN\\b|\\[object).{0,30}/g) || []; })()");
      expect(bad, `${id} ${view}`).toEqual([]);
    }
  }
});

test("an aircraft can be picked while the map plays at 300x", async ({ page }) => {
  await open(page, "focus=JFK&tab=net"); await mapFrame(page).locator('#spd button[data-s="300"]').click();
  let picked = false;
  for (let i = 0; i < 8 && !picked; i++) {
    const spot = await sim<[number, number] | null>(page, "(() => { const h = LASTHIT.find(p => p.x > 400 && p.x < innerWidth - 300 && p.y > 150 && p.y < innerHeight - 150); return h ? [h.x, h.y] : null; })()");
    if (!spot) { await page.waitForTimeout(150); continue; }
    const b = (await page.locator("iframe.zip2d-frame").boundingBox())!; await page.mouse.click(b.x + spot[0], b.y + spot[1]); picked = await sim(page, "!!S.pick");
  }
  expect(picked).toBe(true);
});

test("scenario labels on the map never cover another label or the airport marker", async ({ page }) => {
  test.setTimeout(120_000);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 }); await open(page, "focus=JFK&scenario=weather,runway&tab=net");
    for (const id of AIRPORTS) {
      await sim(page, `(setFocus('${id}'), S.cfg = newCfg(), S.cfg.stack = [mkInst('weather'), mkInst('runway')], newSim(S.cfg), fitUS(), 1)`); await at(page, 80);
      await page.waitForTimeout(350);
      const bad = await sim<string[]>(page, "(() => { const B = drawAirports.boxes, [x, y] = w2s(AP[FOC].x, AP[FOC].y), out = []; if (focusEffects(S.sim.fx).length < 2) out.push('no scenario labels'); B.forEach((a, i) => { B.slice(i + 1).forEach(b => hits2(a, b) && out.push('overlap')); if (a[0] < 0 || a[2] > W) out.push('outside'); if (a[0] < x && a[2] > x && a[1] < y && a[3] > y) out.push('covers the marker'); }); return out; })()");
      expect(bad, `${id} at ${width}`).toEqual([]);
    }
  }
});
