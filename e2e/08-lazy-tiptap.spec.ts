import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 08: Lazy-mount TipTap editors only while editing", () => {
  test("idle text blocks mount zero ProseMirror editors and mount TipTap on double-click", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    const heroTitle = page.locator('[data-el="hero-title-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });

    // Idle page must have ZERO live ProseMirror instances
    await expect(page.locator(".ProseMirror")).toHaveCount(0);

    // Select then double-click the text paragraph to mount TipTap
    await heroTitle.click();
    await heroTitle.locator("p").first().dblclick();
    expect(errors).toEqual([]);
    await expect(heroTitle).toHaveAttribute("data-rich-editing", "true");
    await expect(page.locator(".ProseMirror")).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Bold" })).toBeVisible();
  });
});
