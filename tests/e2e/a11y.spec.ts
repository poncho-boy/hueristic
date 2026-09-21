import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { chooseSeason } from "./helpers";

/**
 * Accessibility matters more here than in a typical app. Hueristic's verdict is
 * about colour, and D-13 removed the explanatory sentences, so the meters and
 * their labels carry the entire explanation. Anything that conveys meaning
 * through colour alone is a product bug, not a lint warning.
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

for (const path of ["/", "/hueristic"]) {
  test(`${path} has no detectable accessibility violations`, async ({
    page,
  }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();

    expect(results.violations).toEqual([]);
  });
}

test("the main view is clean once a season is chosen", async ({ page }) => {
  // A separate state, not just a separate page: the picker and the main view
  // share almost no markup, so scanning only the first visit would miss half
  // of the app.
  await page.goto("/hueristic");
  await chooseSeason(page, "Summer");
  await expect(
    page.getByRole("heading", { level: 1, name: "Should I buy this?" }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();

  expect(results.violations).toEqual([]);
});

test("a season can be chosen by keyboard alone", async ({ page }) => {
  // The reason this is buttons rather than a radio group: choosing advances
  // past the picker, so arrow-key navigation would commit on the first press
  // and a keyboard user could never browse the options. Tabbing and pressing
  // Enter gives them the same experience a pointer user gets.
  await page.goto("/hueristic");

  const cards = page
    .getByRole("group", { name: /choose your colour season/i })
    .getByRole("button");
  await expect(cards).toHaveCount(4);

  await cards.first().focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(cards.nth(2)).toBeFocused();

  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("button", { name: /currently Autumn/i }),
  ).toBeVisible();
});
