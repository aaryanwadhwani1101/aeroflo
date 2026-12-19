import { expect, test } from "@playwright/test";

// Emulated screen sizes in Chromium. This does not replace trying a real phone.
for (const [width, height, name] of [[320, 640, "small phone"], [375, 812, "phone"], [768, 1024, "tablet"], [812, 375, "landscape phone"]] as const) {
  test(`${name} (${width}×${height}): nothing is cut off and playback stays on screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const tab of ["net", "sfc", "lab", "alr", "exp"]) {
      await page.goto(`/portal?mode=simulation&view=us&focus=LAX&scenario=weather&tab=${tab}`);
      const frame = page.frameLocator("iframe.zip2d-frame");
      await expect(frame.locator("#bPlay, [aria-label='Pause'], [aria-label='Play']").first()).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { message: tab }).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${tab} page scroll`).toBeLessThanOrEqual(1);
      expect(await frame.locator("body").evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${tab} frame`).toBe(0);
      const box = await frame.locator("#tScrub").boundingBox();
      if (box) expect(box.y + box.height, `${tab} playback`).toBeLessThanOrEqual(height);
    }
    for (const path of ["/", "/methods", "/research", "/about"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBe(0);
    }
  });
}
