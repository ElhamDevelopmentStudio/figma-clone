import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Ticket 24: Custom Domain CNAME routing & verification", () => {
  test("middleware routes subdomain Host headers and authenticated DNS verify returns status", async ({
    page,
    request,
  }) => {
    const res = await request.get("/", {
      headers: { Host: "helios-demo.localhost:3000" },
    });
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Welcome to Helios Labs");

    await signInAsSeedUser(page);
    const verifyJson = await page.evaluate(async (funnelId) => {
      const r = await fetch("/api/domains/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ funnelId, domain: "www.example.com" }),
      });
      return { status: r.status, body: await r.json() };
    }, SEED.funnelId);

    expect(verifyJson.status).toBe(200);
    expect(verifyJson.body.domain).toBe("www.example.com");
    expect(verifyJson.body.sslStatus).toBe("pending_dns");
  });
});
