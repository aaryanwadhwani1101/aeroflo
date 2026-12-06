import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The map workspace runs inside an iframe; most map checks look inside it.
const mapFrame = (page: Page) => page.frameLocator("iframe.zip2d-frame");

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
  test("Impact recommends a tested response and can replay with it", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us&scenario=comms_tower&focus=JFK");
    // The sidebar points at the suggestion once the responses have been simulated.
    await expect(page.locator(".advice-link")).toContainText("Activate backup communications", { timeout: 20_000 });
    await page.locator(".advice-link").click();
    const card = mapFrame(page).locator("#alrAdv");
    await expect(card).toContainText("Recommended response");
    await expect(card.locator(".vd.best")).toContainText("disruption");
    await expect(card).toContainText("Makes it worse");
    await card.getByRole("button", { name: "Replay with this" }).click();
    await expect(card).toContainText("Active in the live sim");
  });

  test("the lab ranks every response for the problem you pick", async ({ page }) => {
    await page.goto("/portal?mode=simulation&view=us");
    const map = mapFrame(page);
    await map.locator('[data-add="feed"]').click();
    await expect(map.locator('[data-unpick="feed"]')).toBeVisible();
    await expect(map.locator('[data-verdict="manualProc"]')).toContainText("Recommended", { timeout: 20_000 });
    await expect(map.locator('[data-verdict="backupComms"]')).toContainText("No effect here");
    await map.getByRole("button", { name: "Use this" }).click();
    await expect(map.locator('[data-m="manualProc"]')).toBeChecked();
    // Saving a run shows plain-language results against a normal day.
    await map.getByRole("button", { name: "Save run & compare" }).click();
    await expect(map.locator("#labSummary")).toContainText("compared with a normal day");
  });
});

test.describe("phone layout", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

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
  for (const [path, ready] of [["/", "h1"], ["/portal?mode=demo&view=us", "iframe.zip2d-frame"], ["/portal?mode=simulation&view=us&scenario=weather,runway&focus=JFK", "iframe.zip2d-frame"]]) {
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
