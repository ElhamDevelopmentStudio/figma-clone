import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 02: Centralized auth and tenant-access guards", () => {
  test("unauthenticated users are blocked from protected agency and subaccount routes", async ({
    page,
  }) => {
    await page.goto(`/agency/${SEED.agencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page).toHaveURL(/sign-in/i, { timeout: 15_000 });
    await expect(page.getByText("Northstar Studio")).toHaveCount(0);

    await page.goto(`/subaccount/${SEED.subAccountId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page).toHaveURL(/sign-in/i, { timeout: 15_000 });
    await expect(page.getByText("Helios Labs")).toHaveCount(0);
  });

  test("authenticated seed user can access their own agency workspace", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(`/agency/${SEED.agencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page).toHaveURL(new RegExp(`/agency/${SEED.agencyId}`), {
      timeout: 20_000,
    });
    await expect(page.getByText("Northstar Studio").first()).toBeVisible({
      timeout: 20_000,
    });
  });
});
