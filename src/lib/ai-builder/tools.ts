import { v4 as uuid } from "uuid";
import type { EditorElement } from "@/providers/editor/editor-provider";
import type { AiCanvasState, FollowupQuestion, OpenAiToolDef } from "./types";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeText(
  name: string,
  text: string,
  styles: React.CSSProperties = {}
): EditorElement {
  return {
    id: uuid(),
    name,
    type: "text",
    styles,
    content: {
      innerText: text,
      html: `<p>${escapeHtml(text)}</p>`,
    },
  };
}

function makeButton(
  name: string,
  label: string,
  href: string,
  styles: React.CSSProperties = {},
  triggerAction: "link" | "scroll" | "automation" = "scroll",
  automationId?: string,
  triggerToast?: string
): EditorElement {
  return {
    id: uuid(),
    name,
    type: "link",
    styles: {
      display: "inline-block",
      padding: "12px 24px",
      borderRadius: "10px",
      fontWeight: "600",
      fontSize: "14px",
      textDecoration: "none",
      cursor: "pointer",
      ...styles,
    },
    content: {
      innerText: label,
      href,
      triggerAction,
      ...(automationId ? { automationId } : {}),
      ...(triggerToast ? { triggerToast } : {}),
    },
  };
}

function findElementById(
  elements: EditorElement[],
  id: string
): EditorElement | null {
  for (const el of elements) {
    if (el.id === id) return el;
    if (Array.isArray(el.content)) {
      const found = findElementById(el.content, id);
      if (found) return found;
    }
  }
  return null;
}

function walkElements(
  elements: EditorElement[],
  fn: (el: EditorElement) => void
) {
  for (const el of elements) {
    fn(el);
    if (Array.isArray(el.content)) {
      walkElements(el.content, fn);
    }
  }
}

/**
 * 28 specialized OpenAI-compatible tools for building, optimizing,
 * wiring triggers/payments, and auditing conversion-ready web pages.
 */
export const AI_BUILDER_TOOLS: OpenAiToolDef[] = [
  // --- 1. Discovery & Follow-Up ---
  {
    type: "function",
    function: {
      name: "ask_followup_questions",
      description:
        "Ask the client 1 to 3 short, high-signal follow-up questions to understand their business, offer, audience, or conversion goal before generating the page. NEVER ask more than 3 questions, and NEVER call this if the user already answered follow-up questions or requested immediate generation.",
      parameters: {
        type: "object",
        properties: {
          intro: {
            type: "string",
            description: "One short sentence explaining why these questions help tailor the page.",
          },
          questions: {
            type: "array",
            minItems: 1,
            maxItems: 3,
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                question: { type: "string" },
                placeholder: { type: "string" },
                options: {
                  type: "array",
                  items: { type: "string" },
                  description: "Optional 2-4 clickable quick-pick answers.",
                },
              },
              required: ["id", "question"],
            },
          },
        },
        required: ["intro", "questions"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_page_structure",
      description:
        "Inspect the current sections on the canvas (IDs, names, types, order) so you can decide what to add, reorder, or wire.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_funnel_theme",
      description:
        "Read the current brand theme (brandName, primaryColor, accentColor, tone, fontFamily, borderRadius).",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "set_funnel_theme",
      description:
        "Set the visual brand theme (brandName, primaryColor, accentColor, tone, fontFamily, borderRadius) to keep every generated section cohesive.",
      parameters: {
        type: "object",
        properties: {
          brandName: { type: "string" },
          primaryColor: { type: "string", description: "Hex color like #10b981 or #6366f1" },
          accentColor: { type: "string", description: "Hex color like #38bdf8 or #f59e0b" },
          tone: { type: "string", enum: ["dark", "light", "editorial", "bold"] },
          fontFamily: { type: "string" },
          borderRadius: { type: "string", description: "CSS radius like 10px or 16px" },
        },
      },
    },
  },

  // --- 2. Core Layout & Conversion Sections ---
  {
    type: "function",
    function: {
      name: "add_sticky_announcement_bar",
      description:
        "Add a high-visibility top promo or launch urgency banner with an action link.",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string" },
          ctaLabel: { type: "string" },
          ctaHref: { type: "string", description: "Anchor like #pricing or #checkout" },
        },
        required: ["message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_navbar",
      description:
        "Add a clean navigation bar with brand name, navigation links, and a primary CTA button wired to scroll or link.",
      parameters: {
        type: "object",
        properties: {
          brandName: { type: "string" },
          links: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                href: { type: "string" },
              },
              required: ["label", "href"],
            },
          },
          ctaLabel: { type: "string" },
          ctaHref: { type: "string" },
          ctaTriggerAction: { type: "string", enum: ["scroll", "link", "automation"] },
        },
        required: ["brandName"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_hero_section",
      description:
        "Add an above-the-fold hero section with eyebrow badge, compelling headline, value-driven subheadline, primary & secondary CTAs, and optional trust line.",
      parameters: {
        type: "object",
        properties: {
          eyebrow: { type: "string" },
          headline: { type: "string" },
          subheadline: { type: "string" },
          primaryCtaLabel: { type: "string" },
          primaryCtaHref: { type: "string", description: "e.g. #checkout, #pricing, or #contact" },
          primaryTriggerAction: { type: "string", enum: ["scroll", "link", "automation"] },
          secondaryCtaLabel: { type: "string" },
          secondaryCtaHref: { type: "string" },
          trustLine: { type: "string", description: "e.g. No credit card required · 14-day free trial" },
        },
        required: ["headline", "subheadline", "primaryCtaLabel"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_social_proof_bar",
      description:
        "Add a social proof / client logo & credibility strip right beneath the hero.",
      parameters: {
        type: "object",
        properties: {
          label: { type: "string", description: "e.g. Trusted by 1,200+ fast-growing teams" },
          brands: { type: "array", items: { type: "string" } },
        },
        required: ["brands"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_stats_metrics_section",
      description:
        "Add a quantified metrics / ROI stats bar (e.g. 3.4x ROI, 99.9% Uptime, 10k+ Customers).",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          metrics: {
            type: "array",
            items: {
              type: "object",
              properties: {
                value: { type: "string" },
                label: { type: "string" },
                detail: { type: "string" },
              },
              required: ["value", "label"],
            },
          },
        },
        required: ["metrics"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_problem_agitation_section",
      description:
        "Add a Problem vs. Solution 2-column section that clarifies customer pain points and why this offer solves them.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          oldWayTitle: { type: "string" },
          oldWayPoints: { type: "array", items: { type: "string" } },
          newWayTitle: { type: "string" },
          newWayPoints: { type: "array", items: { type: "string" } },
        },
        required: ["heading", "oldWayPoints", "newWayPoints"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_features_grid",
      description:
        "Add a 2- or 3-column feature/benefit cards grid explaining core capabilities.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          columns: { type: "number", enum: [2, 3] },
          features: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                badge: { type: "string" },
              },
              required: ["title", "description"],
            },
          },
        },
        required: ["heading", "features"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_how_it_works_steps",
      description:
        "Add a 3-step or 4-step numbered onboarding / workflow section showing how easy it is to get results.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          steps: {
            type: "array",
            items: {
              type: "object",
              properties: {
                stepNumber: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
              },
              required: ["title", "description"],
            },
          },
        },
        required: ["heading", "steps"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_feature_tabs_section",
      description:
        "Add an interactive tabbed showcase block (uses native tabs component) for multi-use-case products.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          tabs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                body: { type: "string" },
              },
              required: ["title", "body"],
            },
          },
        },
        required: ["heading", "tabs"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_media_showcase",
      description:
        "Add a product demo video or visual showcase section with highlight bullets.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          caption: { type: "string" },
          videoUrl: { type: "string" },
          highlights: { type: "array", items: { type: "string" } },
        },
        required: ["heading"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_testimonials_section",
      description:
        "Add customer testimonials / reviews using the native testimonials block.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          testimonials: {
            type: "array",
            items: {
              type: "object",
              properties: {
                quote: { type: "string" },
                author: { type: "string" },
                role: { type: "string" },
              },
              required: ["quote", "author"],
            },
          },
        },
        required: ["heading", "testimonials"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_comparison_table",
      description:
        "Add a structured comparison section comparing your product against legacy alternatives.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          ourLabel: { type: "string" },
          otherLabel: { type: "string" },
          rows: {
            type: "array",
            items: {
              type: "object",
              properties: {
                feature: { type: "string" },
                ours: { type: "string" },
                theirs: { type: "string" },
              },
              required: ["feature", "ours", "theirs"],
            },
          },
        },
        required: ["heading", "rows"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_pricing_section",
      description:
        "Add a conversion-optimized interactive Pricing Tiers block with monthly/yearly toggle, featured tier badge, and CTA triggers wired to #checkout or #contact.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          tiers: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                monthlyPrice: { type: "string" },
                yearlyPrice: { type: "string" },
                description: { type: "string" },
                features: { type: "array", items: { type: "string" } },
                ctaLabel: { type: "string" },
                ctaHref: { type: "string" },
                ctaTriggerAction: { type: "string", enum: ["scroll", "link", "automation"] },
                featured: { type: "boolean" },
              },
              required: ["name", "monthlyPrice", "description", "features", "ctaLabel"],
            },
          },
        },
        required: ["heading", "tiers"],
      },
    },
  },

  // --- 3. Payments, Lead Capture & Urgency Placements ---
  {
    type: "function",
    function: {
      name: "add_payment_checkout_section",
      description:
        "Place a native Stripe Checkout paymentForm inside a high-trust conversion wrapper with order summary, benefit checklist, and security reassurance. Best placed right after Pricing or Testimonials.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          offerSummary: { type: "string" },
          guaranteeText: { type: "string" },
          includedItems: { type: "array", items: { type: "string" } },
        },
        required: ["heading"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_trust_guarantee_box",
      description:
        "Add a high-trust risk-reversal guarantee & security badge callout box to reduce checkout friction.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "e.g. 30-Day 100% Money-Back Guarantee" },
          body: { type: "string" },
          badges: { type: "array", items: { type: "string" } },
        },
        required: ["title", "body"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_lead_capture_form",
      description:
        "Place a native contactForm block tailored for demo bookings, consultations, waitlists, or lead magnets.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          formTitle: { type: "string" },
          formDescription: { type: "string" },
          buttonLabel: { type: "string" },
          showPhone: { type: "boolean" },
          showCompany: { type: "boolean" },
          showMessage: { type: "boolean" },
          successMessage: { type: "string" },
        },
        required: ["heading", "formTitle", "buttonLabel"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_countdown_urgency_banner",
      description:
        "Add a native countdown timer block for limited-time launches, webinars, or cohort deadlines.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          daysFromNow: { type: "number" },
        },
        required: ["heading"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_faq_section",
      description:
        "Add a native interactive FAQ accordion answering buyer objections (pricing, refunds, onboarding, security).",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                answer: { type: "string" },
              },
              required: ["question", "answer"],
            },
          },
        },
        required: ["heading", "items"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_cta_banner",
      description:
        "Add a high-contrast final Call-To-Action banner near the bottom of the page.",
      parameters: {
        type: "object",
        properties: {
          heading: { type: "string" },
          subheading: { type: "string" },
          ctaLabel: { type: "string" },
          ctaHref: { type: "string" },
          triggerAction: { type: "string", enum: ["scroll", "link", "automation"] },
        },
        required: ["heading", "ctaLabel"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_footer_section",
      description:
        "Add a structured footer with brand summary, quick anchor links, and copyright line.",
      parameters: {
        type: "object",
        properties: {
          brandName: { type: "string" },
          tagline: { type: "string" },
          links: { type: "array", items: { type: "string" } },
        },
        required: ["brandName"],
      },
    },
  },

  // --- 4. Triggers, Hierarchy, Polish & Conversion Audit ---
  {
    type: "function",
    function: {
      name: "wire_button_trigger",
      description:
        "Wire a specific button/link element (or navbar/pricing CTA) to a triggerAction: smooth-scroll to a target anchor (#checkout, #pricing, #contact, #faq), open a URL, or fire an automation with a confirmation toast.",
      parameters: {
        type: "object",
        properties: {
          elementId: {
            type: "string",
            description: "ID of the button/link/navbar/pricing element, or 'all_primary_ctas' to wire all primary CTAs consistently.",
          },
          triggerAction: { type: "string", enum: ["scroll", "link", "automation"] },
          href: { type: "string", description: "Target anchor (#checkout, #contact, #pricing) or URL" },
          automationId: { type: "string" },
          triggerToast: { type: "string" },
        },
        required: ["elementId", "triggerAction"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "optimize_cta_hierarchy",
      description:
        "Harmonize every CTA across the page so primary conversion buttons use the brand primary color and point to the highest-converting destination (#checkout if paymentForm exists, else #contact).",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "update_element_copy",
      description: "Update the text or heading copy of an existing element by ID.",
      parameters: {
        type: "object",
        properties: {
          elementId: { type: "string" },
          innerText: { type: "string" },
          heading: { type: "string" },
          subheading: { type: "string" },
        },
        required: ["elementId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "reorder_sections",
      description:
        "Reorder top-level sections into a specific sequence of section IDs (e.g. placing payment checkout directly after pricing & testimonials).",
      parameters: {
        type: "object",
        properties: {
          orderedIds: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["orderedIds"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "remove_section",
      description: "Remove a top-level section by its ID.",
      parameters: {
        type: "object",
        properties: {
          sectionId: { type: "string" },
        },
        required: ["sectionId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "audit_conversion_layout",
      description:
        "Audit the generated page for conversion best practices: above-the-fold CTA, social proof, pricing/offer clarity, trust guarantee near payments, FAQ objection handling, and wired button triggers. Returns score + concrete recommendations.",
      parameters: { type: "object", properties: {} },
    },
  },
];

export function executeAiTool(
  toolName: string,
  rawArgs: Record<string, unknown>,
  state: AiCanvasState
): Record<string, unknown> {
  const t = state.theme;
  const isDark = t.tone === "dark" || t.tone === "bold";
  const bgMain = isDark ? t.darkSurfaceColor : t.surfaceColor;
  const bgAlt = isDark ? "#11131a" : "#f8fafc";
  const fgMain = isDark ? "#f8fafc" : "#09090b";
  const fgMuted = isDark ? "#a1a1aa" : "#52525b";
  const cardBg = isDark ? "#141722" : "#ffffff";
  const cardBorder = isDark ? "1px solid #27272a" : "1px solid #e4e4e7";

  const record = (summary: string) => {
    state.trace.push({ tool: toolName, summary });
  };

  switch (toolName) {
    case "ask_followup_questions": {
      const intro = String(
        rawArgs.intro ||
          "A couple of quick questions so I can tailor the layout, copy, and payment flow to your business:"
      );
      const rawQs = Array.isArray(rawArgs.questions) ? rawArgs.questions : [];
      const questions: FollowupQuestion[] = rawQs.slice(0, 3).map((q, idx) => {
        const obj = (q || {}) as Record<string, unknown>;
        return {
          id: String(obj.id || `q${idx + 1}`),
          question: String(obj.question || "Tell me more about your offer."),
          placeholder: obj.placeholder ? String(obj.placeholder) : undefined,
          options: Array.isArray(obj.options)
            ? obj.options.slice(0, 4).map(String)
            : undefined,
        };
      });
      state.followupIntro = intro;
      state.followupQuestions = questions;
      record(`Asked ${questions.length} discovery question(s)`);
      return { ok: true, awaitingUserAnswers: true, count: questions.length };
    }

    case "get_page_structure": {
      record("Inspected current page structure");
      return {
        sectionCount: state.sections.length,
        sections: state.sections.map((s, idx) => ({
          index: idx,
          id: s.id,
          name: s.name,
          type: s.type,
        })),
        availableAutomations: state.availableAutomations,
      };
    }

    case "get_funnel_theme": {
      record("Read active funnel theme");
      return { theme: state.theme };
    }

    case "set_funnel_theme": {
      if (rawArgs.brandName) state.theme.brandName = String(rawArgs.brandName);
      if (rawArgs.primaryColor) state.theme.primaryColor = String(rawArgs.primaryColor);
      if (rawArgs.accentColor) state.theme.accentColor = String(rawArgs.accentColor);
      if (rawArgs.fontFamily) state.theme.fontFamily = String(rawArgs.fontFamily);
      if (rawArgs.borderRadius) state.theme.borderRadius = String(rawArgs.borderRadius);
      if (
        rawArgs.tone === "dark" ||
        rawArgs.tone === "light" ||
        rawArgs.tone === "editorial" ||
        rawArgs.tone === "bold"
      ) {
        state.theme.tone = rawArgs.tone;
      }
      record(`Set theme (${state.theme.tone}, ${state.theme.primaryColor})`);
      return { ok: true, theme: state.theme };
    }

    case "add_sticky_announcement_bar": {
      const id = uuid();
      const message = String(rawArgs.message || "Launch offer active — limited spots available.");
      const ctaLabel = rawArgs.ctaLabel ? String(rawArgs.ctaLabel) : "";
      const ctaHref = String(rawArgs.ctaHref || "#pricing");
      const children: EditorElement[] = [
        makeText("Announcement Text", message, {
          fontSize: "13px",
          fontWeight: "600",
          color: "#ffffff",
        }),
      ];
      if (ctaLabel) {
        children.push(
          makeButton(
            "Announcement CTA",
            ctaLabel,
            ctaHref,
            {
              backgroundColor: "rgba(255,255,255,0.18)",
              color: "#ffffff",
              padding: "4px 12px",
              borderRadius: "999px",
              fontSize: "12px",
            },
            "scroll"
          )
        );
      }
      state.sections.push({
        id,
        name: "Announcement Bar",
        type: "section",
        styles: {
          backgroundColor: t.primaryColor,
          padding: "10px 20px",
          display: "flex",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: "12px",
          width: "100%",
        },
        content: children,
      });
      record("Added top announcement bar");
      return { ok: true, sectionId: id };
    }

    case "add_navbar": {
      const id = uuid();
      const brandName = String(rawArgs.brandName || t.brandName);
      const links = Array.isArray(rawArgs.links)
        ? rawArgs.links.map((l) => {
            const obj = (l || {}) as Record<string, unknown>;
            return {
              label: String(obj.label || "Features"),
              href: String(obj.href || "#features"),
            };
          })
        : [
            { label: "Features", href: "#features" },
            { label: "Pricing", href: "#pricing" },
            { label: "FAQ", href: "#faq" },
          ];
      const ctaLabel = String(rawArgs.ctaLabel || "Get Started");
      const ctaHref = String(rawArgs.ctaHref || "#checkout");
      const ctaTriggerAction =
        rawArgs.ctaTriggerAction === "link" ||
        rawArgs.ctaTriggerAction === "automation"
          ? rawArgs.ctaTriggerAction
          : "scroll";

      state.sections.push({
        id,
        name: "Navigation Bar",
        type: "navbar",
        styles: {
          backgroundColor: bgMain,
          color: fgMain,
          borderBottom: cardBorder,
          width: "100%",
        },
        content: {
          brandName,
          navLinks: links,
          ctaLabel,
          ctaHref,
          ctaTriggerAction,
        },
      });
      record(`Added navbar for ${brandName}`);
      return { ok: true, sectionId: id };
    }

    case "add_hero_section": {
      const id = uuid();
      const eyebrow = rawArgs.eyebrow ? String(rawArgs.eyebrow) : "";
      const headline = String(rawArgs.headline || `Grow Faster with ${t.brandName}`);
      const subheadline = String(
        rawArgs.subheadline ||
          "Everything you need to attract customers, convert traffic, and scale effortlessly."
      );
      const primaryCtaLabel = String(rawArgs.primaryCtaLabel || "Get Started Now");
      const primaryCtaHref = String(rawArgs.primaryCtaHref || "#checkout");
      const primaryTriggerAction =
        rawArgs.primaryTriggerAction === "link" ||
        rawArgs.primaryTriggerAction === "automation"
          ? rawArgs.primaryTriggerAction
          : "scroll";
      const secondaryCtaLabel = rawArgs.secondaryCtaLabel
        ? String(rawArgs.secondaryCtaLabel)
        : "";
      const secondaryCtaHref = String(rawArgs.secondaryCtaHref || "#features");
      const trustLine = rawArgs.trustLine ? String(rawArgs.trustLine) : "";

      const primaryBtnId = uuid();
      const ctaRowChildren: EditorElement[] = [
        {
          ...makeButton(
            "Primary Hero CTA",
            primaryCtaLabel,
            primaryCtaHref,
            {
              backgroundColor: t.primaryColor,
              color: "#ffffff",
              padding: "14px 28px",
              borderRadius: t.borderRadius,
              fontSize: "15px",
            },
            primaryTriggerAction
          ),
          id: primaryBtnId,
        },
      ];
      if (secondaryCtaLabel) {
        ctaRowChildren.push(
          makeButton(
            "Secondary Hero CTA",
            secondaryCtaLabel,
            secondaryCtaHref,
            {
              backgroundColor: "transparent",
              color: fgMain,
              border: cardBorder,
              padding: "14px 24px",
              borderRadius: t.borderRadius,
              fontSize: "15px",
            },
            "scroll"
          )
        );
      }

      const heroChildren: EditorElement[] = [];
      if (eyebrow) {
        heroChildren.push(
          makeText("Hero Eyebrow", eyebrow, {
            fontSize: "12px",
            fontWeight: "700",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: t.primaryColor,
            backgroundColor: isDark ? "rgba(16,185,129,0.14)" : "rgba(16,185,129,0.1)",
            padding: "6px 14px",
            borderRadius: "999px",
          })
        );
      }
      heroChildren.push(
        makeText("Hero Headline", headline, {
          fontSize: "48px",
          fontWeight: "800",
          lineHeight: "1.12",
          letterSpacing: "-0.03em",
          color: fgMain,
          maxWidth: "820px",
          textAlign: "center",
        }),
        makeText("Hero Subheadline", subheadline, {
          fontSize: "18px",
          lineHeight: "1.6",
          color: fgMuted,
          maxWidth: "660px",
          textAlign: "center",
        }),
        {
          id: uuid(),
          name: "Hero CTA Row",
          type: "container",
          styles: {
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            marginTop: "8px",
          },
          content: ctaRowChildren,
        }
      );
      if (trustLine) {
        heroChildren.push(
          makeText("Hero Trust Line", trustLine, {
            fontSize: "13px",
            color: fgMuted,
            marginTop: "4px",
          })
        );
      }

      state.sections.push({
        id,
        name: "Hero Section",
        type: "section",
        styles: {
          backgroundColor: bgMain,
          color: fgMain,
          padding: "88px 24px 72px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          textAlign: "center",
          width: "100%",
        },
        content: heroChildren,
      });
      record(`Added hero section ("${headline.slice(0, 40)}")`);
      return { ok: true, sectionId: id, primaryCtaId: primaryBtnId };
    }

    case "add_social_proof_bar": {
      const id = uuid();
      const label = String(rawArgs.label || "Trusted by innovative teams worldwide");
      const brands = Array.isArray(rawArgs.brands)
        ? rawArgs.brands.slice(0, 6).map(String)
        : ["Acme Co", "Northstar", "Helios Labs", "Vertex", "Lumina"];
      state.sections.push({
        id,
        name: "Social Proof Bar",
        type: "section",
        styles: {
          backgroundColor: bgAlt,
          padding: "28px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "14px",
          borderTop: cardBorder,
          borderBottom: cardBorder,
          width: "100%",
        },
        content: [
          makeText("Social Proof Label", label, {
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: fgMuted,
          }),
          {
            id: uuid(),
            name: "Brand Logos Row",
            type: "container",
            styles: {
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "32px",
            },
            content: brands.map((b) =>
              makeText(`Brand ${b}`, b, {
                fontSize: "16px",
                fontWeight: "700",
                color: fgMuted,
                letterSpacing: "-0.01em",
              })
            ),
          },
        ],
      });
      record(`Added social proof bar (${brands.length} brands)`);
      return { ok: true, sectionId: id };
    }

    case "add_stats_metrics_section": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Proven Results at Scale");
      const metrics = Array.isArray(rawArgs.metrics)
        ? rawArgs.metrics.map((m) => {
            const obj = (m || {}) as Record<string, unknown>;
            return {
              value: String(obj.value || "3.4x"),
              title: String(obj.label || "Conversion Lift"),
              body: String(obj.detail || "Measured across active customers"),
            };
          })
        : [
            { value: "3.4x", title: "Higher Conversions", body: "Average lift in 30 days" },
            { value: "99.9%", title: "Uptime SLA", body: "Reliable global delivery" },
            { value: "10k+", title: "Active Users", body: "Across 40+ countries" },
          ];
      state.sections.push({
        id,
        name: "Stats & Metrics",
        type: "stats",
        styles: {
          backgroundColor: bgMain,
          color: fgMain,
          padding: "56px 24px",
          width: "100%",
        },
        content: {
          heading,
          items: metrics,
        },
      });
      record(`Added stats section (${metrics.length} metrics)`);
      return { ok: true, sectionId: id };
    }

    case "add_problem_agitation_section": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Why Traditional Approaches Fall Short");
      const oldWayTitle = String(rawArgs.oldWayTitle || "The Old Way");
      const newWayTitle = String(rawArgs.newWayTitle || `With ${t.brandName}`);
      const oldPts = Array.isArray(rawArgs.oldWayPoints)
        ? rawArgs.oldWayPoints.map(String)
        : ["Fragmented tools that waste hours", "Low conversion rates and leaky funnels"];
      const newPts = Array.isArray(rawArgs.newWayPoints)
        ? rawArgs.newWayPoints.map(String)
        : ["Unified workflow built for speed", "Conversion-tested design & instant checkout"];

      state.sections.push({
        id,
        name: "Problem vs Solution",
        type: "section",
        styles: {
          backgroundColor: bgAlt,
          padding: "64px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "28px",
          width: "100%",
        },
        content: [
          makeText("Problem Heading", heading, {
            fontSize: "32px",
            fontWeight: "700",
            color: fgMain,
            textAlign: "center",
          }),
          {
            id: uuid(),
            name: "Comparison Columns",
            type: "2Col",
            styles: {
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "20px",
              width: "100%",
              maxWidth: "960px",
            },
            content: [
              {
                id: uuid(),
                name: "Old Way Card",
                type: "container",
                styles: {
                  backgroundColor: cardBg,
                  border: cardBorder,
                  borderRadius: t.borderRadius,
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                },
                content: [
                  makeText("Old Way Title", oldWayTitle, {
                    fontSize: "18px",
                    fontWeight: "700",
                    color: "#f87171",
                  }),
                  ...oldPts.map((pt, i) =>
                    makeText(`Old Point ${i + 1}`, `✕ ${pt}`, {
                      fontSize: "14px",
                      color: fgMuted,
                    })
                  ),
                ],
              },
              {
                id: uuid(),
                name: "New Way Card",
                type: "container",
                styles: {
                  backgroundColor: cardBg,
                  border: `1.5px solid ${t.primaryColor}`,
                  borderRadius: t.borderRadius,
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                },
                content: [
                  makeText("New Way Title", newWayTitle, {
                    fontSize: "18px",
                    fontWeight: "700",
                    color: t.primaryColor,
                  }),
                  ...newPts.map((pt, i) =>
                    makeText(`New Point ${i + 1}`, `✓ ${pt}`, {
                      fontSize: "14px",
                      color: fgMain,
                    })
                  ),
                ],
              },
            ],
          },
        ],
      });
      record("Added Problem vs. Solution comparison");
      return { ok: true, sectionId: id };
    }

    case "add_features_grid": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Everything You Need to Succeed");
      const subheading = rawArgs.subheading ? String(rawArgs.subheading) : "";
      const cols = rawArgs.columns === 2 ? 2 : 3;
      const features = Array.isArray(rawArgs.features)
        ? rawArgs.features.map((f) => {
            const obj = (f || {}) as Record<string, unknown>;
            return {
              title: String(obj.title || "Powerful Feature"),
              description: String(obj.description || "Designed to save time and boost results."),
              badge: obj.badge ? String(obj.badge) : "",
            };
          })
        : [
            { title: "Fast Setup", description: "Launch in minutes with zero engineering bottlenecks.", badge: "Speed" },
            { title: "Built to Convert", description: "Proven layouts that turn visitors into buyers.", badge: "Growth" },
            { title: "Automated Follow-Up", description: "Trigger emails and CRM updates automatically.", badge: "Automation" },
          ];

      const cards: EditorElement[] = features.map((f, i) => ({
        id: uuid(),
        name: `Feature Card ${i + 1}`,
        type: "container",
        styles: {
          backgroundColor: cardBg,
          border: cardBorder,
          borderRadius: t.borderRadius,
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        },
        content: [
          ...(f.badge
            ? [
                makeText(`Feature Badge ${i + 1}`, f.badge, {
                  fontSize: "11px",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  color: t.primaryColor,
                }),
              ]
            : []),
          makeText(`Feature Title ${i + 1}`, f.title, {
            fontSize: "18px",
            fontWeight: "700",
            color: fgMain,
          }),
          makeText(`Feature Desc ${i + 1}`, f.description, {
            fontSize: "14px",
            lineHeight: "1.55",
            color: fgMuted,
          }),
        ],
      }));

      state.sections.push({
        id,
        name: "Features Grid",
        type: "section",
        styles: {
          backgroundColor: bgMain,
          padding: "72px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "24px",
          width: "100%",
        },
        content: [
          makeText("Features Heading", heading, {
            fontSize: "34px",
            fontWeight: "800",
            color: fgMain,
            textAlign: "center",
          }),
          ...(subheading
            ? [
                makeText("Features Subheading", subheading, {
                  fontSize: "16px",
                  color: fgMuted,
                  maxWidth: "620px",
                  textAlign: "center",
                }),
              ]
            : []),
          {
            id: uuid(),
            name: "Features Columns",
            type: cols === 2 ? "2Col" : "3Col",
            styles: {
              display: "grid",
              gridTemplateColumns:
                cols === 2
                  ? "repeat(auto-fit, minmax(300px, 1fr))"
                  : "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "20px",
              width: "100%",
              maxWidth: "1080px",
            },
            content: cards,
          },
        ],
      });
      record(`Added ${cols}-column features grid (${features.length} cards)`);
      return { ok: true, sectionId: id };
    }

    case "add_how_it_works_steps": {
      const id = uuid();
      const heading = String(rawArgs.heading || "How It Works");
      const subheading = rawArgs.subheading ? String(rawArgs.subheading) : "";
      const steps = Array.isArray(rawArgs.steps)
        ? rawArgs.steps.map((s, idx) => {
            const obj = (s || {}) as Record<string, unknown>;
            return {
              num: String(obj.stepNumber || `0${idx + 1}`),
              title: String(obj.title || `Step ${idx + 1}`),
              description: String(obj.description || "Simple, guided setup."),
            };
          })
        : [
            { num: "01", title: "Tell us your goal", description: "Pick your plan or share your requirements in 60 seconds." },
            { num: "02", title: "We configure everything", description: "Tailored setup with zero technical headaches." },
            { num: "03", title: "Launch & scale", description: "Start converting leads and tracking ROI from day one." },
          ];

      state.sections.push({
        id,
        name: "How It Works",
        type: "section",
        styles: {
          backgroundColor: bgAlt,
          padding: "72px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "24px",
          width: "100%",
        },
        content: [
          makeText("Steps Heading", heading, {
            fontSize: "32px",
            fontWeight: "800",
            color: fgMain,
            textAlign: "center",
          }),
          ...(subheading
            ? [
                makeText("Steps Subheading", subheading, {
                  fontSize: "16px",
                  color: fgMuted,
                  textAlign: "center",
                }),
              ]
            : []),
          {
            id: uuid(),
            name: "Steps Grid",
            type: "3Col",
            styles: {
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "20px",
              width: "100%",
              maxWidth: "1040px",
            },
            content: steps.map((st, idx) => ({
              id: uuid(),
              name: `Step ${idx + 1}`,
              type: "container",
              styles: {
                backgroundColor: cardBg,
                border: cardBorder,
                borderRadius: t.borderRadius,
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              },
              content: [
                makeText(`Step Num ${idx + 1}`, st.num, {
                  fontSize: "24px",
                  fontWeight: "800",
                  color: t.primaryColor,
                }),
                makeText(`Step Title ${idx + 1}`, st.title, {
                  fontSize: "18px",
                  fontWeight: "700",
                  color: fgMain,
                }),
                makeText(`Step Desc ${idx + 1}`, st.description, {
                  fontSize: "14px",
                  color: fgMuted,
                  lineHeight: "1.55",
                }),
              ],
            })),
          },
        ],
      });
      record(`Added ${steps.length}-step How It Works section`);
      return { ok: true, sectionId: id };
    }

    case "add_feature_tabs_section": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Built for Every Workflow");
      const subheading = String(rawArgs.subheading || "Explore how teams use our platform.");
      const tabs = Array.isArray(rawArgs.tabs)
        ? rawArgs.tabs.map((tb) => {
            const obj = (tb || {}) as Record<string, unknown>;
            return {
              title: String(obj.title || "Overview"),
              body: String(obj.body || "Streamlined tools for faster execution."),
            };
          })
        : [
            { title: "Acquisition", body: "Capture high-intent leads with optimized landing pages." },
            { title: "Conversion", body: "Turn visitors into paying clients with frictionless checkout." },
          ];
      state.sections.push({
        id,
        name: "Feature Tabs",
        type: "tabs",
        styles: {
          backgroundColor: bgMain,
          color: fgMain,
          padding: "64px 24px",
          width: "100%",
        },
        content: {
          heading,
          subheading,
          items: tabs,
        },
      });
      record(`Added interactive tabs (${tabs.length} tabs)`);
      return { ok: true, sectionId: id };
    }

    case "add_media_showcase": {
      const id = uuid();
      const heading = String(rawArgs.heading || "See It in Action");
      const caption = String(
        rawArgs.caption || "Watch a 2-minute walkthrough of how customers get results."
      );
      const videoUrl = String(
        rawArgs.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ"
      );
      const highlights = Array.isArray(rawArgs.highlights)
        ? rawArgs.highlights.map(String)
        : [];
      state.sections.push({
        id,
        name: "Product Demo Showcase",
        type: "section",
        styles: {
          backgroundColor: bgMain,
          padding: "64px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          width: "100%",
        },
        content: [
          makeText("Showcase Heading", heading, {
            fontSize: "32px",
            fontWeight: "800",
            color: fgMain,
            textAlign: "center",
          }),
          makeText("Showcase Caption", caption, {
            fontSize: "15px",
            color: fgMuted,
            textAlign: "center",
            maxWidth: "600px",
          }),
          {
            id: uuid(),
            name: "Demo Video",
            type: "video",
            styles: {
              width: "100%",
              maxWidth: "820px",
              height: "420px",
              borderRadius: t.borderRadius,
              overflow: "hidden",
            },
            content: { src: videoUrl },
          },
          ...(highlights.length > 0
            ? [
                makeText("Showcase Highlights", highlights.map((h) => `✓ ${h}`).join("   ·   "), {
                  fontSize: "13px",
                  color: t.primaryColor,
                  fontWeight: "600",
                  textAlign: "center",
                }),
              ]
            : []),
        ],
      });
      record("Added media showcase section");
      return { ok: true, sectionId: id };
    }

    case "add_testimonials_section": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Loved by Customers");
      const subheading = String(
        rawArgs.subheading || "Real outcomes from businesses just like yours."
      );
      const testimonials = Array.isArray(rawArgs.testimonials)
        ? rawArgs.testimonials.map((item) => {
            const obj = (item || {}) as Record<string, unknown>;
            return {
              title: String(obj.author || "Alex Rivera"),
              meta: String(obj.role || "Founder"),
              body: String(obj.quote || "Transformed how we convert leads."),
            };
          })
        : [
            {
              title: "Sarah Chen",
              meta: "Founder, Horizon Studio",
              body: "We doubled our demo bookings in the first three weeks after launching.",
            },
            {
              title: "Marcus Vance",
              meta: "VP Growth, Kinetic",
              body: "Cleanest checkout and onboarding flow we have ever shipped.",
            },
          ];
      state.sections.push({
        id,
        name: "Testimonials",
        type: "testimonials",
        styles: {
          backgroundColor: bgAlt,
          color: fgMain,
          padding: "72px 24px",
          width: "100%",
        },
        content: {
          heading,
          subheading,
          items: testimonials,
        },
      });
      record(`Added testimonials (${testimonials.length} quotes)`);
      return { ok: true, sectionId: id };
    }

    case "add_comparison_table": {
      const id = uuid();
      const heading = String(rawArgs.heading || `Why Choose ${t.brandName}`);
      const ourLabel = String(rawArgs.ourLabel || t.brandName);
      const otherLabel = String(rawArgs.otherLabel || "Alternatives");
      const rows = Array.isArray(rawArgs.rows)
        ? rawArgs.rows.map((r) => {
            const obj = (r || {}) as Record<string, unknown>;
            return {
              feature: String(obj.feature || "Feature"),
              ours: String(obj.ours || "Included"),
              theirs: String(obj.theirs || "Extra cost"),
            };
          })
        : [
            { feature: "Setup time", ours: "Under 10 minutes", theirs: "Weeks of dev work" },
            { feature: "Integrated payments", ours: "Built-in Stripe", theirs: "3rd-party plugins" },
          ];
      state.sections.push({
        id,
        name: "Comparison Table",
        type: "section",
        styles: {
          backgroundColor: bgMain,
          padding: "64px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          width: "100%",
        },
        content: [
          makeText("Comparison Heading", heading, {
            fontSize: "30px",
            fontWeight: "800",
            color: fgMain,
            textAlign: "center",
          }),
          {
            id: uuid(),
            name: "Comparison Rows",
            type: "container",
            styles: {
              width: "100%",
              maxWidth: "860px",
              border: cardBorder,
              borderRadius: t.borderRadius,
              overflow: "hidden",
              backgroundColor: cardBg,
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            },
            content: rows.map((row, idx) =>
              makeText(
                `Compare Row ${idx + 1}`,
                `${row.feature} — ${ourLabel}: ${row.ours}  |  ${otherLabel}: ${row.theirs}`,
                {
                  fontSize: "14px",
                  color: fgMain,
                  padding: "10px 12px",
                  borderBottom: cardBorder,
                }
              )
            ),
          },
        ],
      });
      record(`Added comparison table (${rows.length} rows)`);
      return { ok: true, sectionId: id };
    }

    case "add_pricing_section": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Simple, Transparent Pricing");
      const subheading = String(
        rawArgs.subheading || "Choose the plan that fits your stage. Upgrade or cancel anytime."
      );
      const rawTiers = Array.isArray(rawArgs.tiers) ? rawArgs.tiers : [];
      const tiers =
        rawTiers.length > 0
          ? rawTiers.map((tier) => {
              const obj = (tier || {}) as Record<string, unknown>;
              const monthly = String(obj.monthlyPrice || "$49");
              return {
                name: String(obj.name || "Pro"),
                monthlyPrice: monthly,
                yearlyPrice: String(obj.yearlyPrice || monthly),
                description: String(obj.description || "Best for growing teams"),
                features: Array.isArray(obj.features)
                  ? obj.features.map(String)
                  : ["Full platform access", "Priority support"],
                ctaLabel: String(obj.ctaLabel || "Choose Plan"),
                ctaHref: String(obj.ctaHref || "#checkout"),
                ctaTriggerAction: (obj.ctaTriggerAction === "link" ||
                obj.ctaTriggerAction === "automation"
                  ? obj.ctaTriggerAction
                  : "scroll") as "link" | "scroll" | "automation",
                featured: Boolean(obj.featured),
              };
            })
          : [
              {
                name: "Starter",
                monthlyPrice: "$49",
                yearlyPrice: "$39",
                description: "Everything you need to launch quickly.",
                features: ["Core features", "Email support", "Instant onboarding"],
                ctaLabel: "Start with Starter",
                ctaHref: "#checkout",
                ctaTriggerAction: "scroll" as const,
                featured: false,
              },
              {
                name: "Growth",
                monthlyPrice: "$149",
                yearlyPrice: "$119",
                description: "Our most popular plan for scaling businesses.",
                features: [
                  "Everything in Starter",
                  "Priority onboarding & strategy",
                  "Automated follow-up workflows",
                  "30-day money-back guarantee",
                ],
                ctaLabel: "Get Growth Now",
                ctaHref: "#checkout",
                ctaTriggerAction: "scroll" as const,
                featured: true,
              },
            ];

      state.sections.push({
        id,
        name: "Pricing Section",
        type: "pricing",
        styles: {
          backgroundColor: bgMain,
          color: fgMain,
          padding: "72px 24px",
          width: "100%",
        },
        content: {
          heading,
          subheading,
          tiers,
        },
      });
      record(`Added pricing section (${tiers.length} tiers)`);
      return { ok: true, sectionId: id };
    }

    case "add_payment_checkout_section": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Complete Your Order Securely");
      const subheading = String(
        rawArgs.subheading || "Instant access immediately after checkout. Powered by Stripe."
      );
      const offerSummary = String(
        rawArgs.offerSummary || "Includes full access, onboarding support, and free updates."
      );
      const guaranteeText = String(
        rawArgs.guaranteeText || "30-Day 100% Money-Back Guarantee · 256-bit SSL Encrypted Checkout"
      );
      const includedItems = Array.isArray(rawArgs.includedItems)
        ? rawArgs.includedItems.map(String)
        : [
            "Instant account activation",
            "Priority customer onboarding",
            "Cancel or switch plans anytime",
          ];

      state.sections.push({
        id,
        name: "Payment Checkout Section",
        type: "section",
        styles: {
          backgroundColor: bgAlt,
          padding: "72px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "24px",
          width: "100%",
        },
        content: [
          makeText("Checkout Heading", heading, {
            fontSize: "32px",
            fontWeight: "800",
            color: fgMain,
            textAlign: "center",
          }),
          makeText("Checkout Subheading", subheading, {
            fontSize: "15px",
            color: fgMuted,
            textAlign: "center",
          }),
          {
            id: uuid(),
            name: "Checkout Layout",
            type: "2Col",
            styles: {
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "24px",
              width: "100%",
              maxWidth: "960px",
              alignItems: "start",
            },
            content: [
              {
                id: uuid(),
                name: "Order Summary & Trust",
                type: "container",
                styles: {
                  backgroundColor: cardBg,
                  border: cardBorder,
                  borderRadius: t.borderRadius,
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                },
                content: [
                  makeText("Order Summary Title", "What's Included", {
                    fontSize: "18px",
                    fontWeight: "700",
                    color: fgMain,
                  }),
                  makeText("Offer Summary", offerSummary, {
                    fontSize: "14px",
                    color: fgMuted,
                  }),
                  ...includedItems.map((it, idx) =>
                    makeText(`Included ${idx + 1}`, `✓ ${it}`, {
                      fontSize: "14px",
                      color: fgMain,
                    })
                  ),
                  makeText("Guarantee Seal", `🔒 ${guaranteeText}`, {
                    fontSize: "12px",
                    fontWeight: "600",
                    color: t.primaryColor,
                    marginTop: "8px",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    backgroundColor: isDark
                      ? "rgba(16,185,129,0.12)"
                      : "rgba(16,185,129,0.08)",
                  }),
                ],
              },
              {
                id: uuid(),
                name: "Stripe Payment Checkout",
                type: "paymentForm",
                styles: {
                  width: "100%",
                  borderRadius: t.borderRadius,
                },
                content: [],
              },
            ],
          },
        ],
      });
      record("Placed Stripe payment checkout + trust summary");
      return { ok: true, sectionId: id };
    }

    case "add_trust_guarantee_box": {
      const id = uuid();
      const title = String(rawArgs.title || "30-Day Risk-Free Money-Back Guarantee");
      const body = String(
        rawArgs.body ||
          "Try it completely risk-free. If you don't love the results within 30 days, we'll refund 100% of your payment—no questions asked."
      );
      const badges = Array.isArray(rawArgs.badges)
        ? rawArgs.badges.map(String)
        : ["256-bit SSL", "Stripe Verified", "Cancel Anytime"];

      state.sections.push({
        id,
        name: "Trust & Guarantee Box",
        type: "section",
        styles: {
          backgroundColor: bgMain,
          padding: "40px 24px",
          display: "flex",
          justifyContent: "center",
          width: "100%",
        },
        content: [
          {
            id: uuid(),
            name: "Guarantee Card",
            type: "container",
            styles: {
              maxWidth: "820px",
              width: "100%",
              backgroundColor: cardBg,
              border: `1.5px solid ${t.primaryColor}`,
              borderRadius: t.borderRadius,
              padding: "28px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
              textAlign: "center",
            },
            content: [
              makeText("Guarantee Title", `🛡️ ${title}`, {
                fontSize: "20px",
                fontWeight: "700",
                color: fgMain,
              }),
              makeText("Guarantee Body", body, {
                fontSize: "14px",
                color: fgMuted,
                maxWidth: "620px",
                lineHeight: "1.6",
              }),
              makeText("Security Badges", badges.join("   ·   "), {
                fontSize: "12px",
                fontWeight: "600",
                color: t.primaryColor,
                marginTop: "4px",
              }),
            ],
          },
        ],
      });
      record("Added risk-reversal guarantee box");
      return { ok: true, sectionId: id };
    }

    case "add_lead_capture_form": {
      const id = uuid();
      const heading = String(rawArgs.heading || "Book Your Free Strategy Call");
      const subheading = String(
        rawArgs.subheading || "Tell us a little about your goals and we'll respond within 1 business day."
      );
      state.sections.push({
        id,
        name: "Lead Capture Form Section",
        type: "section",
        styles: {
          backgroundColor: bgAlt,
          padding: "72px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          width: "100%",
        },
        content: [
          makeText("Lead Heading", heading, {
            fontSize: "32px",
            fontWeight: "800",
            color: fgMain,
            textAlign: "center",
          }),
          makeText("Lead Subheading", subheading, {
            fontSize: "15px",
            color: fgMuted,
            textAlign: "center",
            maxWidth: "560px",
          }),
          {
            id: uuid(),
            name: "Lead Contact Form",
            type: "contactForm",
            styles: {
              width: "100%",
              maxWidth: "520px",
            },
            content: {
              formTitle: String(rawArgs.formTitle || heading),
              formDescription: String(rawArgs.formDescription || subheading),
              formButton: String(rawArgs.buttonLabel || "Request Free Consultation"),
              showPhone: Boolean(rawArgs.showPhone),
              showCompany: Boolean(rawArgs.showCompany),
              showMessage: rawArgs.showMessage !== false,
              successMessage: String(
                rawArgs.successMessage || "Thanks! We received your request and will be in touch shortly."
              ),
            },
          },
        ],
      });
      record("Placed tailored lead-capture form");
      return { ok: true, sectionId: id };
    }

    case "add_countdown_urgency_banner": {
      const id = uuid();
      const days = typeof rawArgs.daysFromNow === "number" ? rawArgs.daysFromNow : 5;
      const targetDate = new Date(Date.now() + days * 86400_000).toISOString();
      state.sections.push({
        id,
        name: "Countdown Urgency",
        type: "countdown",
        styles: {
          backgroundColor: bgAlt,
          color: fgMain,
          padding: "48px 24px",
          width: "100%",
        },
        content: {
          heading: String(rawArgs.heading || "Limited-Time Launch Offer Ends Soon"),
          subheading: String(rawArgs.subheading || "Lock in founding-member pricing before the timer hits zero."),
          targetDate,
        },
      });
      record(`Added ${days}-day countdown urgency banner`);
      return { ok: true, sectionId: id };
    }

    case "add_faq_section": {
      const id = uuid();
      const items = Array.isArray(rawArgs.items)
        ? rawArgs.items.map((it) => {
            const obj = (it || {}) as Record<string, unknown>;
            return {
              title: String(obj.question || "How does it work?"),
              body: String(obj.answer || "You get instant access immediately after signing up."),
            };
          })
        : [
            {
              title: "How quickly can we get started?",
              body: "Onboarding takes less than 5 minutes after you choose your plan.",
            },
            {
              title: "Is there a money-back guarantee?",
              body: "Yes, every purchase is protected by our 30-day risk-free guarantee.",
            },
          ];
      state.sections.push({
        id,
        name: "FAQ Section",
        type: "faq",
        styles: {
          backgroundColor: bgMain,
          color: fgMain,
          padding: "72px 24px",
          width: "100%",
        },
        content: {
          heading: String(rawArgs.heading || "Frequently Asked Questions"),
          subheading: String(rawArgs.subheading || "Everything you need to know before getting started."),
          items,
        },
      });
      record(`Added FAQ accordion (${items.length} questions)`);
      return { ok: true, sectionId: id };
    }

    case "add_cta_banner": {
      const id = uuid();
      const heading = String(rawArgs.heading || `Ready to Transform Your Business with ${t.brandName}?`);
      const subheading = String(
        rawArgs.subheading || "Join today and start seeing measurable results right away."
      );
      const ctaLabel = String(rawArgs.ctaLabel || "Get Started Now");
      const ctaHref = String(rawArgs.ctaHref || "#checkout");
      const triggerAction =
        rawArgs.triggerAction === "link" || rawArgs.triggerAction === "automation"
          ? rawArgs.triggerAction
          : "scroll";

      state.sections.push({
        id,
        name: "Final CTA Banner",
        type: "section",
        styles: {
          backgroundColor: t.primaryColor,
          color: "#ffffff",
          padding: "64px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
          textAlign: "center",
          width: "100%",
        },
        content: [
          makeText("Final CTA Heading", heading, {
            fontSize: "34px",
            fontWeight: "800",
            color: "#ffffff",
            maxWidth: "740px",
          }),
          makeText("Final CTA Subheading", subheading, {
            fontSize: "16px",
            color: "rgba(255,255,255,0.9)",
            maxWidth: "580px",
          }),
          makeButton(
            "Final CTA Button",
            ctaLabel,
            ctaHref,
            {
              backgroundColor: "#09090b",
              color: "#ffffff",
              padding: "14px 32px",
              borderRadius: t.borderRadius,
              fontSize: "15px",
            },
            triggerAction
          ),
        ],
      });
      record("Added final high-contrast CTA banner");
      return { ok: true, sectionId: id };
    }

    case "add_footer_section": {
      const id = uuid();
      const brandName = String(rawArgs.brandName || t.brandName);
      const tagline = String(rawArgs.tagline || "Built with Projex.");
      const links = Array.isArray(rawArgs.links)
        ? rawArgs.links.map(String)
        : ["Features", "Pricing", "FAQ", "Privacy", "Terms"];
      state.sections.push({
        id,
        name: "Footer",
        type: "section",
        styles: {
          backgroundColor: isDark ? "#050608" : "#f4f4f5",
          borderTop: cardBorder,
          padding: "40px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          width: "100%",
        },
        content: [
          makeText("Footer Brand", brandName, {
            fontSize: "16px",
            fontWeight: "700",
            color: fgMain,
          }),
          makeText("Footer Tagline", tagline, {
            fontSize: "13px",
            color: fgMuted,
          }),
          makeText("Footer Links", links.join("  ·  "), {
            fontSize: "12px",
            color: fgMuted,
          }),
          makeText("Footer Copyright", `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`, {
            fontSize: "12px",
            color: fgMuted,
          }),
        ],
      });
      record("Added footer section");
      return { ok: true, sectionId: id };
    }

    case "wire_button_trigger": {
      const targetId = String(rawArgs.elementId || "all_primary_ctas");
      const triggerAction =
        rawArgs.triggerAction === "link" || rawArgs.triggerAction === "automation"
          ? rawArgs.triggerAction
          : "scroll";
      const href = rawArgs.href ? String(rawArgs.href) : undefined;
      const automationId = rawArgs.automationId ? String(rawArgs.automationId) : undefined;
      const triggerToast = rawArgs.triggerToast ? String(rawArgs.triggerToast) : undefined;

      let updatedCount = 0;
      const applyWire = (el: EditorElement) => {
        if (Array.isArray(el.content)) return;
        if (el.type === "link") {
          el.content.triggerAction = triggerAction;
          if (href) el.content.href = href;
          if (automationId) el.content.automationId = automationId;
          if (triggerToast) el.content.triggerToast = triggerToast;
          updatedCount++;
        } else if (el.type === "navbar") {
          el.content.ctaTriggerAction = triggerAction;
          if (href) el.content.ctaHref = href;
          if (automationId) el.content.ctaAutomationId = automationId;
          if (triggerToast) el.content.ctaTriggerToast = triggerToast;
          updatedCount++;
        } else if (el.type === "pricing" && Array.isArray(el.content.tiers)) {
          el.content.tiers.forEach((tier) => {
            tier.ctaTriggerAction = triggerAction;
            if (href) tier.ctaHref = href;
            if (automationId) tier.ctaAutomationId = automationId;
            if (triggerToast) tier.ctaTriggerToast = triggerToast;
          });
          updatedCount++;
        }
      };

      if (targetId === "all_primary_ctas") {
        walkElements(state.sections, (el) => {
          if (
            el.type === "navbar" ||
            el.type === "pricing" ||
            (el.type === "link" && /primary|cta|checkout|start/i.test(el.name))
          ) {
            applyWire(el);
          }
        });
      } else {
        const found = findElementById(state.sections, targetId);
        if (found) applyWire(found);
      }

      record(`Wired ${updatedCount} button trigger(s) → ${triggerAction}${href ? ` (${href})` : ""}`);
      return { ok: true, updatedCount };
    }

    case "optimize_cta_hierarchy": {
      let hasPayment = false;
      let hasContact = false;
      walkElements(state.sections, (el) => {
        if (el.type === "paymentForm") hasPayment = true;
        if (el.type === "contactForm") hasContact = true;
      });
      const bestTarget = hasPayment ? "#checkout" : hasContact ? "#contact" : "#pricing";
      let adjusted = 0;
      walkElements(state.sections, (el) => {
        if (Array.isArray(el.content)) return;
        if (el.type === "navbar") {
          el.content.ctaHref = bestTarget;
          el.content.ctaTriggerAction = "scroll";
          adjusted++;
        }
        if (el.type === "link" && /primary|final cta/i.test(el.name)) {
          el.content.href = bestTarget;
          el.content.triggerAction = "scroll";
          adjusted++;
        }
      });
      record(`Aligned ${adjusted} primary CTAs to ${bestTarget}`);
      return { ok: true, primaryTarget: bestTarget, adjusted };
    }

    case "update_element_copy": {
      const target = findElementById(state.sections, String(rawArgs.elementId || ""));
      if (!target || Array.isArray(target.content)) {
        return { ok: false, error: "Element not found or is a container" };
      }
      if (rawArgs.innerText) {
        const txt = String(rawArgs.innerText);
        target.content.innerText = txt;
        if (target.type === "text") target.content.html = `<p>${escapeHtml(txt)}</p>`;
      }
      if (rawArgs.heading) target.content.heading = String(rawArgs.heading);
      if (rawArgs.subheading) target.content.subheading = String(rawArgs.subheading);
      record(`Refined copy on "${target.name}"`);
      return { ok: true };
    }

    case "reorder_sections": {
      const orderedIds = Array.isArray(rawArgs.orderedIds)
        ? rawArgs.orderedIds.map(String)
        : [];
      const byId = new Map(state.sections.map((s) => [s.id, s]));
      const next: EditorElement[] = [];
      for (const id of orderedIds) {
        const s = byId.get(id);
        if (s) {
          next.push(s);
          byId.delete(id);
        }
      }
      for (const leftover of byId.values()) next.push(leftover);
      state.sections = next;
      record(`Reordered ${state.sections.length} sections for conversion flow`);
      return { ok: true, order: state.sections.map((s) => s.name) };
    }

    case "remove_section": {
      const sid = String(rawArgs.sectionId || "");
      const before = state.sections.length;
      state.sections = state.sections.filter((s) => s.id !== sid);
      record(`Removed section (${before - state.sections.length} removed)`);
      return { ok: true, removed: before - state.sections.length };
    }

    case "audit_conversion_layout": {
      const issues: string[] = [];
      const names = state.sections.map((s) => s.name.toLowerCase());
      let hasPayment = false;
      let hasContact = false;
      let hasFaq = false;
      let hasTestimonials = false;
      let hasPricing = false;
      let hasGuarantee = false;

      walkElements(state.sections, (el) => {
        if (el.type === "paymentForm") hasPayment = true;
        if (el.type === "contactForm") hasContact = true;
        if (el.type === "faq") hasFaq = true;
        if (el.type === "testimonials") hasTestimonials = true;
        if (el.type === "pricing") hasPricing = true;
        if (/guarantee/i.test(el.name)) hasGuarantee = true;
      });

      if (!names.some((n) => n.includes("hero"))) {
        issues.push("Missing above-the-fold Hero section.");
      }
      if (!hasTestimonials) {
        issues.push("Consider adding customer testimonials to build social proof.");
      }
      if (!hasPayment && !hasContact) {
        issues.push("No conversion capture block (paymentForm or contactForm) found.");
      }
      if (hasPayment && !hasGuarantee) {
        issues.push("Payment checkout present without a dedicated risk-reversal guarantee box.");
      }
      if (!hasFaq) {
        issues.push("Add an FAQ accordion to handle buyer objections before checkout.");
      }
      if (hasPricing && hasPayment) {
        const pricingIdx = state.sections.findIndex((s) => s.type === "pricing");
        const payIdx = state.sections.findIndex((s) =>
          s.name.toLowerCase().includes("payment")
        );
        if (pricingIdx >= 0 && payIdx >= 0 && payIdx < pricingIdx) {
          issues.push("Payment section appears before Pricing; move Checkout after Pricing.");
        }
      }

      const score = Math.max(50, 100 - issues.length * 12);
      record(`Conversion audit complete (score ${score}/100)`);
      return { score, issues, sectionCount: state.sections.length };
    }

    default:
      return { ok: false, error: `Unknown tool: ${toolName}` };
  }
}
