import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 03: Tenant isolation across agency & subaccount routes", () => {
  test("authenticated agency owner is blocked from rival agency and rival subaccount", async ({
    page,
  }) => {
    await signInAsSeedUser(page);

    // Rival agency must render Unauthorized, never Rival Agency data
    await page.goto(`/agency/${SEED.rivalAgencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText(/unauthorized/i).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Rival Agency")).toHaveCount(0);

    // Rival subaccount must render Unauthorized, never Rival Client data
    await page.goto(`/subaccount/${SEED.rivalSubAccountId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText(/unauthorized/i).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Rival Client")).toHaveCount(0);

    // Own subaccount still loads normally
    await page.goto(`/subaccount/${SEED.subAccountId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Helios Labs").first()).toBeVisible({
      timeout: 20_000,
    });
  });
});
