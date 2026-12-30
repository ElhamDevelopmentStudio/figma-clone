import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 25: AI Section & Copy Generator", () => {
  test("user can generate and insert a structured AI section onto the visual canvas", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    await expect(page.locator('[data-el="hero-title-1"]')).toBeVisible({
      timeout: 25_000,
    });

    await page.getByTestId("open-ai-modal").click();
    await page
      .getByLabel("AI section prompt")
      .fill("Enterprise AI Workflow Platform");
    await page.getByRole("button", { name: /Generate & Insert/i }).click();

    await expect(
      page.getByText("Enterprise AI Workflow Platform").first()
    ).toBeVisible({ timeout: 15_000 });
  });
});
