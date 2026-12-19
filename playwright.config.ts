import { defineConfig, devices } from "@playwright/test";

// Browser tests start the full dev stack (Vite + the local API server) and drive it in Chromium.
// Run with `npm run test:e2e`. Locally an already-running `npm run dev` is reused.
export default defineConfig({
  testDir: "tests/e2e",
  // Every page runs a continuously animating canvas map, so cap parallelism to keep CPU from saturating.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    actionTimeout: 30_000, // a control that never becomes clickable fails quickly instead of using the whole test time
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
