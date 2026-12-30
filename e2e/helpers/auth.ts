import fs from "fs";
import path from "path";
import type { Page } from "@playwright/test";

export const SEED = {
  userId: "user_3O8xiUqR3gBKGzs5sBgdoeHG2KT",
  agencyId: "11111111-1111-4111-8111-111111111111",
  rivalAgencyId: "22222222-2222-4222-8222-222222222222",
  subAccountId: "33333333-3333-4333-8333-333333333333",
  rivalSubAccountId: "44444444-4444-4444-8444-444444444444",
  funnelId: "55555555-5555-4555-8555-555555555555",
  funnelPageId: "66666666-6666-4666-8666-666666666666",
  funnelPage2Id: "66666666-6666-4666-8666-666666666667",
  pipelineId: "77777777-7777-4777-8777-777777777777",
  lane1Id: "88888888-8888-4888-8888-888888888881",
  lane2Id: "88888888-8888-4888-8888-888888888882",
  ticket1Id: "99999999-9999-4999-8999-999999999991",
  ticket2Id: "99999999-9999-4999-8999-999999999992",
  contact1Id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
  rivalContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
  media1Id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
  automation1Id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
};

function readEnvLocal(): Record<string, string> {
  const envPath = path.join(process.cwd(), ".env.local");
  const vars: Record<string, string> = {};
  if (!fs.existsSync(envPath)) return vars;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)="?([^"]*)"?$/);
    if (m) vars[m[1]] = m[2];
  }
  return vars;
}

/**
 * Signs into the local app via Clerk's official Sign-In Token API (dev instance).
 */
export async function signInAsSeedUser(page: Page) {
  const env = readEnvLocal();
  const secretKey = process.env.CLERK_SECRET_KEY || env.CLERK_SECRET_KEY;
  if (!secretKey) {
    throw new Error("CLERK_SECRET_KEY missing for authenticated E2E test");
  }

  // Ensure Clerk privateMetadata.role is AGENCY_OWNER
  await fetch(`https://api.clerk.com/v1/users/${SEED.userId}/metadata`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      private_metadata: { role: "AGENCY_OWNER" },
    }),
  });

  // Create a one-time Clerk sign-in token
  const res = await fetch("https://api.clerk.com/v1/sign_in_tokens", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: SEED.userId,
      expires_in_seconds: 300,
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to create Clerk sign-in token: ${res.status} ${await res.text()}`);
  }
  const { token } = (await res.json()) as { token: string };

  // Navigate to sign-in page with __clerk_ticket so Clerk completes session handshake
  await page.goto(`/agency/sign-in?__clerk_ticket=${encodeURIComponent(token)}`, {
    waitUntil: "domcontentloaded",
  });
  try {
    await page.waitForURL((url) => !url.pathname.includes("/sign-in"), {
      timeout: 25_000,
    });
  } catch {
    await page.goto("/agency", { waitUntil: "domcontentloaded" });
  }
}
