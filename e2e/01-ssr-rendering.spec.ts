import { test, expect } from "@playwright/test";

test.describe("Ticket 01: Unblock SSR rendering", () => {
  test("public landing page returns full SSR HTML without waiting for client hydration", async ({
    request,
    page,
  }) => {
    // 1. Raw HTTP GET must contain real page HTML (not an empty body shell from ModalProvider returning null)
    const response = await request.get("/site");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("Projex");
    expect(html.length).toBeGreaterThan(2000);

    // 2. Visiting in a real browser renders visible content without uncaught page errors
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/site", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    expect(errors).toEqual([]);
  });
});
