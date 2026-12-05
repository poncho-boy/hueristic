import { expect, test } from "@playwright/test";

/**
 * Screenshot diffs, so mobile layout cannot quietly break.
 *
 * Run separately from the rest of the E2E suite (`npm run test:visual`) because
 * this is the only suite whose result depends on the rendering environment
 * rather than on the app. Baselines must be generated in the same environment
 * that checks them, or font rasterisation differences alone will fail the run.
 * The committed baselines come from CI's pinned Playwright container, so this
 * fails outside it. To regenerate them, from the repo root:
 *
 *   docker run --rm -e CI=1 -v "$PWD":/work -w /work \
 *     mcr.microsoft.com/playwright:v1.63.0-noble \
 *     bash -c "npm ci && npx playwright test --project=visual --update-snapshots"
 *
 * The image tag must match the one in .github/workflows/ci.yml.
 */
test.describe("visual regression", () => {
  for (const [name, width] of [
    ["mobile", 390],
    ["desktop", 1280],
  ] as const) {
    test(`/hueristic at ${name} width`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/hueristic");

      // Web fonts shift layout when they swap in, so wait for them rather than
      // racing the screenshot against the font load.
      await page.evaluate(() => document.fonts.ready);

      await expect(page).toHaveScreenshot(`hueristic-${name}.png`, {
        fullPage: true,
      });
    });
  }
});
