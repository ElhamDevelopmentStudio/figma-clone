import type { Locator, Page } from "@playwright/test";

export type CalloutPlacement = "top" | "bottom" | "left" | "right" | "auto";
export type Importance = "quick" | "normal" | "deep";

/**
 * Computes natural human reading time based on word count and importance tier.
 * Fast enough to keep momentum, slow enough to comfortably read without pausing.
 */
export function calcReadMs(text: string, importance: Importance = "normal"): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const base =
    importance === "quick" ? 1350 : importance === "deep" ? 2100 : 1650;
  const perWord =
    importance === "quick" ? 155 : importance === "deep" ? 210 : 180;
  const raw = base + words * perWord;
  const min = importance === "quick" ? 2000 : importance === "deep" ? 3600 : 2600;
  const max = importance === "quick" ? 3600 : importance === "deep" ? 5800 : 4600;
  return Math.max(min, Math.min(max, raw));
}

const OVERLAY_CSS = `
#projex-tut-root {
  position: fixed;
  inset: 0;
  z-index: 2147483640;
  pointer-events: none;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
}
#projex-tut-svg {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  overflow: visible;
}
.projex-tut-dim {
  position: fixed;
  inset: 0;
  background: rgba(5, 7, 12, 0.34);
  opacity: 0;
  transition: opacity 280ms ease;
}
.projex-tut-dim.visible { opacity: 1; }

.projex-tut-highlight {
  position: fixed;
  border-radius: 12px;
  border: 2.5px solid #10b981;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.22), 0 0 28px rgba(16, 185, 129, 0.35);
  transition: all 320ms cubic-bezier(0.22, 1, 0.36, 1);
  opacity: 0;
  transform: scale(0.98);
}
.projex-tut-highlight.visible {
  opacity: 1;
  transform: scale(1);
}

.projex-tut-callout {
  position: fixed;
  width: 340px;
  max-width: calc(100vw - 48px);
  background: rgba(12, 14, 20, 0.94);
  border: 1px solid rgba(16, 185, 129, 0.45);
  border-radius: 14px;
  padding: 14px 16px;
  color: #f4f4f5;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.06) inset;
  backdrop-filter: blur(12px);
  opacity: 0;
  transform: translateY(8px) scale(0.97);
  transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.projex-tut-callout.visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}
.projex-tut-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #34d399;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 999px;
  padding: 2px 9px;
  margin-bottom: 8px;
}
.projex-tut-title {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  color: #ffffff;
  margin: 0 0 5px 0;
}
.projex-tut-body {
  font-size: 13px;
  line-height: 1.5;
  color: #d4d4d8;
  margin: 0;
}

.projex-tut-chapter {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 30% 20%, rgba(16, 185, 129, 0.18), rgba(9, 9, 11, 0.96) 65%);
  backdrop-filter: blur(14px);
  opacity: 0;
  transition: opacity 380ms cubic-bezier(0.22, 1, 0.36, 1);
}
.projex-tut-chapter.visible { opacity: 1; }
.projex-tut-chapter-card {
  text-align: center;
  max-width: 720px;
  padding: 40px 48px;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(15, 18, 26, 0.85);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.7);
  transform: translateY(14px) scale(0.97);
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
}
.projex-tut-chapter.visible .projex-tut-chapter-card {
  transform: translateY(0) scale(1);
}
.projex-tut-chapter-num {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #34d399;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.35);
  padding: 5px 14px;
  border-radius: 999px;
  margin-bottom: 18px;
}
.projex-tut-chapter-title {
  font-size: 38px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
  margin: 0 0 12px 0;
  line-height: 1.15;
}
.projex-tut-chapter-sub {
  font-size: 16px;
  line-height: 1.55;
  color: #a1a1aa;
  margin: 0;
}

#projex-tut-hud {
  position: fixed;
  bottom: 14px;
  left: 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(9, 11, 16, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 6px 14px;
  color: #e4e4e7;
  font-size: 12px;
  font-weight: 600;
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}
#projex-tut-hud-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 10px #10b981;
}
#projex-tut-progress-track {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
}
#projex-tut-progress-bar {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #10b981, #34d399, #38bdf8);
  transition: width 500ms ease;
}

#projex-tut-cursor {
  position: fixed;
  top: 0;
  left: 0;
  width: 24px;
  height: 24px;
  margin-left: -4px;
  margin-top: -3px;
  transform: translate(640px, 400px);
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.55));
}
.projex-tut-ripple {
  position: fixed;
  width: 36px;
  height: 36px;
  margin-left: -18px;
  margin-top: -18px;
  border-radius: 50%;
  border: 3px solid #34d399;
  background: rgba(16, 185, 129, 0.25);
  animation: projexRipple 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes projexRipple {
  0% { transform: scale(0.3); opacity: 1; }
  100% { transform: scale(1.9); opacity: 0; }
}
`;

export class TutorialDirector {
  private page: Page;
  private currentHudLabel = "Projex Platform Tour";
  private currentProgress = 0;

  constructor(page: Page) {
    this.page = page;
  }

  /** Ensures overlay DOM & CSS exist after every page navigation. */
  async ensureOverlay() {
    await this.page.evaluate(
      ({ css, hudLabel, progress }) => {
        if (!document.getElementById("projex-tut-style")) {
          const style = document.createElement("style");
          style.id = "projex-tut-style";
          style.textContent = css;
          document.head.appendChild(style);
        }
        if (!document.getElementById("projex-tut-root")) {
          const root = document.createElement("div");
          root.id = "projex-tut-root";
          root.innerHTML = `
            <div class="projex-tut-dim" id="projex-tut-dim"></div>
            <div class="projex-tut-highlight" id="projex-tut-highlight"></div>
            <svg id="projex-tut-svg">
              <defs>
                <marker id="projex-arrowhead" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
                  <polygon points="0 0, 8 3.5, 0 7" fill="#34d399" />
                </marker>
              </defs>
              <path id="projex-tut-arrow" d="" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" marker-end="url(#projex-arrowhead)" opacity="0" />
            </svg>
            <div class="projex-tut-callout" id="projex-tut-callout"></div>
            <div class="projex-tut-chapter" id="projex-tut-chapter"></div>
            <div id="projex-tut-hud">
              <span id="projex-tut-hud-dot"></span>
              <span id="projex-tut-hud-text"></span>
            </div>
            <div id="projex-tut-progress-track">
              <div id="projex-tut-progress-bar"></div>
            </div>
            <div id="projex-tut-cursor">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 3L19 12L12.5 13.5L9.5 20L5 3Z" fill="#ffffff" stroke="#09090b" stroke-width="1.8" stroke-linejoin="round"/>
              </svg>
            </div>
          `;
          document.body.appendChild(root);
        }
        const hudText = document.getElementById("projex-tut-hud-text");
        if (hudText) hudText.textContent = hudLabel;
        const bar = document.getElementById("projex-tut-progress-bar");
        if (bar) bar.style.width = `${progress}%`;
      },
      {
        css: OVERLAY_CSS,
        hudLabel: this.currentHudLabel,
        progress: this.currentProgress,
      }
    );
  }

  async setChapterHud(label: string, progressPct: number) {
    this.currentHudLabel = label;
    this.currentProgress = progressPct;
    await this.ensureOverlay();
  }

  /** Fullscreen sleek chapter title card. */
  async showChapterCard(
    chapterLabel: string,
    title: string,
    subtitle: string,
    progressPct: number,
    durationMs = 2800
  ) {
    this.currentHudLabel = `${chapterLabel} · ${title}`;
    this.currentProgress = progressPct;
    await this.ensureOverlay();
    await this.page.evaluate(
      ({ chapterLabel, title, subtitle }) => {
        const el = document.getElementById("projex-tut-chapter");
        if (!el) return;
        el.innerHTML = `
          <div class="projex-tut-chapter-card">
            <span class="projex-tut-chapter-num">${chapterLabel}</span>
            <h1 class="projex-tut-chapter-title">${title}</h1>
            <p class="projex-tut-chapter-sub">${subtitle}</p>
          </div>
        `;
        requestAnimationFrame(() => el.classList.add("visible"));
      },
      { chapterLabel, title, subtitle }
    );
    await this.page.waitForTimeout(durationMs);
    await this.page.evaluate(() => {
      const el = document.getElementById("projex-tut-chapter");
      if (el) el.classList.remove("visible");
    });
    await this.page.waitForTimeout(420);
  }

  /** Smoothly moves the virtual cursor to (x, y) and optionally pulses a click ripple. */
  async moveCursorTo(x: number, y: number, clickRipple = false) {
    await this.ensureOverlay();
    await this.page.evaluate(
      ({ x, y }) => {
        const c = document.getElementById("projex-tut-cursor");
        if (c) c.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      },
      { x, y }
    );
    await this.page.waitForTimeout(440);
    if (clickRipple) {
      await this.page.evaluate(
        ({ x, y }) => {
          const root = document.getElementById("projex-tut-root");
          if (!root) return;
          const rip = document.createElement("div");
          rip.className = "projex-tut-ripple";
          rip.style.left = `${Math.round(x)}px`;
          rip.style.top = `${Math.round(y)}px`;
          root.appendChild(rip);
          setTimeout(() => rip.remove(), 560);
        },
        { x, y }
      );
      await this.page.waitForTimeout(220);
    }
  }

  /** Smoothly glides virtual cursor to a locator, shows ripple, then clicks. */
  async smoothClick(
    locator: Locator,
    options?: { button?: "left" | "right"; modifiers?: ("Shift" | "Control")[]; pauseAfter?: number }
  ) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (box) {
      await this.moveCursorTo(box.x + box.width / 2, box.y + box.height / 2, true);
    }
    await locator.click({
      button: options?.button,
      modifiers: options?.modifiers,
    });
    await this.page.waitForTimeout(options?.pauseAfter ?? 550);
  }

  /** Smoothly glides virtual cursor to a locator and double-clicks. */
  async smoothDblClick(locator: Locator, pauseAfter = 700) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (box) {
      await this.moveCursorTo(box.x + box.width / 2, box.y + box.height / 2, true);
    }
    await locator.dblclick();
    await this.page.waitForTimeout(pauseAfter);
  }

  /** Types character-by-character at comfortable human speed so viewers can read it. */
  async humanType(locator: Locator, text: string, delayMs = 55) {
    await this.smoothClick(locator, { pauseAfter: 200 });
    await locator.fill("");
    await locator.pressSequentially(text, { delay: delayMs });
    await this.page.waitForTimeout(450);
  }

  /**
   * Highlights a target element with a glowing spotlight box, draws a curved SVG arrow
   * from a floating dark-glass explanation box directly to the target, holds for a
   * dynamic reading duration, then cleanly dismisses.
   */
  async explain(
    locator: Locator | null,
    opts: {
      badge: string;
      title: string;
      body: string;
      placement?: CalloutPlacement;
      importance?: Importance;
      dimBackground?: boolean;
      extraMs?: number;
    }
  ) {
    await this.ensureOverlay();
    let box: { x: number; y: number; width: number; height: number } | null = null;
    if (locator) {
      try {
        await locator.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(250);
        box = await locator.boundingBox();
      } catch {
        box = null;
      }
    }

    if (box) {
      await this.moveCursorTo(
        box.x + Math.min(box.width * 0.75, box.width - 8),
        box.y + Math.min(box.height * 0.7, box.height - 6),
        false
      );
    }

    await this.page.evaluate(
      ({ box, badge, title, body, placement, dimBackground }) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const dim = document.getElementById("projex-tut-dim");
        const hl = document.getElementById("projex-tut-highlight");
        const card = document.getElementById("projex-tut-callout");
        const arrow = document.getElementById("projex-tut-arrow");
        if (!dim || !hl || !card || !arrow) return;

        if (dimBackground) dim.classList.add("visible");
        else dim.classList.remove("visible");

        card.innerHTML = `
          <div class="projex-tut-badge">${badge}</div>
          <h3 class="projex-tut-title">${title}</h3>
          <p class="projex-tut-body">${body}</p>
        `;

        const cardW = 340;
        const cardH = 132;
        const margin = 24;
        const gap = 46;

        if (!box) {
          hl.classList.remove("visible");
          arrow.setAttribute("opacity", "0");
          card.style.left = `${Math.round((vw - cardW) / 2)}px`;
          card.style.top = `${Math.round(vh - cardH - 58)}px`;
          requestAnimationFrame(() => card.classList.add("visible"));
          return;
        }

        // Spotlight rectangle around target
        const pad = 6;
        hl.style.left = `${Math.max(2, box.x - pad)}px`;
        hl.style.top = `${Math.max(2, box.y - pad)}px`;
        hl.style.width = `${box.width + pad * 2}px`;
        hl.style.height = `${box.height + pad * 2}px`;
        requestAnimationFrame(() => hl.classList.add("visible"));

        // Pick smart placement with room for curved arrow
        let side = placement || "auto";
        if (side === "auto") {
          const spaceRight = vw - (box.x + box.width);
          const spaceLeft = box.x;
          const spaceBottom = vh - (box.y + box.height);
          const spaceTop = box.y;
          if (spaceRight >= cardW + gap + margin) side = "right";
          else if (spaceLeft >= cardW + gap + margin) side = "left";
          else if (spaceBottom >= cardH + gap + margin) side = "bottom";
          else if (spaceTop >= cardH + gap + margin) side = "top";
          else side = spaceBottom >= spaceTop ? "bottom" : "top";
        }

        let cx = margin;
        let cy = margin;
        if (side === "right") {
          cx = box.x + box.width + gap;
          cy = box.y + box.height / 2 - cardH / 2;
        } else if (side === "left") {
          cx = box.x - cardW - gap;
          cy = box.y + box.height / 2 - cardH / 2;
        } else if (side === "bottom") {
          cx = box.x + box.width / 2 - cardW / 2;
          cy = box.y + box.height + gap;
        } else {
          cx = box.x + box.width / 2 - cardW / 2;
          cy = box.y - cardH - gap;
        }

        cx = Math.max(margin, Math.min(vw - cardW - margin, cx));
        cy = Math.max(margin, Math.min(vh - cardH - 54, cy));

        card.style.left = `${Math.round(cx)}px`;
        card.style.top = `${Math.round(cy)}px`;

        // Draw curved SVG arrow from card edge to target edge
        const cardCenterX = cx + cardW / 2;
        const cardCenterY = cy + cardH / 2;
        const targetCenterX = box.x + box.width / 2;
        const targetCenterY = box.y + box.height / 2;

        let sx = cardCenterX;
        let sy = cardCenterY;
        let ex = targetCenterX;
        let ey = targetCenterY;

        if (side === "right") {
          sx = cx;
          sy = cy + cardH * 0.45;
          ex = box.x + box.width + 10;
          ey = targetCenterY;
        } else if (side === "left") {
          sx = cx + cardW;
          sy = cy + cardH * 0.45;
          ex = box.x - 10;
          ey = targetCenterY;
        } else if (side === "bottom") {
          sx = cardCenterX;
          sy = cy;
          ex = targetCenterX;
          ey = box.y + box.height + 10;
        } else {
          sx = cardCenterX;
          sy = cy + cardH;
          ex = targetCenterX;
          ey = box.y - 10;
        }

        const midX = (sx + ex) / 2 + (side === "top" || side === "bottom" ? 26 : 0);
        const midY = (sy + ey) / 2 + (side === "left" || side === "right" ? -24 : 0);
        arrow.setAttribute(
          "d",
          `M ${Math.round(sx)} ${Math.round(sy)} Q ${Math.round(midX)} ${Math.round(midY)} ${Math.round(ex)} ${Math.round(ey)}`
        );
        arrow.setAttribute("opacity", "1");

        requestAnimationFrame(() => card.classList.add("visible"));
      },
      {
        box,
        badge: opts.badge,
        title: opts.title,
        body: opts.body,
        placement: opts.placement ?? "auto",
        dimBackground: opts.dimBackground ?? false,
      }
    );

    const readMs =
      calcReadMs(`${opts.title} ${opts.body}`, opts.importance ?? "normal") +
      (opts.extraMs ?? 0);
    await this.page.waitForTimeout(readMs);

    await this.clearCallout();
  }

  async clearCallout() {
    await this.page.evaluate(() => {
      document.getElementById("projex-tut-dim")?.classList.remove("visible");
      document.getElementById("projex-tut-highlight")?.classList.remove("visible");
      document.getElementById("projex-tut-callout")?.classList.remove("visible");
      const arrow = document.getElementById("projex-tut-arrow");
      if (arrow) arrow.setAttribute("opacity", "0");
    });
    await this.page.waitForTimeout(280);
  }

  async smoothScrollBy(deltaY: number, pauseMs = 700) {
    await this.page.evaluate((dy) => {
      window.scrollBy({ top: dy, behavior: "smooth" });
    }, deltaY);
    await this.page.waitForTimeout(pauseMs);
  }
}
