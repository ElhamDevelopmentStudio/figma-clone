import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 20: Full Contacts CRUD, linked deals, and CSV export", () => {
  test("contacts page supports inline edit, linked deals timeline, and CSV export", async ({
    page,
  }) => {
    await signInAsSeedUser(page);
    await page.goto(`/subaccount/${SEED.subAccountId}/contacts`, {
      waitUntil: "domcontentloaded",
    });

    await expect(page.getByText("Maya Lin").first()).toBeVisible({
      timeout: 25_000,
    });
    // Linked deals timeline shows Maya's seeded deal
    await expect(page.getByText("Enterprise Deal").first()).toBeVisible();
    // Export CSV button is present
    await expect(
      page.getByRole("button", { name: /Export CSV/i })
    ).toBeVisible();

    // Inline edit contact name and wait for edit form to close
    await page.getByRole("button", { name: "Edit contact" }).click();
    const nameInput = page.getByLabel("Contact name");
    await nameInput.fill("Maya Lin-Updated");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByLabel("Contact name")).toHaveCount(0, {
      timeout: 15_000,
    });
    await expect(page.getByText("Maya Lin-Updated").first()).toBeVisible();

    // Restore original name
    await page.getByRole("button", { name: "Edit contact" }).click();
    await page.getByLabel("Contact name").fill("Maya Lin");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByLabel("Contact name")).toHaveCount(0, {
      timeout: 15_000,
    });
    await expect(page.getByText("Maya Lin").first()).toBeVisible();
  });
});
