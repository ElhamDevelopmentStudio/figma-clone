import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 15: Media lightbox accessibility & UploadThing config", () => {
  test("media library opens lightbox dialog with accessible title and zero a11y console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await signInAsSeedUser(page);
    await page.goto(`/subaccount/${SEED.subAccountId}/media`, {
      waitUntil: "domcontentloaded",
    });

    await expect(page.getByText("Helios Logo").first()).toBeVisible({
      timeout: 25_000,
    });

    // Click the image thumbnail to open lightbox
    await page.locator('img[alt="Helios Logo"]').first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Helios Logo" })).toBeAttached();

    // Ensure no Radix DialogTitle missing error appeared
    const a11yErrors = consoleErrors.filter((e) =>
      e.toLowerCase().includes("dialogtitle")
    );
    expect(a11yErrors).toEqual([]);
  });
});
