import { expect, test, type Page } from "@playwright/test";

// The AI service is always mocked here. These tests never contact the real provider.
const sim = <T,>(page: Page, code: string) => page.frameLocator("iframe.zip2d-frame").locator("body").evaluate((_, c) => (0, eval)(c) as never, code) as Promise<T>;
const proposal = (locationId: string) => ({ locationId, locationName: `${locationId} airport`, latitude: 40, longitude: -80, eventType: "runway_closure", durationMinutes: 30, syntheticAircraftCount: 12, description: `Close a runway at ${locationId}.` });
const reply = (more: object) => ({ kind: "answer", answer: "A modeled answer.", evidence: [], assumptions: [], proposal: null, source: "AeroFlo synthetic traffic demo", sourceTimestamp: null, label: "Model estimate", ...more });

async function open(page: Page, query: string, options: { configured?: boolean; answer?: object; status?: number; raw?: string } = {}) {
  const sent: { message: string; context: Record<string, unknown> }[] = [];
  await page.route("**/api/status", route => route.fulfill({ json: { server: "ok", ai: { configured: options.configured ?? true, state: "unverified", provider: "Groq" } } }));
  await page.route("**/api/assistant", route => { sent.push(route.request().postDataJSON()); return options.raw !== undefined ? route.fulfill({ status: options.status ?? 502, body: options.raw }) : route.fulfill({ status: options.status ?? 200, json: options.answer ?? reply({}) }); });
  await page.goto(`/portal?mode=simulation&view=us&${query}`);
  await expect.poll(() => sim(page, "typeof S !== 'undefined' && !!S.base").catch(() => false)).toBe(true);
  await page.getByRole("button", { name: "AI assistant" }).click();
  return sent;
}

test("questions and context use the focus airport, not the airport last opened on the map", async ({ page }) => {
  const sent = await open(page, "focus=LAX&scenario=weather");
  await sim(page, "(S.sel = 'DEN', 1)");
  const starter = page.getByRole("button", { name: "Explain the results for severe weather at LAX" });
  await expect(starter).toBeVisible();
  await page.waitForTimeout(1500); // let the next snapshot carry the map selection
  await starter.click();
  await expect(page.locator(".assistant-panel")).toContainText("A modeled answer.");
  expect(sent[0].context.focusAirport).toBe("LAX");
});

test("a proposal does nothing until it is approved, and can be rejected and restored", async ({ page }) => {
  await open(page, "focus=JFK", { answer: reply({ kind: "proposal", proposal: proposal("JFK") }) });
  await page.getByRole("button", { name: /30 minute runway closure at JFK/ }).click();
  const review = page.locator(".proposal-review");
  await expect(review).toContainText("Review required");
  expect(await sim(page, "S.applied.stack.length + S.cfg.stack.length")).toBe(0);
  await review.getByRole("button", { name: "Reject" }).click();
  await expect(review).toContainText("Nothing was changed");
  await expect(review.getByRole("button", { name: "Review in Simulation" })).toHaveCount(0);
  expect(await sim(page, "S.cfg.stack.length")).toBe(0);
  await review.getByRole("button", { name: "Undo" }).click();
  await review.getByRole("button", { name: "Review in Simulation" }).click();
  await expect.poll(() => sim(page, "S.cfg.stack.length")).toBe(1);
  expect(await sim(page, "S.applied.stack.length")).toBe(0); // added to the lab, still not running
});

test("a proposal at another airport explains where results are measured and offers to switch", async ({ page }) => {
  await open(page, "focus=JFK", { answer: reply({ kind: "proposal", proposal: proposal("ORD") }) });
  await page.getByRole("button", { name: /runway closure at JFK/ }).click();
  await expect(page.locator(".proposal-review")).toContainText("measured at the focus airport, JFK");
  await page.getByRole("button", { name: "Make ORD the focus airport" }).click();
  await expect.poll(() => sim(page, "FOC")).toBe("ORD");
});

test("numbers missing from the data are flagged", async ({ page }) => {
  await open(page, "focus=JFK", { answer: reply({ answer: "It saves 9,999 minutes.", unsourcedNumbers: ["9,999"] }) });
  await page.getByRole("button", { name: "Explain the traffic on this map" }).click();
  await expect(page.locator(".unsourced-note")).toContainText("9,999 is in this answer but not in the simulation data");
});

test("an outage is explained, the question can be retried, and the simulation still works", async ({ page }) => {
  const sent = await open(page, "focus=JFK", { raw: "<html>Bad gateway</html>" });
  await page.getByRole("button", { name: "Explain the traffic on this map" }).click();
  await expect(page.locator(".assistant-error")).toContainText("The map and simulation still work");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1].message).toBe(sent[0].message);
});

test("without a key the assistant says it is not set up and asks nothing", async ({ page }) => {
  const sent = await open(page, "focus=JFK", { configured: false });
  await expect(page.locator(".assistant-setup-card")).toBeVisible();
  await expect(page.locator(".assistant-unconfigured-footer")).toContainText("remain available");
  expect(sent).toHaveLength(0);
});
