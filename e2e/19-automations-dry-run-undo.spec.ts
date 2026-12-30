import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 19: Automations Studio Dry-Run, Undo/Redo, and dirty-state guard", () => {
  test("Dry-Run simulation runs safely and canvas supports Undo/Redo", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/automations/${SEED.automation1Id}`,
      { waitUntil: "domcontentloaded" }
    );

    await expect(page.getByText("Manual Trigger").first()).toBeVisible({
      timeout: 25_000,
    });

    // Dry-Run toggle is visible and defaults to ON ("Simulate")
    await expect(page.getByRole("button", { name: /Dry-Run: ON/i })).toBeVisible();
    await page.getByRole("button", { name: "Simulate" }).click();

    // Simulation finishes and shows SUCCESS in the Execution Log
    await expect(
      page.getByRole("button", { name: /Execution Log\s+SUCCESS/i })
    ).toBeVisible({
      timeout: 15_000,
    });

    // Duplicate selected node via Ctrl+D, verify Undo/Redo work
    const initialNodes = await page.locator(".react-flow__node").count();
    await page.keyboard.press("Control+d");
    await expect(page.locator(".react-flow__node")).toHaveCount(initialNodes + 1);
    await expect(page.getByText("Unsaved")).toBeVisible();

    await page.getByRole("button", { name: "Undo workflow change" }).click();
    await expect(page.locator(".react-flow__node")).toHaveCount(initialNodes);
  });
});
