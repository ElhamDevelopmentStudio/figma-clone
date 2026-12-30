import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 12: Automations canvas optimization & async queue execution", () => {
  test("workflow studio renders opaque nodes without backdrop-blur and async webhook returns 202", async ({
    page,
    request,
  }) => {
    // 1. Async webhook trigger returns 202 Accepted promptly
    const webhookRes = await request.post(
      `/api/automations/webhook/${SEED.automation1Id}?async=true`,
      {
        data: { name: "Async Lead", email: "async@example.com" },
      }
    );
    expect(webhookRes.status()).toBe(202);
    const body = await webhookRes.json();
    expect(body.queued).toBe(true);

    // 2. Workflow Studio renders nodes without expensive backdrop-blur-md
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/automations/${SEED.automation1Id}`,
      { waitUntil: "domcontentloaded" }
    );
    await expect(page.getByText("Manual Trigger").first()).toBeVisible({
      timeout: 25_000,
    });
    const blurNodes = await page.locator(".react-flow__node .backdrop-blur-md").count();
    expect(blurNodes).toBe(0);
  });
});
