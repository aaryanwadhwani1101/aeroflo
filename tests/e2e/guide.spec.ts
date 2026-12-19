import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");
const sim = <T,>(page: Page, code: string) => mapFrame(page).locator("body").evaluate((_, c) => (0, eval)(c) as never, code) as Promise<T>;

test("the guided experiment goes from choosing an airport to a saved result", async ({ page }) => {
  await page.goto("/portal?mode=simulation&view=us&experiment=first");
  const map = mapFrame(page), modal = map.locator("#modal"), card = map.locator("#alrAdv"), guide = card.locator(".guided");
  await expect(modal).toContainText("Step 1 of 7");
  expect(await sim(page, "S.applied.stack.length")).toBe(0); // nothing runs until the person has chosen
  await modal.getByRole("radio", { name: /DFW/ }).check();
  await modal.getByRole("button", { name: "Next: choose a problem" }).click();
  await modal.getByRole("radio", { name: "Severe weather" }).check();
  await modal.getByRole("button", { name: "Run it" }).click();
  await expect(guide).toContainText("Step 3 of 7");
  await expect(guide).toContainText("small baseline"); // DFW has little delay to remove, and the guide says so
  await expect(page.locator(".focus-switch button[aria-checked=true]")).toHaveText(/DFW/);
  await guide.getByRole("button", { name: "Next: the response" }).click();
  await expect(guide).toContainText("each of the 7 responses on its own", { timeout: 60_000 });
  await guide.getByRole("button", { name: "Next: the evaluation" }).click();
  await expect(guide.getByRole("heading", { name: "Check the evaluation" })).toBeFocused();
  await guide.getByRole("button", { name: "Next: other airports" }).click();
  await expect(card.getByRole("button", { name: /^Compare \d airports$/ })).toBeVisible();
  await guide.getByRole("button", { name: "Next: save or share" }).click();
  await guide.getByRole("button", { name: "Save experiment" }).click();
  expect(await sim(page, "S.runs.map(r => r.focus).join()")).toBe("DFW");
  await guide.getByRole("button", { name: "Finish" }).click();
  await expect(guide).toHaveCount(0);
});

test("the guide can be left at any point, including with Escape", async ({ page }) => {
  await page.goto("/portal?mode=simulation&view=us&experiment=first&focus=ORD");
  const map = mapFrame(page);
  await expect(map.locator("#modal")).toContainText("Step 1 of 7");
  await map.locator("body").press("Escape");
  await expect(map.locator("#modal .guided")).toHaveCount(0);
  expect(await sim(page, "S.applied.stack.length + ADV.first")).toBe(0);
});

test("landing page links lead somewhere on the public site", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator('a[href*="panel=status"], a[href*="panel=help"]').count()).toBe(0);
  for (const hash of await page.locator('a[href^="#"]').evaluateAll(links => links.map(a => a.getAttribute("href")!))) await expect(page.locator(hash)).toHaveCount(1);
  await page.getByRole("link", { name: /What is real and what is synthetic/ }).click();
  await expect(page.getByRole("heading", { name: "Model and data" })).toBeInViewport();
});

test("research filters, cards and chart agree with the published data", async ({ page }) => {
  await page.goto("/research");
  const data = await (await page.request.get("/research-data/benchmark/airports.json")).json() as { rows: { airport: string; disruption: string; exploratory: boolean; verdict: string; noResponseScore: number; pctStatus: string }[] };
  const card = (name: string) => page.locator(".research-cards > div", { hasText: name }).locator("dd");
  await expect(card("made it worse")).toHaveText(String(data.rows.filter(r => !r.exploratory && r.verdict === "worsened").length));
  await expect(card("No response preferred")).toHaveText(String(data.rows.filter(r => r.exploratory).length));
  await page.getByLabel("Airport").first().selectOption("DFW");
  const dfw = data.rows.filter(r => r.airport === "DFW");
  await expect(page.locator(".base-chart li")).toHaveCount(dfw.length);
  await expect(page.locator(".base-chart li").first()).toContainText(Math.round(dfw[0].noResponseScore).toLocaleString("en-US"));
  await expect(page.getByText("Why DFW may show little improvement.")).toBeVisible();
  await page.getByLabel("Outcome").selectOption("worsened");
  const worse = dfw.filter(r => !r.exploratory && r.verdict === "worsened").length;
  if (worse) await expect(page.locator(".base-chart li")).toHaveCount(worse); else { await expect(page.getByText("No case matches these filters.")).toBeVisible(); await page.getByRole("button", { name: "Show all cases" }).click(); await expect(page.locator(".base-chart li")).toHaveCount(data.rows.length); }
});

test("saved experiments, the guide and the research dashboard pass automated accessibility checks", async ({ page }) => {
  const check = async (name: string) => { const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze(); expect(r.violations.map(v => `${name}: ${v.id} ${v.nodes[0].target}`)).toEqual([]); };
  await page.goto("/portal?mode=simulation&view=us&experiment=first");
  await expect(mapFrame(page).locator("#modal")).toContainText("Step 1 of 7");
  await check("guide");
  await page.goto("/portal?mode=simulation&view=us&focus=JFK&tab=exp");
  await expect.poll(() => sim(page, "typeof S !== 'undefined' && !!S.base").catch(() => false)).toBe(true);
  await sim(page, "(() => { for (const m of [null, 'gdp']) { const c = newCfg(); c.stack = [mkInst('weather')]; if (m) c.mit[m] = { on: true, at: 10, dur: 40 }; addRun('', c); } S.runs.forEach(r => EXP.pick.add(r.id)); renderExp(); return 1; })()");
  await check("experiments");
  await page.goto("/research"); await check("research");
  await page.goto("/about"); await expect(page.locator("#found")).toBeVisible(); await check("about");
});
