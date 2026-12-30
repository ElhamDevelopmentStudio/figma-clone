import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.describe("Custom LLM (BYOK) & 28-Tool AI Page Architect", () => {
  test("saves masked BYOK LLM config, runs follow-up Q&A, and builds a full conversion page with tools", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await signInAsSeedUser(page);
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );

    await expect(page.locator('[data-el="hero-title-1"]')).toBeVisible({
      timeout: 25_000,
    });

    // Open AI Page Architect modal
    await page.getByTestId("open-ai-modal").click();
    await expect(
      page.getByRole("heading", { name: /AI Page Architect/i })
    ).toBeVisible();

    // 1. Custom LLM Settings tab: save Base URL, Model, and API Key -> verify masked storage
    await page.getByRole("tab", { name: /Custom LLM Settings/i }).click();
    await page.getByLabel("LLM Base URL").fill("https://openrouter.ai/api/v1");
    await page.getByLabel("LLM Model").fill("anthropic/claude-3.7-sonnet");
    await page.getByLabel("LLM API Key").fill("sk-projex-secret-key-9999");
    await page.getByRole("button", { name: /Save LLM Settings/i }).click();

    await expect(page.getByText(/Saved:\s*sk-p••••9999/i)).toBeVisible({
      timeout: 15_000,
    });

    // Reset config so Built-in Planner exercises the 28-tool flow without needing a live external key
    await page.getByRole("button", { name: /^Reset$/i }).click();
    await expect(page.getByText(/Built-in Planner \(28 Tools\)/i)).toBeVisible({
      timeout: 10_000,
    });

    // 2. Build Webpage tab -> Full Page Architect -> Follow-up Q&A (<= 3 questions)
    await page.getByRole("tab", { name: /Build Webpage/i }).click();
    await page.getByRole("button", { name: /Full Page Architect/i }).click();
    await page
      .getByLabel("AI section prompt")
      .fill("Executive Fitness Coaching Program");
    await page.getByRole("button", { name: /Architect Full Page/i }).click();

    const followupPanel = page.getByTestId("ai-followup-panel");
    await expect(followupPanel).toBeVisible({ timeout: 15_000 });

    // Pick quick options for conversion goal & style
    await followupPanel
      .getByRole("button", {
        name: /Direct Stripe Checkout \(sell product\/plan\)/i,
      })
      .click();
    await followupPanel
      .getByRole("button", { name: /B2B SaaS \/ Agencies/i })
      .click();
    await followupPanel
      .getByRole("button", { name: /Dark Modern Tech \(Emerald\)/i })
      .click();

    // Submit answers and verify multi-tool execution + canvas application
    await followupPanel
      .getByRole("button", { name: /Build Page with Answers/i })
      .click();

    const traceBox = page.getByTestId("ai-tool-trace");
    await expect(traceBox).toBeVisible({ timeout: 15_000 });
    await expect(traceBox.getByText("set_funnel_theme")).toBeVisible();
    await expect(
      traceBox.getByText("add_payment_checkout_section")
    ).toBeVisible();
    await expect(traceBox.getByText("wire_button_trigger")).toBeVisible();
    await expect(traceBox.getByText("audit_conversion_layout")).toBeVisible();

    // Close modal and confirm generated sections are live on the canvas
    await page.getByRole("button", { name: "Done" }).click();
    await expect(
      page.getByText("Executive Fitness Coaching Program").first()
    ).toBeVisible({ timeout: 10_000 });
    await expect(
      page.getByText("Complete Your Order Securely").first()
    ).toBeVisible();
  });
});
