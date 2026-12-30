import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// Same .env files as Next.js: the panel specs sign in with DEMO_ADMIN_* (tests/e2e/auth.setup.ts).
loadEnvConfig(process.cwd());

// End-to-end tests (14-test §2): mobile first, Turkish locale, Istanbul time zone.
const CI = Boolean(process.env.CI);
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Reduced motion by default: scroll-driven reveals (K-43) would leave half-faded sections under
// axe and screenshots. tests/e2e/motion.spec.ts turns motion back on to test it.
const shared = {
  locale: "tr-TR",
  timezoneId: "Europe/Istanbul",
  reducedMotion: "reduce",
} as const;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: CI,
  // Image and axe checks share the machine with the flows: five seconds was too tight.
  expect: { timeout: 10_000 },
  retries: CI ? 1 : 0, // one retry for browser flakiness; a retried pass is reported as flaky (14-test §7)
  // Private-repo runners have 2 vCPUs (Playwright would pick 1 worker): two keep the job well under its limit.
  workers: CI ? 2 : undefined,
  // "list" names every test as it runs, so a stuck test is visible in the CI log.
  reporter: CI ? [["list"], ["github"], ["html", { open: "never" }]] : "list",
  // Fail (and upload the report) instead of being cancelled by the job time limit.
  globalTimeout: CI ? 15 * 60_000 : undefined,
  use: {
    baseURL,
    // Recording a trace for every test roughly doubled CI time; on CI only the retry is traced.
    trace: CI ? "on-first-retry" : "retain-on-failure",
    screenshot: "only-on-failure",
    ...shared,
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts$/ },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], ...shared },
      testIgnore: /ekran-goruntusu/,
      dependencies: ["setup"],
    },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 }, ...shared },
      testIgnore: /ekran-goruntusu/,
      dependencies: ["setup"],
    },
    // Weekly / before release: WebKit (iPhone).
    {
      name: "iphone",
      use: { ...devices["iPhone 14"], ...shared },
      testIgnore: /ekran-goruntusu/,
      dependencies: ["setup"],
    },
    // pnpm screenshots (19-portfolyo §3)
    {
      name: "portfolyo",
      testMatch: /ekran-goruntusu\.spec\.ts/,
      use: { ...shared },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    // Not "pnpm start" on CI: pnpm 12 runs the script outside Playwright's process group, so
    // teardown could not stop next-server and the job hung for the full global timeout.
    command: CI ? "node node_modules/next/dist/bin/next start" : "pnpm dev",
    url: baseURL,
    reuseExistingServer: !CI,
    timeout: 120_000,
  },
});
