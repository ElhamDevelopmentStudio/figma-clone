import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 07: Hoist Visual Editor element dialogs", () => {
  test("editor mounts zero hidden dialogs when idle and opens hoisted Edit Text dialog on right-click", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });

    // No dialogs should be mounted in DOM while idle
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);

    // Right-click opens context menu and "Edit Text" opens the single hoisted dialog
    await heroTitle.click({ button: "right" });
    await page.getByRole("menuitem", { name: /edit text/i }).click();
    await expect(page.locator('[role="dialog"]')).toHaveCount(1);
    await expect(
      page.getByRole("heading", { name: /edit text/i })
    ).toBeVisible();
  });
});
