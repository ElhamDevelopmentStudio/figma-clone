import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 26: Expanded Automations nodes (Cron, Email, SMS, Loop)", () => {
  test("Workflow Studio node palette exposes Scheduled (Cron), Loop, Send Email, and Send SMS nodes", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/automations/${SEED.automation1Id}`,
      { waitUntil: "domcontentloaded" }
    );

    await expect(page.getByText("Scheduled (Cron)").first()).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Loop / Iterator").first()).toBeVisible();
    await expect(page.getByText("Send Email").first()).toBeVisible();
    await expect(page.getByText("Send SMS").first()).toBeVisible();
  });
});
