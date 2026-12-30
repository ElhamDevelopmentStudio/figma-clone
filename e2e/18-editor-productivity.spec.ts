import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 18: Editor Copy/Paste, Layers DnD, Anchor IDs, and interactive block editors", () => {
  test("Ctrl+C / Ctrl+V copies & pastes an element and Anchor ID applies to DOM", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });

    const beforeCount = await page.getByText("Welcome to Helios Labs").count();
    await heroTitle.click();

    // Set Anchor ID via Inspector
    const anchorInput = page.getByLabel("Element Anchor ID");
    await anchorInput.fill("hero-anchor");
    await expect(heroTitle).toHaveAttribute("id", "hero-anchor");

    // Copy & Paste element with Ctrl+C / Ctrl+V
    await anchorInput.blur();
    await heroTitle.click();
    await page.keyboard.press("Control+c");
    await page.keyboard.press("Control+v");

    await expect(page.getByText("Welcome to Helios Labs")).toHaveCount(
      beforeCount + 1
    );

    // Undo paste so seeded page stays clean
    await page.keyboard.press("Control+z");
  });
});
