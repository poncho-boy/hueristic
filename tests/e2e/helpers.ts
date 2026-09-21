import { expect, type Page } from "@playwright/test";

/** The picker's season cards, scoped so the header chip never matches. */
export function seasonCard(page: Page, label: string) {
  return page
    .getByRole("group", { name: /choose your colour season/i })
    .getByRole("button", { name: new RegExp(label) });
}

/**
 * Picks a season and waits for the picker to close.
 *
 * Choosing advances straight to the main view, so asserting on the card after
 * clicking it races against its own unmount. Waiting for the outcome is both
 * stable and the thing worth asserting.
 */
export async function chooseSeason(page: Page, label: string): Promise<void> {
  await seasonCard(page, label).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Should I buy this?" }),
  ).toBeVisible();
}
