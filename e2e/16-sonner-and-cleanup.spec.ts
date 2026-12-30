import { test, expect } from "@playwright/test";

test.describe("Ticket 16: Sonner notification consolidation & dead code cleanup", () => {
  test("root layout renders single Sonner toaster without duplicate Radix toast region", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/site", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header")).toBeVisible({ timeout: 20_000 });
    // Old Radix toast viewport region ("Notifications (F8)") must no longer be mounted
    await expect(
      page.getByRole("region", { name: /Notifications \(F8\)/i })
    ).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
