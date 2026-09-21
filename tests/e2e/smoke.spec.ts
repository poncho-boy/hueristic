import { expect, test } from "@playwright/test";

import { chooseSeason } from "./helpers";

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
      page.getByRole("heading", { level: 1, name: "Which colour season are you?" }),
    ).toBeVisible();
  });

  test("remembers the season across a reload, with no account", async ({
    page,
  }) => {
    await page.goto("/hueristic");
    await chooseSeason(page, "Autumn");

    await expect(
      page.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeVisible();

    await page.reload();

    // The picker does not reappear, and the chip still names the season.
    await expect(
      page.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /currently Autumn/i }),
    ).toBeVisible();
  });

  test("keeps the season out of the URL, so a shared link carries nothing", async ({
    page,
  }) => {
    await page.goto("/hueristic");
    await chooseSeason(page, "Winter");

    await expect(page).toHaveURL(/\/hueristic$/);
  });

  test("serves /hueristic directly, with its own title", async ({ page }) => {
    await page.goto("/hueristic");

    await expect(page).toHaveTitle(/Hueristic/);
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText(
      /never uploaded/i,
    );
  });

  test("server-renders neither the picker nor the main view", async ({
    request,
  }) => {
    // Which one to show depends on local storage, which the server cannot see.
    // Committing to either would mean a visible flip for half of all visitors,
    // so the server commits to neither.
    const html = await (await request.get("/hueristic")).text();

    expect(html).not.toContain("Which colour season are you?");
    expect(html).not.toContain("Should I buy this?");
    expect(html).toContain("never uploaded");
  });

  test("does not flash the wrong season while hydrating", async ({ page }) => {
    // The chip reserves its space and stays blank until storage has been read,
    // so a returning visitor never sees "No season chosen yet" first.
    await page.goto("/hueristic");
    await chooseSeason(page, "Spring");

    await page.reload();

    await expect(page.getByText("No season chosen yet")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /currently Spring/i }),
    ).toBeVisible();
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
