import { test, expect } from "@playwright/test";

test.describe("Ticket 21: Marketing landing page Automations showcase", () => {
  test("public landing page renders Automations Studio section and nav link", async ({
    page,
  }) => {
    await page.goto("/site", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("link", { name: "Automations" }).first()
    ).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByRole("heading", {
        name: /Connect forms, deals, and webhooks on one visual canvas/i,
      })
    ).toBeVisible();
  });
});
