import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { SEED } from "./helpers/auth";

test.describe("Ticket 06: Sanitize user-authored HTML/CSS and wire custom head scripts", () => {
  test("XSS payloads in page HTML and custom CSS do not execute on live subdomain pages", async ({
    page,
  }) => {
    const db = new PrismaClient({
      datasources: {
        db: {
          url:
            process.env.DATABASE_URL ||
            "postgresql://projex:projex@127.0.0.1:5439/projex?schema=public",
        },
      },
    });

    const original = await db.funnelPage.findUnique({
      where: { id: SEED.funnelPageId },
    });

    const xssContent = JSON.stringify([
      {
        id: "__body",
        name: "Body",
        type: "__body",
        styles: { backgroundColor: "#ffffff" },
        content: [
          {
            id: "xss-text-1",
            name: "XSS Text",
            type: "text",
            styles: {},
            content: {
              innerText: "Safe text",
              html: `<p>Safe text</p><img src=x onerror="window.__htmlXss=true"><script>window.__htmlXss=true</script>`,
            },
          },
        ],
      },
    ]);

    await db.funnelPage.update({
      where: { id: SEED.funnelPageId },
      data: {
        content: xssContent,
        customCss: `body { color: #111; } </style><script>window.__cssXss=true</script>`,
        customHeadScript: `window.__customHeadScriptLoaded = true;`,
      },
    });

    try {
      await page.goto("http://helios-demo.localhost:3000/", {
        waitUntil: "domcontentloaded",
      });
      await expect(page.getByText("Safe text").first()).toBeVisible({
        timeout: 20_000,
      });

      const flags = await page.evaluate(() => ({
        htmlXss: (window as any).__htmlXss,
        cssXss: (window as any).__cssXss,
        headLoaded: (window as any).__customHeadScriptLoaded,
      }));
      expect(flags.htmlXss).toBeUndefined();
      expect(flags.cssXss).toBeUndefined();
      expect(flags.headLoaded).toBe(true);
    } finally {
      if (original) {
        await db.funnelPage.update({
          where: { id: SEED.funnelPageId },
          data: {
            content: original.content,
            customCss: original.customCss,
            customHeadScript: original.customHeadScript,
          },
        });
      }
      await db.$disconnect();
    }
  });
});
