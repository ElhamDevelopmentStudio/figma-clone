import { test, expect } from "@playwright/test";
import { SEED } from "./helpers/auth";

test.describe("Ticket 04: Harden Stripe billing, Connect checkout, and webhooks", () => {
  test("Stripe webhook returns 400 when signature is missing or invalid", async ({
    request,
  }) => {
    const missingSig = await request.post("/api/stripe/webhook", {
      data: JSON.stringify({ id: "evt_test" }),
      headers: { "Content-Type": "application/json" },
    });
    expect(missingSig.status()).toBe(400);

    const badSig = await request.post("/api/stripe/webhook", {
      data: JSON.stringify({ id: "evt_test" }),
      headers: {
        "Content-Type": "application/json",
        "Stripe-Signature": "t=123,v1=invalid",
      },
    });
    expect(badSig.status()).toBe(400);
  });

  test("Connect checkout rejects mismatched connected account and restricts CORS", async ({
    request,
  }) => {
    const res = await request.post("/api/stripe/create-checkout-session", {
      data: {
        subAccountId: SEED.subAccountId,
        subAccountConnectAccId: "acct_fake_attacker",
        prices: [{ recurring: false, productId: "price_fake" }],
      },
      headers: { Origin: "https://evil.example" },
    });
    expect(res.status()).toBe(403);

    const opt = await request.fetch("/api/stripe/create-checkout-session", {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example" },
    });
    expect(opt.status()).toBe(200);
    expect(opt.headers()["access-control-allow-origin"]).not.toBe(
      "https://evil.example"
    );
  });
});
