import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";

test.use({
  video: "on",
  viewport: { width: 1280, height: 800 },
});

test.describe("Full Recorded UI Walkthrough (All Features)", () => {
  test("walks through public site, live funnel, agency, visual editor, pipelines, contacts, media, and automations", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // 1. Public Marketing Landing Page (SSR + Automations Showcase)
    await page.goto("/site", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header")).toBeVisible({ timeout: 25_000 });
    await page.getByRole("link", { name: "Automations" }).first().click();
    await expect(
      page.getByRole("heading", {
        name: /Connect forms, deals, and webhooks on one visual canvas/i,
      })
    ).toBeVisible();
    await page.waitForTimeout(800);

    // 2. Live Subdomain Published Funnel (Read-only LivePageRenderer)
    await page.goto("http://helios-demo.localhost:3000/", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator('[data-live-renderer="true"]')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Welcome to Helios Labs")).toBeVisible();
    await page.waitForTimeout(800);

    // 3. Sign in as Agency Owner (Elena Vance)
    await signInAsSeedUser(page);

    // 4. Agency Dashboard & Cross-Tenant Guard
    await page.goto(`/agency/${SEED.agencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Northstar Studio").first()).toBeVisible({
      timeout: 25_000,
    });
    await page.waitForTimeout(600);

    // 5. Agency Settings — RBAC Matrix & Searchable Audit Log
    await page.goto(`/agency/${SEED.agencyId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByRole("tab", { name: /RBAC & Audit Log/i }).click();
    await expect(
      page.getByText("Feature-Level Role Permissions")
    ).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(600);

    // 6. Funnel Steps + Analytics & A/B Tab
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}`,
      { waitUntil: "domcontentloaded" }
    );
    await expect(page.getByText("Funnel Flow")).toBeVisible({
      timeout: 25_000,
    });
    await page.getByRole("tab", { name: /Analytics & A\/B/i }).click();
    await expect(
      page.getByText("Step-to-Step Conversion Breakdown")
    ).toBeVisible();
    await page.waitForTimeout(600);

    // 7. Visual Funnel Editor (Idle TipTap = 0, Hoisted Dialog, Double-Click TipTap, AI Generator, Symbols & Tokens, Multi-Select Group)
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );
    const heroTitle = page.locator('[data-el="hero-title-1"]');
    const heroSub = page.locator('[data-el="hero-sub-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });
    await expect(page.locator(".ProseMirror")).toHaveCount(0);
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);

    // Right-click hoisted dialog
    await heroTitle.click({ button: "right" });
    await page.getByRole("menuitem", { name: /edit text/i }).click();
    await expect(page.locator('[role="dialog"]')).toHaveCount(1);
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);

    // Double-click lazy TipTap
    await heroTitle.click();
    await heroTitle.locator("p").first().dblclick();
    await expect(page.locator(".ProseMirror")).toHaveCount(1);
    await page.waitForTimeout(500);
    // Exit rich-text editing before opening modals
    await heroSub.click();

    // AI Section Generator
    await page.getByTestId("open-ai-modal").click();
    await page.getByLabel("AI section prompt").fill("Recorded AI Hero Section");
    await page.getByRole("button", { name: /Generate & Insert/i }).click();
    await expect(
      page.getByText("Recorded AI Hero Section").first()
    ).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(500);

    // Symbols & Design Tokens Modal
    await page.getByTestId("open-symbols-modal").click();
    await expect(
      page.getByRole("heading", { name: /Symbols & Design Tokens/i })
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);

    // Multi-Select & Group
    await heroTitle.click();
    await heroSub.click({ modifiers: ["Shift"] });
    await expect(page.getByText("2 selected")).toBeVisible();
    await page.getByRole("button", { name: "Group", exact: true }).click();
    await page.waitForTimeout(600);

    // 8. Pipelines Kanban Board (@dnd-kit scrollable lanes) + Interactive List View
    await page.goto(
      `/subaccount/${SEED.subAccountId}/pipelines/${SEED.pipelineId}`,
      { waitUntil: "domcontentloaded" }
    );
    await expect(page.getByText("Sales Pipeline").first()).toBeVisible({
      timeout: 25_000,
    });
    await page.getByRole("button", { name: "List" }).click();
    await expect(
      page.getByRole("button", { name: /Enterprise Deal/i })
    ).toBeVisible();
    await page.waitForTimeout(600);

    // 9. Contacts CRUD + Linked Deals + Export CSV
    await page.goto(`/subaccount/${SEED.subAccountId}/contacts`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Maya Lin").first()).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Enterprise Deal").first()).toBeVisible();
    await page.waitForTimeout(600);

    // 10. Media Library + Accessible Lightbox
    await page.goto(`/subaccount/${SEED.subAccountId}/media`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Helios Logo").first()).toBeVisible({
      timeout: 25_000,
    });
    await page.locator('img[alt="Helios Logo"]').first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);

    // 11. Automations Studio (Opaque nodes, Dry-Run Simulation, New Nodes, Undo/Redo)
    await page.goto(
      `/subaccount/${SEED.subAccountId}/automations/${SEED.automation1Id}`,
      { waitUntil: "domcontentloaded" }
    );
    await expect(page.getByText("Scheduled (Cron)").first()).toBeVisible({
      timeout: 25_000,
    });
    await page.getByRole("button", { name: "Simulate" }).click();
    await expect(
      page.getByRole("button", { name: /Execution Log\s+SUCCESS/i })
    ).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800);

    expect(pageErrors).toEqual([]);

    // Save recorded video to a clean permanent path
    const video = page.video();
    if (video) {
      const outDir = path.join(process.cwd(), "e2e", "recordings");
      fs.mkdirSync(outDir, { recursive: true });
      const targetPath = path.join(outDir, "full-ui-walkthrough.webm");
      await page.close();
      await video.saveAs(targetPath);
    }
  });
});
