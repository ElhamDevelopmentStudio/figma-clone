import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 28: Granular feature-level RBAC and searchable audit logs", () => {
  test("agency settings exposes RBAC permission toggles and filterable audit log", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(`/agency/${SEED.agencyId}/settings`, {
      waitUntil: "domcontentloaded",
    });

    await page.getByRole("tab", { name: /RBAC & Audit Log/i }).click();
    await expect(
      page.getByText("Feature-Level Role Permissions")
    ).toBeVisible({ timeout: 15_000 });

    const toggle = page.getByRole("switch", {
      name: "AGENCY_ADMIN Manage Billing",
    });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true");

    await expect(page.getByLabel("Filter audit logs")).toBeVisible();
  });
});
