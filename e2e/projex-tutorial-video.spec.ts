import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";
import { SEED, signInAsSeedUser } from "./helpers/auth";
import { TutorialDirector } from "./helpers/tutorial-director";

test.use({
  video: { mode: "on", size: { width: 1440, height: 900 } },
  viewport: { width: 1440, height: 900 },
});

test.describe("Projex Complete Platform Tutorial Video", () => {
  test("records a broadcast-quality, dynamically paced tutorial across the entire platform", async ({
    page,
  }) => {
    // Allow plenty of headroom for a ~5-6 minute smoothly paced tutorial
    test.setTimeout(540_000);

    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const dir = new TutorialDirector(page);

    // =========================================================================
    // CHAPTER 01 · PUBLIC MARKETING SITE & INSTANT SSR
    // =========================================================================
    await page.goto("/site", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header")).toBeVisible({ timeout: 25_000 });

    await dir.showChapterCard(
      "PROJEX · COMPLETE PLATFORM TOUR",
      "The All-in-One Agency Operating System",
      "Visual Page Builder · Multi-Tenant CRM · Pipelines · Automations Studio · RBAC & Analytics",
      2,
      3400
    );

    await dir.showChapterCard(
      "CHAPTER 01",
      "Public Marketing Site & Instant SSR",
      "Zero-flicker server-rendered landing pages with live feature showcases.",
      6,
      2400
    );

    await dir.explain(page.locator("h1").first(), {
      badge: "Instant SSR",
      title: "Server-Rendered Marketing Experience",
      body: "The public site renders directly on the server for fast first paint, SEO metadata, and zero hydration flicker.",
      placement: "bottom",
      importance: "normal",
    });

    await dir.smoothScrollBy(620, 900);
    await dir.smoothScrollBy(620, 900);

    // Jump straight to Automations showcase via header nav
    const automationsNav = page.getByRole("link", { name: "Automations" }).first();
    await dir.smoothClick(automationsNav, { pauseAfter: 750 });

    const automationsHeading = page.getByRole("heading", {
      name: /Connect forms, deals, and webhooks on one visual canvas/i,
    });
    await expect(automationsHeading).toBeVisible();
    await dir.explain(automationsHeading, {
      badge: "New Showcase",
      title: "Interactive Automations Preview",
      body: "Visitors can explore the visual workflow engine, triggers, and webhook integrations right on the landing page.",
      placement: "top",
      importance: "normal",
    });

    // =========================================================================
    // CHAPTER 02 · LIVE PUBLISHED SUBDOMAIN SITES
    // =========================================================================
    await page.goto("http://helios-demo.localhost:3000/", {
      waitUntil: "domcontentloaded",
    });
    const liveRoot = page.locator('[data-live-renderer="true"]');
    await expect(liveRoot).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Welcome to Helios Labs")).toBeVisible();

    await dir.showChapterCard(
      "CHAPTER 02",
      "Live Subdomain & Custom Domain Sites",
      "Every client funnel publishes to its own subdomain with a lightweight read-only SSR renderer.",
      15,
      2600
    );

    await dir.explain(page.getByText("Welcome to Helios Labs").first(), {
      badge: "Read-Only SSR",
      title: "Zero Editor Overhead in Production",
      body: "Published pages use a dedicated LivePageRenderer—stripping out all editor bundles, sanitizing HTML against XSS, and logging visits asynchronously.",
      placement: "bottom",
      importance: "deep",
    });

    // Show multi-page routing on the same subdomain
    await page.goto("http://helios-demo.localhost:3000/pricing", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator('[data-live-renderer="true"]')).toBeVisible({
      timeout: 20_000,
    });
    await dir.setChapterHud("CH 02 · Live Subdomain (/pricing)", 19);
    await dir.explain(null, {
      badge: "Multi-Page Routing",
      title: "Clean Subdomain & Custom Domain Paths",
      body: "Middleware resolves both subdomains (helios-demo.localhost) and verified custom domains to the exact funnel page.",
      importance: "quick",
    });

    // =========================================================================
    // CHAPTER 03 · AGENCY COMMAND CENTER, BILLING, RBAC & ISOLATION
    // =========================================================================
    await signInAsSeedUser(page);
    await page.goto(`/agency/${SEED.agencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Northstar Studio").first()).toBeVisible({
      timeout: 25_000,
    });

    await dir.showChapterCard(
      "CHAPTER 03",
      "Agency Command Center & RBAC",
      "Multi-tenant workspace management, Stripe billing, role permissions, and strict tenant isolation.",
      24,
      2600
    );

    await dir.explain(page.getByText("Northstar Studio").first(), {
      badge: "Agency Workspace",
      title: "Parallelized Multi-Tenant Dashboard",
      body: "Revenue, active clients, and goal progress load in parallel with indexed PostgreSQL queries for snappy navigation.",
      placement: "bottom",
      importance: "normal",
    });

    // Agency Billing
    await page.goto(`/agency/${SEED.agencyId}/billing`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText(/Billing/i).first()).toBeVisible({
      timeout: 20_000,
    });
    await dir.setChapterHud("CH 03 · Agency Billing", 28);
    await dir.explain(null, {
      badge: "Stripe Hardened",
      title: "Subscription Plans & Verified Webhooks",
      body: "Plan upgrades, Connect onboarding, and invoice events verify Stripe signatures and isolate every agency's billing state.",
      importance: "quick",
    });

    // Agency Settings -> RBAC & Audit Log
    await page.goto(`/agency/${SEED.agencyId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    const rbacTab = page.getByRole("tab", { name: /RBAC & Audit Log/i });
    await expect(rbacTab).toBeVisible({ timeout: 20_000 });
    await dir.setChapterHud("CH 03 · RBAC & Audit Log", 32);
    await dir.smoothClick(rbacTab, { pauseAfter: 700 });

    const rbacHeading = page.getByText("Feature-Level Role Permissions");
    await expect(rbacHeading).toBeVisible({ timeout: 15_000 });
    await dir.explain(rbacHeading, {
      badge: "Granular RBAC",
      title: "Feature-Level Role Permissions",
      body: "Control exact capabilities per role—like billing access, pipeline editing, and funnel publishing—from one live matrix.",
      placement: "bottom",
      importance: "deep",
    });

    await dir.smoothScrollBy(450, 750);
    const auditHeading = page.getByText(/Audit Log/i).last();
    await dir.explain(auditHeading, {
      badge: "Compliance",
      title: "Searchable Security Audit Trail",
      body: "Every permission update, billing change, and sensitive action is recorded with actor identity and timestamp.",
      placement: "top",
      importance: "normal",
    });

    // Cross-tenant isolation check
    await page.goto(`/agency/${SEED.rivalAgencyId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText(/Unauthorized/i).first()).toBeVisible({
      timeout: 20_000,
    });
    await dir.setChapterHud("CH 03 · Tenant Isolation Guard", 36);
    await dir.explain(page.getByText(/Unauthorized/i).first(), {
      badge: "Zero Trust",
      title: "Strict Cross-Tenant Isolation",
      body: "Attempting to open another agency's workspace ID is blocked immediately at the server boundary.",
      placement: "bottom",
      importance: "quick",
    });

    // =========================================================================
    // CHAPTER 04 · FUNNELS, CONVERSION ANALYTICS & A/B TESTING
    // =========================================================================
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}`,
      { waitUntil: "domcontentloaded" }
    );
    const funnelFlowHeading = page.getByText("Funnel Flow");
    await expect(funnelFlowHeading).toBeVisible({ timeout: 25_000 });

    await dir.showChapterCard(
      "CHAPTER 04",
      "Funnels, Analytics & A/B Split Testing",
      "Reorder multi-step funnels with drag-and-drop and track step-to-step conversion rates.",
      41,
      2600
    );

    await dir.explain(funnelFlowHeading, {
      badge: "Drag & Drop",
      title: "Modern @dnd-kit Funnel Steps",
      body: "Reorder pages effortlessly with accessible @dnd-kit sorting. Each step links directly into the Visual Page Builder.",
      placement: "right",
      importance: "normal",
    });

    const analyticsTab = page.getByRole("tab", { name: /Analytics & A\/B/i });
    await dir.smoothClick(analyticsTab, { pauseAfter: 750 });

    const conversionHeading = page.getByText("Step-to-Step Conversion Breakdown");
    await expect(conversionHeading).toBeVisible({ timeout: 15_000 });
    await dir.explain(conversionHeading, {
      badge: "Conversion Insights",
      title: "Live Funnel Drop-Off Metrics",
      body: "Track visits and step-to-step conversion percentages across every page in your funnel without third-party scripts.",
      placement: "bottom",
      importance: "normal",
    });

    const abSlider = page.getByLabel("A/B traffic split percentage");
    await expect(abSlider).toBeVisible();
    await dir.explain(abSlider, {
      badge: "A/B Experiments",
      title: "Built-In Traffic Split Control",
      body: "Dial in Variant A vs. Variant B traffic allocation right here to test headlines, layouts, and pricing pages.",
      placement: "top",
      importance: "normal",
    });

    // =========================================================================
    // CHAPTER 05 · VISUAL PAGE BUILDER DEEP DIVE
    // =========================================================================
    await page.goto(
      `/subaccount/${SEED.subAccountId}/funnels/${SEED.funnelId}/editor/${SEED.funnelPageId}`,
      { waitUntil: "domcontentloaded" }
    );
    const heroTitle = page.locator('[data-el="hero-title-1"]');
    const heroSub = page.locator('[data-el="hero-sub-1"]');
    await expect(heroTitle).toBeVisible({ timeout: 25_000 });
    await expect(page.locator(".ProseMirror")).toHaveCount(0);
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);

    await dir.showChapterCard(
      "CHAPTER 05",
      "Visual Page Builder Deep Dive",
      "60fps canvas editing, lazy rich-text, AI section generation, reusable symbols, responsive overrides, and grouping.",
      50,
      2800
    );

    await dir.explain(heroTitle, {
      badge: "Performance Architecture",
      title: "Zero-Bloat Canvas Rendering",
      body: "At rest, zero TipTap editors and zero hidden dialogs are mounted—keeping large pages responsive and lag-free.",
      placement: "bottom",
      importance: "deep",
    });

    // 5a. Right-click -> Hoisted Edit Text Dialog
    await dir.setChapterHud("CH 05 · Hoisted Context Dialog", 54);
    await dir.smoothClick(heroTitle, { button: "right", pauseAfter: 500 });
    const editTextItem = page.getByRole("menuitem", { name: /edit text/i });
    await dir.smoothClick(editTextItem, { pauseAfter: 550 });
    await expect(page.locator('[role="dialog"]')).toHaveCount(1);

    await dir.explain(page.locator('[role="dialog"]').first(), {
      badge: "Hoisted Dialog",
      title: "Single Shared Edit Modal",
      body: "Instead of rendering a dialog for every element on the page, one hoisted modal handles quick text edits cleanly.",
      placement: "right",
      importance: "normal",
    });

    await dir.smoothClick(page.getByRole("button", { name: "Cancel" }), {
      pauseAfter: 450,
    });
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);

    // 5b. Double-click -> Lazy TipTap Rich Text Editor
    await dir.setChapterHud("CH 05 · Lazy TipTap Rich Text", 58);
    await dir.smoothClick(heroTitle, { pauseAfter: 350 });
    await dir.smoothDblClick(heroTitle.locator("p").first(), 650);
    await expect(page.locator(".ProseMirror")).toHaveCount(1);

    await dir.explain(page.locator(".ProseMirror").first(), {
      badge: "Lazy Rich Text",
      title: "On-Demand TipTap Editor",
      body: "Double-clicking any text element mounts TipTap on demand with inline formatting and a link popover—no native window.prompt.",
      placement: "bottom",
      importance: "deep",
    });

    // Exit rich text cleanly before opening top-bar modals
    await dir.smoothClick(heroSub, { pauseAfter: 450 });

    // 5c. AI Section Generator
    await dir.setChapterHud("CH 05 · AI Section Generator", 62);
    const aiBtn = page.getByTestId("open-ai-modal");
    await dir.explain(aiBtn, {
      badge: "AI Builder",
      title: "Generate Complete Sections from a Prompt",
      body: "Describe any hero, pricing grid, or CTA section and insert structured, editable blocks directly onto the canvas.",
      placement: "bottom",
      importance: "normal",
    });
    await dir.smoothClick(aiBtn, { pauseAfter: 550 });

    const aiPromptInput = page.getByLabel("AI section prompt");
    await dir.humanType(aiPromptInput, "Next-Gen Agency Operating System", 55);
    await dir.smoothClick(
      page.getByRole("button", { name: /Generate & Insert/i }),
      { pauseAfter: 900 }
    );
    const generatedText = page
      .getByText("Next-Gen Agency Operating System")
      .first();
    await expect(generatedText).toBeVisible({ timeout: 15_000 });
    await dir.explain(generatedText, {
      badge: "Live Output",
      title: "Instant Editable Canvas Nodes",
      body: "The generated section lands directly in your element tree—ready to restyle, duplicate, or save as a reusable Symbol.",
      placement: "top",
      importance: "normal",
    });

    // 5d. Symbols & Design Tokens
    await dir.setChapterHud("CH 05 · Symbols & Design Tokens", 66);
    const symbolsBtn = page.getByTestId("open-symbols-modal");
    await dir.smoothClick(symbolsBtn, { pauseAfter: 600 });
    const symbolsHeading = page.getByRole("heading", {
      name: /Symbols & Design Tokens/i,
    });
    await expect(symbolsHeading).toBeVisible();
    await dir.explain(page.locator('[role="dialog"]').first(), {
      badge: "Design System",
      title: "Reusable Symbols & Funnel Theme Tokens",
      body: "Save repeated sections as Symbols and manage primary colors, fonts, and radii globally across every funnel page.",
      placement: "right",
      importance: "deep",
    });
    await page.keyboard.press("Escape");
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);
    await page.waitForTimeout(400);

    // 5e. Responsive Viewport & Breakpoint Override Reset
    await dir.setChapterHud("CH 05 · Responsive Overrides", 70);
    const tabletBtn = page.getByRole("button", { name: "768px" });
    await dir.smoothClick(tabletBtn, { pauseAfter: 550 });
    await dir.smoothClick(heroTitle, { pauseAfter: 450 });

    const tabletBadge = page.getByText("Editing Tablet override").first();
    await expect(tabletBadge).toBeVisible();
    await dir.explain(tabletBadge, {
      badge: "Responsive CSS",
      title: "Per-Breakpoint Style Overrides",
      body: "Adjust typography or spacing on Tablet or Mobile without affecting Desktop, and reset overrides with one click.",
      placement: "left",
      importance: "normal",
    });

    const sizeInput = page.getByPlaceholder("16px").first();
    await dir.humanType(sizeInput, "28px", 75);
    const resetBtn = page.getByRole("button", { name: "Reset overrides" }).first();
    await expect(resetBtn).toBeVisible();
    await dir.smoothClick(resetBtn, { pauseAfter: 500 });
    await expect(page.getByRole("button", { name: "Reset overrides" })).toHaveCount(0);

    // Switch back to Desktop 100%
    const desktopBtn = page.getByRole("button", { name: "100%" });
    await dir.smoothClick(desktopBtn, { pauseAfter: 500 });

    // 5f. Multi-Select & Grouping
    await dir.setChapterHud("CH 05 · Multi-Select & Grouping", 74);
    await dir.smoothClick(heroTitle, { pauseAfter: 350 });
    await dir.smoothClick(heroSub, { modifiers: ["Shift"], pauseAfter: 500 });
    const selectedBadge = page.getByText("2 selected");
    await expect(selectedBadge).toBeVisible();
    await dir.explain(selectedBadge, {
      badge: "Power Editing",
      title: "Shift-Click Multi-Select & Grouping",
      body: "Select multiple elements at once to wrap them into a Group container, move them together, or batch-delete.",
      placement: "bottom",
      importance: "normal",
    });
    await dir.smoothClick(
      page.getByRole("button", { name: "Group", exact: true }).last(),
      { pauseAfter: 800 }
    );

    // =========================================================================
    // CHAPTER 06 · CRM PIPELINES & CONTACTS
    // =========================================================================
    await page.goto(
      `/subaccount/${SEED.subAccountId}/pipelines/${SEED.pipelineId}`,
      { waitUntil: "domcontentloaded" }
    );
    await expect(page.getByText("Sales Pipeline").first()).toBeVisible({
      timeout: 25_000,
    });

    await dir.showChapterCard(
      "CHAPTER 06",
      "CRM Pipelines & Contacts",
      "Drag-and-drop Kanban deal tracking, interactive list views, inline contact editing, and CSV export.",
      79,
      2600
    );

    await dir.explain(page.getByText("New Leads").first(), {
      badge: "Kanban Board",
      title: "Scrollable @dnd-kit Deal Lanes",
      body: "Lanes stay cleanly scrollable with sticky + Add Ticket footers and real-time lane revenue totals.",
      placement: "right",
      importance: "normal",
    });

    const listViewBtn = page.getByRole("button", { name: "List" });
    await dir.smoothClick(listViewBtn, { pauseAfter: 650 });
    const dealBtn = page.getByRole("button", { name: /Enterprise Deal/i });
    await expect(dealBtn).toBeVisible();
    await dir.explain(dealBtn, {
      badge: "Interactive List View",
      title: "Click Any Row to Open Deal Details",
      body: "Switch between Kanban and List View anytime—clicking a deal opens the full ticket modal for quick edits.",
      placement: "bottom",
      importance: "normal",
    });

    await dir.smoothClick(dealBtn, { pauseAfter: 900 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(450);

    // Contacts page
    await page.goto(`/subaccount/${SEED.subAccountId}/contacts`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Maya Lin").first()).toBeVisible({
      timeout: 25_000,
    });
    await dir.setChapterHud("CH 06 · Contacts CRM", 84);

    await dir.explain(page.getByText("Enterprise Deal").first(), {
      badge: "Linked Deals",
      title: "Full Contact Timeline & Deal Value",
      body: "Every contact displays their linked pipeline deals, total revenue, and one-click inline editing.",
      placement: "bottom",
      importance: "normal",
    });

    // Demonstrate inline contact edit smoothly & restore cleanly
    await dir.smoothClick(page.getByRole("button", { name: "Edit contact" }), {
      pauseAfter: 400,
    });
    const contactNameInput = page.getByLabel("Contact name");
    await dir.humanType(contactNameInput, "Maya Lin (VIP)", 60);
    await dir.smoothClick(page.getByRole("button", { name: "Save" }), {
      pauseAfter: 400,
    });
    await expect(page.getByLabel("Contact name")).toHaveCount(0, {
      timeout: 15_000,
    });
    await expect(page.getByText("Maya Lin (VIP)").first()).toBeVisible();
    await page.waitForTimeout(700);

    // Restore original seeded name
    await dir.smoothClick(page.getByRole("button", { name: "Edit contact" }), {
      pauseAfter: 300,
    });
    await dir.humanType(page.getByLabel("Contact name"), "Maya Lin", 45);
    await dir.smoothClick(page.getByRole("button", { name: "Save" }), {
      pauseAfter: 350,
    });
    await expect(page.getByLabel("Contact name")).toHaveCount(0, {
      timeout: 15_000,
    });

    const csvBtn = page.getByRole("button", { name: /Export CSV/i });
    await dir.explain(csvBtn, {
      badge: "Data Portability",
      title: "Instant Formula-Safe CSV Export",
      body: "Export your filtered CRM contacts with CSV-injection sanitization ready for spreadsheets or external tools.",
      placement: "left",
      importance: "quick",
    });

    // =========================================================================
    // CHAPTER 07 · MEDIA LIBRARY & ACCESSIBLE LIGHTBOX
    // =========================================================================
    await page.goto(`/subaccount/${SEED.subAccountId}/media`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText("Helios Logo").first()).toBeVisible({
      timeout: 25_000,
    });

    await dir.showChapterCard(
      "CHAPTER 07",
      "Media Library & Accessible Lightbox",
      "UploadThing-backed asset management with automatic remote cleanup and keyboard-accessible previews.",
      89,
      2400
    );

    const mediaThumb = page.locator('img[alt="Helios Logo"]').first();
    await dir.smoothClick(mediaThumb, { pauseAfter: 650 });
    await expect(page.getByRole("dialog")).toBeVisible();

    await dir.explain(page.getByRole("dialog").first(), {
      badge: "Accessible Media",
      title: "Keyboard-Ready Lightbox & Clean Deletes",
      body: "Preview assets in an ARIA-compliant lightbox with Escape-to-close; deleting a file also purges it from UploadThing storage.",
      placement: "right",
      importance: "normal",
    });

    await page.keyboard.press("Escape");
    await page.waitForTimeout(450);

    // =========================================================================
    // CHAPTER 08 · VISUAL AUTOMATIONS STUDIO
    // =========================================================================
    await page.goto(
      `/subaccount/${SEED.subAccountId}/automations/${SEED.automation1Id}`,
      { waitUntil: "domcontentloaded" }
    );
    const cronNode = page.getByText("Scheduled (Cron)").first();
    await expect(cronNode).toBeVisible({ timeout: 25_000 });

    await dir.showChapterCard(
      "CHAPTER 08",
      "Visual Automations Studio",
      "60fps React Flow workflows with Cron triggers, Loops, Email/SMS actions, Dry-Run simulation, and Undo/Redo.",
      94,
      2800
    );

    await dir.explain(cronNode, {
      badge: "Expanded Node Palette",
      title: "Cron Schedules, Loops, Email & SMS",
      body: "Build rich multi-step workflows with scheduled triggers, array iterators, Resend email, Twilio SMS, and SSRF-protected webhooks.",
      placement: "right",
      importance: "deep",
    });

    const dryRunBtn = page.getByRole("button", { name: /Dry-Run: ON/i });
    await expect(dryRunBtn).toBeVisible();
    await dir.explain(dryRunBtn, {
      badge: "Safe Testing",
      title: "Dry-Run Simulation Mode",
      body: "Test your entire workflow graph with zero side effects before enabling live runs.",
      placement: "bottom",
      importance: "normal",
    });

    const simulateBtn = page.getByRole("button", { name: "Simulate" });
    await dir.smoothClick(simulateBtn, { pauseAfter: 800 });

    const execLogBtn = page.getByRole("button", {
      name: /Execution Log\s+SUCCESS/i,
    });
    await expect(execLogBtn).toBeVisible({ timeout: 15_000 });
    await dir.explain(execLogBtn, {
      badge: "Live Telemetry",
      title: "Step-by-Step Execution Log",
      body: "Inspect every node's duration, payload, and status immediately—with background queuing for real webhook runs.",
      placement: "bottom",
      importance: "normal",
    });

    // Duplicate node via Ctrl+D -> show Unsaved badge -> Undo
    await dir.setChapterHud("CH 08 · Canvas Undo / Redo", 98);
    const initialNodes = await page.locator(".react-flow__node").count();
    await page.keyboard.press("Control+d");
    await expect(page.locator(".react-flow__node")).toHaveCount(
      initialNodes + 1
    );
    const unsavedBadge = page.getByText("Unsaved");
    await expect(unsavedBadge).toBeVisible();
    await dir.explain(unsavedBadge, {
      badge: "Dirty-State & History",
      title: "Instant Undo/Redo & Unsaved Protection",
      body: "Duplicate nodes with Ctrl+D, undo or redo canvas changes anytime, and stay protected against accidental navigation.",
      placement: "bottom",
      importance: "normal",
    });

    const undoBtn = page.getByRole("button", { name: "Undo workflow change" });
    await dir.smoothClick(undoBtn, { pauseAfter: 700 });
    await expect(page.locator(".react-flow__node")).toHaveCount(initialNodes);

    // =========================================================================
    // OUTRO CARD
    // =========================================================================
    await dir.showChapterCard(
      "THANKS FOR WATCHING",
      "You're Ready to Build with Projex",
      "Multi-Tenant CRM · Visual Builder · Conversion Analytics · Visual Automations",
      100,
      3200
    );

    expect(pageErrors).toEqual([]);

    // Save recorded video to permanent recordings folder
    const video = page.video();
    if (video) {
      const outDir = path.join(process.cwd(), "e2e", "recordings");
      fs.mkdirSync(outDir, { recursive: true });
      const targetPath = path.join(outDir, "projex-tutorial.webm");
      await page.close();
      await video.saveAs(targetPath);
    }
  });
});
