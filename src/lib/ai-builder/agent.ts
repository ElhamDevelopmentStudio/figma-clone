import { AI_BUILDER_TOOLS, executeAiTool } from "./tools";
import {
  DEFAULT_AI_THEME,
  type AiCanvasState,
  type AiGenerateResponse,
} from "./types";

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_call_id?: string;
  tool_calls?: {
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }[];
};

export type CustomLlmParams = {
  baseUrl: string;
  model: string;
  apiKey: string;
  temperature: number;
};

export type AgentInput = {
  prompt: string;
  mode: "page" | "section";
  answers?: Record<string, string>;
  skipFollowup?: boolean;
  existingSections?: { id: string; name: string; type: string | null }[];
  availableAutomations?: { id: string; name: string }[];
  customLlm?: CustomLlmParams | null;
};

function buildSystemPrompt(
  mode: "page" | "section",
  allowFollowup: boolean,
  automations: { id: string; name: string }[]
): string {
  const autoInfo =
    automations.length > 0
      ? `Available workspace automations you can wire to button triggers: ${automations
          .map((a) => `${a.name} (id: ${a.id})`)
          .join(", ")}.`
      : "No saved automations in this subaccount yet; wire button triggers to smooth-scroll anchors (#checkout, #pricing, #contact, #faq) or links.";

  return [
    "You are Projex AI Page Architect — a world-class conversion copywriter, UX designer, and funnel strategist.",
    "Your job is to build the highest-converting webpage or section possible using the provided tools.",
    "",
    "RULES:",
    allowFollowup
      ? "1. DISCOVERY: If the user's request is broad or missing key business context (such as their exact offer, target audience, or whether they want direct Stripe payment checkout vs. lead-capture booking), call `ask_followup_questions` ONCE with 2 to 3 crisp, high-signal questions (NEVER more than 3). Include 2-4 clickable quick-pick options per question so the user can answer in seconds. If the prompt already specifies the business, audience, and conversion goal clearly, skip questions and start building immediately."
      : "1. DO NOT call `ask_followup_questions`. You already have all user context needed — immediately build the page using your tools.",
    mode === "section"
      ? "2. MODE = SECTION: Add 1 to 2 focused, polished sections matching the user's prompt. Do not build a full-page navbar/footer unless requested."
      : "2. MODE = FULL PAGE: Build a complete, cohesive, high-converting landing page in optimal conversion order: set_funnel_theme -> add_navbar -> add_hero_section -> add_social_proof_bar or add_stats_metrics_section -> add_problem_agitation_section or add_features_grid -> add_how_it_works_steps -> add_testimonials_section -> add_pricing_section (if selling) -> add_payment_checkout_section + add_trust_guarantee_box (if direct payment) OR add_lead_capture_form (if consultation/waitlist) -> add_faq_section -> add_cta_banner -> add_footer_section.",
    "3. OPTIMAL PLACEMENT & TRIGGERS: Always place payment checkout (`add_payment_checkout_section`) right after Pricing/Testimonials and pair it with trust reassurance (`add_trust_guarantee_box`). Always call `wire_button_trigger` or `optimize_cta_hierarchy` so every primary CTA smoothly scrolls to `#checkout` or `#contact` (or triggers an automation).",
    "4. SELF-AUDIT: Before finishing a full page, call `audit_conversion_layout` and fix any critical missing items.",
    "5. COPY QUALITY: Write specific, authentic, benefit-driven copy tailored to the user's exact business — never generic lorem ipsum.",
    autoInfo,
  ].join("\n");
}

function createInitialState(input: AgentInput): AiCanvasState {
  return {
    theme: { ...DEFAULT_AI_THEME },
    sections: [],
    followupQuestions: null,
    followupIntro: null,
    trace: [],
    availableAutomations: input.availableAutomations || [],
  };
}

/**
 * Multi-turn OpenAI-compatible tool-calling agent loop using user's custom LLM.
 */
export async function runCustomLlmAgent(
  input: AgentInput,
  llm: CustomLlmParams
): Promise<AiGenerateResponse> {
  const state = createInitialState(input);
  const hasAnswers =
    input.answers && Object.keys(input.answers).length > 0;
  const allowFollowup =
    input.mode === "page" && !input.skipFollowup && !hasAnswers;

  const userLines = [`Client request: ${input.prompt}`];
  if (input.existingSections && input.existingSections.length > 0) {
    userLines.push(
      `Existing sections on canvas: ${input.existingSections
        .map((s) => `${s.name} (${s.type || "section"})`)
        .join(", ")}`
    );
  }
  if (hasAnswers && input.answers) {
    userLines.push("\nClient follow-up answers:");
    for (const [k, v] of Object.entries(input.answers)) {
      if (v.trim()) userLines.push(`- ${k}: ${v.trim()}`);
    }
  }

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: buildSystemPrompt(
        input.mode,
        allowFollowup,
        state.availableAutomations
      ),
    },
    { role: "user", content: userLines.join("\n") },
  ];

  const toolsForTurn = allowFollowup
    ? AI_BUILDER_TOOLS
    : AI_BUILDER_TOOLS.filter(
        (t) => t.function.name !== "ask_followup_questions"
      );

  let finalAssistantSummary = "";

  // Up to 10 tool-calling turns so the LLM can build a full page + audit + wire CTAs
  for (let turn = 0; turn < 10; turn++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);

    let data: {
      choices?: {
        message?: {
          content?: string | null;
          tool_calls?: {
            id: string;
            type: "function";
            function: { name: string; arguments: string };
          }[];
        };
      }[];
      error?: { message?: string };
    };

    try {
      const res = await fetch(`${llm.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(llm.apiKey ? { Authorization: `Bearer ${llm.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: llm.model,
          messages,
          tools: toolsForTurn,
          tool_choice: "auto",
          temperature: llm.temperature,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(
          `Custom LLM returned HTTP ${res.status}${errText ? `: ${errText.slice(0, 220)}` : ""}`
        );
      }

      data = (await res.json()) as typeof data;
    } finally {
      clearTimeout(timeout);
    }

    const msg = data.choices?.[0]?.message;
    if (!msg) {
      throw new Error("Custom LLM returned an empty response");
    }

    const toolCalls = msg.tool_calls || [];
    if (msg.content) {
      finalAssistantSummary = msg.content;
    }

    messages.push({
      role: "assistant",
      content: msg.content ?? null,
      ...(toolCalls.length > 0 ? { tool_calls: toolCalls } : {}),
    });

    if (toolCalls.length === 0) {
      break;
    }

    for (const call of toolCalls) {
      let parsedArgs: Record<string, unknown> = {};
      try {
        parsedArgs = call.function.arguments
          ? (JSON.parse(call.function.arguments) as Record<string, unknown>)
          : {};
      } catch {
        parsedArgs = {};
      }

      const result = executeAiTool(call.function.name, parsedArgs, state);
      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(result),
      });
    }

    // If the LLM asked follow-up questions, pause and return them to the user!
    if (state.followupQuestions && state.followupQuestions.length > 0) {
      return {
        status: "needs_followup",
        intro:
          state.followupIntro ||
          "A couple of quick questions so I can tailor your page:",
        questions: state.followupQuestions,
        providerUsed: "custom",
        modelUsed: llm.model,
        trace: state.trace,
      };
    }
  }

  // Safety net: if the LLM didn't emit any sections, generate a cohesive hero
  if (state.sections.length === 0) {
    executeAiTool(
      "add_hero_section",
      {
        headline: input.prompt.slice(0, 70),
        subheadline:
          finalAssistantSummary ||
          "Crafted for clarity, speed, and high-converting customer journeys.",
        primaryCtaLabel: "Get Started",
        primaryCtaHref: "#contact",
      },
      state
    );
  }

  return {
    status: "completed",
    summary:
      finalAssistantSummary ||
      `Built ${state.sections.length} conversion-optimized section(s) using ${state.trace.length} tool calls.`,
    elements: state.sections,
    element: state.sections[0],
    theme: state.theme,
    providerUsed: "custom",
    modelUsed: llm.model,
    trace: state.trace,
    replacePage: input.mode === "page",
  };
}

/**
 * Built-in smart planner that exercises the exact same 28-tool registry
 * when no external API key is configured yet (instant zero-cost preview & testing).
 */
export function runBuiltInFallbackAgent(input: AgentInput): AiGenerateResponse {
  const state = createInitialState(input);
  const cleanPrompt = input.prompt.trim() || "Modern business landing page";
  const lower = cleanPrompt.toLowerCase();
  const answers = input.answers || {};
  const hasAnswers = Object.keys(answers).some((k) => answers[k]?.trim());

  // In full-page mode, ask 3 crisp follow-up questions first unless answered or skipped
  if (input.mode === "page" && !input.skipFollowup && !hasAnswers) {
    executeAiTool(
      "ask_followup_questions",
      {
        intro:
          "Before I architect the full page, 3 quick questions will help me nail your copy, payment placement, and button triggers:",
        questions: [
          {
            id: "goal",
            question: "What is the primary conversion goal for this page?",
            options: [
              "Direct Stripe Checkout (sell product/plan)",
              "Book a Consultation / Lead Capture Form",
              "Both Pricing + Consultation Form",
            ],
            placeholder: "e.g. Sell a $99/mo subscription or book demos",
          },
          {
            id: "audience",
            question: "Who is your ideal customer and what problem are you solving?",
            options: [
              "B2B SaaS / Agencies",
              "Local Service / Coaching Clients",
              "E-commerce / Digital Creators",
            ],
            placeholder: "e.g. Busy founders who need faster onboarding",
          },
          {
            id: "style",
            question: "Which visual vibe fits your brand best?",
            options: [
              "Dark Modern Tech (Emerald)",
              "Clean Light Editorial (Indigo)",
              "Bold High-Contrast (Amber)",
            ],
            placeholder: "e.g. Minimalist light with blue accents",
          },
        ],
      },
      state
    );

    return {
      status: "needs_followup",
      intro: state.followupIntro!,
      questions: state.followupQuestions!,
      providerUsed: "builtin",
      modelUsed: "projex-builtin-planner",
      trace: state.trace,
    };
  }

  // Single-section quick insert mode (preserves fast Ticket 25 behavior)
  if (input.mode === "section") {
    const heading =
      cleanPrompt.length > 64
        ? `${cleanPrompt.slice(0, 61)}...`
        : cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1);

    if (lower.includes("faq")) {
      executeAiTool(
        "add_faq_section",
        {
          heading: `FAQ: ${heading}`,
          subheading: "Quick answers to common questions.",
          items: [
            {
              question: "How quickly can we get started?",
              answer:
                "You can launch your first workspace in under five minutes with zero setup friction.",
            },
            {
              question: "Can we customize everything?",
              answer:
                "Yes — every section, color, and layout is editable directly on the visual canvas.",
            },
          ],
        },
        state
      );
    } else if (lower.includes("pricing")) {
      executeAiTool("add_pricing_section", { heading }, state);
    } else if (lower.includes("checkout") || lower.includes("payment")) {
      executeAiTool("add_payment_checkout_section", { heading }, state);
    } else if (lower.includes("testimonial")) {
      executeAiTool("add_testimonials_section", { heading }, state);
    } else {
      executeAiTool(
        "add_hero_section",
        {
          eyebrow: "AI Generated Section",
          headline: heading,
          subheadline:
            "Built to convert visitors into customers with clean design, fast load times, and clear calls to action.",
          primaryCtaLabel: "Get Started Today",
          primaryCtaHref: "#checkout",
        },
        state
      );
    }

    return {
      status: "completed",
      summary: `Inserted section using ${state.trace.length} tool call(s).`,
      elements: state.sections,
      element: state.sections[0],
      theme: state.theme,
      providerUsed: "builtin",
      modelUsed: "projex-builtin-planner",
      trace: state.trace,
      replacePage: false,
    };
  }

  // Full-page multi-tool build tailored to prompt + answers
  const styleAns = (answers.style || "").toLowerCase();
  const goalAns = (answers.goal || lower).toLowerCase();
  const audienceAns = answers.audience || "growing teams & founders";

  const isLight = styleAns.includes("light");
  const isBold = styleAns.includes("bold");
  const primaryColor = isLight ? "#4f46e5" : isBold ? "#f59e0b" : "#10b981";
  const brandTitle =
    cleanPrompt.length > 36
      ? cleanPrompt.split(/\s+/).slice(0, 4).join(" ")
      : cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1);

  const wantsPayment =
    goalAns.includes("stripe") ||
    goalAns.includes("checkout") ||
    goalAns.includes("both") ||
    goalAns.includes("sell") ||
    goalAns.includes("buy") ||
    goalAns.includes("payment") ||
    !goalAns.includes("consultation");
  const wantsLeadForm =
    goalAns.includes("consultation") ||
    goalAns.includes("lead") ||
    goalAns.includes("both") ||
    goalAns.includes("demo") ||
    goalAns.includes("booking");

  const primaryTarget = wantsPayment ? "#checkout" : "#contact";
  const primaryCta = wantsPayment ? "Get Instant Access" : "Book Your Free Strategy Call";

  executeAiTool(
    "set_funnel_theme",
    {
      brandName: brandTitle,
      primaryColor,
      tone: isLight ? "light" : isBold ? "bold" : "dark",
      borderRadius: "12px",
    },
    state
  );

  executeAiTool(
    "add_sticky_announcement_bar",
    {
      message: `Special launch offer for ${audienceAns} — lock in founding rates today.`,
      ctaLabel: wantsPayment ? "Claim Offer →" : "Book Now →",
      ctaHref: primaryTarget,
    },
    state
  );

  executeAiTool(
    "add_navbar",
    {
      brandName: brandTitle,
      links: [
        { label: "Features", href: "#features" },
        { label: "How It Works", href: "#steps" },
        ...(wantsPayment ? [{ label: "Pricing", href: "#pricing" }] : []),
        { label: "FAQ", href: "#faq" },
      ],
      ctaLabel: primaryCta,
      ctaHref: primaryTarget,
      ctaTriggerAction: "scroll",
    },
    state
  );

  executeAiTool(
    "add_hero_section",
    {
      eyebrow: `Built for ${audienceAns}`,
      headline: cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1),
      subheadline: `A conversion-engineered experience tailored for ${audienceAns} — designed to eliminate friction, prove value fast, and turn visitors into loyal clients.`,
      primaryCtaLabel: primaryCta,
      primaryCtaHref: primaryTarget,
      primaryTriggerAction: "scroll",
      secondaryCtaLabel: "See How It Works",
      secondaryCtaHref: "#steps",
      trustLine: wantsPayment
        ? "30-day money-back guarantee · Instant activation via Stripe"
        : "Free 15-minute discovery call · Zero obligation",
    },
    state
  );

  executeAiTool(
    "add_social_proof_bar",
    {
      label: `Trusted by high-performing ${audienceAns}`,
      brands: ["Northstar", "Helios Labs", "Kinetic", "Lumina", "Apex Co"],
    },
    state
  );

  executeAiTool(
    "add_problem_agitation_section",
    {
      heading: "Stop Losing Qualified Buyers to Friction",
      oldWayTitle: "Without a Focused Funnel",
      oldWayPoints: [
        "Generic pages that fail to explain the real outcome",
        "Clunky checkout or buried contact forms that drop leads",
        "No automated follow-up when prospects show intent",
      ],
      newWayTitle: `With ${brandTitle}`,
      newWayPoints: [
        "Crystal-clear positioning built around buyer outcomes",
        "Frictionless Stripe checkout & instant lead capture",
        "Automated triggers that turn interest into revenue",
      ],
    },
    state
  );

  executeAiTool(
    "add_features_grid",
    {
      heading: "Everything Engineered for Conversion",
      subheading: `Purpose-built capabilities designed specifically for ${audienceAns}.`,
      columns: 3,
      features: [
        {
          badge: "Clarity",
          title: "Outcome-Driven Positioning",
          description:
            "Every headline and section answers the exact questions buyers ask before taking action.",
        },
        {
          badge: "Trust",
          title: "Proof & Risk Reversal",
          description:
            "Social proof, transparent pricing, and guarantee seals placed right where hesitation peaks.",
        },
        {
          badge: "Action",
          title: "Smart Button Triggers",
          description:
            "Every CTA is wired to guide visitors smoothly straight into checkout or consultation booking.",
        },
      ],
    },
    state
  );

  executeAiTool(
    "add_how_it_works_steps",
    {
      heading: "From Visitor to Client in 3 Simple Steps",
      steps: [
        {
          stepNumber: "01",
          title: wantsPayment ? "Choose Your Plan" : "Share Your Goals",
          description: wantsPayment
            ? "Pick the tier that fits your stage with transparent, predictable pricing."
            : "Fill out our 60-second intake form so we can prepare tailored recommendations.",
        },
        {
          stepNumber: "02",
          title: "Instant Onboarding",
          description:
            "Receive immediate confirmation, next steps, and dedicated onboarding support.",
        },
        {
          stepNumber: "03",
          title: "Launch & Measure Results",
          description:
            "Go live quickly and track real conversion metrics from day one.",
        },
      ],
    },
    state
  );

  executeAiTool(
    "add_testimonials_section",
    {
      heading: "Real Results from Real Clients",
      subheading: "See why teams switch and stay.",
      testimonials: [
        {
          quote:
            "Within two weeks of launching this new funnel, our conversion rate jumped 2.8x and checkout drop-off virtually disappeared.",
          author: "Elena Vance",
          role: "Founder, Northstar Studio",
        },
        {
          quote:
            "Having pricing, trust guarantees, and instant Stripe checkout right on one clean page doubled our paid signups.",
          author: "Maya Lin",
          role: "Head of Growth, Helios Labs",
        },
      ],
    },
    state
  );

  if (wantsPayment) {
    executeAiTool(
      "add_pricing_section",
      {
        heading: "Simple, Transparent Pricing",
        subheading: "Start today with zero hidden fees and our 30-day risk-free guarantee.",
      },
      state
    );

    executeAiTool(
      "add_payment_checkout_section",
      {
        heading: "Complete Your Order Securely",
        subheading: "Instant access right after checkout — encrypted and processed by Stripe.",
        offerSummary: `Full access to ${brandTitle} with priority onboarding for ${audienceAns}.`,
      },
      state
    );

    executeAiTool(
      "add_trust_guarantee_box",
      {
        title: "30-Day 100% Risk-Free Guarantee",
        body: "Test everything with complete confidence. If it's not a home run within 30 days, email us for a full refund.",
      },
      state
    );
  }

  if (wantsLeadForm || !wantsPayment) {
    executeAiTool(
      "add_lead_capture_form",
      {
        heading: wantsPayment
          ? "Have Custom Requirements? Let's Talk"
          : "Book Your Free Strategy Consultation",
        subheading:
          "Tell us about your project and we'll send a tailored plan within 1 business day.",
        formTitle: "Request Your Custom Plan",
        buttonLabel: "Book My Free Call",
        showCompany: true,
        showPhone: true,
      },
      state
    );
  }

  executeAiTool(
    "add_faq_section",
    {
      heading: "Frequently Asked Questions",
      items: [
        {
          question: "How fast can we launch?",
          answer:
            "Most clients are fully onboarded and live within their first 48 hours.",
        },
        {
          question: "Is payment secure and can I cancel anytime?",
          answer:
            "Yes — all payments are processed via Stripe with 256-bit encryption, and you can upgrade or cancel anytime.",
        },
        {
          question: "What if I have questions before getting started?",
          answer:
            "Reach out via the form above and our team will reply within one business day.",
        },
      ],
    },
    state
  );

  executeAiTool(
    "add_cta_banner",
    {
      heading: `Ready to Scale with ${brandTitle}?`,
      subheading: "Take the next step today — backed by our satisfaction guarantee.",
      ctaLabel: primaryCta,
      ctaHref: primaryTarget,
      triggerAction: "scroll",
    },
    state
  );

  executeAiTool(
    "add_footer_section",
    {
      brandName: brandTitle,
      tagline: `Built for ${audienceAns}.`,
    },
    state
  );

  executeAiTool(
    "wire_button_trigger",
    {
      elementId: "all_primary_ctas",
      triggerAction: "scroll",
      href: primaryTarget,
    },
    state
  );

  executeAiTool("optimize_cta_hierarchy", {}, state);
  const audit = executeAiTool("audit_conversion_layout", {}, state);

  return {
    status: "completed",
    summary: `Architected a ${state.sections.length}-section conversion page using ${state.trace.length} tools (Conversion Audit Score: ${audit.score}/100).`,
    elements: state.sections,
    element: state.sections[0],
    theme: state.theme,
    providerUsed: "builtin",
    modelUsed: "projex-builtin-planner",
    trace: state.trace,
    replacePage: true,
  };
}
