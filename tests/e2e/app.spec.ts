import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

// The map workspace runs inside an iframe; most map checks look inside it.
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");
// The advisor simulates about 40 model days in the browser; shared CI runners are several times slower than a laptop.
const ANALYSIS = { timeout: 90_000 };

test.describe("landing page", () => {
  test("loads with the hero and a link into the portal", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/AeroFlo/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("See the sky");
    await page.getByRole("link", { name: "Try Simulation" }).click();
    await expect(page).toHaveURL(/\/portal\?mode=simulation/);
    await expect(page.locator("iframe.zip2d-frame")).toBeVisible();
  });

  test("has link-preview metadata", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og-image\.png$/);
    const image = await page.request.get("/og-image.png");
    expect(image.ok()).toBe(true);
    expect(image.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("portal", () => {
  test("renders the map and the grouped navigation", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    await expect(page.getByRole("navigation", { name: "Explore views" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Simulate views" })).toBeVisible();
    await expect(mapFrame(page).locator("canvas").first()).toBeVisible();
    // Production hides the developer-only panels; local dev shows Data status.
    await expect(page.getByRole("button", { name: "AI assistant" })).toBeVisible();
  });

  test("map popovers open one at a time and close with Escape", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    // Simulation mode opens on the What-if lab; switch to the network map.
    await page.getByRole("button", { name: "Network map" }).click();
    const map = mapFrame(page);
    const layers = map.locator("#netL");
    const scenarios = map.locator("#netR");

    await map.locator("#nbLayers").click();
    await expect(layers).toBeVisible();
    await expect(map.locator("#nbLayers")).toHaveAttribute("aria-expanded", "true");

    await map.locator("#nbScen").click();
    await expect(scenarios).toBeVisible();
    await expect(layers).toBeHidden();

    await map.locator("body").press("Escape");
    await expect(scenarios).toBeHidden();
  });

  test("a shared scenario link loads the scenario and focus airport", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=weather,runway&focus=LGA");
    await expect(mapFrame(page).locator("#nbScenN")).toHaveText(/2 running/);
    await expect(page.getByRole("button", { name: "Copy scenario link" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "LGA" })).toHaveAttribute("aria-checked", "true");
    // The address bar keeps the shareable state, with readable commas.
    await expect(page).toHaveURL(/scenario=weather,runway/);
    await expect(page).toHaveURL(/focus=LGA/);
  });

  test("ignores unknown or malformed scenario ids", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=not_a_real_one,<script>");
    await expect(mapFrame(page).locator("canvas").first()).toBeVisible();
    await expect(mapFrame(page).locator("#nbScenN")).toBeHidden();
    await expect(page.getByRole("button", { name: "Copy scenario link" })).toHaveCount(0);
  });

  test("Impact shows a friendly empty state when nothing is running", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    await page.getByRole("navigation", { name: "Simulate views" }).getByRole("button", { name: /Impact/ }).click();
    await expect(page.getByRole("tablist", { name: "Impact views" })).toBeVisible();
    await expect(page.getByText("No scenario running")).toBeVisible();
  });
});

test.describe("recommended response", () => {
  test.setTimeout(180_000);
  test("Impact recommends a tested response and can replay with it", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=comms_tower&focus=JFK");
    // The sidebar points at the suggestion once the responses have been simulated.
    await expect(page.locator(".advice-link")).toContainText("Activate backup communications", ANALYSIS);
    // ...summarized by its evaluation-seed result, not the selection seed.
    await expect(page.locator(".advice-link")).toContainText(/median [−+]\d+% disruption, \d+ of 16 seeds improved/);
    await page.locator(".advice-link").click();
    const card = mapFrame(page).locator("#alrAdv");
    await expect(card).toContainText("Recommended response");
    await expect(card.locator(".vd.best")).toContainText("disruption");
    await expect(card).toContainText("Makes it worse");
    await expect(card).toContainText("Other options, screened on selection seed 11 only");
    await card.getByRole("button", { name: "Replay with this" }).click();
    await expect(card).toContainText("Active in the live sim");
  });

  test("the lab ranks every response for the problem you pick", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const map = mapFrame(page);
    await map.locator('[data-add="feed"]').click();
    await expect(map.locator('[data-unpick="feed"]')).toBeVisible();
    await expect(map.locator('[data-verdict="manualProc"]')).toContainText(/Recommended.*median [−+]\d+%, \d+ of 16 seeds improved/, ANALYSIS);
    await expect(map.locator('[data-verdict="backupComms"]')).toContainText("No effect here");
    await map.getByRole("button", { name: "Use this" }).click();
    await expect(map.locator('[data-m="manualProc"]')).toBeChecked();
    // Saving a run shows plain-language results against a normal day.
    await map.getByRole("button", { name: "Save run & compare" }).click();
    await expect(map.locator("#labSummary")).toContainText("compared with a normal day");
  });
});

test.describe("research workflow", () => {
  test.setTimeout(180_000);
  test("the first experiment explains the result, its support and its limits", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Run your first experiment" }).click();
    const card = mapFrame(page).locator("#alrAdv");
    await expect(card).toContainText("Your first experiment");
    // The headline is the evaluation across separate seeds, with n and counts, before the selection-seed result.
    const headline = card.locator(".adv-headline");
    await expect(headline).toContainText(/Median [−+]\d+% disruption score across 16 evaluation seeds \(n = 16\): \d+ of 16 improved, \d+ worse, \d+ unchanged/, ANALYSIS);
    await expect(headline).toContainText("Limited sample · preliminary");
    await expect(card).toContainText("Severe weather (08:30–10:30) at JFK");
    await expect(card.locator(".adv-selection")).toContainText(/Selection-seed result: [−+]\d+% on seed 11\. That is the traffic day used to choose this response/);
    const order = await card.evaluate(el => { const t = el.textContent || ""; return [t.indexOf("evaluation seeds (n ="), t.indexOf("Selection-seed result")]; });
    expect(order[0]).toBeGreaterThan(-1);
    expect(order[0]).toBeLessThan(order[1]);
    await expect(card).toContainText(/First in \d+ of the 27 tested score-weight combinations/);
    await expect(card).toContainText("not operational advice");
    // Each measure across the evaluation seeds, in its own direction, as an accessible table.
    const measures = card.getByRole("table", { name: /Individual measures across 16 evaluation seeds/ });
    await expect(measures.getByRole("row", { name: /Operations per hour.*Higher/ })).toBeVisible();
    await expect(measures.getByRole("row", { name: /95th-percentile departure delay.*Lower/ })).toBeVisible();
    await card.getByText("Per-seed values, selection-seed detail, method and limitations").click();
    await expect(card.getByRole("table", { name: /Disruption score per evaluation seed/ }).getByRole("row")).toHaveCount(17);
    await expect(card).toContainText("Model assumptions");
    // The evaluation exports per seed and per measure.
    const [csv] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Export evaluation (CSV)" }).click()]);
    const lines = readFileSync(await csv.path(), "utf8").trim().split("\n");
    expect(lines[0]).toMatch(/selection seed 11; evaluation seeds 101–116/);
    expect(lines[0]).toMatch(/focus airport JFK \(profile 1\.0\.0\)/);
    expect(lines[1]).toBe("airport,scope,seed,measure,unit,better_when,no_response,with_response,change,outcome");
    // seed 101: the score, then each focus-airport and network measure, each row labelled with its scope
    expect(lines.filter(l => /^JFK,\w+,101,/.test(l))).toHaveLength(14);
    expect(lines.some(l => l.startsWith("JFK,network,101,avgNet,"))).toBe(true);
    expect(lines.some(l => l.startsWith("JFK,airport,101,avgJfkDep,"))).toBe(true);
    const [json] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Export evaluation (JSON)" }).click()]);
    const ev = JSON.parse(readFileSync(await json.path(), "utf8"));
    expect(ev).toMatchObject({ selectionSeed: 11, limitedSample: true, focusAirport: "JFK", airportProfile: { id: "JFK", detailed: true } });
    expect(ev.evaluationSeeds).toHaveLength(16);
    expect(ev.evaluationSeeds).not.toContain(11);
    expect(ev.evaluation.metrics.map((m: { key: string }) => m.key)).toContain("thr");
    // Shared links from here open the plain setup, not the walkthrough.
    await expect(page).not.toHaveURL(/experiment=/);
    await expect(page).toHaveURL(/setup=.+&model=2\.0\.0/);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations.map(v => `${v.id}: ${v.help} @ ${v.nodes.map(n => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });

  test("every detailed airport can be the focus, labelled apart from network-only airports", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const group = page.getByRole("radiogroup", { name: /Focus airport/ });
    await expect(group.getByRole("radio")).toHaveCount(8);
    await expect(page.locator(".focus-note")).toHaveText("8 detailed · 22 network-only");
    const map = mapFrame(page);
    for (const id of ["LAX", "ORD", "DFW", "IAH", "DTW", "LGA", "EWR", "JFK"]) {
      await group.getByRole("radio", { name: id, exact: true }).click();
      await expect(group.getByRole("radio", { name: id, exact: true })).toHaveAttribute("aria-checked", "true");
      await expect.poll(() => map.locator("body").evaluate(() => (0, eval)("FOC + '|' + RWY.length + '|' + S.runs.length"))).toMatch(new RegExp(`^${id}\\|\\d+\\|1$`));
    }
    await group.getByRole("radio", { name: "ORD", exact: true }).click();
    await page.getByRole("button", { name: "Surface" }).click();
    await expect(page.locator(".header-context")).toContainText("ORD");
    await expect(map.locator("body")).toContainText(/27 \/ 28 flow/); // ORD flows from its profile
  });

  test("the first experiment runs at the chosen airport and compares airports on the same seeds", async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto("/portal?mode=simulation&view=us&focus=LAX");
    await page.getByRole("button", { name: /Run your first experiment.*Severe weather at LAX/ }).click();
    const card = mapFrame(page).locator("#alrAdv");
    // LAX's profile gives the default storm a recommendation (ORD, DFW, IAH, DTW and LGA show "No response clearly helps").
    await expect(card.locator(".adv-headline")).toBeVisible(ANALYSIS);
    await expect(card).toContainText("at LAX");
    await expect(card.locator(".adv-headline")).toContainText(/across 16 evaluation seeds \(n = 16\)/);
    await expect(card.getByRole("table", { name: /Individual measures/ })).toContainText(/At LAX \(focus airport\)/);
    await expect(card.getByRole("table", { name: /Individual measures/ })).toContainText(/Network-wide/);
    await card.getByText("Compare across airports").click();
    for (const id of ["LGA", "EWR", "ORD", "DFW", "IAH", "DTW"]) await card.locator(`[data-cmp-pick="${id}"]`).uncheck();
    await card.getByRole("button", { name: "Compare 2 airports" }).click();
    const results = card.getByRole("table", { name: /Median change with the response vs no response/ });
    await expect(results.getByRole("row")).toHaveCount(3, ANALYSIS);
    await expect(results).toContainText("JFK");
    await expect(card.getByRole("table", { name: /Profile assumptions that differ/ })).toContainText(/not controlled/);
    const [csv] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Download comparison CSV" }).click()]);
    const lines = readFileSync(await csv.path(), "utf8").trim().split("\n");
    expect(lines[0]).toMatch(/chosen at LAX.*seeds 101–116/);
    expect(lines[1]).toBe("airport,scope,seed,measure,no_response,with_response,change");
    for (const id of ["JFK", "LAX"]) expect(lines.filter(l => l.startsWith(`${id},score,`))).toHaveLength(16);
    expect(await mapFrame(page).locator("body").evaluate(() => (0, eval)("FOC"))).toBe("LAX"); // the live map stayed on the focus airport
  });

  test("the analysis can be cancelled and re-run, and announces its progress", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=runway&focus=JFK");
    await page.locator(".advice-link").click();
    const map = mapFrame(page), card = map.locator("#alrAdv");
    await card.getByRole("button", { name: "Cancel" }).click();
    await expect(card.getByRole("alert")).toContainText("Analysis cancelled");
    await expect(map.locator("#advLive")).toHaveText("Analysis cancelled.");
    await card.getByRole("button", { name: "Run it again" }).click();
    await expect(card.locator(".adv-headline, .adv-best.none").first()).toBeVisible(ANALYSIS);
    await expect(map.locator("#advLive")).toContainText(/Recommendation ready|no response clearly helps/);
  });

  test("the evaluation sample size can be changed and travels with the link", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=comms_tower&focus=JFK");
    await page.locator(".advice-link").click();
    const card = mapFrame(page).locator("#alrAdv");
    await expect(card.locator(".adv-headline")).toContainText("16 evaluation seeds", ANALYSIS);
    await card.getByText("Per-seed values, selection-seed detail, method and limitations").click();
    await card.getByLabel("Number of evaluation seeds").selectOption("8");
    await expect(card.locator(".adv-headline")).toContainText("across 8 evaluation seeds (n = 8)", ANALYSIS);
    await expect(page).toHaveURL(/setup=/);
    const setup = new URL(page.url()).searchParams.get("setup") || "";
    expect(JSON.parse(Buffer.from(setup, "base64url").toString())).toMatchObject({ e: 8 });
  });

  test("a setup link restores exact parameters and responses", async ({ page }) => {
    const setup = Buffer.from(JSON.stringify({ s: [["weather", { type: "Thunderstorms", sev: 0.8, scope: "NY metro" }, 45, 90, 0]], m: [["rwycfg", 5, 40]] })).toString("base64url");
    await page.goto(`/portal?mode=simulation&view=us&scenario=weather&focus=JFK&setup=${setup}&model=2.0.0`);
    await expect(mapFrame(page).locator("#nbScenN")).toHaveText(/1 running/);
    const applied = await page.locator("iframe.zip2d-frame").evaluate((f: HTMLIFrameElement) => (f.contentWindow as unknown as { eval: (s: string) => unknown }).eval("JSON.stringify([S.applied.stack[0].p.sev, S.applied.stack[0].start, S.applied.stack[0].dur, S.applied.mit.rwycfg])"));
    expect(JSON.parse(applied as string)).toEqual([0.8, 45, 90, { on: true, at: 5, dur: 40 }]);
  });

  test("a tampered setup link falls back to the default scenario", async ({ page }) => {
    const bad = Buffer.from(JSON.stringify({ s: [["weather", { sev: 99 }, 45, 90, 0]], m: [] })).toString("base64url");
    await page.goto(`/portal?mode=simulation&view=us&scenario=weather&focus=JFK&setup=${bad}&model=2.0.0`);
    await expect(mapFrame(page).locator("#nbScenN")).toHaveText(/1 running/);
    const sev = await page.locator("iframe.zip2d-frame").evaluate((f: HTMLIFrameElement) => (f.contentWindow as unknown as { eval: (s: string) => unknown }).eval("S.applied.stack[0].p.sev"));
    expect(sev).not.toBe(99);
  });

  test("saved runs export a reproducible record", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const map = mapFrame(page);
    await map.locator('[data-add="weather"]').click();
    await map.locator('[data-m="rwycfg"]').check();
    await map.getByRole("button", { name: "Save run & compare" }).click();
    await expect(map.locator("#labSummary")).toContainText("compared with a normal day");
    const [json] = await Promise.all([page.waitForEvent("download"), map.getByRole("button", { name: "Export runs (JSON)" }).click()]);
    const recs = JSON.parse(readFileSync(await json.path(), "utf8"));
    expect(recs).toHaveLength(1);
    expect(recs[0]).toMatchObject({ schema: "aeroflo.run-record/2", reproducible: true, seed: 11, focusAirport: "JFK", model: { version: "2.0.0" }, airportProfile: { id: "JFK", detailed: true, profileVersion: "1.0.0" } });
    expect(Object.keys(recs[0].metrics)).toEqual(["airport", "network"]);
    expect(recs[0].metrics.network).toHaveProperty("avgNet");
    expect(recs[0].metrics.airport).not.toHaveProperty("avgNet");
    expect(recs[0].scenarios[0]).toMatchObject({ id: "weather", startClock: "08:30" });
    expect(recs[0].responses.find((r: { key: string }) => r.key === "rwycfg")).toMatchObject({ on: true, startsMinAfterProblem: 10 });
    expect(Object.keys(recs[0].objective.weights)).toEqual(["hold", "diversion", "missing"]);
    expect(JSON.stringify(recs[0])).not.toMatch(/gsk_|GROQ_API_KEY|apiKey/i);
    const [csv] = await Promise.all([page.waitForEvent("download"), map.getByRole("button", { name: "Export runs (CSV)" }).click()]);
    const lines = readFileSync(await csv.path(), "utf8").trim().split("\n");
    expect(lines[0]).toContain("run_id,run_name,model_version,profile_version,seed,focus_airport");
    expect(lines.some(l => l.includes(",network,avgNet,"))).toBe(true);
    expect(lines.some(l => l.includes(",p95JfkDep,"))).toBe(true);
  });

  test("the Methods page documents the model, ranking and AI data flow", async ({ page }) => {
    await page.goto("/methods");
    await expect(page.getByRole("heading", { level: 1, name: "Methods & limitations" })).toBeVisible();
    for (const h of ["How synthetic traffic is generated", "How responses are ranked", "The AI assistant", "What is not simulated", "Version"])
      await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
    await expect(page.getByText("Not for operational use.").first()).toBeVisible();
    await expect(page.locator("#version")).toContainText("2.0.0");
  });
});

test.describe("phone layout", () => {
  test.setTimeout(180_000);
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("the recommendation card fits a phone screen without sideways scrolling", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=comms_tower&focus=JFK");
    const map = mapFrame(page);
    await expect(map.locator("#scenChip")).toContainText("Scenario");
    await page.evaluate(() => (document.querySelector("iframe.zip2d-frame") as HTMLIFrameElement).contentWindow?.postMessage({ type: "airspace-zip-view", view: "alr" }, location.origin));
    await expect(map.locator("#alrAdv .adv-headline")).toBeVisible(ANALYSIS);
    const overflow = await map.locator("body").evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("the map fills the screen below the navigation", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const frame = page.locator("iframe.zip2d-frame");
    await expect(frame).toBeVisible();
    const box = await frame.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThan(360);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(380);
    // No sideways scrolling on the page itself.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe("accessibility", () => {
  for (const [path, ready] of [["/", "h1"], ["/methods", "h1"], ["/portal?mode=demo&view=us", "iframe.zip2d-frame"], ["/portal?mode=simulation&view=us&scenario=weather,runway&focus=JFK", "iframe.zip2d-frame"]]) {
    test(`no WCAG A/AA violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      // The live simulation keeps the network busy, so wait for content rather than "network idle".
      await expect(page.locator(ready).first()).toBeVisible();
      await page.waitForTimeout(1500);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(results.violations.map(v => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
});

test.describe("API", () => {
  test("status endpoint answers without exposing keys", async ({ request }) => {
    const response = await request.get("/api/status");
    expect(response.ok()).toBe(true);
    const body = await response.text();
    expect(body).not.toMatch(/gsk_|sk_[a-z0-9]{20,}/i);
  });
});
