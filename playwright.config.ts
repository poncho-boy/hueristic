import { defineConfig, devices } from "@playwright/test";

const PORT = 43118;
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",

  use: {
    baseURL,
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      testIgnore: /visual\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      testIgnore: /visual\.spec\.ts/,
      use: { ...devices["Pixel 5"] },
    },
    {
      // Screenshot diffs are split out because they are the only suite whose
      // result depends on the rendering environment. See tests/e2e/visual.spec.ts.
      name: "visual",
      testMatch: /visual\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // PLAN.md requires E2E to run against a production build, not the dev server:
  // a broken asset path should fail CI rather than surprise us on the live site.
  webServer: {
    command: "npm run build && npm run start:e2e",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
