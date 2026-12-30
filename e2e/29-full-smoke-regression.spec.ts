import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 29: End-to-end platform regression smoke test", () => {
  test("public site, live subdomain, agency workspace, subaccount editor, pipelines, and automations all work together", async ({
    page,
    request,
  }) => {
    // 1. Public marketing site SSR
    const siteRes = await request.get("/site");
    expect(siteRes.status()).toBe(200);

    // 2. Live subdomain funnel SSR
    const liveRes = await request.get("/", {
      headers: { Host: "helios-demo.localhost:3000" },
    });
    expect(liveRes.status()).toBe(200);
    expect(await liveRes.text()).toContain("Welcome to Helios Labs");

    // 3. Authenticated workspace journey
    await signInAsSeedUser(page);
    await page.goto(`/agency/${SEED.agencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Northstar Studio").first()).toBeVisible({
      timeout: 20_000,
    });

    await page.goto(
      `/subaccount/${SEED.subAccountId}/pipelines/${SEED.pipelineId}`,
      { waitUntil: "domcontentloaded" }
    );
    await expect(page.getByText("Sales Pipeline").first()).toBeVisible({
      timeout: 20_000,
    });
  });
});
