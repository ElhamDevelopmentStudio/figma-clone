import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 27: Funnel Conversion Analytics & A/B testing", () => {
  test("funnel detail page exposes Analytics & A/B tab with step-to-step breakdown", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}`,
      { waitUntil: "domcontentloaded" }
    );

    await page.getByRole("tab", { name: /Analytics & A\/B/i }).click();
    await expect(
      page.getByText("Step-to-Step Conversion Breakdown")
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("A/B Variant Traffic Split")).toBeVisible();
    await expect(page.getByLabel("A/B traffic split percentage")).toBeVisible();
  });
});
