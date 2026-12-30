import { test, expect } from "@playwright/test";

test.describe("Ticket 10: Lightweight live renderer & path-scoped caching", () => {
  test("live subdomain root and sub-path render via read-only LivePageRenderer without editor chrome", async ({
    page,
  }) => {
    await page.goto("http://helios-demo.localhost:3000/", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator('[data-live-renderer="true"]')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Welcome to Helios Labs")).toBeVisible();
    await expect(page.locator(".ProseMirror")).toHaveCount(0);

    await page.goto("http://helios-demo.localhost:3000/pricing", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator('[data-live-renderer="true"]')).toBeVisible({
      timeout: 20_000,
    });
  });
});
