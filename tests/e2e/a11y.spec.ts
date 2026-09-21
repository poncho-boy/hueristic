import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Accessibility matters more here than in a typical app. Hueristic's verdict is
 * about colour, and D-13 removed the explanatory sentences, so the meters and
 * their labels carry the entire explanation. Anything that conveys meaning
 * through colour alone is a product bug, not a lint warning.
 */
for (const path of ["/", "/hueristic"]) {
  test(`${path} has no detectable accessibility violations`, async ({
    page,
  }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
}
