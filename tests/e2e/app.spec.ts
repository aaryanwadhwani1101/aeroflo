import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

// The map workspace runs inside an iframe; most map checks look inside it.
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");
// The advisor simulates about 75 model days in the browser; shared CI runners are several times slower than a laptop.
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
    // The sidebar summarizes the evaluation-seed result as an absolute change, not the selection seed and not a bare percentage.
    await expect(page.locator(".advice-link")).toContainText("Activate backup communications", ANALYSIS);
    await expect(page.locator(".advice-link")).toContainText(/median [−+][\d,]+ weighted flight-min, \d+ of 16 seeds improved/);
    await page.locator(".advice-link").click();
    const card = mapFrame(page).locator("#alrAdv");
    await expect(card).toContainText("Recommended response");
    await expect(card.locator(".adv-headline .vd").first()).toHaveText(/^(Consistently improved in the tested simulations|Mixed results)$/);
    await expect(card).toContainText("Other options, screened on selection seed 11 only");
    await card.getByRole("button", { name: "Replay with this" }).click();
    await expect(card).toContainText("Active in the live sim");
  });

  test("the lab ranks every response for the problem you pick", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const map = mapFrame(page);
    await map.locator('[data-add="feed"]').click();
    await expect(map.locator('[data-unpick="feed"]')).toBeVisible();
    await expect(map.locator('[data-verdict="manualProc"]')).toContainText(/[−+][\d,]+.*\d+ of 16/, ANALYSIS);
    await expect(map.locator('[data-verdict="backupComms"]')).toContainText("Screening only: no meaningful effect on seed 11");
    await map.getByRole("button", { name: "Use this" }).click();
    await expect(map.locator('[data-m="manualProc"]')).toBeChecked();
    // Saving a run shows plain-language results against a normal day.
    await map.getByRole("button", { name: "Save experiment" }).click();
    await expect(map.locator("#labSummary")).toContainText("compared with a normal day");
  });
});

test.describe("research workflow", () => {
  test.setTimeout(180_000);
  test("the first experiment explains the result, its support and its limits", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Run your first experiment" }).click();
    const card = mapFrame(page).locator("#alrAdv");
    const modal = mapFrame(page).locator("#modal");
    await expect(modal.getByRole("radio", { name: /JFK/ })).toBeChecked();
    await modal.getByRole("button", { name: "Next: choose a problem" }).click();
    await modal.getByRole("button", { name: "Run it" }).click();
    await expect(card).toContainText("Understand the baseline");
    // The headline is the evaluation across separate seeds: absolute change, n and counts, before the selection-seed result.
    const headline = card.locator(".adv-headline");
    await expect(headline).toContainText(/Median change [−+]?[\d,]+ weighted flight-min.*across 16 evaluation seeds \(n = 16\): \d+ of 16 improved, \d+ worse, \d+ unchanged/, ANALYSIS);
    await expect(headline).toContainText("Limited sample · preliminary");
    await expect(card).toContainText("Severe weather (08:30–10:30) at JFK");
    const stages = card.getByRole("table", { name: /Three separate groups of seeds/ });
    await expect(stages.getByRole("rowheader")).toHaveText(["Evaluation", "Validation", "Selection-seed result"]);
    await expect(stages).toContainText("101–116 (n = 16)");
    await expect(stages).toContainText("51–58 (n = 8)");
    const order = await card.evaluate(el => { const t = el.textContent || ""; return [t.indexOf("evaluation seeds (n ="), t.indexOf("Selection-seed result")]; });
    expect(order[0]).toBeGreaterThan(-1);
    expect(order[0]).toBeLessThan(order[1]);
    await expect(card).toContainText(/Same choice in \d+ of the 27 tested score-weight combinations/);
    await expect(card).toContainText("not operational advice");
    // Each measure across the evaluation seeds, in its own direction, as an accessible table.
    await card.getByText("All measures, airport and network").click();
    const measures = card.getByRole("table", { name: /Individual measures across 16 evaluation seeds/ });
    await expect(measures.getByRole("row", { name: /Operations per hour.*higher is better/ })).toBeVisible();
    await expect(measures.getByRole("row", { name: /95th-percentile departure delay.*lower is better/ })).toBeVisible();
    await card.getByText("Seeds, method and exports").click();
    await expect(card.getByRole("table", { name: /Disruption score per evaluation seed/ }).getByRole("row")).toHaveCount(17);
    await expect(card).toContainText("Model assumptions");
    // The evaluation exports per seed and per measure.
    const [csv] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Export evaluation (CSV)" }).click()]);
    const lines = readFileSync(await csv.path(), "utf8").trim().split("\n");
    expect(lines[0]).toMatch(/selection seed 11; validation seeds 51–58; evaluation seeds 101–116/);
    expect(lines[0]).toMatch(/verdict: .+; focus airport/);
    expect(lines[0]).toMatch(/focus airport JFK \(profile 1\.0\.0\)/);
    expect(lines[2]).toBe("airport,scope,seed,measure,unit,better_when,no_response,with_response,change,pct_change,pct_status,outcome");
    // seed 101: the score, then each focus-airport and network measure, each row labelled with its scope
    expect(lines.filter(l => /^JFK,\w+,101,/.test(l))).toHaveLength(15);
    expect(lines.some(l => l.startsWith("JFK,network,101,avgNet,"))).toBe(true);
    expect(lines.some(l => l.startsWith("JFK,airport,101,avgJfkDep,"))).toBe(true);
    const [json] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Export evaluation (JSON)" }).click()]);
    const ev = JSON.parse(readFileSync(await json.path(), "utf8"));
    expect(ev).toMatchObject({ seeds: { selection: [11], validation: [51, 52, 53, 54, 55, 56, 57, 58] }, evaluation: { limited: true }, focusAirport: "JFK", airportProfile: { id: "JFK", detailed: true } });
    expect(ev.seeds.evaluation).toHaveLength(16);
    expect(ev.seeds.evaluation.filter((x: number) => x === 11 || ev.seeds.validation.includes(x))).toEqual([]);
    expect(ev.decision.recommend).toMatch(/^(response|unclear|none)$/);
    expect(ev.evaluation.score).toHaveProperty("pctStatus");
    expect(ev.metricDefinitions.groundMin.scope).toBe("network");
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
      await expect.poll(() => map.locator("body").evaluate(() => (0, eval)("FOC + '|' + RWY.length + '|' + S.runs.length"))).toMatch(new RegExp(`^${id}\\|\\d+\\|0$`));
    }
    await group.getByRole("radio", { name: "ORD", exact: true }).click();
    await page.getByRole("button", { name: "Surface" }).click();
    await expect(page.locator(".header-context")).toContainText("ORD");
    await expect(map.locator("body")).toContainText(/27 \/ 28 flow/); // ORD flows from its profile
  });

  test("the first experiment runs at the chosen airport and compares airports on the same seeds", async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto("/portal?mode=simulation&view=us&focus=LAX");
    await page.getByRole("button", { name: /Run your first experiment/ }).click();
    const card = mapFrame(page).locator("#alrAdv"), modal = mapFrame(page).locator("#modal");
    await expect(modal.getByRole("radio", { name: /LAX/ })).toBeChecked();
    await modal.getByRole("button", { name: "Next: choose a problem" }).click();
    await modal.getByRole("button", { name: "Run it" }).click();
    await expect(card.locator(".adv-headline")).toContainText(/across 16 evaluation seeds \(n = 16\)/, ANALYSIS);
    await expect(card).toContainText("at LAX");
    await card.getByText("All measures, airport and network").click();
    await expect(card.getByRole("table", { name: /Individual measures/ })).toContainText(/At LAX \(focus airport\)/);
    await expect(card.getByRole("table", { name: /Individual measures/ })).toContainText(/Network-wide/);
    await card.getByText("Compare across airports", { exact: true }).last().click();
    for (const id of ["LGA", "EWR", "ORD", "DFW", "IAH", "DTW"]) await card.locator(`[data-cmp-pick="${id}"]`).uncheck();
    // Mode A: one response everywhere, named with the airport it was selected at
    await expect(card.getByRole("radio", { name: /Same response at every airport/ })).toBeChecked();
    await card.getByRole("button", { name: "Compare 2 airports" }).click();
    const same = card.getByRole("table", { name: /Same response at every airport\..*selected at LAX/ });
    await expect(same.getByRole("row")).toHaveCount(3, ANALYSIS);
    await expect(same.getByRole("columnheader", { name: "Selected response" })).toHaveCount(0);
    await card.getByText("Profile assumptions that differ", { exact: true }).click();
    await expect(card.getByRole("table", { name: /Profile assumptions that differ/ })).toContainText(/not controlled/);
    const [csv] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Download comparison CSV" }).click()]);
    const lines = readFileSync(await csv.path(), "utf8").trim().split("\n");
    expect(lines[0]).toMatch(/Same response at every airport: .+ \(selected at LAX\).*evaluation seeds 101–116/);
    expect(lines[2]).toBe("mode,airport,response,selected_at,decision,verdict,scope,seed,measure,unit,better_when,no_response,with_response,change,pct_change,pct_status,outcome");
    const scores = lines.slice(3).filter(l => l.includes(",disruption_score,"));
    for (const id of ["JFK", "LAX"]) expect(scores.filter(l => l.startsWith(`same,${id},`))).toHaveLength(16);
    expect(new Set(scores.map(l => l.split(",")[2])).size).toBe(1);
    // Mode B: the whole search runs at each airport
    await card.getByRole("radio", { name: /Response selected at each airport/ }).check();
    await card.getByRole("button", { name: "Compare 2 airports" }).click();
    const own = card.getByRole("table", { name: /Response selected at each airport/ });
    await expect(own.getByRole("row")).toHaveCount(3, ANALYSIS);
    await expect(own.getByRole("columnheader", { name: "Selected response" })).toBeVisible();
    await expect(own.getByRole("columnheader", { name: "Selection seed 11" })).toBeVisible();
    expect(await mapFrame(page).locator("body").evaluate(() => (0, eval)("FOC"))).toBe("LAX"); // the live map stayed on the focus airport
  });

  test("the analysis can be cancelled and re-run, and announces its progress", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=runway&focus=JFK");
    await page.locator(".advice-link").click();
    const map = mapFrame(page), card = map.locator("#alrAdv");
    await expect(card.locator(".adv-best").first()).toBeVisible(ANALYSIS);
    // The analysis can finish in under a second, so start it afresh and press its Cancel button before it moves on.
    await map.locator("body").evaluate(() => (0, eval)("ADV.cache.clear(); advChanged(); document.querySelector('#alrAdv [data-adv-cancel]').click()"));
    await expect(card.getByRole("alert")).toContainText("Analysis cancelled");
    await expect(map.locator("#advLive")).toHaveText("Analysis cancelled.");
    await card.getByRole("button", { name: "Run it again" }).click();
    await expect(card.locator(".adv-best").first()).toBeVisible(ANALYSIS);
    await expect(map.locator("#advLive")).toContainText(/Analysis finished/);
  });

  test("the evaluation sample size can be changed and travels with the link", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=comms_tower&focus=JFK");
    await page.locator(".advice-link").click();
    const card = mapFrame(page).locator("#alrAdv");
    await expect(card.locator(".adv-headline")).toContainText("16 evaluation seeds", ANALYSIS);
    await card.getByText("Seeds, method and exports").click();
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
    await map.getByRole("button", { name: "Save experiment" }).click();
    await expect(map.locator("#labSummary")).toContainText("compared with a normal day");
    await map.getByRole("button", { name: "Saved experiments (1)" }).click();
    const [json] = await Promise.all([page.waitForEvent("download"), map.getByRole("button", { name: "Export all (JSON)" }).click()]);
    const recs = JSON.parse(readFileSync(await json.path(), "utf8"));
    expect(recs).toHaveLength(1);
    expect(recs[0]).toMatchObject({ schema: "aeroflo.run-record/3", reproducible: true, seed: 11, focusAirport: "JFK", model: { version: "2.0.0" }, airportProfile: { id: "JFK", detailed: true, profileVersion: "1.0.0" } });
    expect(Object.keys(recs[0].metrics)).toEqual(["airport", "network"]);
    expect(recs[0].metrics.network).toHaveProperty("avgNet");
    expect(recs[0].metrics.airport).not.toHaveProperty("avgNet");
    expect(recs[0].scenarios[0]).toMatchObject({ id: "weather", startClock: "08:30" });
    expect(recs[0].responses.find((r: { key: string }) => r.key === "rwycfg")).toMatchObject({ on: true, startsMinAfterProblem: 10 });
    expect(Object.keys(recs[0].objective.weights)).toEqual(["hold", "diversion", "missing"]);
    expect(recs[0].evaluationDesign).toMatchObject({ method: { version: "3.0.0" }, seeds: { selection: [11], validation: [51, 52, 53, 54, 55, 56, 57, 58] } });
    // Absolute change next to the two scores it came from, and a percentage status rather than a bare percentage.
    const vs = recs[0].changes.vsSameScenarioWithoutResponses.score;
    expect(Math.abs(vs.run - vs.baseline - vs.change)).toBeLessThan(0.02);
    expect(["ok", "small", "zero"]).toContain(vs.pctStatus);
    expect(recs[0].metricDefinitions.avgNet).toMatchObject({ scope: "network", betterWhen: "lower" });
    expect(JSON.stringify(recs[0])).not.toMatch(/gsk_|GROQ_API_KEY|apiKey/i);
    const [csv] = await Promise.all([page.waitForEvent("download"), map.getByRole("button", { name: "Export all (CSV)" }).click()]);
    const lines = readFileSync(await csv.path(), "utf8").trim().split("\n");
    expect(lines[0]).toContain("run_id,run_name,model_version,profile_version,seed,focus_airport");
    expect(lines[0]).toContain("no_response_value,change_vs_no_response,pct_change_vs_no_response,pct_status,unit");
    expect(lines.some(l => l.includes(",score,disruption_score,"))).toBe(true);
    expect(lines.some(l => l.includes(",network,avgNet,"))).toBe(true);
    expect(lines.some(l => l.includes(",p95JfkDep,"))).toBe(true);
  });

  test("the Methods page documents the model, ranking and AI data flow", async ({ page }) => {
    await page.goto("/methods");
    await expect(page.getByRole("heading", { level: 1, name: "Methods & limitations" })).toBeVisible();
    for (const h of ["How synthetic traffic is generated", "How responses are ranked", "Selection, validation and evaluation", "Changes and percentages", "Measures", "Comparing airports", "The AI assistant", "What is not simulated", "Version"])
      await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
    await expect(page.getByText("Not for operational use.").first()).toBeVisible();
    await expect(page.locator("#version")).toContainText("2.0.0");
    await page.getByRole("link", { name: "Research results" }).first().click();
    await expect(page).toHaveURL(/\/research$/);
  });

  test("the results page shows both studies, weak results and downloads", async ({ page }) => {
    await page.goto("/research");
    await expect(page.getByRole("heading", { level: 1, name: "Research results" })).toBeVisible();
    await expect(page.getByText("Not for operational use.").first()).toBeVisible();
    await page.getByText(/^Every number: all/).click(); await page.getByText(/^Every case: how often/).click(); // the big tables open on request
    const bench = page.getByRole("table", { name: /compared with no response on 20 benchmark seeds/ });
    await expect(bench.getByRole("row")).toHaveCount(57); // 8 airports × 7 disruptions, and the header
    await page.locator("#benchmark").getByLabel("Airport", { exact: true }).selectOption("ORD");
    await expect(bench.getByRole("row")).toHaveCount(8);
    await expect(page.getByRole("table", { name: /holds up across 24 assumption sets/ }).getByRole("row")).toHaveCount(8);
    await expect(page.locator("#weak details")).toHaveCount(1);
    await expect(page.locator("#sensitivity")).toContainText("not expert-reviewed");
    await page.getByText("What was varied, and why these ranges").click();
    await expect(page.getByRole("table", { name: "Assumptions varied in the study" }).getByRole("row")).toHaveCount(16);
    for (const [name, head] of [["benchmark airports CSV", "airport,disruption"], ["sensitivity JFK CSV", "disruption,sample"]]) {
      const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name, exact: true }).click()]);
      expect(readFileSync(await file.path(), "utf8").split("\n")[0]).toContain(head);
    }
  });

  for (const [path, name] of [["/research#sensitivity", "Assumption sensitivity"], ["/methods#ranking", "How responses are ranked"]]) {
    test(`${path} opens at its section`, async ({ page }) => {
      await page.goto(path);
      const heading = page.getByRole("heading", { level: 2, name, exact: true });
      await expect(heading).toBeInViewport();
      await page.waitForTimeout(800); // fonts arriving late must not push it away
      await expect(heading).toBeInViewport();
    });
  }

  test("links describe what is running, and a demo link with a scenario becomes a simulation", async ({ page }) => {
    await page.goto("/portal?mode=demo&view=us");
    await expect(page.locator(".sidebar-status-label")).toHaveText("Synthetic traffic demo");
    await page.goto("/portal?mode=demo&view=us&scenario=weather&focus=LAX");
    await expect(page.locator(".sidebar-status-label")).toHaveText("Simulation running");
    await expect(page.locator(".sidebar-status")).toContainText("Severe weather at LAX");
    await expect(page).toHaveURL(/mode=simulation/);
    await expect(page.locator("iframe.zip2d-frame")).toHaveAttribute("title", /focus airport LAX: simulation running, synthetic traffic/);
    // Switching airports starts fresh: the old scenario is never shown next to the new airport, not even briefly.
    await page.getByRole("radio", { name: "ORD", exact: true }).click();
    expect(await page.locator(".sidebar-status > strong").textContent()).toBe("Baseline, no scenario");
    await expect(page.locator(".sidebar-status-label")).toHaveText("Synthetic traffic demo");
    await expect(page).not.toHaveURL(/scenario=/);
    await expect(page.locator("iframe.zip2d-frame")).toHaveAttribute("title", /focus airport ORD/);
    await expect(page).toHaveURL(/focus=ORD/);
  });

  test("map, playback, flight and reset controls work at a detailed airport", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=IAH&tab=net");
    const map = mapFrame(page), sim = <T,>(code: string) => map.locator("body").evaluate((_, c) => (0, eval)(c), code) as Promise<T>;
    await expect(map.locator("#nbScenN")).toHaveText(/1 running/);
    // Search a network-only airport: it gets a card, and the focus airport stays.
    await page.getByRole("textbox", { name: "Search airports on the map" }).fill("Denver");
    await page.getByRole("button", { name: "Show on map" }).click();
    await expect(map.locator("#netCard")).toContainText("DEN");
    expect(await sim("FOC")).toBe("IAH");
    // Zoom in, then fit the U.S. again.
    await map.getByRole("button", { name: /^Fit the/ }).click();
    const fit = await sim<number>("cam.s");
    await map.getByRole("button", { name: "Zoom in" }).click();
    await expect.poll(() => sim<number>("cam.s")).toBeGreaterThan(fit * 1.2);
    await map.getByRole("button", { name: /^Fit the/ }).click();
    await expect.poll(async () => Math.abs(await sim<number>("cam.s") / fit - 1)).toBeLessThan(0.02);
    // Playback
    await map.getByRole("button", { name: "Pause" }).click();
    await expect(map.getByRole("button", { name: "Play", exact: true })).toBeVisible();
    const paused = await sim<number>("S.sim.t"); await page.waitForTimeout(600);
    expect(await sim("S.sim.t")).toBe(paused);
    await map.getByRole("button", { name: "60×" }).click();
    await expect(map.getByRole("button", { name: "60×" })).toHaveAttribute("aria-pressed", "true");
    const line = (await map.locator("#tlc").boundingBox())!;
    await page.mouse.click(line.x + line.width / 2, line.y + line.height / 2);
    await expect.poll(() => sim<number>("S.sim.t")).toBeGreaterThan(90);
    await map.getByRole("button", { name: "Restart from 08:00" }).click();
    await expect.poll(() => sim<number>("S.sim.t")).toBeLessThan(60);
    // Flights: filter the list, then open one
    await page.getByRole("button", { name: "Flights" }).click();
    const rows = page.locator(".flight-list button");
    await expect(rows.first()).toBeVisible();
    await page.getByLabel("Filter flights").fill("zzzz");
    await expect(page.getByText("No records match that filter.")).toBeVisible();
    await page.getByLabel("Filter flights").fill("IAH");
    await expect(rows.first()).toContainText("IAH");
    await map.getByRole("button", { name: "Pause" }).click(); // the list moves with the traffic
    await rows.first().click();
    await expect(page.locator(".detail-list")).toContainText("Ground speed");
    // Surface follows the focus airport
    await page.getByRole("button", { name: "Surface" }).click();
    await expect(page.locator(".header-context")).toContainText("IAH");
    // Reset clears the scenario and keeps the airport and any saved runs.
    await sim("(S.runs.push({ ...S.base, id: 'kept', name: 'kept' }), 1)");
    await page.getByRole("button", { name: "Reset to start" }).click();
    await expect(page.locator(".sidebar-status > strong")).toHaveText("Baseline, no scenario");
    expect(await sim("FOC + S.runs.length + S.applied.stack.length")).toBe("IAH10");
  });

  test("How it works matches the current app and returns focus when closed", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&focus=DFW");
    await expect(mapFrame(page).locator("canvas").first()).toBeVisible();
    const open = page.getByRole("button", { name: "How it works" });
    await open.click();
    const dialog = mapFrame(page).getByRole("dialog", { name: "How AeroFlo works" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(/22/);
    await expect(dialog).toContainText(/seed 11/);
    await expect(dialog).toContainText(/51–58/);
    await expect(dialog).not.toContainText(/New York airports only/);
    await dialog.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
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

  for (const width of [320, 390, 768]) {
    test(`controls stay reachable at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/portal?mode=simulation&view=us&scenario=weather&focus=LAX&tab=net");
      const map = mapFrame(page);
      await expect(map.locator("#nbScenN")).toHaveText(/1 running/);
      // The playback bar fits on the screen, with every control inside it.
      const bar = await map.locator("#tl").evaluate(el => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, bottom: b.bottom, height: b.height, w: innerWidth, h: innerHeight, inside: [...el.querySelectorAll("button")].filter(x => x.offsetParent).every(x => { const r = x.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1; }) }; });
      expect(bar.left).toBeGreaterThanOrEqual(0); expect(bar.right).toBeLessThanOrEqual(bar.w); expect(bar.bottom).toBeLessThanOrEqual(bar.h); expect(bar.inside).toBe(true);
      if (width <= 560) {
        const slider = map.getByRole("slider", { name: "Model time" });
        await expect(slider).toBeVisible();
        await slider.fill("180");
        await expect.poll(() => map.locator("body").evaluate(() => (0, eval)("S.sim.t") as number)).toBeGreaterThanOrEqual(180);
      }
      for (const view of ["Surface", "What-if lab", "Impact", "Network map"]) {
        await page.getByRole("button", { name: view }).first().click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), view).toBeLessThanOrEqual(width);
        expect(await map.locator("body").evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), view).toBeLessThanOrEqual(1);
      }
      if (width > 560) return;
      // The airport picker and the menu replace the sidebar.
      const menu = page.getByRole("button", { name: "Menu" });
      await expect(page.getByRole("button", { name: "Reset to start" })).toBeHidden();
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      for (const name of ["Reset to start", "Copy scenario link", "How it works"]) await expect(page.getByRole("button", { name })).toBeVisible();
      await expect(page.getByRole("link", { name: "Research results" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: "Reset to start" })).toBeHidden();
      await expect(menu).toBeFocused();
      await page.getByRole("combobox", { name: /Focus airport/ }).selectOption("ORD");
      await expect(page.locator(".mobile-state")).toContainText("No scenario at ORD");
    });
  }

  test("results and methods pages fit a narrow phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of ["/research", "/methods"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      // Compare with the real screen width: a phone browser widens innerWidth to fit a page that is too wide.
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
    }
  });

  test("the map fills the screen below the navigation", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const frame = page.locator("iframe.zip2d-frame");
    await expect(frame).toBeVisible();
    const box = await frame.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThan(360);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(380);
    // No sideways scrolling on the page itself.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test.describe("accessibility", () => {
  for (const [path, ready] of [["/", "h1"], ["/methods", "h1"], ["/research", "h1"], ["/portal?mode=demo&view=us", "iframe.zip2d-frame"], ["/portal?mode=simulation&view=us&scenario=weather,runway&focus=JFK", "iframe.zip2d-frame"]]) {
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
