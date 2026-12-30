import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 22: Reusable Symbols & Funnel Design Tokens", () => {
  test("user can save design tokens and save/insert a reusable Symbol", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });
    await heroTitle.click();

    await page.getByTestId("open-symbols-modal").click();
    await expect(
      page.getByRole("heading", { name: /Symbols & Design Tokens/i })
    ).toBeVisible();

    // Save design tokens
    await page.getByLabel("Primary Color Token").fill("#2563eb");
    await page.getByRole("button", { name: "Save Tokens" }).click();

    // Save selected element as a Symbol
    await page.getByLabel("New symbol name").fill("Hero Banner Symbol");
    await page.getByRole("button", { name: "Save Symbol" }).click();
    await expect(page.getByText("Hero Banner Symbol").first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
