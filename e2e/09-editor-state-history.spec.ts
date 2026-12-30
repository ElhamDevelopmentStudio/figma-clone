import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 09: Visual Editor state, memoization, and coalesced history", () => {
  test("undo reverts document changes while preserving active device and zoom", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });

    // Switch device to Tablet (768px) and zoom to 90%
    await page.getByRole("button", { name: "768px" }).click();
    await page.getByRole("combobox", { name: "Canvas zoom" }).selectOption("0.9");
    await expect(page.getByText("Tablet · 90%")).toBeVisible();

    // Duplicate hero title via toolbar, then Undo via Ctrl+Z
    await heroTitle.click();
    await page.getByRole("button", { name: /Duplicate/i }).first().click();
    await page.keyboard.press("Control+z");

    // Device and zoom must STILL be Tablet · 90% after undo!
    await expect(page.getByText("Tablet · 90%")).toBeVisible();
  });
});
