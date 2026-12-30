import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 23: Canvas multi-select and grouping", () => {
  test("Shift-clicking multiple elements enables Group action and wraps them into a Group container", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    const title = page.locator('[data-el="hero-title-1"]');
    const sub = page.locator('[data-el="hero-sub-1"]');
    await expect(title).toBeVisible({ timeout: 25_000 });

    await title.click();
    await sub.click({ modifiers: ["Shift"] });

    await expect(page.getByText("2 selected")).toBeVisible();
    await page.getByRole("button", { name: "Group", exact: true }).click();

    // Breadcrumb should now show the newly created Group container
    await expect(
      page.getByTestId("editor-breadcrumbs").getByRole("button", { name: "Group" })
    ).toBeVisible();
  });
});
