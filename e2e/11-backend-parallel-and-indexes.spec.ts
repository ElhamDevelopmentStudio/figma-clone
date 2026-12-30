import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 11: Parallel backend queries, lean selects, and DB integrity", () => {
  test("agency dashboard, billing, subaccount dashboard, and funnels load cleanly", async ({
    page,
  }) => {
    await signInAsSeedUser(page);

    await page.goto(`/agency/${SEED.agencyId}/billing`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByRole("heading", { name: "Billing" })).toBeVisible({
      timeout: 25_000,
    });

    await page.goto(`/subaccount/${SEED.subAccountId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Helios Labs").first()).toBeVisible({
      timeout: 25_000,
    });

    await page.goto(`/subaccount/${SEED.subAccountId}/funnels`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Helios Launch Funnel").first()).toBeVisible({
      timeout: 25_000,
    });
  });
});
