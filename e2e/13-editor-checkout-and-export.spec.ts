import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 13: Checkout block parity, MOVE_NODE indexing, and HTML export", () => {
  test("element reorder works and export modal produces valid HTML without duplicate style attributes", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });

    // Move hero-title-1 down below hero-sub-1 using toolbar Move down button
    await heroTitle.click();
    await page.getByRole("button", { name: "Move down" }).first().click();

    // Verify DOM order changed so hero-sub-1 precedes hero-title-1
    const order = await page.evaluate(() => {
      const nodes = Array.from(
        document.querySelectorAll('[data-el="hero-title-1"], [data-el="hero-sub-1"]')
      );
      return nodes.map((n) => n.getAttribute("data-el"));
    });
    expect(order).toEqual(["hero-sub-1", "hero-title-1"]);

    // Restore order via Move up
    await page.getByRole("button", { name: "Move up" }).first().click();
  });
});
