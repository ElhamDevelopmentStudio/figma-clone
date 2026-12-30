import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 14: Migrate Pipelines and Funnel Steps to dnd-kit", () => {
  test("Pipelines board renders scrollable lanes with Add Ticket footer and interactive List View", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/pipelines/${SEED.pipelineId}`,
      { waitUntil: "domcontentloaded" }
    );

    await expect(page.getByText("Sales Pipeline").first()).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("New Leads").first()).toBeVisible();
    await expect(page.getByText("Enterprise Deal").first()).toBeVisible();

    // Lanes must be vertically scrollable (overflow-y-auto, not overflow-hidden)
    const overflowY = await page
      .locator('[data-lane-scroll="true"]')
      .first()
      .evaluate((el) => getComputedStyle(el).overflowY);
    expect(overflowY).toBe("auto");

    // Quick Add Ticket button at bottom of lane
    await expect(
      page.getByRole("button", { name: /add ticket/i }).first()
    ).toBeVisible();

    // Switch to List View and verify clicking a ticket opens the modal
    await page.getByRole("button", { name: "List" }).click();
    await page.getByRole("button", { name: /Enterprise Deal/i }).click();
    await expect(
      page.getByRole("heading", { name: /Update Ticket Details/i })
    ).toBeVisible();
  });

  test("Funnel steps render with dnd-kit sortable cards", async ({ page }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}`,
      { waitUntil: "domcontentloaded" }
    );

    await expect(page.getByText("Funnel Flow")).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Home").first()).toBeVisible();
    await expect(page.getByText("Pricing").first()).toBeVisible();
  });
});
