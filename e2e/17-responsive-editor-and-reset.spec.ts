import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 17: Responsive editor drawers & breakpoint override reset", () => {
  test("laptop viewport (<1280px) exposes Inspector drawer and supports Tablet override reset", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });

    // Switch to Tablet and select heroTitle
    await page.getByRole("button", { name: "768px" }).click();
    await heroTitle.click();

    // Open responsive Inspector drawer on 1024px viewport
    await page.getByRole("button", { name: /Open Inspector drawer/i }).click();
    await expect(
      page.getByText("Editing Tablet override").last()
    ).toBeVisible();

    // Edit font size on Tablet to create an override, then reset it
    const sizeInput = page.getByPlaceholder("16px").last();
    await sizeInput.fill("28px");
    const resetBtn = page.getByRole("button", { name: "Reset overrides" }).last();
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();
    await expect(page.getByRole("button", { name: "Reset overrides" })).toHaveCount(0);
  });
});
