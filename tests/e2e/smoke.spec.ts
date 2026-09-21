import { expect, test } from "@playwright/test";

test.describe("the deployed app", () => {
  test("serves the landing page", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Shannon Goad" }),
    ).toBeVisible();
  });

  test("walks from the landing page into the app", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Hueristic/ }).click();

    await expect(page).toHaveURL(/\/hueristic$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeVisible();
  });

  test("serves /hueristic directly, with its own title", async ({ page }) => {
    await page.goto("/hueristic");

    await expect(page).toHaveTitle(/Hueristic/);
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText(
      /never uploaded/i,
    );
  });

  test("loads every asset it asks for", async ({ page }) => {
    // Guards the failure mode that motivated D-15: paths that resolve in
    // development and 404 in production.
    const failed: string[] = [];
    page.on("response", (response) => {
      if (response.status() >= 400) {
        failed.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto("/hueristic", { waitUntil: "networkidle" });

    expect(failed).toEqual([]);
  });

  test("has no horizontal overflow on a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/hueristic");

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );

    expect(overflows).toBe(false);
  });
});
