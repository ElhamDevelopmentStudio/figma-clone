import { test, expect } from "@playwright/test";
import { SEED } from "./helpers/auth";

test.describe("Ticket 05: Lock down Automations security & SSRF", () => {
  test("public webhook GET hides workflow name/trigger metadata", async ({
    request,
  }) => {
    const res = await request.get(
      `/api/automations/webhook/${SEED.automation1Id}`
    );
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.name).toBeUndefined();
    expect(body.triggerType).toBeUndefined();
  });

  test("public webhook GET returns 404 for unknown workflow IDs", async ({
    request,
  }) => {
    const res = await request.get(
      `/api/automations/webhook/00000000-0000-4000-8000-000000000000`
    );
    expect(res.status()).toBe(404);
  });
});
